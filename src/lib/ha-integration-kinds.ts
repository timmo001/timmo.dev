// ha-integration- is the current scheme, matching ha-card- and ha-dashboard-;
// homeassistant-integration- is kept for older repositories.
const CUSTOM_INTEGRATION_PREFIXES = [
  "ha-integration-",
  "homeassistant-integration-",
] as const;

export const CORE_INTEGRATION_DEFAULT_TAGS = [
  "Contribution",
  "Home Assistant Integration",
] as const;

export const CUSTOM_INTEGRATION_DEFAULT_TAGS = [
  "Home Assistant Integration",
] as const;

function getCustomIntegrationPrefix(repoName: string): string | undefined {
  return CUSTOM_INTEGRATION_PREFIXES.find((prefix) =>
    repoName.startsWith(prefix),
  );
}

export function isCustomIntegrationRepo(repoName: string): boolean {
  return getCustomIntegrationPrefix(repoName) !== undefined;
}

export function stripCustomIntegrationPrefix(repoName: string): string {
  return repoName.slice(getCustomIntegrationPrefix(repoName)?.length ?? 0);
}

export function getCoreDomainFromHref(href: string): string | null {
  try {
    const match = new URL(href).pathname.match(/\/integrations\/([^/]+)\/?$/);

    return match?.[1] ?? null;
  } catch {
    return null;
  }
}

export function getCustomIntegrationRepoFromHref(href: string): string | null {
  try {
    const repoName = new URL(href).pathname.split("/").filter(Boolean).at(-1);

    if (!repoName || !isCustomIntegrationRepo(repoName)) {
      return null;
    }

    return repoName;
  } catch {
    return null;
  }
}

export function titleFromCustomIntegrationRepo(repoName: string): string {
  return stripCustomIntegrationPrefix(repoName)
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
