/**
 * The picture of a camera in a Home Assistant project demo. Home Assistant's
 * embed asks this site for `/api/camera_proxy/<entity>`, as its mocked
 * backend has no camera behind it, so this redirects to the `entity_picture`
 * the demo's `demo.yaml` gives that camera.
 *
 * @module
 */
import type { APIRoute } from "astro";
import { z } from "zod";

import { PROJECTS_CACHE_TTL_SECONDS } from "~/lib/stats-cache";
import { fetchHaProjectsFromGitHub } from "~/server/ha-projects";

export const prerender = false;

const CAMERA_ENTITY_ID = /^camera\.[a-z0-9_]+$/;

// Only an https picture, so the redirect can't send anyone elsewhere
const cameraSchema = z.object({
  entity_id: z.string(),
  attributes: z.object({
    entity_picture: z.url({ protocol: /^https$/ }),
  }),
});

const notFound = () =>
  new Response("Not found", {
    status: 404,
    headers: { "Cache-Control": "no-store" },
  });

export const GET: APIRoute = async ({ params }) => {
  // The mocked backend signs the path without a `?token=`, so the size the
  // frontend asks for follows the entity as `&width=…&height=…`
  const entity = params.entity?.split("&", 1)[0];

  if (!entity || !CAMERA_ENTITY_ID.test(entity)) {
    return notFound();
  }

  const projects = await fetchHaProjectsFromGitHub();

  // The first demo with this camera and a picture for it
  const picture = projects
    ?.flatMap((project) => project.demo?.entities ?? [])
    .map((demoEntity) => cameraSchema.safeParse(demoEntity))
    .find((result) => result.success && result.data.entity_id === entity)
    ?.data?.attributes.entity_picture;

  if (!picture) {
    return notFound();
  }

  return new Response(null, {
    status: 302,
    headers: {
      Location: picture,
      "Cache-Control": `public, s-maxage=${PROJECTS_CACHE_TTL_SECONDS}, stale-while-revalidate=${PROJECTS_CACHE_TTL_SECONDS}`,
    },
  });
};
