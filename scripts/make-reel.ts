// Cuts the home page's reel and its chapter times from the featured projects'
// loops: the opening of each, one sliding into the next. Run it after changing
// what's featured or one of their loops. Needs ffmpeg.
// bun scripts/make-reel.ts [folder]
// With a folder, the files also go there with their hashes in their names, and
// reel.json takes the addresses `files demos <folder> --project timmo.dev` gives
// them. Upload them before the site is served.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, parse, resolve } from "node:path";

import { projects } from "~/data/navigation";
import { demos } from "~/lib/demos";
import { buildProjectList } from "~/lib/project-list";

// How long each project is on screen, longer where what starts in the first six
// seconds would be cut off
const STRETCH = 6;

const STRETCHES = new Map([
  ["home-assistant", 8.5],
  ["kestrel", 7],
  ["triage", 7.5],
  ["ha-bridge", 8],
]);

const SLIDE = 0.5;
const FPS = 24;
const WIDTH = 1920;
const HEIGHT = 1080;

const root = resolve(import.meta.dirname, "..");
const out = join(root, "public/preview-media");

const { tour } = buildProjectList({
  projects,
  haProjects: [],
  contributions: [],
  integrations: [],
  scores: new Map(),
  facts: null,
  media: demos,
});

const stops = tour.flatMap((entry) =>
  entry.media?.loop
    ? [{ id: entry.id, title: entry.title, loop: entry.media.loop }]
    : [],
);

const [first] = stops;
const [folder] = process.argv.slice(2);
const standIn = stops.some((stop) => stop.loop.standIn);

if (!first) {
  console.error("No featured project has a loop.");
  process.exit(1);
}

if (folder && standIn) {
  console.error("A loop is still a stand-in, so the reel can't be published.");
  process.exit(1);
}

const file = (address: string) =>
  address.startsWith("/") ? join(root, "public", address) : address;

const ffmpeg = (...args: Array<string>) => {
  execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: "inherit" });
};

// A loop shorter than its stretch is used whole, to its last full frame
const stretch = (id: string, src: string) => {
  const duration = Number(
    execFileSync(
      "ffprobe",
      [
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "csv=p=0",
        file(src),
      ],
      { encoding: "utf8" },
    ),
  );

  return Math.min(
    STRETCHES.get(id) ?? STRETCH,
    Math.floor(duration * FPS) / FPS,
  );
};

const openings = stops.map((stop) => ({
  src: stop.loop.src,
  seconds: stretch(stop.id, stop.loop.src),
}));

// The first opening comes round again, so the reel ends on a slide back to it
const parts = [...openings, { src: first.loop.src, seconds: SLIDE }];

const filters = parts.map(
  ({ seconds }, index) =>
    `[${index}:v]trim=0:${seconds},setpts=PTS-STARTPTS,fps=${FPS},scale=${WIDTH}:${HEIGHT}:force_original_aspect_ratio=decrease:flags=lanczos,pad=${WIDTH}:${HEIGHT}:-1:-1:color=0x0b1014,setsar=1,format=yuv420p,settb=AVTB[p${index}]`,
);

const chapters = [{ id: first.id, title: first.title, at: 0 }];
let last = "p0";
let length = stretch(first.id, first.loop.src);

for (const [index, part] of parts.entries()) {
  if (index === 0) {
    continue;
  }

  const offset = length - SLIDE;
  const stop = stops[index];

  filters.push(
    `[${last}][p${index}]xfade=transition=slideleft:duration=${SLIDE}:offset=${offset.toFixed(3)}[x${index}]`,
  );

  if (stop) {
    chapters.push({
      id: stop.id,
      title: stop.title,
      at: Number((offset - SLIDE).toFixed(3)),
    });
  }

  last = `x${index}`;
  length = offset + part.seconds;
}

filters.push(
  `[${last}]trim=${SLIDE}:${length.toFixed(3)},setpts=PTS-STARTPTS[v]`,
);

mkdirSync(out, { recursive: true });

ffmpeg(
  ...parts.flatMap(({ src }) => ["-i", file(src)]),
  "-filter_complex",
  `${filters.join(";")};[v]split[vh][va]`,
  "-map",
  "[vh]",
  "-c:v",
  "libx264",
  "-crf",
  "20",
  "-preset",
  "slow",
  "-movflags",
  "+faststart",
  "-an",
  join(out, "reel.mp4"),
  "-map",
  "[va]",
  "-c:v",
  "libsvtav1",
  "-crf",
  "38",
  "-preset",
  "5",
  "-movflags",
  "+faststart",
  "-an",
  join(out, "reel-av1.mp4"),
);

// The first picture, so the video takes over from it without a jump
ffmpeg(
  "-i",
  join(out, "reel.mp4"),
  "-frames:v",
  "1",
  "-c:v",
  "libwebp",
  "-quality",
  "82",
  join(out, "reel.webp"),
);

const address = (name: string) => {
  if (!folder) {
    return `/preview-media/${name}`;
  }

  const hash = createHash("sha256")
    .update(readFileSync(join(out, name)))
    .digest("hex")
    .slice(0, 12);

  const { name: stem, ext } = parse(name);
  const published = `${stem}-${hash}${ext}`;

  mkdirSync(folder, { recursive: true });
  copyFileSync(join(out, name), join(folder, published));

  return `https://files.timmo.dev/public/demos/timmo.dev/${published}`;
};

const reel = {
  src: address("reel.mp4"),
  av1: address("reel-av1.mp4"),
  poster: address("reel.webp"),
  width: WIDTH,
  height: HEIGHT,
  title: `A short look at ${stops.map((stop) => stop.title).join(", ")}`,
  standIn,
  duration: Number((length - SLIDE).toFixed(3)),
  chapters,
};

writeFileSync(
  join(root, "src/data/reel.json"),
  `${JSON.stringify(reel, null, 2)}\n`,
);

console.log(reel);
