import type { APIRoute } from "astro";

import { contributions, projects } from "~/data/navigation";
import { getEnv } from "~/env";
import { projectId } from "~/lib/project-list";

export const prerender = false;

const DAY_SECONDS = 24 * 60 * 60;

const CONTENT_TYPES = new Map([
  ["svg", "image/svg+xml"],
  ["png", "image/png"],
]);

// Serves the logo of a project in navigation.ts: the file in its own repository,
// so a new logo shows up within a day, or the address given there. Only listed
// ids are fetched.
export const GET: APIRoute = async ({ params }) => {
  const item = [...projects, ...contributions].find(
    (entry) => entry.logo && projectId(entry) === params.id,
  );

  if (!item?.logo) {
    return new Response("Not found", {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const address = item.logo.startsWith("https://")
    ? item.logo
    : `https://raw.githubusercontent.com/${getEnv().GITHUB_USERNAME}/${params.id}/HEAD/${item.logo}`;

  const response = await fetch(address);

  if (!response.ok) {
    console.error(`Fetching ${address} failed with ${response.status}`);
    // An unread body keeps its connection open
    await response.body?.cancel();

    return new Response("Bad gateway", {
      status: 502,
      headers: { "Cache-Control": "no-store" },
    });
  }

  return new Response(await response.arrayBuffer(), {
    headers: {
      "Content-Type":
        CONTENT_TYPES.get(item.logo.split(".").pop() ?? "") ?? "image/png",
      "Cache-Control": `public, max-age=${DAY_SECONDS}, s-maxage=${DAY_SECONDS}, stale-while-revalidate=${DAY_SECONDS}`,
      // An SVG opened by its own address can't run anything
      "Content-Security-Policy":
        "default-src 'none'; style-src 'unsafe-inline'",
      "X-Content-Type-Options": "nosniff",
    },
  });
};
