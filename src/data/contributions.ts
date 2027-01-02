// Work put into Home Assistant, for the home page. Only released work. In
// `others`, `@name` and `repo#123` become links to GitHub.
export type Contribution = {
  name: string;
  // Its main pull request, in the home-assistant organisation
  pr: string;
  // Its clip among the Home Assistant clips in demos.json: these are shown large
  clip?: string;
  line: string;
  // What I did, shown beside a large one's clip
  mine?: string;
  others: string;
};

export const contributions: Array<Contribution> = [
  {
    name: "Live demos in the Home Assistant docs",
    pr: "frontend#55640",
    clip: "docs-demos",
    line: "Cards and whole dashboards you can click inside the docs, in place of screenshots.",
    mine: "I took the live card embed on to sections, views and full tabbed dashboards, rolled the demos out across the user and contributor docs and wrote the contributor blog post announcing them.",
    others: "@balloob started the original embed (frontend#54348).",
  },
  {
    name: "Analog clock for dashboards",
    pr: "frontend#26557",
    clip: "analog-clock",
    line: "A clock face with sweeping or ticking seconds, numerals and date formats.",
    mine: "I built the analog style, its hand animation and seconds options, the date on the clock card and the date format presets.",
    others:
      "@mrdarrengriffin built the original card (frontend#24599); co-authored with @NoRi2909 and @bramkragten (frontend#26557); date card by @pcan08 (frontend#52994).",
  },
  {
    name: "Alert card and active alerts",
    pr: "frontend#53031",
    clip: "alert-card",
    line: "Unlocked doors and open windows, made hard to miss.",
    mine: "I built the alert card, its visual editor, the alert badge and the Active alerts sections on the Security and Home dashboards.",
    others:
      "Co-authored with @piitaya (frontend#53031), who also tuned the defaults (frontend#53774).",
  },
  {
    name: "Cover and valve favorites",
    pr: "frontend#29997",
    line: "Saved positions for blinds, garage doors and valves, one tap away.",
    others:
      "Co-authored with @MindFreeze (frontend#30190); cover dialog redesigned by @piitaya (frontend#55614).",
  },
  {
    name: "Tile card features",
    pr: "frontend#26608",
    line: "Media controls, valves, dates and temperature styles on one small card.",
    others:
      "Co-authored with @MindFreeze (frontend#26608), @wendevlin (frontend#51650) and @aschieweck (frontend#54923); original temperature feature by @piitaya (frontend#17697).",
  },
  {
    name: "Dialogs that become bottom sheets",
    pr: "frontend#28344",
    line: "Centred on a desktop, a sheet you swipe on a phone.",
    others:
      "Bottom sheet by @piitaya and @wendevlin (frontend#26948); co-authored with @MindFreeze (frontend#28344) and @bramkragten (frontend#29669).",
  },
  {
    name: "Loading skeletons",
    pr: "frontend#54325",
    line: "Placeholders that show while tables, graphs and logs load.",
    others:
      "Live-log skeletons by @erwindouna (frontend#55443); automation target loading by @cnotin (frontend#55782).",
  },
  {
    name: "Show cards by time of day",
    pr: "frontend#27790",
    line: "A time and weekday condition, and conditions you can drag into order.",
    others: "Co-authored with @MindFreeze (frontend#53252).",
  },
  {
    name: "Add to, quick search and log filters",
    pr: "frontend#51871",
    line: "Start an automation from a device, and share a filtered table as a link.",
    others:
      "Co-authored with @wendevlin (frontend#51871), @MindFreeze (frontend#29107) and @silamon (frontend#55105); logs filter by @erwindouna (frontend#54815).",
  },
  {
    name: "Core integrations",
    pr: "core#48156",
    line: "System Bridge, Honeywell Lyric, OVO Energy, Azure DevOps and GitHub.",
    others:
      "@ludeeus co-maintains GitHub (core#64190); @tr4nt0r added System Bridge's notify entity (core#171736).",
  },
];
