import { type HaProjectDemo } from "~/lib/ha-project-demo";

export type NavItem = {
  title: string;
  href: string;
  githubHref?: string;
  description: string;
  tags?: Array<string>;
  stack?: Array<string>;
  demo?: HaProjectDemo;
  // A demo on the app's own docs site: its tile frames the embed as a preview
  // and links to the page
  appDemo?: { embedUrl: string; pageUrl: string };
  // One short sentence, for the home page and project pages
  line?: string;
  // Where the home page shows it: a large card, the logo strip, "More
  // projects" (the default) or only the Projects page. Found by search anyway
  show?: ProjectShow;
  group?: ProjectGroup;
  // A file in the item's own repository, or a full address. Served by /logos/<id>
  logo?: string;
  // Its name in the logo strip, where the title alone would say too little
  stripName?: string;
  // A label on its large card
  badge?: string;
  // A project that only makes sense with Home Assistant: Projects lists it
  // there. Cards, dashboards and integrations are found by repository name
  forHomeAssistant?: boolean;
};

export type ProjectShow = "featured" | "strip" | "listed" | "projects";

export type ProjectGroup = "agents" | "desktop" | "home" | "libs";

// The order of the large cards and the logo strip on the home page, by id
export const homeOrder: Array<string> = [
  "system-bridge",
  "home-assistant",
  "kestrel",
  "groundwork",
  "triage",
  "ha-bridge",
  "upkeep",
  "dotfiles",
  "context",
  "notes",
  "upnext",
  "skills",
  "agent-checks",
  "effect-gh",
  "omarchy-momentumctl",
  "site-defluffer",
  "ha-overlay-effects",
  "ha-integration-opencode",
  "ha-system_bridge",
  "ha-lyric",
  "ha-ovo_energy",
  "ha-azure_devops",
  "ha-github",
];

// My main contribution rather than a project, featured among them
export const mainContribution: NavItem = {
  title: "Home Assistant",
  line: "Cards, dashboard tools and docs demos I've built into it.",
  show: "featured",
  group: "home",
  badge: "Main contribution",
  tags: ["Contribution", "Home Assistant"],
  stack: ["TypeScript", "Lit", "Python"],
  href: "https://www.home-assistant.io",
  description: "Cards, dashboard tools and docs demos I've built into it.",
};

