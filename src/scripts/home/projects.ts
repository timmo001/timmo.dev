// More projects: the search over every project, and the preview of a row's
// clip, beside the list or, on a narrow screen, under its row.
import { queryElement, queryElements } from "~/scripts/dom";

const root = queryElement(document, ".home-more", HTMLElement);

const all = (selector: string) =>
  root ? queryElements(root, selector, HTMLElement) : [];

const pane = root && queryElement(root, ".home-pane", HTMLElement);
const rows = all(".home-row");
const groups = all("[data-group]");
const panels = all(".home-preview");
const output = root?.querySelector("output");
const narrow = matchMedia("(max-width: 53.75em)");

let shown = panels.find((panel) => !panel.hidden)?.dataset.for;

// The row a narrow screen shows its preview under
let under: string | undefined;

function place() {
  for (const panel of panels) {
    const id = panel.dataset.for;
    const row = rows.find((item) => item.dataset.id === id);
    const home = narrow.matches ? row : pane;

    panel.hidden = id !== (narrow.matches ? under : shown);

    if (home && panel.parentElement !== home) {
      home.appendChild(panel);
    }
  }

  // An empty preview pane isn't drawn
  if (pane) {
    pane.hidden = !panels.some(
      (panel) => panel.parentElement === pane && !panel.hidden,
    );
  }

  for (const row of rows) {
    const on = row.dataset.id === (narrow.matches ? under : shown);

    row.classList.toggle("on", on);
    row.querySelector("[data-preview]")?.toggleAttribute("pressed", on);
  }
}

function search(value: string) {
  const query = value.trim().toLowerCase();
  let found = 0;

  for (const row of rows) {
    const match = query
      ? (row.dataset.find?.includes(query) ?? false)
      : row.dataset.listed !== undefined;

    row.hidden = !match;
    found += Number(match);
  }

  for (const group of groups) {
    const any = group.querySelector(".home-row:not([hidden])") !== null;

    group.hidden = !any;

    if (group.dataset.archived !== undefined) {
      group
        .querySelector("gw-expansion")
        ?.toggleAttribute("open", Boolean(query) && any);
    }
  }

  // A preview only stays while its row does
  const visible = (id: string | undefined) =>
    rows.some((row) => row.dataset.id === id && !row.hidden);

  if (!visible(shown)) {
    shown = rows.find(
      (row) =>
        !row.hidden &&
        panels.some((panel) => panel.dataset.for === row.dataset.id),
    )?.dataset.id;
  }

  if (!visible(under)) {
    under = undefined;
  }

  place();

  if (output) {
    output.textContent = query
      ? found
        ? `${found} ${found === 1 ? "project" : "projects"}`
        : "No project matches"
      : "";
  }
}

// The row an event came from
function rowId(target: EventTarget | null) {
  const row = target instanceof Element ? target.closest(".home-row") : null;

  return row instanceof HTMLElement ? row.dataset.id : undefined;
}

function show(id: string) {
  if (panels.some((panel) => panel.dataset.for === id)) {
    shown = id;
    place();
  }
}

root?.addEventListener("input", ({ target }) => {
  if (target instanceof HTMLInputElement) {
    search(target.value);
  }
});

for (const type of ["pointerover", "focusin"]) {
  root?.addEventListener(type, ({ target }) => {
    const id = rowId(target);

    if (id && !narrow.matches) {
      show(id);
    }
  });
}

root?.addEventListener("click", ({ target }) => {
  const button =
    target instanceof Element ? target.closest("[data-preview]") : null;

  const id = rowId(button);

  if (!id) {
    return;
  }

  if (narrow.matches) {
    under = under === id ? undefined : id;
    place();
  } else {
    show(id);
    // A press on the row shown leaves it shown
    queueMicrotask(place);
  }
});

narrow.addEventListener("change", place);

place();
