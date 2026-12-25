/**
 * Loads lazy card demos only when they near the viewport, so a page with
 * several demos doesn't fetch and render them all up front: Home Assistant's
 * embed and each card's script (`HaCardDemo` with `lazy`), and each app demo's
 * frame (`AppCardDemo`).
 */

import { queryElements } from "~/scripts/dom";

const LAZY_DEMO_SELECTOR =
  "ha-embed-provider[data-embed-src], iframe[data-demo-src]";

// Start loading a little before the demo scrolls into view.
const ROOT_MARGIN = "400px 0px";

// Each script once per page, however many demos share it. The scripts only
// define custom elements, so their exports aren't needed.
const loadedScripts = new Map<string, Promise<void>>();

function loadScript(src: string): Promise<void> {
  const existing = loadedScripts.get(src);

  if (existing) {
    return existing;
  }

  const loading = import(/* @vite-ignore */ src).then(() => undefined);

  loadedScripts.set(src, loading);

  return loading;
}

// The embed defines the elements the card script builds on, so it goes first.
async function loadDemo(provider: HTMLElement): Promise<void> {
  const { embedSrc, cardSrc } = provider.dataset;

  if (!embedSrc || !cardSrc) {
    return;
  }

  try {
    await loadScript(embedSrc);
    await loadScript(cardSrc);
  } catch (error) {
    console.error("Loading a card demo failed", error);
  }
}

// The address is dropped once used, so a later init doesn't reload the frame.
function loadFrame(frame: HTMLIFrameElement): void {
  const { demoSrc } = frame.dataset;

  if (!demoSrc) {
    return;
  }

  delete frame.dataset.demoSrc;
  frame.src = demoSrc;
}

let observer: IntersectionObserver | undefined;

export function initLazyDemos(): void {
  observer?.disconnect();

  const demos = queryElements(document, LAZY_DEMO_SELECTOR, HTMLElement);

  if (demos.length === 0) {
    return;
  }

  observer = new IntersectionObserver(
    (entries, current) => {
      for (const entry of entries) {
        if (!entry.isIntersecting || !(entry.target instanceof HTMLElement)) {
          continue;
        }

        current.unobserve(entry.target);

        if (entry.target instanceof HTMLIFrameElement) {
          loadFrame(entry.target);
        } else {
          void loadDemo(entry.target);
        }
      }
    },
    { rootMargin: ROOT_MARGIN },
  );

  for (const demo of demos) {
    observer.observe(demo);
  }
}