export const projects: Array<NavItem> = [
  {
    title: "Dotfiles",
    line: "Arch and Omarchy dotfiles with a compiled dot CLI.",
    show: "strip",
    group: "desktop",
    logo: "docs/public/logo-dark.svg",
    tags: ["CLI", "OpenCode", "Omarchy", "Stow"],
    stack: ["TypeScript", "Shell", "Lua", "QML", "Effect", "OpenTUI", "Solid", "Blume"],
    href: "https://dotfiles.timmo.dev",
    githubHref: "https://github.com/timmo001/dotfiles",
    description:
      "Public Arch/Omarchy dotfiles with GNU Stow and a compiled dot CLI. Machine bootstrap, multi-repo git tooling, GitHub workflow and notification inboxes, Omarchy desktop sync, optional private overlays, and OpenCode agent publishing.",
  },
  {
    title: "Skills",
    line: "Portable agent skills for many agent clients.",
    show: "strip",
    group: "agents",
    logo: "docs/public/logo-dark.svg",
    tags: ["Skills", "Agents", "OpenCode"],
    stack: ["Markdown", "TypeScript", "Effect"],
    href: "https://github.com/timmo001/skills",
    description:
      "Portable agent skills following the Agent Skills specification, installable across OpenCode, Claude Code, Codex, Cursor, and other clients. Canonical source for the OpenCode config catalogue, covering TypeScript, Effect, GitHub, Home Assistant, and local workflow skills.",
  },
  {
    title: "Agent Checks",
    line: "CI and lint status for each workspace, in Herdr and Omarchy.",
    show: "strip",
    group: "agents",
    logo: "docs/public/logo-dark.svg",
    tags: ["Plugins", "Herdr", "Omarchy", "CI/CD", "GitHub Actions", "Linting"],
    stack: ["TypeScript", "Effect", "QML"],
    href: "https://github.com/timmo001/agent-checks",
    description:
      "Herdr plugin and Omarchy panel for the CI and lint status of each workspace. Watches GitHub workflow runs for the current branch and lints changed files when an agent finishes, with sidebar indicators. Open a failed run or lint check, paste it into the original agent, or launch a new agent in the same checkout, or in a fix worktree for CI.",
  },
  {
    title: "Herdr Mascot",
    line: "An animated mascot on the active Herdr pane.",
    group: "agents",
    tags: ["Archive", "Plugins", "Herdr"],
    stack: ["TypeScript", "Effect"],
    href: "https://github.com/timmo001/herdr-mascot",
    description:
      "Herdr plugin that draws an animated mascot on the active pane. Cat, dog, and robot packs in pixel and illustrated styles hop when you switch panes, with configurable size, position, opacity, and per-directory pack selection. Archived and no longer maintained.",
  },
  {
    title: "Effect GH",
    line: "An Effect SDK for the GitHub CLI.",
    show: "strip",
    group: "libs",
    logo: "docs/public/logo-dark.svg",
    tags: ["CLI", "Git", "SDK"],
    stack: ["TypeScript", "Effect"],
    href: "https://github.com/timmo001/effect-gh",
    description:
      "An Effect v4 SDK for the GitHub CLI. Typed commands for the REST API, repositories, issues, pull requests, and workflow runs, with schema-decoded JSON, streaming, and tagged errors for consumers that already run authenticated gh.",
  },
  {
    title: "Waybar Config",
    line: "Waybar config for Omarchy.",
    group: "desktop",
    tags: ["Archive", "Omarchy", "Waybar", "Home Assistant"],
    stack: ["Shell", "JSON", "CSS"],
    href: "https://github.com/timmo001/omarchy-waybar",
    description:
      "Waybar config for Omarchy with desktop and laptop layouts. Custom modules surface git notifications, workflow runs, and diff status via the dot CLI, and Home Assistant entity watches through go-automate's bridge for heating, doorbell, air quality, rain, and more.",
  },
  {
    title: "Omarchy Clock",
    line: "A calendar and world clocks in place of Omarchy's clock.",
    group: "desktop",
    tags: ["Omarchy", "Plugins", "Calendar"],
    stack: ["QML"],
    href: "https://github.com/timmo001/omarchy-clock",
    description:
      "Omarchy shell plugin that replaces the built-in clock. Popup with a six-week calendar, ISO week numbers, year progress, world clocks, and a time-offset slider for comparing timezones.",
  },
  {
    title: "Omarchy Notes",
    line: "A keyboard-first Omarchy panel for Notes.",
    group: "desktop",
    tags: ["Omarchy", "Plugins", "Notes"],
    stack: ["QML"],
    href: "https://github.com/timmo001/omarchy-notes",
    description:
      "Omarchy bar widget and keyboard-first panel for the Notes CLI. Search, filter, edit, capture, and organise repo-scoped notes and handoffs without leaving the shell.",
  },
  {
    title: "Omarchy Momentumctl",
    line: "Battery and noise control for Sennheiser headphones.",
    show: "strip",
    group: "desktop",
    logo: "docs/public/logo-dark.svg",
    tags: ["Omarchy", "Plugins", "Audio"],
    stack: ["QML"],
    href: "https://github.com/timmo001/omarchy-momentumctl",
    description:
      "Omarchy shell plugin for Sennheiser headphones supported by momentumctl. Shows battery and controls ANC, adaptive noise, transparency, anti-wind, Smart Pause, on-head detection, auto-answer, and Comfort Call.",
  },
  {
    title: "Home Assistant Bridge",
    line: "One shared Home Assistant connection for your machine.",
    show: "featured",
    group: "home",
    forHomeAssistant: true,
    tags: ["CLI", "SDK", "Home Assistant", "Automation", "WebSocket"],
    stack: ["TypeScript", "Effect", "Bun", "Blume"],
    href: "https://ha-bridge.timmo.dev",
    githubHref: "https://github.com/timmo001/ha-bridge",
    description:
      "One shared Home Assistant connection for your machine. A systemd user service keeps a single WebSocket open and serves actions, reads, and watches to local apps over a Unix socket. Includes a CLI with bar JSON for status bars, Effect libraries on npm and JSR, and Arch, Debian, and RPM packages.",
  },
  {
    title: "Go Automate",
    line: "Trigger Home Assistant automations from Linux.",
    group: "home",
    tags: ["Archive", "CLI", "Home Assistant", "Automation", "WebSocket"],
    stack: ["Go", "Astro", "Starlight"],
    href: "https://github.com/timmo001/go-automate",
    description:
      "A utility to run common tasks: keyboard shortcuts and patched apps on Linux to trigger Home Assistant automations. A local Unix socket bridge multiplexes one Home Assistant WebSocket connection for entity watches and status-bar scripts, shipped as a systemd user service with Arch packaging. Archived and no longer maintained. Replaced by Home Assistant Bridge.",
  },
  {
    title: "Float App",
    line: "Keep chosen Hyprland windows floating.",
    group: "desktop",
    tags: ["Archive", "CLI", "Omarchy", "Hyprland"],
    stack: ["TypeScript", "Effect"],
    href: "https://github.com/timmo001/float-app",
    description:
      "Persistently float selected Hyprland windows. Pick a window, write exact class rules into a generated include, and keep stowed configs and Omarchy's shared floating rules intact. Archived and no longer maintained.",
  },
  {
    title: "Chromium Relaunch As App",
    line: "Reopen the current page as an app window.",
    group: "desktop",
    tags: ["Omarchy", "Extension"],
    stack: ["TypeScript", "Effect"],
    href: "https://github.com/timmo001/chromium-relaunch-as-app",
    description:
      "Manifest V3 extension that relaunches the current page as an Omarchy app window through omarchy-launch-webapp and a native messaging host. Supports Chromium, Chrome, Brave, Edge, and Vivaldi, with a context-menu flip back to a normal tab from app windows.",
  },
  {
    title: "Site Defluffer",
    line: "Hides distracting parts of supported sites.",
    show: "strip",
    group: "desktop",
    logo: "extension/icons/icon.svg",
    tags: ["Extension"],
    stack: ["TypeScript", "Lit", "CSS"],
    href: "https://github.com/timmo001/site-defluffer",
    description:
      "Chromium extension that hides and compacts distracting interface elements on supported sites. Fills the page with the video player on YouTube, Patreon, Viva+, and Corridor Digital, trims extra Twitch panels, and toggles per site with a keyboard shortcut.",
  },
  {
    title: "Up Next",
    line: "Twitch live, YouTube uploads and watch later in one feed.",
    show: "strip",
    group: "desktop",
    logo: "docs/public/logo-dark.svg",
    tags: ["CLI", "Omarchy", "SDK"],
    stack: ["TypeScript", "Effect", "Bun", "QML", "Blume"],
    href: "https://upnext.timmo.dev",
    githubHref: "https://github.com/timmo001/upnext",
    description:
      "A daemon and CLI for Twitch live channels, YouTube uploads, and a watch-later queue in one feed. Notifies when something goes live, serves the feed to local apps over a Unix socket, and includes an Omarchy bar panel. Effect libraries are published to npm and JSR, with Arch, Debian, and RPM packages. Replaces Twitch Notifications.",
  },
  {
    title: "Context",
    line: "Repository facts for people and agents, from one command.",
    show: "strip",
    group: "agents",
    logo: "docs/public/logo-dark.svg",
    tags: ["CLI", "MCP", "OpenCode", "Git", "Stack"],
    stack: ["TypeScript", "Effect", "Astro", "Starlight"],
    href: "https://context.timmo.dev",
    githubHref: "https://github.com/timmo001/context",
    description:
      "A standalone CLI and read-only MCP server for deterministic repository context. Gives humans and agents branch, pull request, working-tree, stack, tooling, and framework facts in one snapshot, with generated CLI and MCP docs.",
  },
  {
    title: "Notes",
    line: "Markdown notes for each repository, in a TUI, CLI and MCP server.",
    show: "strip",
    group: "agents",
    logo: "docs/public/logo-dark.svg",
    tags: ["TUI", "CLI", "MCP", "OpenCode", "Markdown", "Handoffs"],
    stack: ["TypeScript", "Effect", "OpenTUI", "Lit", "Astro", "Starlight"],
    href: "https://notes.timmo.dev",
    githubHref: "https://github.com/timmo001/notes",
    description:
      "A standalone TUI, CLI, and MCP server for repo-scoped Markdown notes. Gives humans and agents safe note reads and writes, handoff-tagged notes, and generated CLI and MCP docs.",
  },
  {
    title: "Triage",
    line: "Catch crashes on your machines and decide which to fix.",
    show: "featured",
    group: "agents",
    tags: ["CLI", "MCP", "Monitoring", "SDK"],
    stack: ["TypeScript", "Effect", "Bun", "Lit", "Blume"],
    href: "https://triage.timmo.dev",
    githubHref: "https://github.com/timmo001/triage",
    description:
      "Capture crashes and errors from your machines, decide which are worth fixing, and suggest fixes. Reads the systemd journal on each machine, redacts and groups crashes, failed units, and out-of-memory kills into issues on one server, with optional local or hosted decision and language models. Includes a web UI and Effect client libraries.",
    appDemo: {
      embedUrl: "https://triage.timmo.dev/embeds/demo/",
      pageUrl: "https://triage.timmo.dev/demo",
    },
  },
  {
    title: "Kestrel",
    line: "Cameras and recorders on your own network, in one app.",
    show: "featured",
    group: "home",
    tags: ["CLI", "PWA", "OpenCode", "Home Assistant", "MCP"],
    stack: ["TypeScript", "Effect", "Bun", "Groundwork", "Blume"],
    href: "https://kestrel.timmo.dev",
    githubHref: "https://github.com/timmo001/kestrel",
    description:
      "One app for cameras and recorders on your own network: live view, recordings, events, and health, with nothing sent through a vendor's cloud. It talks to Raysharp recorders such as Swann, Reolink cameras, stream addresses, a Bambu Lab printer camera, and web live streams. Includes a web client that installs as an app, an Android app, a Home Assistant app and integration, a container image, and a CLI with MCP and an OpenCode plugin. Linux packages for Arch, Debian, and RPM, plus a release archive.",
  },
  {
    title: "Cardstock",
    line: "Greeting cards that open as paper.",
    show: "projects",
    group: "libs",
    tags: ["PWA", "CLI", "MCP", "Agents", "Skills"],
    stack: ["TypeScript", "Effect", "Bun", "Groundwork", "Three.js", "GSAP", "Cloudflare"],
    href: "https://cardstock.timmo.dev",
    githubHref: "https://github.com/timmo001/cardstock",
    description:
      "Greeting cards that open as paper. Make one in the web app or with the cardstock CLI: the words, a design, an effect, and pictures, video and music from their web addresses. The whole card is sealed into its link, so the server stores nothing and never sees one. Opening it shows an envelope that opens into a 3D paper card. The app at cards.timmo.dev installs on a phone or computer, and a still, MP4 or GIF can be saved to send in a chat.",
    appDemo: {
      embedUrl: "https://cardstock.timmo.dev/embeds/demo/",
      pageUrl: "https://cardstock.timmo.dev/demo",
    },
  },
  {
    title: "Particles",
    line: "Particle effects for three.js, moved on the GPU.",
    group: "libs",
    stack: ["TypeScript", "Three.js"],
    href: "https://github.com/timmo001/particles",
    description:
      "Particle effects for three.js, moved on the GPU: snow, confetti, leaves, fireworks and more. Shared by Cardstock and Overlay Effects. Published as @timmo001/particles.",
  },
  {
    title: "Home Assistant Apps",
    line: "One app repository for Triage, OpenCode, Upkeep and Kestrel.",
    group: "home",
    forHomeAssistant: true,
    tags: ["Home Assistant"],
    stack: ["YAML"],
    href: "https://github.com/timmo001/home-assistant-apps",
    description:
      "Home Assistant app repository for Triage, OpenCode, Upkeep, and Kestrel. Add it once to install every app, including OpenCode with the Supervisor's manager role. Each app's release copies its folder in after the container image is published.",
  },
  {
    title: "Music Assistant TUI",
    line: "A terminal client for Music Assistant.",
    group: "desktop",
    tags: ["Archive", "TUI", "CLI", "WebSocket"],
    stack: ["TypeScript", "Effect", "OpenTUI"],
    href: "https://github.com/timmo001/music-assistant-tui",
    description:
      "A terminal client for Music Assistant built with OpenTUI and Effect. Browse players and queues over the WebSocket API, with synchronized local playback, album art in the terminal, and Arch packages for stable and git releases. Archived and no longer maintained.",
  },
  {
    title: "System Bridge",
    line: "See and control your computers through one API.",
    show: "featured",
    group: "desktop",
    tags: ["CLI", "Desktop App", "Home Assistant", "Omarchy", "MCP", "SDK", "WebSocket"],
    stack: ["Go", "TypeScript", "Python", "Effect", "Lit", "QML", "Bun", "Blume"],
    href: "https://system-bridge.timmo.dev",
    githubHref: "https://github.com/timmo001/system-bridge",
    description:
      "A bridge for your systems: a cross-platform app for Linux and Windows that exposes system information and control via an API and WebSocket server. Integrates with Home Assistant for monitoring desktops and sending commands.",
    appDemo: {
      embedUrl: "https://system-bridge.timmo.dev/embeds/demo/",
      pageUrl: "https://system-bridge.timmo.dev/demo",
    },
  },
  {
    title: "GitHub Workflows",
    line: "GitHub Actions workflows shared between projects.",
    group: "libs",
    tags: ["CI/CD", "GitHub Actions", "Automation"],
    stack: ["YAML", "TypeScript", "Effect"],
    href: "https://github.com/timmo001/workflows",
    description:
      "GitHub Actions workflows shared between my projects, including linting, testing, CodeQL, container and language builds, Home Assistant card validation, Dependabot and Renovate automerge, release drafting, and more. Open for reuse and contribution.",
  },
  {
    title: "Packages",
    line: "Signed Arch, APT and RPM repositories for these projects.",
    group: "libs",
    tags: ["Arch", "CI/CD", "GitHub Actions"],
    stack: ["Shell", "JSON", "YAML", "Cloudflare"],
    href: "https://github.com/timmo001/packages",
    description:
      "Public Linux packages for my projects, served from packages.timmo.dev: a signed [timmo] pacman repo, plus signed APT and RPM repos for Debian, Ubuntu and Fedora. GitHub Actions publishes them to Cloudflare R2, with AUR remaining a source-build fallback.",
  },
  {
    title: "Oxlint Rules",
    line: "Shared Oxlint plugins and configs.",
    group: "libs",
    tags: ["CI/CD", "Plugins", "Linting"],
    stack: ["TypeScript", "Oxlint"],
    href: "https://github.com/timmo001/oxlint-rules",
    description:
      "Shared Oxlint plugins and configs published as @timmo001/oxlint-rules. Bundles unchanged anti-slop rules with additional generic and Effect diagnostics, plus recommended and Effect-specific configs for consumers.",
  },
  {
    title: "Groundwork",
    line: "The shared base these apps are designed and built on.",
    show: "featured",
    group: "libs",
    tags: ["Design System", "Documentation", "Skills", "Omarchy"],
    stack: ["TypeScript", "Lit", "CSS", "QML", "Effect", "Astro", "Blume"],
    href: "https://groundwork.timmo.dev",
    githubHref: "https://github.com/timmo001/groundwork",
    description:
      "The groundwork for designing and building my apps, sites, CLIs, terminal UIs, Omarchy panels, and agents. Shared themes and tokens, gw- web components, Omarchy panel components, and repository conventions, so each app builds on the same base and adds its own theme. Also home to @timmo001/docs-kit, which powers the Dotfiles, Up Next, Home Assistant Bridge, and Triage docs.",
  },
  {
    title: "timmo.dev",
    line: "This site.",
    group: "libs",
    tags: ["Portfolio", "Cloudflare"],
    stack: ["TypeScript", "Astro", "Groundwork", "Cloudflare"],
    href: "https://timmo.dev",
    githubHref: "https://github.com/timmo001/timmo.dev",
    description:
      "This site. My projects and contributions, with Home Assistant projects and integrations synced from GitHub, a recent activity feed, GitHub stats, and SVG cards for my GitHub profile. Built with Astro and served from Cloudflare Workers.",
  },
  {
    title: "Renovate Config",
    line: "Shared Renovate dependency policy.",
    group: "libs",
    tags: ["CI/CD", "Renovate"],
    stack: ["JSON"],
    href: "https://github.com/timmo001/renovate-config",
    description:
      "Shared Renovate dependency policy for my repositories. One-day release delay by default, two hours for Effect and related tooling, no delay for first-party packages, and coordinated Effect, OpenCode, OpenTUI, Lit, and Oxlint groups. Consumers extend github>timmo001/renovate-config.",
  },
  {
    title: "Upkeep",
    line: "Keeps repositories and what depends on them up to date.",
    show: "strip",
    group: "agents",
    logo: "docs/public/logo-dark.svg",
    tags: ["CLI", "OpenCode", "Home Assistant", "MCP", "Automation"],
    stack: ["TypeScript", "Effect", "Bun", "Lit", "Blume"],
    href: "https://upkeep.timmo.dev",
    githubHref: "https://github.com/timmo001/upkeep",
    description:
      "Keeps repositories and the projects that depend on them up to date, and shows what needs doing. A Home Assistant app queues the jobs and serves the dashboard in the sidebar. Workers on desktop machines roll out first-party releases, update dependencies, apply labels and check drift. Each change is checked before it is pushed. One upkeep binary also provides the CLI, MCP and an OpenCode plugin.",
  },
  {
    title: "Tooling Drift",
    line: "Flags wrapped tools that have newer releases.",
    group: "agents",
    tags: ["Archive", "CLI", "CI/CD", "Automation"],
    stack: ["TypeScript", "Effect"],
    href: "https://github.com/timmo001/tooling-drift",
    description:
      "CLI that compares the tools a repository wraps, configures, or forks with their latest releases. A tooling.yml records each GitHub repository and the tag last reviewed, and tooling-drift opens one pull request per tool that moved. Published as @timmo001/tooling-drift. Archived and no longer maintained. Replaced by the drift job in Upkeep, which reads the same tooling.yml files.",
  },
  {
    title: "Weather",
    line: "A web app for conditions and forecasts.",
    group: "libs",
    tags: ["Archive", "Forecast", "PWA", "Geolocation"],
    stack: ["TypeScript", "Next.js", "React", "Tailwind"],
    href: "https://github.com/timmo001/weather.timmo.dev",
    description:
      "A progressive web app for current conditions and forecasts powered by Tomorrow.io. Set your location via coordinates or browser geolocation, browse hourly and daily outlooks across five days, and switch between dark and light themes. Archived and no longer maintained.",
  },
  {
    title: "Pouch",
    line: "Lists and notepads, synced across devices.",
    group: "libs",
    tags: ["Archive", "Lists", "Notes"],
    stack: ["TypeScript", "Next.js", "React", "Convex", "Tailwind"],
    href: "https://github.com/timmo001/pouch",
    description:
      "Store your favorite things: a web app for organizing lists and notepads into groups with drag-and-drop reordering and real-time sync across devices. Built with Next.js, Convex, and Clerk authentication.",
  },
  {
    title: "Home Panel",
    line: "A web frontend for controlling the home.",
    group: "home",
    tags: ["Archive", "Home Assistant", "WebSocket"],
    stack: ["TypeScript", "Next.js", "React", "MUI", "Prisma"],
    href: "https://github.com/timmo001/home-panel",
    description:
      "A web frontend for controlling the home, integrated with Home Assistant as an additional frontend. Archived and no longer maintained. Home Assistant dashboards surpassed what it offered.",
  },
  {
    title: "Go Commands",
    line: "Run commands on a machine over MQTT.",
    group: "home",
    tags: ["Archive", "CLI", "Home Assistant", "MQTT"],
    stack: ["Go"],
    href: "https://github.com/timmo001/go-commands",
    description:
      "Run commands on your machine via MQTT and Home Assistant. Trigger shell commands remotely from automations or other integrations.",
  },
  {
    title: "Dashboard Collections",
    line: "Dashboards built from collections of entities.",
    group: "home",
    tags: ["Marketplace", "Home Assistant Dashboard"],
    stack: ["TypeScript", "Lit"],
    href: "https://github.com/timmo001/ha-dashboard-collections",
    description:
      "Custom Lovelace strategies that build dashboards from filtered collections of entities, such as temperature, humidity, or batteries, grouped by floor and area. A full dashboard strategy and a section strategy, both with editors.",
  },
  {
    title: "Dashboard Maintenance",
    line: "Low batteries, repairs, updates and offline devices.",
    group: "home",
    tags: ["Marketplace", "Home Assistant Dashboard", "Monitoring"],
    stack: ["TypeScript", "Lit"],
    href: "https://github.com/timmo001/ha-dashboard-maintenance",
    description:
      "A dashboard for keeping on top of your home: low batteries, repairs, updates, offline devices, and stale sensors. Overview at a glance with room-by-room views, and a summary tile you can add elsewhere.",
  },
  {
    title: "Calendar Agenda",
    line: "Upcoming calendar events in a simple list.",
    group: "home",
    tags: ["Marketplace", "Home Assistant Card", "Calendar"],
    stack: ["TypeScript", "Lit"],
    href: "https://github.com/timmo001/ha-card-calendar-agenda",
    description:
      "Shows upcoming calendar events in a simple list. Pick one or more calendars, choose how far ahead to look, and optionally collapse duplicate events across calendars.",
  },
  {
    title: "Energy Breakdown",
    line: "What's using power right now, by room and device.",
    group: "home",
    tags: ["Marketplace", "Home Assistant Card", "Energy", "Monitoring"],
    stack: ["TypeScript", "Lit"],
    href: "https://github.com/timmo001/ha-card-energy-breakdown",
    description:
      "Shows what is using power right now, broken down by room and device. Browse from a whole-home view down to individual entities, with current usage and today's total.",
  },
  {
    title: "Tile Popup",
    line: "A dashboard tile that opens more cards.",
    group: "home",
    tags: ["Marketplace", "Home Assistant Card", "Navigation"],
    stack: ["TypeScript", "Lit"],
    href: "https://github.com/timmo001/ha-card-tile-popup",
    description:
      "A tile on your dashboard that opens a panel with more cards inside. Useful for hiding controls or extra detail behind a single tap.",
  },
  {
    title: "Camera Views",
    line: "A camera card with more than one view.",
    group: "home",
    tags: ["Marketplace", "Home Assistant Card", "Cameras"],
    stack: ["TypeScript", "Lit"],
    href: "https://github.com/timmo001/ha-card-camera-views",
    description:
      "A camera card with more than one view, such as a wide and a telephoto lens, swapped from a corner preview. Pan, tilt and zoom for Reolink, ONVIF, Amcrest and Foscam cameras, or your own actions.",
  },
  {
    title: "Anchor",
    line: "Link to a place on a long dashboard.",
    group: "home",
    tags: ["Marketplace", "Home Assistant Card", "Navigation"],
    stack: ["TypeScript", "Lit"],
    href: "https://github.com/timmo001/ha-card-anchor",
    description:
      "Lets you link to a specific place on a long dashboard. Open a URL with an anchor to jump straight to the section you want.",
  },
  {
    title: "Weather Forecast",
    line: "A forecast strip for tile cards.",
    group: "home",
    tags: ["Marketplace", "Home Assistant Card Feature", "Forecast"],
    stack: ["TypeScript", "Lit"],
    href: "https://github.com/timmo001/ha-card-feature-weather-forecast",
    description:
      "Adds a forecast strip to tile cards for weather entities. Choose how many periods to show and whether temperatures are rounded.",
  },
  {
    title: "State",
    line: "An entity's state on a tile card.",
    group: "home",
    tags: ["Marketplace", "Home Assistant Card Feature", "Monitoring"],
    stack: ["TypeScript", "Lit"],
    href: "https://github.com/timmo001/ha-card-feature-state",
    description:
      "Shows an entity's state on a tile card, including attributes or extra details like area name. Adjustable text size in the editor.",
  },
  {
    title: "Home Notes",
    line: "Your home's message board, on a dashboard.",
    tags: ["Marketplace", "Home Assistant Card", "Notes"],
    stack: ["TypeScript", "Lit"],
    href: "https://github.com/timmo001/ha-card-home-notes",
    description:
      "Shows the Home notes board in groups: what needs attention, messages, what's happening now, what's done, and what you already know. Press a note to mark it known or done, change it, or write one for everyone at home.",
  },
  {
    title: "Visual Cards",
    line: "Pick from pictures instead of a list.",
    tags: ["Marketplace", "Home Assistant Card"],
    stack: ["TypeScript", "Lit"],
    href: "https://github.com/timmo001/ha-card-visual-select",
    description:
      "Shows a select's options as pictures, as a card or a tile feature, and adds a Blinds card for a blind with more than one motor. Options can use an icon, an image, or a drawing of the slats.",
  },
  {
    title: "Markdown",
    line: "Text from a template, on a tile card.",
    tags: ["Marketplace", "Home Assistant Card Feature", "Markdown"],
    stack: ["TypeScript", "Lit"],
    href: "https://github.com/timmo001/ha-card-feature-markdown",
    description:
      "Adds Markdown with templates to a tile card, including bold text, links and alert boxes. Choose wrapping text or one line that shrinks to fit. When there's no text, the feature takes no space.",
  },
];

