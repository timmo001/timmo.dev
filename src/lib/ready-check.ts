// What still stands between the site and going live, for scripts/check-live.ts
import { type DemoVideo, type ProjectMedia } from "~/lib/demos";
import { isReleaseOut } from "~/lib/releases";

const MEDIA_BASE = "https://files.timmo.dev/public/demos/";

export type ReadyInput = {
  // The featured projects' ids
  featured: Array<string>;
  media: Record<string, ProjectMedia>;
  reel: DemoVideo;
  betas: Array<string>;
  // Home Assistant's newest release, where it could be read
  haRelease?: string;
};

type Item = { name: string; standIn?: boolean; addresses: Array<string> };

function videoItem(name: string, video: DemoVideo): Item {
  return {
    name,
    standIn: video.standIn,
    addresses: [
      video.src,
      video.av1,
      video.poster,
      video.captions,
      video.tall?.src,
      video.tall?.av1,
      video.tall?.poster,
    ].filter((address) => address !== undefined),
  };
}

function mediaItems(id: string, media: ProjectMedia): Array<Item> {
  const items = (media.clips ?? []).map((clip) =>
    videoItem(`${id} clip ${clip.id}`, clip),
  );

  if (media.loop) {
    items.unshift(videoItem(`${id} loop`, media.loop));
  }

  if (media.music) {
    const { src, fallback, standIn } = media.music;

    items.push({
      name: `${id} music`,
      standIn,
      addresses: [src, fallback].filter((address) => address !== undefined),
    });
  }

  return items;
}

const isPublished = (address: string) =>
  URL.canParse(address) && new URL(address).href.startsWith(MEDIA_BASE);

// One line for each thing that isn't ready
export function readyProblems(input: ReadyInput): Array<string> {
  const problems = input.featured.flatMap((id) =>
    input.media[id]?.loop ? [] : [`${id}: featured with no clip`],
  );

  const items = [
    ...Object.entries(input.media).flatMap(([id, media]) =>
      mediaItems(id, media),
    ),
    videoItem("reel", input.reel),
  ];

  for (const { name, standIn, addresses } of items) {
    const elsewhere = addresses.filter((address) => !isPublished(address));

    const reasons = [
      ...(standIn ? ["a stand-in"] : []),
      ...(elsewhere.length > 0
        ? [`not under ${MEDIA_BASE}: ${elsewhere.join(", ")}`]
        : []),
    ];

    if (reasons.length > 0) {
      problems.push(`${name}: ${reasons.join("; ")}`);
    }
  }

  if (!input.haRelease && input.betas.length > 0) {
    problems.push(
      "beta labels: couldn't read Home Assistant's newest release to check them",
    );
  }

  for (const beta of input.betas) {
    if (isReleaseOut(beta, input.haRelease)) {
      problems.push(
        `beta ${beta}: the release is out (${input.haRelease}), so remove its labels`,
      );
    }
  }

  return problems;
}
