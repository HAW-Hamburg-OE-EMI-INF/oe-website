/**
 * Arrow buttons for the horizontally scrolling roadmap day row.
 *
 * A button is only shown while there is something to scroll to in its direction,
 * so no buttons appear when all days fit next to each other.
 */
function setupRoadmapScroller(scroller: HTMLElement) {
  const row = scroller.querySelector<HTMLElement>("[data-roadmap-days]");
  const prev = scroller.querySelector<HTMLButtonElement>('[data-roadmap-scroll="prev"]');
  const next = scroller.querySelector<HTMLButtonElement>('[data-roadmap-scroll="next"]');
  if (!row || !prev || !next) return;

  const setVisible = (button: HTMLButtonElement, other: HTMLButtonElement, visible: boolean) => {
    if (button.hidden === !visible) return;

    // Keep keyboard focus inside the control when the focused button disappears.
    const hadFocus = !visible && document.activeElement === button;
    button.hidden = !visible;
    if (hadFocus && !other.hidden) other.focus();
  };

  const update = () => {
    const maxScrollLeft = row.scrollWidth - row.clientWidth;
    const canScrollNext = row.scrollLeft < maxScrollLeft - 1;
    const canScrollPrev = row.scrollLeft > 1;

    // Reveal first, hide second, so focus can move to the other button.
    if (canScrollNext) setVisible(next, prev, true);
    if (canScrollPrev) setVisible(prev, next, true);
    if (!canScrollNext) setVisible(next, prev, false);
    if (!canScrollPrev) setVisible(prev, next, false);
  };

  /** Scrolls by one day tile; scroll snapping aligns the result. */
  const scrollByTile = (direction: 1 | -1) => {
    const tile = row.firstElementChild;
    if (!tile) return;

    const gap = Number.parseFloat(getComputedStyle(row).columnGap) || 0;
    row.scrollBy({ left: direction * (tile.getBoundingClientRect().width + gap) });
  };

  prev.addEventListener("click", () => scrollByTile(-1));
  next.addEventListener("click", () => scrollByTile(1));
  row.addEventListener("scroll", update, { passive: true });

  // Also fires when a hidden roadmap (study program picker) becomes visible.
  new ResizeObserver(update).observe(row);
  update();
}

document.querySelectorAll<HTMLElement>("[data-roadmap-scroller]").forEach(setupRoadmapScroller);