export const contributions: Array<NavItem> = [
  {
    title: "Home Assistant Frontend",
    tags: ["Contribution", "Home Assistant"],
    stack: ["TypeScript", "Lit", "Web Components"],
    href: "https://github.com/home-assistant/frontend",
    description:
      "I am one of the core maintainers of the Home Assistant frontend for the Open Home Foundation.",
  },
  {
    title: "Home Assistant Core",
    tags: ["Contribution", "Home Assistant"],
    stack: ["Python"],
    href: "https://github.com/home-assistant/core",
    description:
      "I contribute to Home Assistant core, including the System Bridge, Honeywell Lyric, OVO Energy, and GitHub integrations, plus frontend-related core changes.",
  },
  {
    title: "Home Assistant Contributor Docs",
    tags: ["Contribution", "Home Assistant", "Documentation"],
    stack: ["Markdown"],
    href: "https://contributors.home-assistant.io",
    githubHref: "https://github.com/home-assistant/contributors.home-assistant.io",
    description:
      "I document frontend architecture, production builds, translation fetching, dashboard strategies, and developer tools on the Home Assistant contributors site.",
  },
  {
    title: "Home Assistant Documentation",
    tags: ["Contribution", "Home Assistant", "Documentation"],
    stack: ["Markdown"],
    href: "https://www.home-assistant.io",
    githubHref: "https://github.com/home-assistant/home-assistant.io",
    description:
      "I document frontend cards, card features, dashboards, and integrations I maintain in the Home Assistant user documentation.",
  },
  {
    title: "My Home Assistant",
    tags: ["Contribution", "Home Assistant"],
    stack: ["TypeScript"],
    href: "https://my.home-assistant.io",
    githubHref: "https://github.com/home-assistant/my.home-assistant.io",
    description:
      "I add My Home Assistant links for configuration panels and developer tools so documentation and the UI can deep-link into a running instance.",
  },
  {
    title: "Home Assistant Installer",
    tags: ["Contribution", "Home Assistant"],
    stack: ["Rust", "TypeScript", "Lit", "Tauri"],
    href: "https://github.com/home-assistant/installer",
    description:
      "I contribute to the Home Assistant installer, a desktop app that puts Home Assistant on a Raspberry Pi, a mini PC or a virtual machine, including opening external links from the Tauri app.",
  },
  {
    title: "System Bridge",
    stripName: "System Bridge integration",
    line: "Your computers in Home Assistant: sensors, media, power and notifications.",
    show: "strip",
    group: "home",
    logo: "https://brands.home-assistant.io/_/system_bridge/icon.png",
    tags: [
      "Contribution",
      "Home Assistant Integration",
      "Monitoring",
      "Automation",
    ],
    stack: ["Python", "Home Assistant"],
    href: "https://www.home-assistant.io/integrations/system_bridge",
    description:
      "Core integration for System Bridge with local push via Zeroconf, binary sensors, media players, notify, sensors, and update platforms. Monitor system data and send commands such as opening URLs or sending keypresses.",
  },
  {
    title: "OpenCode",
    stripName: "OpenCode integration",
    line: "Lets OpenCode agents answer Home Assistant Assist.",
    show: "strip",
    group: "home",
    logo: "custom_components/opencode/brand/dark_icon.png",
    tags: ["Home Assistant Integration", "OpenCode"],
    stack: ["Python", "Home Assistant"],
    href: "https://github.com/timmo001/ha-integration-opencode",
    description:
      "Lets OpenCode agents answer Home Assistant Assist, from the chat or a voice satellite. Each OpenCode server is one entry, and each agent on it is its own conversation agent, with its own model and instructions. It pairs with the OpenCode app or a server you run, streams the answer, and can use Home Assistant's tools on the entities exposed to Assist. Automations can hand it AI tasks. Install from the Marketplace.",
  },
  {
    title: "Overlay Effects",
    line: "Snow, confetti and more drawn over every Home Assistant page.",
    show: "strip",
    group: "home",
    logo: "custom_components/overlay_effects/brand/icon.png",
    tags: ["Home Assistant Integration"],
    stack: ["TypeScript", "Python", "Lit", "Three.js", "Home Assistant"],
    href: "https://github.com/timmo001/ha-overlay-effects",
    description:
      "Draws snow, leaves, confetti, fireworks and more over every Home Assistant page. Turn it on and pick the effect, amount and size from the integration, and choose the pages and conditions it stays off for. Clicks pass through, it stops while the tab is hidden, and it stays off when the browser asks for reduced motion. Install from the Marketplace.",
  },
  {
    title: "Home Notes",
    line: "A message board for everyone at home.",
    tags: ["Home Assistant Integration", "Notes"],
    stack: ["Python", "Home Assistant"],
    href: "https://github.com/timmo001/ha-integration-home-notes",
    description:
      "A message board for the home. Automations, scripts, agents and people send notes, and everyone sees the same ones. Actions, entities, Assist and blueprints are included. Install from the Marketplace. The Home notes card shows the board on a dashboard.",
  },
  {
    title: "Honeywell Lyric",
    line: "Honeywell Lyric thermostats in Home Assistant.",
    show: "strip",
    group: "home",
    logo: "https://brands.home-assistant.io/_/lyric/icon.png",
    tags: ["Contribution", "Home Assistant Integration", "Climate"],
    stack: ["Python", "Home Assistant"],
    href: "https://www.home-assistant.io/integrations/lyric",
    description:
      "Connects Honeywell Lyric thermostats via the cloud API. Climate control, select entities, and sensors through config flow and DHCP discovery.",
  },
  {
    title: "GoXLR Utility",
    tags: ["Archive", "Home Assistant Integration", "Marketplace"],
    stack: ["Python", "Home Assistant"],
    href: "https://github.com/timmo001/homeassistant-integration-goxlr-utility",
    description:
      "Connects GoXLR Utility, the third-party app from @GoXLR-on-Linux for controlling the GoXLR. Binary sensors, media players with volume control, and profile sensors. Does not connect to the official GoXLR application. I no longer use it.",
  },
  {
    title: "OVO Energy",
    line: "Energy use for UK OVO Energy accounts.",
    show: "strip",
    group: "home",
    logo: "https://brands.home-assistant.io/_/ovo_energy/icon.png",
    tags: [
      "Contribution",
      "Home Assistant Integration",
      "Energy",
      "Monitoring",
    ],
    stack: ["Python", "Home Assistant"],
    href: "https://www.home-assistant.io/integrations/ovo_energy",
    description:
      "Monitors OVO Energy accounts in the UK via config flow, with sensors for electricity and gas consumption, costs, and latest meter readings.",
  },
  {
    title: "Azure DevOps",
    line: "Pipelines and work items from Azure DevOps.",
    show: "strip",
    group: "home",
    logo: "https://brands.home-assistant.io/_/azure_devops/icon.png",
    tags: ["Contribution", "Home Assistant Integration", "CI/CD", "Monitoring"],
    stack: ["Python", "Home Assistant"],
    href: "https://www.home-assistant.io/integrations/azure_devops",
    description:
      "Cloud polling via config flow with sensors for latest builds, work items by type and state, and other project activity from your Azure DevOps instance.",
  },
  {
    title: "GitHub",
    line: "GitHub repositories. I wrote the first sensor and share it with @ludeeus.",
    show: "strip",
    group: "home",
    logo: "https://brands.home-assistant.io/_/github/dark_icon.png",
    tags: ["Contribution", "Home Assistant Integration", "Git", "Monitoring"],
    stack: ["Python", "Home Assistant"],
    href: "https://www.home-assistant.io/integrations/github",
    description:
      "OAuth-backed monitoring for repositories you own or have starred. Sensors for latest commits, issues, pull requests, releases, tags, and diagnostics such as stars, forks, and open discussions, updated from repository events.",
  },
];
