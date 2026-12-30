export type HaProjectKind = "dashboard" | "card" | "cardFeature";

const KIND_PREFIX: Record<HaProjectKind, string> = {
  dashboard: "ha-dashboard-",
  card: "ha-card-",
  cardFeature: "ha-card-feature-",
};

export const HA_PROJECT_DEFAULT_TAGS: Record<HaProjectKind, Array<string>> = {
  dashboard: ["Marketplace", "Home Assistant Dashboard"],
  card: ["Marketplace", "Home Assistant Card"],
  cardFeature: ["Marketplace", "Home Assistant Card Feature"],
};

export function getHaProjectKind(repoName: string): HaProjectKind | null {
  if (repoName.startsWith(KIND_PREFIX.dashboard)) {
    return "dashboard";
  }

  if (repoName.startsWith(KIND_PREFIX.cardFeature)) {
    return "cardFeature";
  }

  if (repoName.startsWith(KIND_PREFIX.card)) {
    return "card";
  }

  return null;
}

export function getRepoNameFromHref(href: string): string | null {
  try {
    const { pathname } = new URL(href);
    const repoName = pathname.split("/").filter(Boolean).at(-1);

    if (!repoName || getHaProjectKind(repoName) === null) {
      return null;
    }

    return repoName;
  } catch {
    return null;
  }
}

export function titleFromHaRepoName(
  repoName: string,
  kind: HaProjectKind,
): string {
  const prefix = KIND_PREFIX[kind];

  return repoName
    .slice(prefix.length)
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
