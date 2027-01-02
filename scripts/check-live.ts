// Fails, naming each, while anything on the site isn't ready to go live: a
// featured project without a real clip, or media that isn't on files.timmo.dev.
// Not part of CI.
// aube run check:live
import { projects } from "~/data/navigation";
import reel from "~/data/reel.json";
import { demos } from "~/lib/demos";
import { buildProjectList } from "~/lib/project-list";
import { readyProblems } from "~/lib/ready-check";

const { featured } = buildProjectList({
  projects,
  haProjects: [],
  contributions: [],
  integrations: [],
  scores: new Map(),
  facts: null,
  media: demos,
});

const problems = readyProblems({
  featured: featured.map((entry) => entry.id),
  media: demos,
  reel,
});

if (problems.length > 0) {
  console.error(`Not ready to go live:\n${problems.join("\n")}`);
  process.exit(1);
}

console.log("Ready to go live.");
