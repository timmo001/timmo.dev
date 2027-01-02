// Types and access for src/data/demos.json: each project's clips and music.
// Video fields are named as in Groundwork's demo manifest.
import data from "~/data/demos.json";

export type DemoCut = {
  src: string;
  // AV1 cut, used where the browser can play it; src stays the H.264 fallback
  av1?: string;
  poster: string;
  width: number;
  height: number;
};

export type DemoVideo = DemoCut & {
  // What it is, such as "System Bridge in use" or a further clip's heading
  title: string;
  // One sentence beside a further clip
  text?: string;
  // What happens in it, for people who can't see it
  transcript?: string;
  captions?: string;
  // A narrower cut for phones, with words of its own where it shows something
  // else
  tall?: DemoCut & { title?: string; transcript?: string };
  // A short caption beside the clip where it needs one, such as "Made-up cameras"
  note?: string;
  // Temporary, until the real clip is approved
  standIn?: boolean;
};

export type DemoClip = DemoVideo & { id: string };

export type DemoMusic = {
  // Ogg Opus, with AAC for browsers that can't decode it
  src: string;
  fallback?: string;
  standIn?: boolean;
};

export type ProjectMedia = {
  // Silent, for cards, the reel and the tour
  loop?: DemoVideo;
  // For the project's own page, the main one first
  clips?: Array<DemoClip>;
  music?: DemoMusic;
};

export const demos: Record<string, ProjectMedia> = data;

// The project page's main clip
export function mainClip(
  media: ProjectMedia | undefined,
): DemoVideo | undefined {
  return media?.clips?.[0] ?? media?.loop;
}
