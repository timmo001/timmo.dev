// When each repository the home page shows last changed and its newest
// release, and Home Assistant's newest release. Asked for by name, as one query
// for those is far quicker than listing every repository.
import { Octokit } from "octokit";

import { getEnv } from "~/env";
import {
  type GitHubFacts,
  type Release,
  type RepoFacts,
} from "~/lib/project-list";

type RepoNode = {
  name?: string;
  pushedAt?: string;
  latestRelease: {
    tagName: string;
    publishedAt: string;
    url: string;
  } | null;
} | null;

type FactsQueryResult = Record<string, RepoNode>;

const FIELDS = "name pushedAt latestRelease { tagName publishedAt url }";

function toRelease(node: RepoNode | undefined): Release | undefined {
  const release = node?.latestRelease;

  return release
    ? {
        version: release.tagName,
        publishedAt: release.publishedAt,
        url: release.url,
      }
    : undefined;
}

export async function fetchProjectFacts(
  names: Array<string>,
): Promise<GitHubFacts | null> {
  const {
    GITHUB_TOKEN: token,
    GITHUB_USERNAME: username,
    GITHUB_API_URL: apiUrl,
  } = getEnv();

  if (!token) {
    return null;
  }

  const query = `query ($owner: String!, ${names.map((_, index) => `$name${index}: String!`).join(", ")}) {
    homeAssistant: repository(owner: "home-assistant", name: "core") { ${FIELDS} }
    ${names.map((_, index) => `repo${index}: repository(owner: $owner, name: $name${index}) { ${FIELDS} }`).join("\n")}
  }`;

  try {
    const octokit = new Octokit({
      auth: token,
      baseUrl: apiUrl,
      // A visitor may be waiting, so an error fails at once
      retry: { enabled: false },
      throttle: { enabled: false },
    });

    const result = await octokit.graphql<FactsQueryResult>(
      query,
      Object.fromEntries<string>([
        ["owner", username],
        ...names.map((name, index) => [`name${index}`, name] as const),
      ]),
    );

    const repos = new Map<string, RepoFacts>(
      names.flatMap((name, index) => {
        const node = result[`repo${index}`];

        return node?.pushedAt
          ? [[name, { updatedAt: node.pushedAt, release: toRelease(node) }]]
          : [];
      }),
    );

    return { repos, haRelease: toRelease(result.homeAssistant) };
  } catch (error) {
    console.warn("GitHub releases unavailable.", error);

    return null;
  }
}
