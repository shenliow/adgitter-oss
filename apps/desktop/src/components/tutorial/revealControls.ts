/**
 * Hover-only controls: the tutorial has to point at buttons that the UI keeps
 * invisible until their row is hovered (`.acts { opacity: 0 }`). While such a
 * control is a tutorial target, its hover container gets
 * `data-tutorial-reveal`, which `app.css` turns into `opacity: 1`.
 */
export const REVEAL_ATTR = "data-tutorial-reveal";

/** The element whose opacity hides `el`, or null when `el` is already shown. */
export function revealHost(el: Element): Element | null {
  const acts = el.closest(".acts");
  if (acts) return acts;
  return getComputedStyle(el).opacity === "0" ? el : null;
}

/**
 * Mark the hosts of `controls` and unmark those of earlier calls that are no
 * longer controls. `marked` is the caller's memory between calls; pass an
 * empty `controls` to clear everything (step change, overlay teardown).
 */
export function syncReveal(controls: Element[], marked: Set<Element>): void {
  const want = new Set<Element>();
  for (const c of controls) {
    const host = revealHost(c);
    if (host) want.add(host);
  }
  for (const el of marked)
    if (!want.has(el)) {
      el.removeAttribute(REVEAL_ATTR);
      marked.delete(el);
    }
  for (const el of want)
    if (!marked.has(el)) {
      el.setAttribute(REVEAL_ATTR, "");
      marked.add(el);
    }
}
