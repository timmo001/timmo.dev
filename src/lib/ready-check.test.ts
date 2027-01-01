import assert from "node:assert/strict";
import { test } from "node:test";

import { readyProblems, type ReadyInput } from "~/lib/ready-check";

const published = (name: string) =>
  `https://files.timmo.dev/public/demos/repo/${name}`;

const video = {
  src: published("clip.mp4"),
  poster: published("clip.webp"),
  width: 16,
  height: 9,
  title: "Clip",
};

const ready: ReadyInput = {
  featured: ["one"],
  media: { one: { loop: video, music: { src: published("one.opus") } } },
  reel: video,
  betas: ["2027.1"],
  haRelease: "2026.12.4",
};

void test("passes with published clips and a beta still to come", () => {
  assert.deepEqual(readyProblems(ready), []);
});

void test("names each thing that isn't ready", () => {
  const problems = readyProblems({
    ...ready,
    featured: ["one", "two"],
    media: {
      one: {
        loop: { ...video, standIn: true },
        clips: [
          {
            ...video,
            id: "more",
            tall: { ...video, poster: "/preview-media/tall.jpg" },
          },
        ],
        music: { src: published("../../private/one.opus") },
      },
    },
    haRelease: "2027.1.0",
  });

  assert.equal(problems.length, 5);
  assert.match(problems[0] ?? "", /^two: featured with no clip/);
  assert.match(problems[1] ?? "", /^one loop: a stand-in/);
  assert.match(
    problems[2] ?? "",
    /^one clip more: not under .*\/preview-media\/tall\.jpg/,
  );
  assert.match(problems[3] ?? "", /^one music: /);
  assert.match(problems[4] ?? "", /^beta 2027\.1: the release is out/);
});

void test("fails when it can't tell whether a beta is out", () => {
  const problems = readyProblems({ ...ready, haRelease: undefined });

  assert.match(problems[0] ?? "", /^beta labels: couldn't read/);
});
