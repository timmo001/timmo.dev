// The one list of projects for the home page, Projects and project pages:
// navigation.ts merged with what GitHub finds. `getProjectList` in
// ~/server/project-list gathers the input.
import {
  homeOrder,
  mainContribution,
  type NavItem,
  type ProjectGroup,
  type ProjectShow,
} from "~/data/navigation";
import { orderByActivity } from "~/lib/activity-order";
import { type ProjectMedia } from "~/lib/demos";

export type Release = {
  version: string;
  publishedAt: string;
  url: string;
};

export type RepoFacts = {
  updatedAt: string;
  release?: Release;
};

export type GitHubFacts = {
  // By repository name
  repos: Map<string, RepoFacts>;
  // Home Assistant's newest release
  haRelease?: Release;
};

export type ProjectSection =
  | "main"
  | "projects"
  | "contributions"
  | "home-assistant"
  | "marketplace"
  | "integrations";

export type ProjectEntry = Omit<NavItem, "line" | "show" | "group"> & {
  // The repository name, `ha-<domain>` for a Home Assistant integration, or
  // `home-assistant` for the main contribution
  id: string;
  line: string;
  show: ProjectShow;
  group: ProjectGroup;
  section: ProjectSection;
  archived: boolean;
  // Activity score, for `orderByActivity`
  score: number;
  // The address to load its logo from
  logo?: string;
  media?: ProjectMedia;
  // Its page on this site, or the home page section for the main contribution
  page?: string;
  // Set for Core integrations, which ship with Home Assistant
  haDomain?: string;
  // For featured and strip items: when the repository last changed and its
  // newest release
  updatedAt?: string;
  release?: Release;
};

export type ProjectList = {
  // Everything, archived included: by section, each by activity, with
  // integrations in their own order
  all: Array<ProjectEntry>;
  // The large cards, in order
  featured: Array<ProjectEntry>;
  // Featured ones with a clip: the tour and the reel
  tour: Array<ProjectEntry>;
  // The logo strip, in order. Core integrations have `haDomain`
  strip: Array<ProjectEntry>;
  // "More projects", archived ones included and marked
  listed: Array<ProjectEntry>;
  haRelease?: Release;
};

export type ProjectListInput = {
  // navigation.ts's projects other than Home Assistant cards and dashboards
  projects: Array<NavItem>;
  // Cards and dashboards, merged with GitHub
  haProjects: Array<NavItem>;
  // Contributions to Home Assistant's own repositories
  contributions: Array<NavItem>;
  // Integrations, merged with GitHub
  integrations: Array<NavItem>;
  // Activity scores by repository address
  scores: Map<string, number>;
  facts: GitHubFacts | null;
  media: Record<string, ProjectMedia>;
};

function getCoreDomain(item: NavItem): string | undefined {
  return item.href.match(/home-assistant\.io\/integrations\/([^/]+)/)?.[1];
}

export function projectId(item: NavItem): string {
  const domain = getCoreDomain(item);

  if (domain) {
    return `ha-${domain}`;
  }

  const address = item.githubHref ?? item.href;
  const match = address.match(/github\.com\/([^/]+)\/([^/]+)/);

  if (match) {
    const [, owner, repo = ""] = match;

    return owner === "home-assistant" ? `home-assistant-${repo}` : repo;
  }

  return item.title.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-");
}

// The name of one of Timmo's repositories, from its address
export function repoName(address: string): string | undefined {
  return address.match(/github\.com\/timmo001\/([^/]+)/)?.[1];
}

function isArchived(item: NavItem) {
  return item.tags?.includes("Archive") ?? false;
}

