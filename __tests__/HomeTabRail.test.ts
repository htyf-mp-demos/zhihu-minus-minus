import {getHomeTabScrollOffset} from '../src/utils/homeTabRail';

test('all five home tabs stay in place when the rail fits the viewport', () => {
  expect(getHomeTabScrollOffset(4, 5, 302)).toBe(0);
});

test('selected tabs scroll into a capsule-narrowed rail without exceeding its ends', () => {
  expect(getHomeTabScrollOffset(0, 5, 212)).toBe(0);
  expect(getHomeTabScrollOffset(2, 5, 212)).toBe(39);
  expect(getHomeTabScrollOffset(4, 5, 212)).toBe(78);
  expect(getHomeTabScrollOffset(8, 5, 212)).toBe(78);
});
