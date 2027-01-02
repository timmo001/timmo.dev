// The tour: over the page, one project at a time. A stop lasts as long as its
// clip. The clips play and pause through clips.ts, which holds the page's own
// while it's open.
import { queryElement, queryElements } from "~/scripts/dom";
import { SOUND_OFF_ICON, SOUND_ON_ICON } from "~/scripts/home/icons";
import {
  clipsPaused,
  holdClips,
  loadClip,
  setClipsPaused,
} from "~/scripts/media/clips";
import {
  hasMusic,
  holdSound,
  onSoundChange,
  requestMusic,
  setSound,
  soundChoice,
  soundOn,
} from "~/scripts/media/sound";

const PLAY_ICON = "M8 5v14l11-7z";
const PAUSE_ICON = "M6 5h4v14H6zm8 0h4v14h-4z";

const REPLAY_ICON = "M12 5V1L7 6l5 5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z";

// How far a finger travels to move one project
const SWIPE = 60;

const tour = queryElement(document, ".home-tour", HTMLDialogElement);

const find = (selector: string) =>
  tour ? queryElement(tour, selector, HTMLElement) : null;

const slides = tour ? queryElements(tour, ".home-tour-slide", HTMLElement) : [];

const track = find(".home-tour-track");
const view = find(".home-tour-view");
const bar = tour && queryElement(tour, "progress", HTMLProgressElement);
const previous = find('[data-tour="previous"]');
const play = find('[data-tour="play"]');
const next = find('[data-tour="next"]');
const sound = find('[data-tour="sound"]');
const close = find('[data-tour="close"]');
const openLink = tour && queryElement(tour, "a", HTMLAnchorElement);
const narrow = matchMedia("(max-width: 40em)");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

let at = 0;
let ended = false;
let frame = 0;
let pausedBefore = false;
let opener: Element | null = null;

const video = (index: number) => slides[index]?.querySelector("video");

const set = (selector: string, text: string) => {
  const element = find(selector);

  if (element) {
    element.textContent = text;
  }
};

function paint() {
  if (!tour?.open) {
    return;
  }

  const paused = clipsPaused();

  if (play) {
    play.setAttribute(
      "icon",
      ended ? REPLAY_ICON : paused ? PLAY_ICON : PAUSE_ICON,
    );
    play.textContent = ended ? "Replay" : paused ? "Play" : "Pause";
  }

  // A focused button that's about to be disabled would drop the focus, and the
  // tour's keys with it
  const stuck =
    (at === 0 && document.activeElement === previous) ||
    (at === slides.length - 1 && document.activeElement === next);

  if (stuck) {
    play?.focus();
  }

  previous?.toggleAttribute("disabled", at === 0);
  next?.toggleAttribute("disabled", at === slides.length - 1);

  const on = soundOn();

  if (sound) {
    sound.setAttribute("icon", on ? SOUND_ON_ICON : SOUND_OFF_ICON);
    sound.textContent = on ? "Sound on" : "Sound off";
    sound.toggleAttribute("pressed", on);
  }

  set(
    ".home-tour-music",
    !hasMusic(slides[at]?.dataset.id ?? "")
      ? "No music for this one yet"
      : !on
        ? "Sound is off"
        : ended
          ? "Music stopped"
          : paused
            ? "Music paused"
            : "Music playing",
  );
}

// Icons alone on a phone, their names kept for screen readers
function fit() {
  for (const button of [previous, play, next, sound, close]) {
    if (narrow.matches) {
      button?.setAttribute("labels", "hide");
    } else {
      button?.removeAttribute("labels");
    }
  }
}

function tick() {
  const current = video(at);

  if (bar && current?.duration) {
    bar.value = current.currentTime / current.duration;
  }

  if (tour?.open) {
    frame = requestAnimationFrame(tick);
  }
}

function go(index: number) {
  at = Math.max(0, Math.min(slides.length - 1, index));
  ended = false;

  const slide = slides[at];

  if (!slide || !track || !openLink) {
    return;
  }

  const {
    id = "",
    title = "",
    line = "",
    note = "",
    href = "",
  } = slide.dataset;

  const after = slides[at + 1]?.dataset.title;

  set(
    ".home-tour-count",
    `${at + 1} of ${slides.length}${after ? ` · next: ${after}` : ""}`,
  );
  set("#tour-name", title);
  set(".home-tour-line", line);

  const noteElement = find(".home-tour-note");

  if (noteElement) {
    noteElement.textContent = note;
    noteElement.hidden = note === "";
  }

  openLink.href = href;

  const name = openLink.querySelector(".home-sr");

  if (name) {
    name.textContent = ` ${title}`;
  }

  track.style.transform = `translateX(${-100 * at}%)`;

  for (const [number, other] of slides.entries()) {
    other.inert = number !== at;

    const clip = video(number);

    // This one and the one either side are ready to play
    if (clip && Math.abs(number - at) <= 1) {
      loadClip(clip);
    }

    if (clip && number === at) {
      clip.preload = "auto";

      if (clip.readyState > 0) {
        clip.currentTime = 0;
      }
    }
  }

  if (bar) {
    bar.value = 0;
  }

  requestMusic(id);
  // Starts this clip from the beginning, if it has finished before
  setClipsPaused(clipsPaused());
  paint();
}

