// Silent clips (Clip.astro): each plays only while on screen, and one page-wide
// Pause clips / Play clips stops them all. With less motion, nothing moves
// until Play clips is pressed.
const PLAY_ICON = "M8 5v14l11-7z";
const PAUSE_ICON = "M6 5h4v14H6zm8 0h4v14h-4z";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const narrow = matchMedia("(max-width: 640px)");

let paused = reducedMotion.matches;
// What's holding clips still, such as an open tour, and the element whose own
// clips each hold leaves alone

const holds = new Map<string, Element | undefined>();
const onScreen = new Set<HTMLVideoElement>();
const watched = new WeakSet<HTMLVideoElement>();
const listeners = new Set<() => void>();

const videos = () =>
  [...document.querySelectorAll("video")].filter((video) =>
    video.hasAttribute("data-clip"),
  );

function source(video: HTMLVideoElement) {
  return (narrow.matches && video.dataset.tallSrc) || video.dataset.src;
}

// Gives a clip its video, which isn't fetched before this
export function loadClip(video: HTMLVideoElement) {
  const src = source(video);

  if (src && video.getAttribute("src") !== src) {
    // A tall cut is its own edit, so the wide clip's captions don't fit it
    if (src === video.dataset.tallSrc) {
      video.querySelector("track")?.remove();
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
    observer.observe(video);
  }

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

narrow.addEventListener("change", () => {
  for (const video of videos()) {
    // The other cut has its own poster, shown until it plays
    if (video.getAttribute("src") && video.dataset.tallSrc) {
      delete video.dataset.started;
      video.removeAttribute("src");
      video.load();
    }
  }

  changed();
});

watchClips();
