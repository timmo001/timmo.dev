// Work put into Home Assistant, for the home page. In `others`, `@name` and
// `repo#123` become links to GitHub.
export type Contribution = {
  name: string;
  // Its main pull request, in the home-assistant organisation
  pr: string;
  // Its clip among the Home Assistant clips in demos.json: these are shown large
  clip?: string;
  // A label naming a release in ~/data/betas, gone once that release is out
  beta?: string;
  line: string;
  mine: string;
  others: string;
};

export const contributions: Array<Contribution> = [
  {
    name: "Live demos in the Home Assistant docs",
    pr: "frontend#55640",
    clip: "docs-demos",
    beta: "Partly in the 2027.1 beta",
    line: "Cards and whole dashboards you can click inside the docs, in place of screenshots.",
    mine: "I took the live card embed on to sections, views and full tabbed dashboards, rolled the demos out across the user and contributor docs and wrote the contributor blog post announcing them.",
    others:
      "@balloob started the original single-card embed (frontend#54348, with Claude and me as co-authors).",
  },
  {
    name: "States tool, rebuilt",
    pr: "frontend#56566",
    beta: "In the 2027.1 beta",
    line: "Resize and pin columns, and inspect a state beside the table.",
    mine: "I rebuilt it on the shared data table, and built the side inspector, column resizing and the pinned column.",
    others:
      "@BookCatKid (frontend#57365) and @Farenfv (frontend#57368) fixed tall-row scrolling afterwards. The data table underneath came from @bramkragten and other Home Assistant maintainers, and the split panel is from Web Awesome (first adopted by @maartenla).",
  },
  {
    name: "Analog clock for dashboards",
    pr: "frontend#26557",
    clip: "analog-clock",
    line: "A clock face with sweeping or ticking seconds, numerals and date formats.",
    mine: "I built the analog style, its hand animation and seconds options, the date on the clock card and the date format presets.",
    others:
      "@mrdarrengriffin shipped the original digital clock card (frontend#24599); @NoRi2909 and @bramkragten co-authored frontend#26557, @NoRi2909 co-authored the face style options (frontend#26711), Copilot co-authored the date option (frontend#28866), and @pcan08 added the date card (frontend#52994).",
  },
  {
    name: "Alert card and active alerts",
    pr: "frontend#53031",
    clip: "alert-card",
    line: "Unlocked doors and open windows, made hard to miss.",
    mine: "I built the alert card, its visual editor, the alert badge and the Active alerts sections on the Security and Home dashboards.",
    others:
      "@piitaya co-authored the first pull request (frontend#53031) and tuned defaults (frontend#53774, frontend#55436). @aguilaair, @maartenla and @MindFreeze made follow-up alert and security improvements in December 2026.",
  },
  {
    name: "Mermaid diagrams in Markdown",
    pr: "frontend#56333",
    beta: "In the 2027.1 beta",
    line: "Diagrams and footnotes in cards, release notes and app docs.",
    mine: "I added Mermaid rendering, footnotes, heading anchors and alignment to the shared Markdown.",
    others:
      "Copilot is credited as co-author on frontend#56333. It builds on Home Assistant's existing Markdown component and worker.",
  },
  {
    name: "Cover and valve favorites",
    pr: "frontend#29997",
    line: "Saved positions for blinds, garage doors and valves, one tap away.",
    mine: "I extended favorites to covers and valves, in their dialog and on tile cards.",
    others:
      "The hold-and-drag pattern came from light favorite colors, and @karwosts added that card feature in the same release. @MindFreeze co-authored frontend#30190; @piitaya later redesigned the cover dialog (frontend#55614).",
  },
  {
    name: "Tile card features",
    pr: "frontend#26608",
    beta: "Time feature in the 2027.1 beta",
    line: "Media controls, valves, dates, times and temperature styles on one small card.",
    mine: "I built the media playback, volume button, source and sound mode features, the valve, date and time features, the buttons-or-slider option for target temperature, and the popover that adapts to the screen.",
    others:
      "@MindFreeze co-authored frontend#26608 (with Copilot), frontend#27624 and frontend#51283; @wendevlin co-authored the adaptive popover (frontend#51650). @piitaya built the original target temperature feature (frontend#17697), and frontend#54923 (co-authored by @aschieweck) rebuilt the temperature half of @aschieweck's frontend#29377. The volume slider, bar gauge, fan controls, weather forecast, and later playback controls and ordering are other people's.",
  },
  {
    name: "Dialogs that become bottom sheets",
    pr: "frontend#28344",
    line: "Centred on a desktop, a sheet you swipe on a phone.",
    mine: "I set up the new dialogs and the adaptive wrapper, added the scroll fade and drag handle, moved over a hundred dialogs onto the new dialog component, and switched More Info and three other dialogs onto the adaptive wrapper.",
    others:
      "A shared effort: @piitaya created the bottom sheet (frontend#26948, with @wendevlin), @wendevlin added swipe to close (frontend#27537, with @piitaya) and co-authored the More Info adaptive switch (frontend#29664) and drag handle (frontend#29707, with @marcinbauer85), @MindFreeze co-authored frontend#28344, @bramkragten co-authored frontend#29669, and other maintainers moved dialogs over and later improved accessibility and camera sheets.",
  },
  {
    name: "Loading skeletons",
    pr: "frontend#54325",
    beta: "Partly in the 2027.1 beta",
    line: "Placeholders shaped like the cards they're waiting for.",
    mine: "I built the shared skeleton parts, the shape reader, the fade-in, and the dashboard, table, graph and log skeletons.",
    others:
      "Copilot is credited as co-author on frontend#54325, frontend#56089, frontend#56103 and frontend#56107. @erwindouna added live-log skeletons (frontend#55443, with me as co-author) and @cnotin added automation target loading states (frontend#55782).",
  },
  {
    name: "Show cards by time of day",
    pr: "frontend#27790",
    beta: "Partly in the 2027.1 beta",
    line: "A time and weekday condition, and conditions you can drag into order.",
    mine: "I built the time condition, condition row summaries, drag to reorder and the subscription API for custom cards.",
    others:
      "Copilot co-authored the row summaries (frontend#52817); @MindFreeze co-authored frontend#53252; @AlCalzone later refined first-weekday ordering and time summaries (frontend#57024, frontend#57031). The wider 2026.10 visibility tab redesign was a team effort.",
  },
  {
    name: "Add to, quick search and log filters",
    pr: "frontend#51871",
    line: "Start an automation from a device, and share a filtered table as a link.",
    mine: "I built the Related card and Add to flows, context-aware search, Ask Assist in search, tables kept in the address, log level filters and the searchable picker on My Home Assistant.",
    others:
      "@wendevlin co-authored frontend#51871, @MindFreeze co-authored frontend#29107, Claude co-authored frontend#54912 and @silamon co-authored two of the table query-param PRs (frontend#55105, frontend#55143). @erwindouna added the logs integration filter (frontend#54815), and @erwindouna and @gjohansson-ST made nearby debug-log improvements in 2026.12.",
  },
  {
    name: "Core integrations",
    pr: "core#200631",
    beta: "Latest quality levels in the 2027.1 beta",
    line: "System Bridge, Honeywell Lyric, OVO Energy, Azure DevOps and GitHub.",
    mine: "I created and am the sole code owner of System Bridge, Lyric, OVO Energy and Azure DevOps, and made the first GitHub sensor.",
    others:
      "@tr4nt0r added System Bridge's notify entity and entity translations (core#171736, core#171807), @epenet updated action field enums (core#195736, core#195960), @ludeeus co-maintains GitHub and rebuilt it with UI sign-in (core#64190), core reviewers (@MartinHjelmare, @frenck, @bdraco) co-authored commits on the initial PRs, and community contributors fixed Lyric edge cases.",
  },
];
