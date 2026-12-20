import {resolveHostLaunchPath, resolveIncomingZhihuUrl} from '../src/platform/launchRoute';

test.each([
  ['/questions/123?utm_source=share', '/question/123'],
  ['https://www.zhihu.com/answer/456?foo=bar', '/answer/456'],
  ['zhihu://pin/789', '/pin/789'],
])('navigates a recognized HTYF launch path %s', (input, expected) => {
  expect(resolveHostLaunchPath({path: input})).toBe(expected);
});

test.each([undefined, null, {}, {path: '/settings/appearance'}, {path: 'https://example.com/question/123'}, {path: '/'}, {path: 123}])(
  'ignores an unsupported or absent host launch path', (options) => {
    expect(resolveHostLaunchPath(options as {path?: unknown} | null | undefined)).toBeNull();
  },
);

test.each([
  ['https://www.zhihu.com/questions/123?utm_source=share', '/question/123'],
  ['zhihu://answer/456', '/answer/456'],
  ['https://zhuanlan.zhihu.com/p/789', '/article/789'],
])('normalizes a React Native Linking URL %s', (input, expected) => {
  expect(resolveIncomingZhihuUrl(input)).toBe(expected);
});

test.each([null, '', 'https://example.com/question/123', 'exp+app://expo-development-client/question/123'])(
  'ignores a URL that is not a Zhihu deep link: %s', input => {
    expect(resolveIncomingZhihuUrl(input)).toBeNull();
  },
);
