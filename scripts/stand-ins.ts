// Fills public/preview-media/ with temporary clips and music, which are neither
// committed nor uploaded, so the site can be tried before the real ones are
// approved. Needs ffmpeg.
// bun scripts/stand-ins.ts <source folder>
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";

const [sourceArgument] = process.argv.slice(2);

if (!sourceArgument) {
  console.error("Usage: bun scripts/stand-ins.ts <source folder>");
  process.exit(1);
}

const source = resolve(sourceArgument);
const media = join(source, "mockups-3/media");
const out = resolve(import.meta.dirname, "../public/preview-media");

const clips = [
  "system-bridge",
  "home-assistant",
  "groundwork",
  "triage",
  "cardstock",
  "visual-select",
  "contrib-demos",
  "contrib-clock",
  "contrib-alert",
  "sb-search",
  "sb-sound",
  "sb-displays",
];

// These have no tall cut
const wideOnly = ["context"];

const music = [
  "system-bridge",
  "home-assistant",
  "kestrel",
  "groundwork",
  "triage",
  "ha-bridge",
  "cardstock",
  "context",
];

const ffmpeg = (...args: Array<string>) => {
  execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: "inherit" });
};

const encode = [
  "-c:v",
  "libx264",
  "-crf",
  "26",
  "-preset",
  "slow",
  "-pix_fmt",
  "yuv420p",
  "-movflags",
  "+faststart",
  "-an",
];

const poster = (name: string) => {
  ffmpeg(
    "-i",
    join(out, `${name}.mp4`),
    "-frames:v",
    "1",
    "-q:v",
    "4",
    join(out, `${name}.jpg`),
  );
};

const copy = (from: string, to: string) => {
  copyFileSync(from, join(out, to));
};

mkdirSync(out, { recursive: true });

const names = [...clips, ...clips.map((name) => `${name}-tall`), ...wideOnly];

for (const name of names) {
  copy(join(media, `${name}.mp4`), `${name}.mp4`);
  copy(join(media, `${name}.jpg`), `${name}.jpg`);
}

copy(join(media, "preview-camera-views.png"), "preview-camera-views.png");

// The full recordings, for the project pages
copy(
  join(source, "trial-system-bridge/system-bridge.mp4"),
  "system-bridge-full.mp4",
);

poster("system-bridge-full");

const kestrel = join(source, "trial-kestrel/kestrel.mp4");

copy(kestrel, "kestrel-full.mp4");

poster("kestrel-full");

// A silent loop from the recording: the cameras, then the courier on playback,
// its last 0.35 s faded into its first
const loop = (name: string, frame: string) => {
  ffmpeg(
    "-i",
    kestrel,
    "-filter_complex",
    [
      `[0:v]fps=30,${frame},split[a][b]`,
      "[a]trim=0.3:3.8,setpts=PTS-STARTPTS[live]",
      "[b]trim=9:13.5,setpts=PTS-STARTPTS[playback]",
      "[live][playback]concat=n=2:v=1,settb=AVTB,split[c][d]",
      "[c]trim=0.35,setpts=PTS-STARTPTS[body]",
      "[d]trim=0:0.35,setpts=PTS-STARTPTS[head]",
      "[body][head]xfade=duration=0.35:offset=7.3[v]",
    ].join(";"),
    "-map",
    "[v]",
    ...encode,
    join(out, `${name}.mp4`),
  );
  poster(name);
};

loop("kestrel", "scale=1280:720");

loop("kestrel-tall", "crop=848:1080:420:0,scale=440:560");

for (const name of music) {
  copy(join(source, "music", `${name}.opus`), `${name}.opus`);
  // For browsers that can't decode Ogg Opus
  ffmpeg(
    "-i",
    join(source, "music", `${name}.wav`),
    "-c:a",
    "aac",
    "-b:a",
    "128k",
    join(out, `${name}.m4a`),
  );
}

console.log(`Stand-ins written to ${out}`);
