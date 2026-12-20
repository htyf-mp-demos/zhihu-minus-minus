export const HOME_TAB_ITEM_WIDTH = 58;

/** Keep the selected home tab centered when the host capsule narrows its rail. */
export function getHomeTabScrollOffset(
  activeIndex: number,
  tabCount: number,
  viewportWidth: number,
) {
  if (tabCount <= 0 || viewportWidth <= 0) return 0;
  const index = Math.min(Math.max(activeIndex, 0), tabCount - 1);
  const maxOffset = Math.max(0, tabCount * HOME_TAB_ITEM_WIDTH - viewportWidth);
  return Math.min(
    maxOffset,
    Math.max(0, (index + 0.5) * HOME_TAB_ITEM_WIDTH - viewportWidth / 2),
  );
}
