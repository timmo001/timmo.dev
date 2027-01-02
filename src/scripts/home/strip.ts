// The logo strip: hover or keyboard focus shows a logo's card, a press on the
// logo toggles it, and Esc or a press elsewhere closes it.
import { queryElement, queryElements } from "~/scripts/dom";

const strip = queryElement(document, ".home-strip", HTMLElement);
const items = strip ? queryElements(strip, "li", HTMLLIElement) : [];

const button = (item: HTMLElement) =>
  queryElement(item, ":scope > button", HTMLButtonElement);

function open(item: HTMLElement, on: boolean) {
  if (on) {
    for (const other of items) {
      if (other !== item) {
        open(other, false);
      }
    }
  }

  const pop = queryElement(item, ".home-pop", HTMLElement);

  button(item)?.setAttribute("aria-expanded", String(on));

  if (!pop || !strip) {
    return;
  }

  pop.hidden = !on;

  if (on) {
    // Keeps the card inside the strip
    pop.style.marginLeft = "0px";

    const box = pop.getBoundingClientRect();
    const edge = strip.getBoundingClientRect();

    pop.style.marginLeft = `${Math.max(edge.left - box.left, Math.min(0, edge.right - box.right))}px`;
  }
}

for (const item of items) {
  const press = button(item);
  // Open because the mouse is over it, and not yet pressed
  let hovered = false;

  item.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") {
      hovered = press?.getAttribute("aria-expanded") !== "true";
      open(item, true);
    }
  });
  item.addEventListener("pointerleave", (event) => {
    if (
      event.pointerType === "mouse" &&
      !item.contains(document.activeElement)
    ) {
      open(item, false);
    }
  });
  press?.addEventListener("focus", () => {
    if (press.matches(":focus-visible")) {
      open(item, true);
    }
  });
  item.addEventListener("focusout", (event) => {
    if (
      event.relatedTarget instanceof Node &&
      !item.contains(event.relatedTarget)
    ) {
      open(item, false);
    }
  });
  press?.addEventListener("click", (event) => {
    const shown = press.getAttribute("aria-expanded") === "true";
    // The mouse's first press keeps what hovering showed, rather than take it
    // away. A key press, with no detail, always toggles.
    open(item, !shown || (hovered && event.detail > 0));
    hovered = false;
  });
  item.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      press?.focus();
      open(item, false);
    }
  });
}

document.addEventListener("pointerdown", ({ target }) => {
  for (const item of items) {
    if (target instanceof Node && !item.contains(target)) {
      open(item, false);
    }
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    for (const item of items) {
      open(item, false);
    }
  }
});
