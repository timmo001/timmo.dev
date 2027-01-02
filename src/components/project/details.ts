// What each project page says beyond the project list: where it runs and how to
// get it.
type Link = { label: string; href: string };

export type ProjectDetails = {
  // Said under the main clip
  made?: string;
  runsOn: Array<{ term: string; text: string; link?: Link }>;
};

const LICENCE = { term: "Licence", text: "Apache 2.0" };

const byProject = {
  "system-bridge": {
    made: "Its data is made up.",
    runsOn: [
      {
        term: "Computers",
        text: "Linux and Windows. macOS is experimental: built from source, with no ready-made builds.",
        link: {
          label: "Install",
          href: "https://system-bridge.timmo.dev/install",
        },
      },
      {
        term: "Home Assistant",
        text: "An integration, with a dashboard from the Marketplace.",
        link: {
          label: "Integration",
          href: "https://www.home-assistant.io/integrations/system_bridge",
        },
      },
      {
        term: "Phone",
        text: "An Android app, from its F-Droid repository or each release.",
        link: {
          label: "Android app",
          href: "https://system-bridge.timmo.dev/using/android",
        },
      },
      {
        term: "Omarchy",
        text: "An optional bar plugin.",
        link: {
          label: "Plugin",
          href: "https://system-bridge.timmo.dev/using/omarchy",
        },
      },
      LICENCE,
    ],
  },
  kestrel: {
    made: "Made-up cameras.",
    runsOn: [
      {
        term: "Computers",
        text: "A server and CLI for Linux: Arch, Debian and RPM packages, or an archive.",
        link: { label: "Install", href: "https://kestrel.timmo.dev/install" },
      },
      { term: "Container", text: "A container image of the server." },
      { term: "Browser", text: "A web client that installs as an app." },
      {
        term: "Phone",
        text: "An app for Android 14 or later.",
        link: {
          label: "Android app",
          href: "https://kestrel.timmo.dev/running#android-app",
        },
      },
      {
        term: "Home Assistant",
        text: "A Home Assistant app that runs the server.",
        link: {
          label: "App repository",
          href: "https://github.com/timmo001/home-assistant-apps",
        },
      },
      {
        term: "Integration",
        text: "Its cameras in Home Assistant, with detections and recordings.",
        link: {
          label: "About the integration",
          href: "https://kestrel.timmo.dev/home-assistant",
        },
      },
      { term: "Agents", text: "A CLI with MCP, and an OpenCode plugin." },
      LICENCE,
    ],
  },
  groundwork: {
    runsOn: [
      {
        term: "Web",
        text: "Themes, tokens and web components.",
        link: {
          label: "Install",
          href: "https://groundwork.timmo.dev/components/install",
        },
      },
      {
        term: "Omarchy",
        text: "Shared panel components.",
        link: {
          label: "Panels",
          href: "https://groundwork.timmo.dev/platforms/desktop/panels",
        },
      },
      {
        term: "Phone",
        text: "Installed web apps and Android.",
        link: {
          label: "Phones",
          href: "https://groundwork.timmo.dev/platforms/phones",
        },
      },
      LICENCE,
    ],
  },
  triage: {
    runsOn: [
      {
        term: "Machines",
        text: "Reads the systemd journal on each Linux machine.",
        link: { label: "Install", href: "https://triage.timmo.dev/install" },
      },
      {
        term: "Server",
        text: "One server of yours keeps the issues, with a web app.",
      },
      {
        term: "Home Assistant",
        text: "A Home Assistant app.",
        link: {
          label: "App repository",
          href: "https://github.com/timmo001/home-assistant-apps",
        },
      },
      { term: "Code", text: "Effect client libraries." },
      LICENCE,
    ],
  },
  "ha-bridge": {
    runsOn: [
      {
        term: "Linux",
        text: "A user service and a CLI, with Arch, Debian and RPM packages.",
        link: { label: "Install", href: "https://ha-bridge.timmo.dev/install" },
      },
      {
        term: "Status bars",
        text: "The CLI prints JSON for bars.",
        link: {
          label: "Bar JSON",
          href: "https://ha-bridge.timmo.dev/using/bar-json",
        },
      },
      LICENCE,
    ],
  },
} satisfies Record<string, ProjectDetails>;

// By project id
export const projectDetails = new Map<string, ProjectDetails>(
  Object.entries(byProject),
);
