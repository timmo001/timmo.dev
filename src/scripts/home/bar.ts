// The home page's Sound and Pause clips buttons sit in the app bar. The layout
// gives a page no slot there, so they're moved in.
import { SOUND_OFF_ICON, SOUND_ON_ICON } from "~/scripts/home/icons";
import { queryElement, queryElements } from "~/scripts/dom";
import { onSoundChange, setSound, soundChoice } from "~/scripts/media/sound";

const appBar = document.querySelector("gw-app-bar");
const holder = queryElement(document, "[data-bar]", HTMLElement);
const buttons = holder ? queryElements(holder, "gw-button", HTMLElement) : [];
const sound = buttons.find((button) => button.dataset.sound !== undefined);
const narrow = matchMedia("(max-width: 53.75em)");

for (const button of buttons) {
  button.slot = "actions";
  // Cloudflare's types give `append` HTMLRewriter's signature
  appBar?.appendChild(button);
}

// Icons alone on a narrow screen, their names kept for screen readers
function fit() {
  for (const button of buttons) {
    if (narrow.matches) {
      button.setAttribute("labels", "hide");
    } else {
      button.removeAttribute("labels");
    }
  }
}

// Shown once a choice about sound has been made
function paint() {
  const choice = soundChoice();

  if (!sound) {
    return;
  }

  sound.hidden = choice === null;
  sound.setAttribute(
    "icon",
    choice === "on" ? SOUND_ON_ICON : SOUND_OFF_ICON,
  );
  sound.textContent = choice === "on" ? "Sound on" : "Sound off";
  sound.toggleAttribute("pressed", choice === "on");
}

sound?.addEventListener("click", () => {
  setSound(soundChoice() !== "on");
});

onSoundChange(paint);

narrow.addEventListener("change", fit);

fit();

paint();
