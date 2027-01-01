// Cuts the home page's reel and its chapter times from the featured projects'
// loops: the opening of each, one sliding into the next. Run it after changing
// what's featured or one of their loops. Needs ffmpeg.
// bun scripts/make-reel.ts
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { projects } from "~/data/navigation";
import { demos } from "~/lib/demos";
import { buildProjectList } from "~/lib/project-list";

const STRETCH = 2.5;
const SLIDE = 0.3;
const WIDTH = 1280;
const HEIGHT = 720;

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

if (!first) {
  console.error("No featured project has a loop.");
  process.exit(1);
}

const file = (address: string) =>
  address.startsWith("/") ? join(root, "public", address) : address;

const ffmpeg = (...args: Array<string>) => {
  execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: "inherit" });
};

// The first opening comes round again, so the reel ends on a slide back to it
const parts = [
  ...stops.map((stop) => ({ src: stop.loop.src, seconds: STRETCH })),
  { src: first.loop.src, seconds: SLIDE },
];

const filters = parts.map(
  ({ seconds }, index) =>
    `[${index}:v]trim=0:${seconds},setpts=PTS-STARTPTS,fps=24,scale=${WIDTH}:${HEIGHT}:force_original_aspect_ratio=decrease,pad=${WIDTH}:${HEIGHT}:-1:-1:color=0x0b1014,setsar=1,format=yuv420p,settb=AVTB[p${index}]`,
);

const chapters = [{ id: first.id, title: first.title, at: 0 }];
let last = "p0";
let length = STRETCH;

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
  filters.join(";"),
  "-map",
  "[v]",
  "-c:v",
  "libx264",
  "-crf",
  "26",
  "-preset",
  "slow",
  "-movflags",
  "+faststart",
  "-an",
  join(out, "reel.mp4"),
);

ffmpeg(
  "-ss",
  "0.4",
  "-i",
  join(out, "reel.mp4"),
  "-frames:v",
  "1",
  "-q:v",
  "4",
  join(out, "reel.jpg"),
);

const reel = {
  src: "/preview-media/reel.mp4",
  poster: "/preview-media/reel.jpg",
  width: WIDTH,
  height: HEIGHT,
  title: `A short look at ${stops.map((stop) => stop.title).join(", ")}`,
  standIn: stops.some((stop) => stop.loop.standIn),
  duration: Number((length - SLIDE).toFixed(3)),
  chapters,
};

writeFileSync(
  join(root, "src/data/reel.json"),
  `${JSON.stringify(reel, null, 2)}\n`,
);

console.log(reel);
