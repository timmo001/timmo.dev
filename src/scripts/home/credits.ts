// Contribution credits panel: opens when a footnote marker or #h-credits hash
// points inside it, and scrolls the referenced credit into view.
import { queryElement } from "~/scripts/dom";

const panel = queryElement(document, "#h-credits", HTMLElement);
const section = queryElement(document, "#contributions", HTMLElement);

function reveal(id: string) {
  if (!panel || !id) {
    return;
  }

  const target = document.getElementById(id);

  if (!target || (target !== panel && !panel.contains(target))) {
    return;
  }

  panel.setAttribute("open", "");

  // A frame for the panel to start opening, then its glide, so the credit has
  // its final place when scrolled to
  requestAnimationFrame(() => {
    const details = panel.shadowRoot?.querySelector("details");
    const opening = details?.getAnimations({ subtree: true }) ?? [];

    void Promise.allSettled(
      opening.map((animation) => animation.finished),
    ).then(() => {
      target.scrollIntoView({
        block: target === panel ? "start" : "center",
      });

      if (target !== panel) {
        target.focus({ preventScroll: true });
      }
    });
  });
}

function fromHash() {
  if (location.hash.length > 1) {
    reveal(location.hash.slice(1));
  }
}

section?.addEventListener("click", ({ target }) => {
  const link = target instanceof Element ? target.closest("a.home-ref") : null;
  const href = link?.getAttribute("href");

  if (href?.startsWith("#")) {
    reveal(href.slice(1));
  }
});

window.addEventListener("hashchange", fromHash);

fromHash();
