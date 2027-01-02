# Repository Guidance

## Project Shape

- Single-package Astro 7 site using [aube](https://aube.sh) as the package manager; `pnpm-lock.yaml` is the lockfile and aube reads and writes it in place, so Upkeep keeps updating it as a pnpm lockfile.
- Requires Node `>=22.12.0` from `package.json#engines`.
- `mise.toml` pins Node, aube and Bun for local checks, CI and deploys. `package.json#packageManager` still pins pnpm so Upkeep updates `pnpm-lock.yaml` with a matching pnpm; aube accepts a pnpm pin without complaint.
- `pnpm-workspace.yaml` holds the build approvals (`allowBuilds`) and release-age setting; aube reads it as its workspace config.
- Astro pages live in `src/pages`; shared layout is `src/layouts/Layout.astro`. The UI is built from [Groundwork](https://groundwork.timmo.dev)'s `gw-` web components (`@timmo001/groundwork-ui`) and `--gw-*` tokens (`@timmo001/groundwork-tokens`); site-only styles, the font face and motion live in `src/styles/site.css`.
- Use the `~/*` import alias for `src/*`; it is configured in both `tsconfig.json` and `astro.config.mjs`.

## Commands

- Install: `aube install`. `aube run <script>` installs first when the lockfile or manifest changed; the mise tasks pass `--no-install` because their `install` task has already run.
- Dev server: `mise run serve:site` starts it through Pitchfork in the background; see Background Dev Servers. `aube run dev` is for foreground debugging only.
- Production build / main verification: `aube run build`.
- Preview the built Worker locally: `aube run preview`.
- Deploy: pushing to `master` deploys the prod stage of the Alchemy stack in `alchemy.run.ts` from `.github/workflows/deploy.yml`. By hand, `mise run plan` shows what would change and `mise run deploy` applies it. Both Workers and their custom domains are in the stack, so only deploy when that change is intended.
- Preview stages: `bun alchemy deploy --stage <name>` deploys the site as a Preview of the prod Worker, with no custom domain and no redirect Worker; `bun alchemy destroy --stage <name>` removes it. CI doesn't deploy previews yet.
- CI's Cloudflare token: `mise run deploy:github` deploys `stacks/github.ts`, which mints a scoped token into the repository's Actions secrets; run it again to rotate.
- Alchemy builds the site with its own Cloudflare adapter and fails on a declared one, so `alchemy.run.ts` sets `ALCHEMY_ASTRO_BUILD=1` and `astro.config.mjs` leaves out `@astrojs/cloudflare` then. That adapter stays for `astro dev`, `astro build` and `astro preview`, with `wrangler` as its peer.
- Typecheck: `aube run typecheck`.
- Lint: `aube run lint` (type-aware Oxlint and the shared Timmo recommended rules).
- Format: `aube run format`; check only: `aube run format:check`.
- Run lint, typecheck and format check in parallel: `mise run check`.
- Pre-push hooks: `hk.pkl` runs the shared Markdown, YAML, Actions and shell lints plus Oxlint on the files a push changes. Run them by hand with `hk check --all`; `hk install --global --mise` once per machine installs the hook.
- Run lint, typecheck, format check and the build in parallel, as CI does: `mise run check ::: build`.
- Tests (the merged project list and the ready check): `aube run test`.
- `aube run check:live` fails, naming each, while a featured project has no real clip, any media isn't on `https://files.timmo.dev/public/demos/`, or a "beta" label's release is out. It isn't part of CI.
- `aube run stand-ins <folder>` fills the gitignored `public/preview-media/` with temporary clips and music, and `aube run make-reel` then cuts the reel (`src/data/reel.json`) from the featured loops. Run `make-reel` again after changing what's featured or one of their loops. Once no loop is a stand-in, give it a new folder (`aube run make-reel <folder>`) and send that with `files demos <folder> --project timmo.dev`.
- `aube run preview:local` serves the built site on `127.0.0.1:4390` only and fails if that's taken; `PREVIEW_HOST` names one more host it answers to.

## Background Dev Servers

- Start the Astro dev server with `mise run serve:site`, which runs it through Pitchfork in the background and restarts it if it exits or stops responding. Do not run `aube run dev` or `astro dev` in the foreground from an agent.
- Use `mise run serve:site:status`, `mise run serve:site:logs`, `mise run serve:site:restart` and `mise run serve:site:stop` to manage it.
- The daemon is configured in `pitchfork.toml`. It serves `http://127.0.0.1:8090/`, or the next free port, and is always at `https://site.timmo-dev.localhost` through the Pitchfork proxy (Pitchfork turns the dot in the directory name into a hyphen).
- Test through that HTTPS address, in the browser, with curl and anywhere else. Never add the proxy's own port, such as `:8443`, even if Pitchfork prints one: that means the 443 redirect is missing (it's lost on reboot), so run `pitchfork proxy doctor`, then `pitchfork proxy setup -y` to restore it. Use the `127.0.0.1` port only when the proxy isn't running.

## Astro Guidance

- Use the Astro MCP/docs tool for Astro framework questions or API details before relying on memory or generic web searches.
- Keep `astro check` for `.astro` and TypeScript diagnostics. TypeScript 7 is blocked by Astro's dependency on the old compiler API; see [Astro's tracking discussion](https://github.com/withastro/roadmap/discussions/1321). Oxlint's type-aware engine does not replace these checks.

## Runtime And Environment

- Copy `.env.example` to `.env` for Astro development or use an untracked `.dev.vars` for local Worker previews; `GITHUB_TOKEN` is needed for `/stats` because `src/server/github.ts` throws when it is missing.
- `GITHUB_USERNAME` is optional and defaults to `timmo001` in `src/env.ts`.
- `/stats` is server-rendered (`prerender = false`) and uses `server:defer`; cache behaviour is shared between the optional module memory cache and Cloudflare Workers response caching via `src/lib/stats-cache.ts` and the page's `Cache-Control` header.
- Module-level `Map` caches are isolate-local optimisations only. Do not rely on them for persistence or cross-isolate consistency.
- `alchemy.run.ts` holds only non-secret Worker configuration. `GITHUB_TOKEN` is a Worker secret set outside the stack, which Alchemy leaves in place; never commit it or declare it as a plain variable.

## Data Flow

- Project and contribution cards start from `src/data/navigation.ts`. `show`, `group`, `line` and `logo` there decide what the home page does with each, and `homeOrder` orders its large cards and logo strip.
- `getProjectList` (`src/server/project-list.ts`) is the one list for the home page, Projects and project pages: `navigation.ts` merged with what GitHub finds by `buildProjectList` (`src/lib/project-list.ts`). Releases and last changes are fetched only for featured and strip repositories, as one query for those is much quicker than listing all.
- `getProjectList` renders from GitHub's last good answers, which `lastGood` (`src/server/last-good.ts`) keeps for a day in the Cache API, one cache per data center. Answers over `PROJECTS_CACHE_TTL_*` (10 minutes) old are used at once and asked for again in the background; a failed or partial answer never replaces a stored one. Only with nothing stored does a page wait (`timeoutMs`) before rendering the committed list. A page with gaps or old answers is cached for a minute. These requests to GitHub don't retry.
- Clips and music are listed in `src/data/demos.json` (types in `src/lib/demos.ts`), with `standIn: true` until the real one is approved. `src/components/media/` has `Clip`, `PauseClips` and `MusicButton`; their behaviour is in `src/scripts/media/`. Nothing fetches a sound file before a press, and with less motion no clip moves until asked. Sound is off until someone turns it on: the tour opens silent, with its Sound button or M to turn the music on, and a choice already made lasts the visit. A project's Music button plays on its press.
- `/logos/<id>` serves a listed project's logo from its own repository, cached for a day.
- `src/pages/projects.astro` is server-rendered (`prerender = false`) and augments Home Assistant projects and integrations from GitHub when `GITHUB_TOKEN` is available, and uses static data where there's nothing from GitHub. It and the demo pages are cached at the edge for `PROJECTS_CACHE_TTL_*` (10 minutes) in `src/lib/stats-cache.ts`, so new releases show up soon, and the edge serves a stale page for up to `PROJECTS_STALE_SECONDS` (a day) while it refreshes in the background, so visitors rarely wait on the sync.
- `orderByActivity` (`src/lib/activity-order.ts`) is the one order for `/projects`, `/activity` and the README activity cards: my public commits, pull requests and reviews per repository in the last 60 days, from `getCurrentActivity`, then name. Without GitHub, `/projects` goes by name alone. The order in `navigation.ts` only matters for Home Assistant integrations, as Core ones have no repository of their own to score.
- `src/pages/projects.astro` lists items tagged `Archive` only in the closed "Archived" panel at its end; `src/scripts/project-filter.ts` opens it while a search or filter matches something in it.
- Home Assistant project classification lives in `src/lib/ha-project-kinds.ts`; integration classification lives in `src/lib/ha-integration-kinds.ts`.
- A Home Assistant project gets a live demo when its latest release has a `demo.yaml` (mocked `entities`, optional `areas`, `calendars` and `energy`, and `cards`) and exactly one `.js` asset. `src/lib/ha-project-demo.ts` parses it, `HaCardDemo.astro` renders it with Home Assistant's embed components, `/demos/<repo>` is its page and `/demos/<repo>/<asset>.js` serves the release script, as GitHub sends no CORS headers. Both are server-rendered, so a new release's demo shows up without a rebuild; pages load the script with the release tag as `?v=`, so the route fetches that release's download URL directly, with no GitHub sync, and each release's script gets its own long-lived cache entry. The `/projects` previews load their scripts lazily (`src/scripts/lazy-demos.ts`) as they near the viewport.
- An app with a demo on its own docs site sets `appDemo` in `src/data/navigation.ts`: its `/projects` tile frames the embed page as an inert preview (`AppCardDemo.astro`, loaded by the same script) and links to the demo there.

## Styling Notes

- There's no Tailwind or CSS framework. Build UI from `gw-` elements first, styled through `--gw-*` tokens and the elements' parts; `src/styles/site.css` holds only what's specific to this site (hero type, page layout, the calendar), in plain CSS on tokens.
- When Groundwork lacks something the site needs, add it to Groundwork and release it rather than working around it here.
- The theme is `src/theme/timmo.json`. `aube run theme:gen` (Bun, pinned in `mise.toml`) solves it into `src/styles/theme.generated.css` and `src/generated/timmo-palette.ts`, the dark roles as hex for the README cards; it fails when a role misses its contrast target. Commit both generated files.
- The site is dark only: `Layout.astro` renders `<html data-gw-theme="timmo" data-gw-mode="dark">` and there's no theme switcher, since the logo is drawn for a dark page.
- Pages put their content in `gw-page`, which lines up with `gw-app-bar`; the site's content width is `--gw-content-width` in `site.css`.
- `public/og.png` was drawn from the home hero at 1200×630 in the browser; redraw it the same way if the hero or theme changes.
- Motion respects `prefers-reduced-motion` in `site.css`; keep new reveal/animation patterns inside that media-query structure.
