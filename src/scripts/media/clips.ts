// Silent clips (Clip.astro): each plays only while on screen, and one page-wide
// Pause clips / Play clips stops them all. With less motion, nothing moves
// until Play clips is pressed.
import { TALL_CLIPS } from "~/lib/tall-clips";
import { queryElements } from "~/scripts/dom";

const PLAY_ICON = "M8 5v14l11-7z";
const PAUSE_ICON = "M6 5h4v14H6zm8 0h4v14h-4z";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const tall = matchMedia(TALL_CLIPS);

const av1 =
  document
    .createElement("video")
    .canPlayType('video/mp4; codecs="av01.0.08M.08"') !== "";

let paused = reducedMotion.matches;
// What's holding clips still, such as an open tour, and the element whose own
// clips each hold leaves alone

const holds = new Map<string, Element | undefined>();
const onScreen = new Set<HTMLVideoElement>();
const watched = new WeakSet<HTMLVideoElement>();
const listeners = new Set<() => void>();

// Each clip's captions, kept while its tall cut shows
const captions = new WeakMap<HTMLVideoElement, HTMLTrackElement>();

const videos = () =>
  [...document.querySelectorAll("video")].filter((video) =>
    video.hasAttribute("data-clip"),
  );

function usingTall(video: HTMLVideoElement) {
  return tall.matches && Boolean(video.dataset.tallSrc);
}

function source(video: HTMLVideoElement) {
  if (usingTall(video)) {
    return (av1 && video.dataset.tallAv1) || video.dataset.tallSrc;
  }

  return (av1 && video.dataset.av1) || video.dataset.src;
}

// Gives a clip its video, which isn't fetched before this
export function loadClip(video: HTMLVideoElement) {
  const src = source(video);

  if (src && video.getAttribute("src") !== src) {
    const track = video.querySelector("track") ?? captions.get(video);

    // A tall cut is its own edit, so the wide clip's captions don't fit it
    if (track) {
      captions.set(video, track);

      if (usingTall(video)) {
        track.remove();
      } else if (track.parentNode !== video) {
        video.appendChild(track);
      }
    }

    video.src = src;
  }
}

function update(video: HTMLVideoElement) {
  const held = [...holds.values()].some((except) => !except?.contains(video));

  // A clip that doesn't loop stays on its last picture once it ends
  if (
    paused ||
    held ||
    video.ended ||
    document.hidden ||
    !onScreen.has(video)
  ) {
    video.pause();

    return;
  }

  loadClip(video);
  video.muted = true;
  // Refused autoplay leaves the poster, and Play clips tries again
  video.play().catch(() => {});
}

function paint() {
  for (const button of document.querySelectorAll("[data-clips-toggle]")) {
    button.setAttribute("icon", paused ? PLAY_ICON : PAUSE_ICON);
    button.textContent = paused ? "Play clips" : "Pause clips";
  }
}

// What screen readers hear follows the cut that shows
function relabel() {
  for (const clip of queryElements(
    document,
    "[data-tall-label]",
    HTMLElement,
  )) {
    const label = tall.matches
      ? clip.dataset.tallLabel
      : clip.dataset.wideLabel;

    clip.setAttribute("aria-label", label ?? "");
  }
}

function changed() {
  videos().forEach(update);
  paint();

  for (const listener of listeners) {
    listener();
  }
}

const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      const video = entry.target;

      if (!(video instanceof HTMLVideoElement)) {
        continue;
      }

      if (entry.intersectionRatio >= 0.35) {
        onScreen.add(video);
      } else {
        onScreen.delete(video);
      }

      update(video);
    }
  },
  { threshold: [0, 0.35] },
);

// Call after adding clips to the page with script
export function watchClips() {
  for (const video of videos()) {
    if (watched.has(video)) {
      continue;
    }

    watched.add(video);
    // Its poster shows until there's a picture to replace it
    video.addEventListener("playing", () => {
      video.dataset.started = "";
    });
    // Drop to H.264 if a browser claimed AV1 support but won't decode this cut
    video.addEventListener("error", () => {
      const fallback = usingTall(video)
        ? video.dataset.tallSrc
        : video.dataset.src;

      if (fallback && video.getAttribute("src") !== fallback) {
        video.src = fallback;
        update(video);
      }
    });
    observer.observe(video);
  }

  relabel();
  paint();
}

export const clipsPaused = () => paused;

export function setClipsPaused(value: boolean) {
  paused = value;
  changed();
}

// Stops every clip outside `except` until the same reason is let go
export function holdClips(reason: string, on: boolean, except?: Element) {
  if (on) {
    holds.set(reason, except);
  } else {
    holds.delete(reason);
  }

  changed();
}

export function onClipsChange(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

document.addEventListener("click", ({ target }) => {
  if (target instanceof Element && target.closest("[data-clips-toggle]")) {
    setClipsPaused(!paused);
  }
});

document.addEventListener("visibilitychange", changed);

reducedMotion.addEventListener("change", () => {
  setClipsPaused(reducedMotion.matches);
});

tall.addEventListener("change", () => {
  for (const video of videos()) {
    // The other cut has its own poster, shown until it plays
    if (video.getAttribute("src") && video.dataset.tallSrc) {
      delete video.dataset.started;
      video.removeAttribute("src");
      video.load();
    }
  }

  relabel();
  changed();
});

watchClips();