export function buildProjectList(input: ProjectListInput): ProjectList {
  const seen = new Set<string>();

  const items = [
    ...input.projects,
    ...input.haProjects,
    ...input.contributions,
    ...input.integrations,
  ];

  // Repositories another entry already covers aren't listed by themselves
  const included = new Set(items.flatMap((item) => item.includes ?? []));

  const toEntry = (
    item: NavItem,
    section: ProjectSection,
    id = projectId(item),
  ): ProjectEntry => {
    const show = item.show ?? "listed";
    const isHa = section !== "projects";
    const isIntegration = section === "integrations";

    // The entry's own repository and any it also covers count together
    const addresses = [item.githubHref ?? item.href, ...(item.includes ?? [])];

    // A live demo of one it covers shows on this entry
    const covered = items.filter((other) =>
      item.includes?.includes(other.githubHref ?? other.href),
    );

    const demo = item.demo ?? covered.find((other) => other.demo)?.demo;

    const appDemo =
      item.appDemo ?? covered.find((other) => other.appDemo)?.appDemo;

    const facts = [
      input.facts?.repos.get(repoName(item.githubHref ?? item.href) ?? id),
      ...(item.includes ?? []).map((address) =>
        input.facts?.repos.get(repoName(address) ?? ""),
      ),
    ].filter((entry) => entry !== undefined);

    return {
      ...item,
      ...(demo && { demo }),
      ...(appDemo && { appDemo }),
      id,
      line: item.line ?? item.description,
      show,
      group: item.group ?? (isHa ? "home" : "libs"),
      section,
      archived: isArchived(item),
      score: addresses.reduce(
        (total, address) => total + (input.scores.get(address) ?? 0),
        0,
      ),
      logo: item.logo ? `/logos/${id}` : undefined,
      media: input.media[id],
      page:
        section === "main"
          ? "/#contributions"
          : show === "featured"
            ? `/projects/${id}`
            : undefined,
      haDomain: isIntegration ? getCoreDomain(item) : undefined,
      updatedAt: facts
        .map((entry) => entry.updatedAt)
        .toSorted()
        .at(-1),
      release: facts
        .flatMap((entry) => entry.release ?? [])
        .toSorted((left, right) =>
          left.publishedAt.localeCompare(right.publishedAt),
        )
        .at(-1),
    };
  };

  // Each address is listed once, in the first section that has it
  const toSection = (items: Array<NavItem>, section: ProjectSection) =>
    items.flatMap((item) => {
      if (seen.has(item.href) || included.has(item.githubHref ?? item.href)) {
        return [];
      }

      seen.add(item.href);

      return [toEntry(item, section)];
    });

  const byActivity = (entries: Array<ProjectEntry>) =>
    orderByActivity(
      entries,
      (entry) => entry.score,
      (entry) => entry.title,
    );

  const main = toEntry(mainContribution, "main", "home-assistant");
  const contributions = toSection(input.contributions, "contributions");
  const isForHomeAssistant = (item: NavItem) => item.forHomeAssistant ?? false;

  const haProjects = toSection(
    [...input.projects.filter(isForHomeAssistant), ...input.haProjects],
    "home-assistant",
  );

  const integrations = toSection(input.integrations, "integrations");
  const projects = toSection(input.projects, "projects");

  const all = [
    main,
    ...byActivity(projects),
    ...byActivity(contributions),
    ...byActivity(
      haProjects.map((entry): ProjectEntry =>
        entry.tags?.includes("Marketplace")
          ? { ...entry, section: "marketplace" }
          : entry,
      ),
    ),
    ...integrations,
  ];

  const inHomeOrder = (show: ProjectShow) => {
    const place = (entry: ProjectEntry) => {
      const index = homeOrder.indexOf(entry.id);

      return index === -1 ? homeOrder.length : index;
    };

    return all
      .filter((entry) => entry.show === show && !entry.archived)
      .toSorted((left, right) => place(left) - place(right));
  };

  const featured = inHomeOrder("featured");

  return {
    all,
    featured,
    tour: featured.filter((entry) => entry.media?.loop),
    strip: inHomeOrder("strip").filter((entry) => entry.logo),
    listed: all.filter(
      (entry) => entry.show === "listed" && entry.section !== "contributions",
    ),
    haRelease: input.facts?.haRelease,
  };
}

// The project page after this one, going round
export function nextProject(
  list: ProjectList,
  id: string,
): ProjectEntry | undefined {
  const pages = list.featured.filter((entry) =>
    entry.page?.startsWith("/projects/"),
  );

  return pages[
    (pages.findIndex((entry) => entry.id === id) + 1) % pages.length
  ];
}
