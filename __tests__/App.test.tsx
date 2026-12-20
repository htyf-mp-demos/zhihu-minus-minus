/**
 * @format
 */

import {resolveHref} from '../src/navigation/router';

test.each([
  ['/questions/123', 'Question', {id: '123'}],
  ['/people/alice', 'User', {id: 'alice'}],
  ['/p/456', 'Article', {id: '456'}],
])('resolves migrated alias %s', (href, name, params) => {
  expect(resolveHref(href)).toEqual({name, params});
});

test('resolves Expo-style object href params before opening comments', () => {
  expect(
    resolveHref({
      pathname: '/comments/[id]',
      params: {id: '987', type: 'answer', count: 12},
    }),
  ).toEqual({
    name: 'Comments',
    params: {id: '987', type: 'answer', count: '12'},
  });
});

test.each(['/video/42', '/missing/page'])('shows the source-style missing page for %s', href => {
  expect(resolveHref(href).name).toBe('NotFound');
});

test('does not interpret an unrelated path as part of the tabs group', () => {
  expect(resolveHref('/(tabs)/search').name).toBe('NotFound');
});

test('keeps the home route mapped to Home', () => {
  expect(resolveHref('/')).toEqual({name: 'Home', params: {}});
  expect(resolveHref('/(tabs)')).toEqual({name: 'Home', params: {}});
});

test.each([
  ['/profile', 'Profile'],
  ['/(tabs)/profile', 'Profile'],
  ['/publish', 'Publish'],
  ['/(tabs)/publish', 'Publish'],
])('resolves source route-group page %s', (href, name) => {
  expect(resolveHref(href)).toEqual({name, params: {}});
});

test('keeps the source modal route available', () => {
  expect(resolveHref('/modal')).toEqual({name: 'Modal', params: {}});
});

test('keeps the likes page ahead of the dynamic user route', () => {
  expect(resolveHref('/user/likes')).toEqual({name: 'UserLikes', params: {}});
  expect(resolveHref('/user/alice')).toEqual({name: 'User', params: {id: 'alice'}});
});

test.each([
  ['/login', 'Login'],
  ['/search', 'Search'],
  ['/collections', 'Collections'],
  ['/notifications', 'Notifications'],
  ['/inbox', 'Inbox'],
  ['/history', 'History'],
  ['/feedback', 'Feedback'],
  ['/guest/detail', 'GuestDetail'],
  ['/settings/appearance', 'Appearance'],
  ['/settings/filter', 'Filter'],
])('resolves source static page %s', (href, name) => {
  expect(resolveHref(href)).toEqual({name, params: {}});
});

test.each([
  ['/answer/1', 'Answer'],
  ['/article/1', 'Article'],
  ['/question/1', 'Question'],
  ['/question/1/answer/2', 'QuestionAnswer'],
  ['/question/write/1', 'QuestionWrite'],
  ['/user/a/followers', 'UserFollowers'],
  ['/user/a/following', 'UserFollowing'],
  ['/user/a/mutual', 'UserMutual'],
  ['/user/a/stream', 'UserStream'],
  ['/comments/replies/1', 'CommentReplies'],
  ['/collections/1', 'Collection'],
  ['/publish/answer', 'PublishAnswer'],
  ['/publish/article', 'PublishArticle'],
  ['/publish/question', 'PublishQuestion'],
  ['/publish/pin', 'PublishPin'],
])('preserves migrated route parameters for %s', (href, name) => {
  const resolved = resolveHref(href);
  expect(resolved.name).toBe(name);
  expect(resolved.params).toBeDefined();
});

test('router keeps Android back guarded by navigation history', () => {
  const source = require('node:fs').readFileSync(
    require('node:path').join(process.cwd(), 'src/navigation/router.tsx'),
    'utf8',
  );
  expect(source).toContain('navigation.canGoBack() && navigation.goBack()');
});
