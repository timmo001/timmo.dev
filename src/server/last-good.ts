// GitHub's last good answers, kept for a day in the Cache API so any isolate can
// render real data at once. Each data center keeps its own.
import { waitUntil } from "cloudflare:workers";

import {
  PROJECTS_CACHE_TTL_MS,
  PROJECTS_STALE_SECONDS,
} from "~/lib/stats-cache";

type Stored<T> = { askedAt: number; value: T };

// The stored answer, or else what `ask` gives within `timeoutMs`. `ask` fails
// by throwing or giving null, which never replaces a stored answer. `old` means
// a newer answer is being asked for.
export async function lastGood<T>(
  name: string,
  ask: () => Promise<T | null>,
  timeoutMs: number,
): Promise<{ value: T | null; old: boolean }> {
  // Nothing serves this address. Change `v1` when a stored shape changes.
  const key = `https://timmo.dev/__last-good/v1/${encodeURIComponent(name)}`;

  const read = async () => {
    try {
      const cache = await caches.open("last-good");
      const response = await cache.match(key);

      return response ? await response.json<Stored<T>>() : null;
    } catch (error) {
      // An unreadable answer counts as none, so the page still shows
      console.warn(`Stored ${name} unreadable.`, error);

      return null;
    }
  };

  const refresh = async () => {
    const askedAt = Date.now();

    try {
      const value = await ask();

      if (value !== null) {
        const stored = await read();

        // A slow answer mustn't replace one asked for after it
        if (!stored || stored.askedAt < askedAt) {
          const cache = await caches.open("last-good");

          await cache.put(
            key,
            Response.json(
              { askedAt, value },
              {
                headers: {
                  "Cache-Control": `max-age=${PROJECTS_STALE_SECONDS}`,
                },
              },
            ),
          );
        }
      }

      return value;
    } catch (error) {
      console.warn(`GitHub unavailable for ${name}.`, error);

      return null;
    }
  };

  const stored = await read();

  if (stored) {
    const old = Date.now() - stored.askedAt > PROJECTS_CACHE_TTL_MS;

    if (old) {
      waitUntil(refresh());
    }

    return { value: stored.value, old };
  }

  const answer = refresh();

  // A late answer still gets stored, for the next request
  waitUntil(answer);

  return {
    value: await Promise.race([
      answer,
      new Promise<null>((resolve) => {
        setTimeout(() => resolve(null), timeoutMs);
      }),
    ]),
    old: false,
  };
}
