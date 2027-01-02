import assert from "node:assert/strict";
import { test } from "node:test";

import { contributions, projects, type NavItem } from "~/data/navigation";
import { demos } from "~/lib/demos";
import {
  buildProjectList,
  nextProject,
  type ProjectListInput,
} from "~/lib/project-list";

const committed: ProjectListInput = {
  projects,
  haProjects: [],
  contributions: [],
  integrations: contributions,
  scores: new Map(),
  facts: null,
  media: demos,
};

const ids = (entries: Array<{ id: string }>) =>
  entries.map((entry) => entry.id);

const item = (title: string, extra: Partial<NavItem> = {}): NavItem => ({
  title,
  href: `https://github.com/timmo001/${title}`,
  description: title,
  ...extra,
});

void test("features the chosen six in their order, without GitHub", () => {
  const list = buildProjectList(committed);

  assert.deepEqual(ids(list.featured), [
    "system-bridge",
    "home-assistant",
    "kestrel",
    "groundwork",
    "triage",
    "ha-bridge",
  ]);
  assert.equal(list.featured[1]?.page, "/#contributions");
  assert.equal(nextProject(list, "triage")?.id, "ha-bridge");
  assert.equal(nextProject(list, "ha-bridge")?.id, "system-bridge");
});

void test("keeps Cardstock off the home page but in the list", () => {
  const list = buildProjectList(committed);
  const home = [...list.featured, ...list.strip, ...list.listed];

  assert.ok(ids(list.all).includes("cardstock"));
  assert.ok(!ids(home).includes("cardstock"));
});

void test("orders by activity, which featuring doesn't change", () => {
  const list = buildProjectList({
    ...committed,
    projects: [
      item("quiet", { show: "featured" }),
      item("busy"),
      item("between"),
    ],
    integrations: [],
    scores: new Map([
      ["https://github.com/timmo001/busy", 5],
      ["https://github.com/timmo001/between", 2],
    ]),
  });

  assert.deepEqual(ids(list.all), [
    "home-assistant",
    "busy",
    "between",
    "quiet",
  ]);
});

void test("lists what GitHub finds once, as listed Home Assistant work", () => {
  const found = item("ha-card-new", { tags: ["Marketplace"] });

  const list = buildProjectList({
    ...committed,
    projects: [found],
    haProjects: [found],
    integrations: [],
  });

  const matches = list.all.filter((entry) => entry.id === "ha-card-new");

  assert.equal(matches.length, 1);
  assert.equal(matches[0]?.section, "marketplace");
  assert.equal(matches[0]?.group, "home");
  assert.deepEqual(ids(list.listed), ["ha-card-new"]);
});

void test("leaves out what another entry includes, and counts its activity", () => {
  const card = item("ha-card-both", { tags: ["Marketplace"] });

  const list = buildProjectList({
    ...committed,
    projects: [item("other")],
    haProjects: [card],
    integrations: [item("ha-integration-both", { includes: [card.href] })],
    scores: new Map([
      ["https://github.com/timmo001/ha-integration-both", 2],
      [card.href, 3],
    ]),
  });

  assert.ok(!ids(list.all).includes("ha-card-both"));
  assert.equal(
    list.all.find((entry) => entry.id === "ha-integration-both")?.score,
    5,
  );
});

void test("keeps a project that's only for Home Assistant in its section", () => {
  const list = buildProjectList(committed);

  assert.deepEqual(
    ids(list.all.filter((entry) => entry.section === "home-assistant")),
    ["home-assistant-apps", "ha-bridge"],
  );
});
