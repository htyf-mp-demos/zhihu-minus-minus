export type HostInsets = {top: number; right: number; bottom: number; left: number};
export type Rect = {top: number; right: number; bottom: number; left: number; width: number; height: number};
export type RightControlBounds = {top: number; bottom: number; controlWidth?: number; controlRightInset?: number};

export const HOST_VERTICAL_GUTTER = 12;

export function withHostMinimumInsets(insets: HostInsets): HostInsets {
  return {
    ...insets,
    top: Math.max(HOST_VERTICAL_GUTTER, insets.top || 0),
    bottom: Math.max(HOST_VERTICAL_GUTTER, insets.bottom || 0),
  };
}

function isPlausibleRect(rect: Rect, window: {width: number; height: number}) {
  return (
    Object.values(rect).every(Number.isFinite) &&
    rect.left >= 0 &&
    rect.top >= 0 &&
    rect.right > rect.left &&
    rect.bottom > rect.top &&
    rect.width > 0 &&
    rect.height > 0 &&
    rect.right <= window.width &&
    rect.bottom <= window.height
  );
}

export function normalizeMenuButtonRect(
  raw: Partial<Rect> | null | undefined,
  window: {width: number; height: number},
): Rect | null {
  if (!raw) return null;
  const rect: Rect = {
    top: Number(raw.top),
    right: Number(raw.right),
    bottom: Number(raw.bottom),
    left: Number(raw.left),
    width: Number(raw.width),
    height: Number(raw.height),
  };
  // HTYF's RN SDK already reports window coordinates in logical points.
  // Scaling an out-of-bounds rectangle by PixelRatio can turn corrupt data
  // into a plausible but misplaced occlusion area.
  return isPlausibleRect(rect, window) ? rect : null;
}

export function getCapsuleAvoidedRight(
  element: {left: number; right: number; top: number; bottom: number},
  capsule: Rect | null,
  fullRight: number,
  gap = 8,
) {
  const overlaps = capsule &&
    element.left < capsule.right + gap && element.right > capsule.left - gap &&
    element.top < capsule.bottom + gap && element.bottom > capsule.top - gap;
  return overlaps ? Math.min(fullRight, capsule.left - gap) : fullRight;
}

/** Returns the right inset needed only when a header control intersects the capsule. */
export function getMenuButtonRightInset(
  element: RightControlBounds,
  capsule: Rect | null,
  windowWidth: number,
  gap = 8,
) {
  const right = windowWidth - (element.controlRightInset ?? 0);
  const allowedRight = getCapsuleAvoidedRight(
    {
      left: right - (element.controlWidth ?? right),
      right,
      top: element.top,
      bottom: element.bottom,
    },
    capsule,
    windowWidth,
    gap,
  );
  return Math.min(windowWidth, Math.max(0, windowWidth - allowedRight));
}
