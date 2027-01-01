import { projects as staticProjects, type NavItem } from "~/data/navigation";
import { type HaProjectDemo } from "~/lib/ha-project-demo";
import {
  getHaProjectKind,
  getRepoNameFromHref,
  HA_PROJECT_DEFAULT_TAGS,
  titleFromHaRepoName,
  type HaProjectKind,
} from "~/lib/ha-project-kinds";
import { fetchHaProjectsFromGitHub } from "~/server/ha-projects";
import { type GitHubHaProject } from "~/types/github/ha-project";

const DEFAULT_HA_STACK = ["TypeScript", "Lit"] as const;

export function isHaProjectNavItem(item: NavItem): boolean {
  return getRepoNameFromHref(item.href) !== null;
}

function mergeHaProject(
  repoName: string,
  kind: HaProjectKind,
  staticItem: NavItem | undefined,
  githubItem: GitHubHaProject | undefined,
): NavItem {
  const href =
    staticItem?.href ??
    githubItem?.url ??
    `https://github.com/timmo001/${repoName}`;

  const description =
    staticItem?.description?.trim() ||
    githubItem?.description?.trim() ||
    "";

  return {
    ...staticItem,
    title: staticItem?.title ?? titleFromHaRepoName(repoName, kind),
    href,
    description,
    tags: staticItem?.tags ?? HA_PROJECT_DEFAULT_TAGS[kind],
    stack: staticItem?.stack ?? [...DEFAULT_HA_STACK],
    demo: githubItem?.demo ?? undefined,
  };
}

export function buildHaProjectBlock(
  haStatic: Array<NavItem>,
  githubProjects: Array<GitHubHaProject>,
): Array<NavItem> {
  const staticByRepo = new Map<string, NavItem>();

  for (const item of haStatic) {
    const repoName = getRepoNameFromHref(item.href);

    if (repoName) {
      staticByRepo.set(repoName, item);
    }
  }

  const githubByRepo = new Map(
    githubProjects.map((project) => [project.name, project]),
  );

  const repoNames = new Set([...staticByRepo.keys(), ...githubByRepo.keys()]);

  const items: Array<NavItem> = [];

  for (const repoName of repoNames) {
    const kind = getHaProjectKind(repoName);

    if (!kind) {
      continue;
    }

    const githubItem = githubByRepo.get(repoName);

    if (githubItem?.isArchived && !staticByRepo.has(repoName)) {
      continue;
    }

    items.push(
      mergeHaProject(repoName, kind, staticByRepo.get(repoName), githubItem),
    );
  }

  return items;
}

export async function getHaProjectDemos(): Promise<
  Array<{ repoName: string; item: NavItem; demo: HaProjectDemo }>
> {
  const { haProjects } = await mergeProjectsWithHaGitHub(staticProjects);

  return haProjects.flatMap((item) => {
    const repoName = getRepoNameFromHref(item.href);

    return repoName && item.demo ? [{ repoName, item, demo: item.demo }] : [];
  });
}

export async function mergeProjectsWithHaGitHub(
  staticProjects: Array<NavItem>,
): Promise<{
  projects: Array<NavItem>;
  haProjects: Array<NavItem>;
  haGitHubSynced: boolean;
}> {
  const haStatic = staticProjects.filter(isHaProjectNavItem);
  const projects = staticProjects.filter((item) => !isHaProjectNavItem(item));

  const githubProjects = await fetchHaProjectsFromGitHub();
  const haBlock = buildHaProjectBlock(haStatic, githubProjects ?? []);

  return {
    projects,
    haProjects: haBlock,
    haGitHubSynced: githubProjects !== null,
  };
}
