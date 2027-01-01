// MusicButton.astro: a press plays that project's music, another stops it
import {
  isPlaying,
  onSoundChange,
  playMusic,
  requestMusic,
} from "~/scripts/media/sound";

function paint() {
  for (const button of document.querySelectorAll("[data-music]")) {
    button.toggleAttribute(
      "pressed",
      isPlaying(button.getAttribute("data-music") ?? ""),
    );
  }
}

document.addEventListener("click", ({ target }) => {
  const id =
    target instanceof Element
      ? target.closest("[data-music]")?.getAttribute("data-music")
      : undefined;

  if (!id) {
    return;
  }

  if (isPlaying(id)) {
    requestMusic(undefined);
  } else {
    playMusic(id);
  }

  // After the button's own toggle
  queueMicrotask(paint);
});

onSoundChange(paint);
