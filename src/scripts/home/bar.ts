// The Sound button in the app bar, on the home page.
import { SOUND_OFF_ICON, SOUND_ON_ICON } from "~/scripts/home/icons";
import { queryElement } from "~/scripts/dom";
import { onSoundChange, setSound, soundChoice } from "~/scripts/media/sound";

const sound = queryElement(document, "gw-app-bar [data-sound]", HTMLElement);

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

paint();
