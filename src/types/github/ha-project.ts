import { type HaProjectDemo } from "~/lib/ha-project-demo";

export type GitHubHaProject = {
  name: string;
  description: string | null;
  url: string;
  isArchived: boolean;
  demo: HaProjectDemo | null;
};

export type HaProjectsQueryResult = {
  user: {
    repositories: {
      nodes: Array<{
        name: string;
        description: string | null;
        url: string;
        isArchived: boolean;
        latestRelease: {
          tagName: string;
          releaseAssets: {
            totalCount: number;
            nodes: Array<{
              name: string;
              downloadUrl: string;
            }>;
          };
        } | null;
      }>;
    };
  };
};

export type HaProjectDemoFilesQueryResult = Record<
  string,
  { object: { text?: string | null } | null } | null
>;
