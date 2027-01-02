// The reel's chapter bar: each part of it fills as the reel plays, and a press
// jumps there.
import { queryElement, queryElements } from "~/scripts/dom";
import { loadClip, clipsPaused } from "~/scripts/media/clips";

const video = queryElement(document, "[data-reel] video", HTMLVideoElement);
const marks = queryElements(document, ".home-cuts button", HTMLButtonElement);

// Lands just past the slide between two parts
const PAST_CUT = 0.6;

function mark(time = video?.currentTime ?? 0) {
  for (const button of marks) {
    const from = Number(button.dataset.at);
    const to = Number(button.dataset.to);

    button.setAttribute("aria-current", String(time >= from && time < to));
    button.style.setProperty(
      "--p",
      String(Math.max(0, Math.min(1, (time - from) / (to - from)))),
    );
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

  // The chapter pressed, now rather than at the next timeupdate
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

video?.addEventListener("timeupdate", () => mark());

for (const button of marks) {
  button.addEventListener("click", () => seek(Number(button.dataset.at)));
}

mark();
