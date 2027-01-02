// The Sound button in the app bar, on the home page.
import { SOUND_OFF_ICON, SOUND_ON_ICON } from "~/scripts/home/icons";
import { queryElement } from "~/scripts/dom";
import {
  lastMusic,
  onSoundChange,
  requestMusic,
  setSound,
  soundChoice,
  soundHeard,
} from "~/scripts/media/sound";

const sound = queryElement(document, "gw-app-bar [data-sound]", HTMLElement);

// Shown once a choice about sound has been made and this page has had music on,
// as the home page has none of its own to offer
function paint() {
  const on = soundHeard();

  if (!sound) {
    return;
  }

  sound.hidden = soundChoice() === null || lastMusic() === undefined;
  sound.setAttribute("icon", on ? SOUND_ON_ICON : SOUND_OFF_ICON);
  sound.textContent = on ? "Sound on" : "Sound off";
  sound.toggleAttribute("pressed", on);
}

sound?.addEventListener("click", () => {
  const on = !soundHeard();

  if (on) {
    requestMusic(lastMusic());
  }

  setSound(on);
});

onSoundChange(paint);

paint();
