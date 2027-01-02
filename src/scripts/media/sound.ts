// Music: one loop per project, nothing fetched or played until a press. A change
// fades the old loop out, leaves a gap, then starts the new one from its
// beginning.
import { demos } from "~/lib/demos";

const FADE_OUT = 1.2;
const GAP = 0.7;
const FADE_IN = 0.08;
const QUICK = 0.15;

type Voice = {
  id: string;
  source: AudioBufferSourceNode;
  gain: GainNode;
  at: number;
};

type Engine = { ctx: AudioContext; master: GainNode };

export type SoundChoice = "on" | "off" | null;

// A framed copy has no storage; the choice then lasts only for the page
function readChoice(): SoundChoice {
  try {
    const value = sessionStorage.getItem("sound");

    return value === "on" || value === "off" ? value : null;
  } catch {
    return null;
  }
}

let choice = readChoice();
let engine: Engine | undefined;
let wanted: string | undefined;
let last: string | undefined;
let voice: Voice | undefined;
let quietAt = 0;
let turn = 0;
let sleeping: ReturnType<typeof setTimeout> | undefined;
// Pause reasons, such as a paused tour or a hidden tab

const holds = new Set<string>();
const buffers = new Map<string, Promise<AudioBuffer>>();
const listeners = new Set<() => void>();

function changed() {
  for (const listener of listeners) {
    listener();
  }
}

// Must be called from a press the first time
function wake(): Engine {
  if (!engine) {
    const ctx = new AudioContext();
    const master = ctx.createGain();

    master.connect(ctx.destination);
    engine = { ctx, master };

    // Opened paused: stay quiet until Play
    if (holds.size > 0) {
      master.gain.value = 0;
      void ctx.suspend();
    }
  }

  if (holds.size === 0) {
    void engine.ctx.resume();
  }

  return engine;
}

async function decode(ctx: AudioContext, url: string) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`${url} answered ${response.status}`);
  }

  return ctx.decodeAudioData(await response.arrayBuffer());
}

async function decodeEither(
  ctx: AudioContext,
  first: string,
  second: string | undefined,
) {
  try {
    return await decode(ctx, first);
  } catch (error) {
    if (!second) {
      throw error;
    }

    return decode(ctx, second);
  }
}

// Ogg Opus, or AAC where a browser can't take it, such as an older Safari
function load(ctx: AudioContext, id: string) {
  const music = demos[id]?.music;

  if (!music) {
    return undefined;
  }

  let buffer = buffers.get(id);

  if (!buffer) {
    const opus = new Audio().canPlayType('audio/ogg; codecs="opus"') !== "";
    const { src, fallback } = music;

    buffer =
      fallback && !opus
        ? decode(ctx, fallback)
        : decodeEither(ctx, src, fallback);
    // A failed fetch is tried again at the next press
    buffer.catch(() => buffers.delete(id));
    buffers.set(id, buffer);
  }

  return buffer;
}

function release(fade: number) {
  const old = voice;

  if (!old || !engine) {
    return;
  }

  voice = undefined;

  const now = engine.ctx.currentTime;

  // Not started yet
  if (now < old.at) {
    old.source.stop();

    return;
  }

  old.gain.gain.cancelScheduledValues(now);
  old.gain.gain.setValueAtTime(old.gain.gain.value, now);
  old.gain.gain.linearRampToValueAtTime(0, now + fade);
  old.source.stop(now + fade);
  quietAt = now + fade;
}

async function play() {
  const id = wanted;
  const current = ++turn;

  if (choice !== "on" || !engine) {
    return;
  }

  if (id !== undefined && voice?.id === id) {
    return;
  }

  release(FADE_OUT);

  if (id === undefined) {
    return;
  }

  const { ctx, master } = engine;
  let buffer: AudioBuffer | undefined;

  try {
    buffer = await load(ctx, id);
  } catch (error) {
    console.warn("Music unavailable.", error);
  }

  // They've moved on
  if (!buffer || current !== turn || choice !== "on") {
    return;
  }

  const at = Math.max(ctx.currentTime, quietAt ? quietAt + GAP : 0);
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();

  source.buffer = buffer;
  source.loop = true;
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(1, at + FADE_IN);
  source.connect(gain).connect(master);
  source.start(at);
  voice = { id, source, gain, at };
}

export const hasMusic = (id: string) => Boolean(demos[id]?.music);

// "on", "off", or null before anyone has chosen. It lasts the visit, so it can
// be "on" with nothing to hear: controls go by soundOn() or soundHeard().
export const soundChoice = () => choice;

// Whether a press on this page has let sound through. A choice remembered from
// another page, or from before a reload, hasn't.
export const soundOn = () => choice === "on" && engine !== undefined;

// Whether some project's music is on
export const soundHeard = () =>
  soundOn() && wanted !== undefined && hasMusic(wanted);

// The music asked for, or the last one that was
export const lastMusic = () => wanted ?? last;

export const isPlaying = (id: string) => soundOn() && wanted === id;

// Call from a press: "on" is what lets a browser play
export function setSound(on: boolean) {
  choice = on ? "on" : "off";

  try {
    sessionStorage.setItem("sound", choice);
  } catch {}

  if (on) {
    wake();
    void play();
  } else {
    turn += 1;
    release(QUICK);
  }

  changed();
}

// Whose music should be heard, or none. It doesn't turn sound on, so it's safe
// to call as a tour moves.
export function requestMusic(id: string | undefined) {
  wanted = id;
  last = id ?? last;
  void play();
  changed();
}

// A press on a project's Music button
export function playMusic(id: string) {
  wanted = id;
  last = id;
  setSound(true);
}

// Fades out quickly and freezes, then carries on where it was
export function holdSound(reason: string, on: boolean) {
  if (on) {
    holds.add(reason);
  } else {
    holds.delete(reason);
  }

  if (!engine) {
    return;
  }

  const { ctx, master } = engine;
  const held = holds.size > 0;
  const now = ctx.currentTime;

  clearTimeout(sleeping);

  if (!held) {
    void ctx.resume();
  }

  master.gain.cancelScheduledValues(now);
  master.gain.setValueAtTime(master.gain.value, now);
  master.gain.linearRampToValueAtTime(held ? 0 : 1, now + QUICK);

  if (held) {
    sleeping = setTimeout(() => void ctx.suspend(), QUICK * 1000 + 30);
  }
}

export function onSoundChange(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

document.addEventListener("visibilitychange", () => {
  holdSound("hidden", document.hidden);
});

// A page that Back brings again starts silent, like a freshly loaded one
addEventListener("pagehide", () => {
  turn += 1;
  clearTimeout(sleeping);
  void engine?.ctx.close();
  engine = undefined;
  voice = undefined;
  quietAt = 0;
});

addEventListener("pageshow", ({ persisted }) => {
  if (persisted) {
    choice = readChoice();
    changed();
  }
});