function setPlaying(on: boolean) {
  if (on && ended) {
    holdSound("tour", false);
    setClipsPaused(false);
    go(0);

    return;
  }

  setClipsPaused(!on);
  holdSound("tour", !on);
  paint();
}

const toggle = () => setPlaying(ended || clipsPaused());

function finish() {
  ended = true;
  setClipsPaused(true);
  requestMusic(undefined);
  paint();
}

function open() {
  if (!tour || tour.open) {
    return;
  }

  opener = document.activeElement;
  pausedBefore = clipsPaused();
  // The slides are already at the first one before anything shows
  track?.classList.add("instant");
  tour.showModal();

  // With less motion, nothing moves until Play
  const still = reducedMotion.matches;

  holdSound("tour", still);

  // Sound they turned on earlier in the visit carries on: this press is what
  // lets it play here. Otherwise the tour opens silent.
  if (soundChoice() === "on") {
    setSound(true);
  }

  holdClips("tour", true, tour);
  setClipsPaused(still);
  fit();
  go(0);
  // Its button is there once the dialog is
  requestAnimationFrame(() => {
    play?.focus();
    track?.classList.remove("instant");
  });
  tick();
}

tour?.addEventListener("close", () => {
  cancelAnimationFrame(frame);

  // A paused tour's music is cut short, so none of it is heard on the way out
  const cut = clipsPaused() && soundOn();

  if (cut) {
    setSound(false);
  }

  requestMusic(undefined);

  if (cut) {
    setSound(true);
  }

  holdSound("tour", false);
  holdClips("tour", false);
  setClipsPaused(pausedBefore);

  for (const [number] of slides.entries()) {
    video(number)?.pause();
  }
});

for (const [number] of slides.entries()) {
  video(number)?.addEventListener("ended", () => {
    if (!tour?.open || number !== at) {
      return;
    }

    if (at < slides.length - 1) {
      go(at + 1);
    } else {
      finish();
    }
  });
}

const leave = () => {
  tour?.close();

  if (opener instanceof HTMLElement) {
    opener.focus({ preventScroll: true });
  }
};

document.addEventListener("click", ({ target }) => {
  if (target instanceof Element && target.closest("[data-take-tour]")) {
    open();
  }
});

play?.addEventListener("click", toggle);

previous?.addEventListener("click", () => go(at - 1));

next?.addEventListener("click", () => go(at + 1));

sound?.addEventListener("click", () => {
  setSound(!soundOn());
});

close?.addEventListener("click", leave);

// "Open" on the main contribution goes to its section, under the tour
openLink?.addEventListener("click", () => {
  if (openLink.getAttribute("href")?.startsWith("#")) {
    tour?.close();
  }
});

onSoundChange(paint);

tour?.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) {
    return;
  }

  // Space and Enter are a focused button's own. Groundwork's shortcutKey()
  // knows that, but it leaves every key in a dialog alone.
  const onControl =
    event.target instanceof Element &&
    event.target.closest("button, a, gw-button");

  if (event.key === "ArrowLeft" && at > 0) {
    go(at - 1);
  } else if (event.key === "ArrowRight" && at < slides.length - 1) {
    go(at + 1);
  } else if (event.key.toLowerCase() === "m") {
    setSound(!soundOn());
  } else if (event.key === " " && !onControl) {
    toggle();
  } else {
    return;
  }

  event.preventDefault();
});

// A swipe moves one project
let from: number | undefined;

view?.addEventListener("pointerdown", (event) => {
  from = event.clientX;
});

view?.addEventListener("pointercancel", () => {
  from = undefined;
});

view?.addEventListener("pointerup", (event) => {
  if (from !== undefined && Math.abs(event.clientX - from) > SWIPE) {
    go(event.clientX < from ? at + 1 : at - 1);
  }

  from = undefined;
});

narrow.addEventListener("change", () => {
  if (tour?.open) {
    fit();
    go(at);
  }
});
