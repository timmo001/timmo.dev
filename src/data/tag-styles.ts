type TagStyle = {
  backgroundColor: string;
};

const HA_BLUE = "#03A9F4";

const HA_INTEGRATION = "#0277BD";

const HA_CARD = "#29B6F6";

const HA_CARD_FEATURE = "#4FC3F7";

const HA_DASHBOARD = "#039BE5";

const tagStyles = new Map(
  Object.entries({
    Agents: {
      backgroundColor: "#8b5cf6",
    },
    Archive: {
      backgroundColor: "#64748b",
    },
    Arch: {
      backgroundColor: "#1793d1",
    },
    Automation: {
      backgroundColor: "#c026d3",
    },
    Astro: {
      backgroundColor: "#bc52ee",
    },
    Audio: {
      backgroundColor: "#f59e0b",
    },
    Blume: {
      backgroundColor: "#6182d4",
    },
    "Bubble Tea": {
      backgroundColor: "#ff75b7",
    },
    Calendar: {
      backgroundColor: "#2563eb",
    },
    Climate: {
      backgroundColor: "#0891b2",
    },
    CLI: {
      backgroundColor: "#52525b",
    },
    Commands: {
      backgroundColor: "#4f46e5",
    },
    Contribution: {
      backgroundColor: "#059669",
    },
    Convex: {
      backgroundColor: "#d97706",
    },
    CSS: {
      backgroundColor: "#1572B6",
    },
    "CI/CD": {
      backgroundColor: "#ea580c",
    },
    Cloudflare: {
      backgroundColor: "#f38020",
    },
    "Desktop App": {
      backgroundColor: "#b45309",
    },
    Documentation: {
      backgroundColor: "#0369a1",
    },
    Effect: {
      backgroundColor: "#be185d",
    },
    Energy: {
      backgroundColor: "#ca8a04",
    },
    Extension: {
      backgroundColor: "#4285f4",
    },
    Forecast: {
      backgroundColor: "#0284c7",
    },
    Geolocation: {
      backgroundColor: "#059669",
    },
    Git: {
      backgroundColor: "#f05032",
    },
    Groundwork: {
      backgroundColor: "#818cf8",
    },
    Go: {
      backgroundColor: "#00758F",
    },
    "GitHub Actions": {
      backgroundColor: "#24292f",
    },
    Marketplace: {
      backgroundColor: "#6d28d9",
    },
    Herdr: {
      backgroundColor: "#0891b2",
    },
    Hyprland: {
      backgroundColor: "#0891b2",
    },
    JavaScript: {
      backgroundColor: "#c9a227",
    },
    JSON: {
      backgroundColor: "#c4a000",
    },
    MUI: {
      backgroundColor: "#007fff",
    },
    MCP: {
      backgroundColor: "#2563eb",
    },
    "Home Assistant": {
      backgroundColor: HA_BLUE,
    },
    "Home Assistant Card": {
      backgroundColor: HA_CARD,
    },
    "Home Assistant Card Feature": {
      backgroundColor: HA_CARD_FEATURE,
    },
    "Home Assistant Dashboard": {
      backgroundColor: HA_DASHBOARD,
    },
    "Home Assistant Integration": {
      backgroundColor: HA_INTEGRATION,
    },
    Lit: {
      backgroundColor: "#324fff",
    },
    Linting: {
      backgroundColor: "#65a30d",
    },
    Lists: {
      backgroundColor: "#db2777",
    },
    Lua: {
      backgroundColor: "#1e3a8a",
    },
    Markdown: {
      backgroundColor: "#374151",
    },
    Monitoring: {
      backgroundColor: "#0d9488",
    },
    Navigation: {
      backgroundColor: "#4f46e5",
    },
    "Next.js": {
      backgroundColor: "#171717",
    },
    Notes: {
      backgroundColor: "#e11d48",
    },
    OpenTUI: {
      backgroundColor: "#059669",
    },
    Omarchy: {
      backgroundColor: "#7e22ce",
    },
    OpenCode: {
      backgroundColor: "#ea580c",
    },
    Oxlint: {
      backgroundColor: "#d97706",
    },
    Plugins: {
      backgroundColor: "#6366f1",
    },
    Prisma: {
      backgroundColor: "#2d3748",
    },
    PWA: {
      backgroundColor: "#7c3aed",
    },
    Python: {
      backgroundColor: "#3572A5",
    },
    QML: {
      backgroundColor: "#41cd52",
    },
    React: {
      backgroundColor: "#087ea4",
    },
    Renovate: {
      backgroundColor: "#f9322c",
    },
    Rust: {
      backgroundColor: "#dea584",
    },
    Skills: {
      backgroundColor: "#9333ea",
    },
    Solid: {
      backgroundColor: "#2c4f7c",
    },
    SDK: {
      backgroundColor: "#0284c7",
    },
    Shell: {
      backgroundColor: "#3d7c3f",
    },
    Stack: {
      backgroundColor: "#0f766e",
    },
    Starlight: {
      backgroundColor: "#7c3aed",
    },
    Stow: {
      backgroundColor: "#78716c",
    },
    Tailwind: {
      backgroundColor: "#06b6d4",
    },
    Tauri: {
      backgroundColor: "#ffc131",
    },
    TUI: {
      backgroundColor: "#7c3aed",
    },
    TypeScript: {
      backgroundColor: "#3178c6",
    },
    "Web Components": {
      backgroundColor: "#0d9488",
    },
    Waybar: {
      backgroundColor: "#2563eb",
    },
    YAML: {
      backgroundColor: "#cb171e",
    },
    WebSocket: {
      backgroundColor: "#0f766e",
    },
  } satisfies Record<string, TagStyle>),
);

const defaultTagStyle: TagStyle = {
  backgroundColor: "#6366f1",
};

export function getTagStyle(label: string): TagStyle {
  return tagStyles.get(label) ?? defaultTagStyle;
}
