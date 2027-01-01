// Fails, naming each, while anything on the site isn't ready to go live: a
// featured project without a real clip, media that isn't on files.timmo.dev, or
// a "beta" label whose release is out. Not part of CI.
// aube run check:live
import { betaReleases } from "~/data/betas";
import { projects } from "~/data/navigation";
import reel from "~/data/reel.json";
import { demos } from "~/lib/demos";
import { buildProjectList } from "~/lib/project-list";
import { readyProblems } from "~/lib/ready-check";

// From where GitHub's "latest release" page redirects to, which needs no token
// and isn't rate limited as the API is
async function latestHomeAssistant(): Promise<string | undefined> {
  try {
    const response = await fetch(
      "https://github.com/home-assistant/core/releases/latest",
      { redirect: "manual" },
    );

    return response.headers.get("location")?.split("/releases/tag/")[1];
  } catch (error) {
    console.warn("GitHub unreachable.", error);

    return undefined;
  }
}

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
  betas: betaReleases,
  haRelease: await latestHomeAssistant(),
});

if (problems.length > 0) {
  console.error(`Not ready to go live:\n${problems.join("\n")}`);
  process.exit(1);
}

console.log("Ready to go live.");
