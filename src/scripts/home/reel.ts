// The reel's chapter bar: each part of it fills as the reel plays, and a press
// jumps there.
import { queryElement, queryElements } from "~/scripts/dom";
import { clipsPaused, loadClip, onClipsChange } from "~/scripts/media/clips";

const video = queryElement(document, "[data-reel] video", HTMLVideoElement);
const marks = queryElements(document, ".home-cuts button", HTMLButtonElement);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

// Lands just past the slide between two parts
const PAST_CUT = 0.6;

let frame = 0;

function mark(time = video?.currentTime ?? 0) {
  for (const button of marks) {
    const from = Number(button.dataset.at);
    const to = Number(button.dataset.to);
    const current = String(time >= from && time < to);

    const progress = String(
      Math.max(0, Math.min(1, (time - from) / (to - from))),
    );

    if (button.getAttribute("aria-current") !== current) {
      button.setAttribute("aria-current", current);
    }

    if (button.style.getPropertyValue("--p") !== progress) {
      button.style.setProperty("--p", progress);
    }
  }
}

function running() {
  return (
    video !== null &&
    !video.paused &&
    !video.ended &&
    !clipsPaused() &&
    !document.hidden &&
    !reducedMotion.matches
  );
}

function stop() {
  if (frame) {
    cancelAnimationFrame(frame);
    frame = 0;
  }
}

function step() {
  frame = 0;
  mark();

  if (running()) {
    frame = requestAnimationFrame(step);
  }
}

function sync() {
  if (running()) {
    if (!frame) {
      frame = requestAnimationFrame(step);
    }
  } else {
    stop();
  }
}

function seek(at: number) {
  if (!video) {
    return;
  }

  const go = () => {
    video.currentTime = at + PAST_CUT;

    if (clipsPaused()) {
      // Shows that moment's picture in place of the poster
      video.addEventListener(
        "seeked",
        () => {
          video.dataset.started = "";
        },
        { once: true },
      );
    } else {
      video.play().catch(() => {});
    }
  };

  // The chapter pressed, now rather than at the next frame or timeupdate
  mark(at + PAST_CUT);
  loadClip(video);

  if (video.readyState > 0) {
    go();
  } else {
    video.addEventListener("loadedmetadata", go, { once: true });
    video.preload = "auto";
    video.load();
  }
}

if (video) {
  for (const type of ["play", "playing"]) {
    video.addEventListener(type, () => {
      mark();
      sync();
    });
  }

  for (const type of ["pause", "ended"]) {
    video.addEventListener(type, () => {
      stop();
      mark();
    });
  }

  for (const type of ["timeupdate", "seeked"]) {
    video.addEventListener(type, () => mark());
  }
}

for (const button of marks) {
  button.addEventListener("click", () => seek(Number(button.dataset.at)));
}

onClipsChange(sync);

document.addEventListener("visibilitychange", sync);

reducedMotion.addEventListener("change", sync);

mark();

sync();
