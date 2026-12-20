import {
  HOST_VERTICAL_GUTTER,
  withHostMinimumInsets,
  getCapsuleAvoidedRight,
  getMenuButtonRightInset,
  normalizeMenuButtonRect,
} from '../src/platform/hostSpacing';

test('bottom-sheet host gets stable vertical breathing room without shrinking real safe areas', () => {
  expect(withHostMinimumInsets({top: 0, right: 0, bottom: 0, left: 0})).toEqual({
    top: HOST_VERTICAL_GUTTER,
    right: 0,
    bottom: HOST_VERTICAL_GUTTER,
    left: 0,
  });
  expect(withHostMinimumInsets({top: 24, right: 3, bottom: 34, left: 4})).toEqual({
    top: 24,
    right: 3,
    bottom: 34,
    left: 4,
  });
});

const logicalCapsule = {top: 48, right: 380, bottom: 80, left: 292, width: 88, height: 32};

test('keeps plausible SDK capsule coordinates expressed in logical points', () => {
  expect(normalizeMenuButtonRect(logicalCapsule, {width: 390, height: 844})).toEqual(logicalCapsule);
});

test('rejects apparent physical-pixel coordinates instead of guessing their units', () => {
  const physical = Object.fromEntries(Object.entries(logicalCapsule).map(([key, value]) => [key, value * 3]));
  expect(normalizeMenuButtonRect(physical, {width: 390, height: 844})).toBeNull();
});

test('rejects missing, invalid and impossible capsule geometry', () => {
  expect(normalizeMenuButtonRect(null, {width: 390, height: 844})).toBeNull();
  expect(normalizeMenuButtonRect({...logicalCapsule, left: Number.NaN}, {width: 390, height: 844})).toBeNull();
  expect(normalizeMenuButtonRect({...logicalCapsule, right: 5000}, {width: 390, height: 844})).toBeNull();
});

test('only elements intersecting the capsule on both axes lose right-side width', () => {
  expect(getCapsuleAvoidedRight({left: 240, right: 380, top: 48, bottom: 92}, logicalCapsule, 390, 8)).toBe(284);
  expect(getCapsuleAvoidedRight({left: 0, right: 44, top: 48, bottom: 92}, logicalCapsule, 390, 8)).toBe(390);
  expect(getCapsuleAvoidedRight({left: 240, right: 380, top: 100, bottom: 144}, logicalCapsule, 390, 8)).toBe(390);
});

test('a 44pt action target can fit before the capsule with a safety gap', () => {
  const right = getCapsuleAvoidedRight({left: 240, right: 380, top: 44, bottom: 88}, logicalCapsule, 390, 8);
  expect(right - 44).toBeGreaterThanOrEqual(0);
  expect(right).toBeLessThan(logicalCapsule.left);
});

test('header right inset changes only when its control intersects the capsule on both axes', () => {
  const control = {top: 48, bottom: 88, controlWidth: 40, controlRightInset: 24};
  expect(getMenuButtonRightInset(control, logicalCapsule, 390)).toBe(106);
  expect(getMenuButtonRightInset({...control, top: 100, bottom: 140}, logicalCapsule, 390)).toBe(0);
  const leftCapsule = {top: 48, right: 108, bottom: 80, left: 20, width: 88, height: 32};
  expect(getMenuButtonRightInset(control, leftCapsule, 390)).toBe(0);
  expect(getMenuButtonRightInset(control, null, 390)).toBe(0);
});

test('normalization responds to dimension changes', () => {
  const portrait = normalizeMenuButtonRect(logicalCapsule, {width: 390, height: 844});
  const narrow = normalizeMenuButtonRect(logicalCapsule, {width: 280, height: 844});
  expect(portrait).toEqual(logicalCapsule);
  expect(narrow).toBeNull();
});
