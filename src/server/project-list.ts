import { waitUntil } from "cloudflare:workers";

import { contributions, projects } from "~/data/navigation";
import { getEnv } from "~/env";
import { demos } from "~/lib/demos";
import { buildHaProjectBlock, isHaProjectNavItem } from "~/lib/ha-projects";
import { buildIntegrationBlock } from "~/lib/ha-integrations";
import { buildProjectList, type ProjectList } from "~/lib/project-list";
import {
  PROJECTS_CACHE_TTL_SECONDS,
  PROJECTS_STALE_SECONDS,
} from "~/lib/stats-cache";
import { getCurrentActivity } from "~/server/github";
import { fetchHaIntegrationsFromGitHub } from "~/server/ha-integrations";
import { fetchHaProjectsFromGitHub } from "~/server/ha-projects";
import { fetchProjectFacts } from "~/server/project-facts";

async function orNull<T>(request: Promise<T | null>): Promise<T | null> {
  try {
    return await request;
  } catch (error) {
    console.warn("GitHub unavailable.", error);

    return null;
  }
}

// What GitHub gave, or null once it's too late or it failed. A late answer
// still finishes, to fill the cache for the next request.
function within<T>(
  request: Promise<T | null>,
  timeoutMs: number | undefined,
): Promise<T | null> {
  const answer = orNull(request);

  if (timeoutMs === undefined) {
    return answer;
  }

  waitUntil(answer);

  return Promise.race([
    answer,
    new Promise<null>((resolve) => {
      setTimeout(() => resolve(null), timeoutMs);
    }),
  ]);
}

const isHomeAssistantContribution = (item: {
  href: string;
  githubHref?: string;
}) =>
  (item.githubHref ?? item.href).startsWith(
    "https://github.com/home-assistant/",
  );

// The repositories whose last change and release are shown
const shownRepos = [...projects, ...contributions].flatMap((item) => {
  const repo = (item.githubHref ?? item.href).match(
    /github\.com\/timmo001\/([^/]+)/,
  )?.[1];

  return repo && (item.show === "featured" || item.show === "strip")
    ? [repo]
    : [];
});

// With `timeoutMs`, waits at most that long for GitHub and fills the gaps from
// the committed list. `synced` is false when anything is missing.
export async function getProjectList({
  timeoutMs,
}: { timeoutMs?: number } = {}): Promise<
  ProjectList & { synced: boolean; cacheControl: string }
> {
  const [haProjects, integrations, activity, facts] = await Promise.all([
    within(fetchHaProjectsFromGitHub(), timeoutMs),
    within(fetchHaIntegrationsFromGitHub(), timeoutMs),
    within(getCurrentActivity(getEnv().GITHUB_USERNAME), timeoutMs),
    within(fetchProjectFacts(shownRepos), timeoutMs),
  ]);

  const synced = Boolean(haProjects && integrations && activity && facts);

  const list = buildProjectList({
    projects: projects.filter((item) => !isHaProjectNavItem(item)),
    haProjects: buildHaProjectBlock(
      projects.filter(isHaProjectNavItem),
      haProjects ?? [],
    ),
    contributions: contributions.filter(isHomeAssistantContribution),
    integrations: buildIntegrationBlock(
      contributions.filter((item) => !isHomeAssistantContribution(item)),
      integrations?.integrations ?? [],
    ),
    scores: activity?.scores ?? new Map<string, number>(),
    facts,
    media: demos,
  });

  return {
    ...list,
    synced,
    // A page with gaps is cached only briefly, so GitHub is asked again soon
    cacheControl: synced
      ? `public, s-maxage=${PROJECTS_CACHE_TTL_SECONDS}, stale-while-revalidate=${PROJECTS_STALE_SECONDS}`
      : "public, s-maxage=60",
  };
}
