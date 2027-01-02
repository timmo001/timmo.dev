import { contributions, projects } from "~/data/navigation";
import { getEnv } from "~/env";
import { demos } from "~/lib/demos";
import { buildHaProjectBlock, isHaProjectNavItem } from "~/lib/ha-projects";
import { buildIntegrationBlock } from "~/lib/ha-integrations";
import {
  buildProjectList,
  type ProjectList,
  repoName,
} from "~/lib/project-list";
import {
  PROJECTS_CACHE_TTL_SECONDS,
  PROJECTS_STALE_SECONDS,
} from "~/lib/stats-cache";
import { getCurrentActivity } from "~/server/github";
import { fetchHaIntegrationsFromGitHub } from "~/server/ha-integrations";
import { fetchHaProjectData, toHaProjects } from "~/server/ha-projects";
import { lastGood } from "~/server/last-good";
import { fetchProjectFacts } from "~/server/project-facts";

const isHomeAssistantContribution = (item: {
  href: string;
  githubHref?: string;
}) =>
  (item.githubHref ?? item.href).startsWith(
    "https://github.com/home-assistant/",
  );

// The repositories whose last change and release are shown
const shownRepos = [...projects, ...contributions].flatMap((item) =>
  item.show === "featured" || item.show === "strip"
    ? [item.githubHref ?? item.href, ...(item.includes ?? [])].flatMap(
        (address) => repoName(address) ?? [],
      )
    : [],
);

// Uses GitHub's last good answers. Only where there's none yet does it wait, at
// most `timeoutMs`, then fills the gaps from the committed list. `synced` is
// false when anything is missing.
export async function getProjectList({
  timeoutMs,
}: {
  timeoutMs: number;
}): Promise<ProjectList & { synced: boolean; cacheControl: string }> {
  const username = getEnv().GITHUB_USERNAME;

  const answers = await Promise.all([
    lastGood(
      `ha-projects ${username}`,
      () => fetchHaProjectData({ fresh: true }),
      timeoutMs,
    ),
    lastGood(
      `integrations ${username}`,
      async () => {
        const result = await fetchHaIntegrationsFromGitHub({ fresh: true });

        // Half an answer would drop integrations from a stored whole one
        return result?.coreSynced && result.customSynced
          ? result.integrations
          : null;
      },
      timeoutMs,
    ),
    // Maps are stored as their entries, as JSON can't hold them
    lastGood(
      `scores ${username}`,
      async () => [
        ...(await getCurrentActivity(username, { fresh: true })).scores,
      ],
      timeoutMs,
    ),
    lastGood(
      `facts ${username} ${shownRepos.join(" ")}`,
      async () => {
        const facts = await fetchProjectFacts(shownRepos);

        return facts && { ...facts, repos: [...facts.repos] };
      },
      timeoutMs,
    ),
  ]);

  const [haData, integrations, scores, facts] = [
    answers[0].value,
    answers[1].value,
    answers[2].value,
    answers[3].value,
  ];

  const haProjects = haData && (await toHaProjects(haData));
  const synced = answers.every((answer) => answer.value !== null);
  const old = answers.some((answer) => answer.old);

  const list = buildProjectList({
    projects: projects.filter((item) => !isHaProjectNavItem(item)),
    haProjects: buildHaProjectBlock(
      projects.filter(isHaProjectNavItem),
      haProjects ?? [],
    ),
    contributions: contributions.filter(isHomeAssistantContribution),
    integrations: buildIntegrationBlock(
      contributions.filter((item) => !isHomeAssistantContribution(item)),
      integrations ?? [],
    ),
    scores: new Map(scores ?? []),
    facts: facts && { ...facts, repos: new Map(facts.repos) },
    media: demos,
  });

  // A page with gaps, or with old answers, is cached only briefly
  const maxAge = synced && !old ? PROJECTS_CACHE_TTL_SECONDS : 60;

  return {
    ...list,
    synced,
    cacheControl: synced
      ? `public, s-maxage=${maxAge}, stale-while-revalidate=${PROJECTS_STALE_SECONDS}`
      : `public, s-maxage=${maxAge}`,
  };
}
