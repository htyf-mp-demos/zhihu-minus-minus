import React, {useEffect, useLayoutEffect} from 'react';
import {Pressable, Text} from 'react-native';
import {
  CommonActions,
  createNavigationContainerRef,
  StackActions,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';

export type Href = string | {pathname: string; params?: Record<string, unknown>};

export const navigationRef = createNavigationContainerRef<any>();

export function pushHref(href: Href) {
  if (!navigationRef.isReady()) return false;
  const target = resolveHref(href);
  navigationRef.dispatch(StackActions.push(target.name, target.params));
  return true;
}

function hrefToPath(href: Href) {
  if (typeof href === 'string') return href;
  const consumedParams = new Set<string>();
  const pathname = href.pathname.replace(/\[([^\]]+)\]/g, (token, rawKey) => {
    const key = String(rawKey).replace(/^\.\.\./, '');
    const value = href.params?.[key];
    if (value == null) return token;
    consumedParams.add(key);
    return encodeURIComponent(String(value));
  });
  const query = new URLSearchParams();
  Object.entries(href.params ?? {}).forEach(([key, value]) => {
    if (value != null && !consumedParams.has(key)) query.set(key, String(value));
  });
  return `${pathname}${query.size ? `?${query}` : ''}`;
}

export function resolveHref(href: Href) {
  const raw = hrefToPath(href);
  const [pathname, query = ''] = raw.split('?');
  const params: Record<string, string> = {};
  new URLSearchParams(query).forEach((value, key) => { params[key] = value; });
  const normalized = pathname === '/(tabs)' || pathname === '/(tabs)/' || pathname === '/'
    ? '/'
    : pathname.replace(/\/$/, '');
  const patterns = [
    ['/question/:id/answer/:answerId', 'QuestionAnswer'], ['/comments/replies/:id', 'CommentReplies'],
    ['/question/write/:id', 'QuestionWrite'], ['/user/:id/followers', 'UserFollowers'],
    ['/user/:id/following', 'UserFollowing'], ['/user/:id/mutual', 'UserMutual'],
    ['/user/:id/stream', 'UserStream'], ['/article/:id', 'Article'], ['/answer/:id', 'Answer'],
    ['/question/:id', 'Question'], ['/questions/:id', 'Question'], ['/people/:id', 'User'],
    ['/user/likes', 'UserLikes'], ['/user/:id', 'User'], ['/pin/:id', 'Pin'], ['/p/:id', 'Article'], ['/topic/:id', 'Topic'],
    ['/column/:id', 'Column'], ['/comments/:id', 'Comments'], ['/collections/:id', 'Collection'],
    ['/chat/:id', 'Chat'], ['/login', 'Login'], ['/search', 'Search'], ['/collections', 'Collections'],
    ['/notifications', 'Notifications'], ['/inbox', 'Inbox'], ['/history', 'History'], ['/modal', 'Modal'],
    ['/feedback', 'Feedback'], ['/guest/detail', 'GuestDetail'], ['/settings/appearance', 'Appearance'],
    ['/settings/filter', 'Filter'], ['/publish/answer', 'PublishAnswer'], ['/publish/article', 'PublishArticle'],
    ['/publish/question', 'PublishQuestion'], ['/publish/pin', 'PublishPin'],
    ['/profile', 'Profile'], ['/(tabs)/profile', 'Profile'],
    ['/publish', 'Publish'], ['/(tabs)/publish', 'Publish'],
    ['/', 'Home'],
  ] as const;
  for (const [pattern, name] of patterns) {
    const keys: string[] = [];
    const escapedPattern = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`^${escapedPattern.replace(/:[^/]+/g, token => { keys.push(token.slice(1)); return '([^/]+)'; })}$`);
    const match = normalized.match(regex);
    if (match) {
      keys.forEach((key, index) => { params[key] = decodeURIComponent(match[index + 1]); });
      return {name, params};
    }
  }
  return {name: 'NotFound', params};
}

export function useRouter() {
  const navigation = useNavigation<any>();
  return {
    push: (href: Href) => { const target = resolveHref(href); navigation.dispatch(StackActions.push(target.name, target.params)); },
    replace: (href: Href) => { const target = resolveHref(href); navigation.dispatch(StackActions.replace(target.name, target.params)); },
    navigate: (href: Href) => { const target = resolveHref(href); navigation.navigate(target.name, target.params); },
    back: () => navigation.canGoBack() && navigation.goBack(),
    canGoBack: () => navigation.canGoBack(),
    setParams: (params: Record<string, unknown>) => navigation.setParams(params),
  };
}

export function useLocalSearchParams<T extends Record<string, unknown> = Record<string, string>>() {
  return ((useRoute().params ?? {}) as T);
}

function ScreenOptions({options}: {options?: any; name?: string}) {
  const navigation = useNavigation<any>();
  useLayoutEffect(() => { if (options) navigation.setOptions(options); }, [navigation, options]);
  return null;
}

export const Stack = Object.assign(({children}: {children?: React.ReactNode; screenOptions?: any}) => <>{children}</>, {Screen: ScreenOptions});
export const Slot = ({children}: {children?: React.ReactNode}) => <>{children}</>;

export function Redirect({href}: {href: Href}) {
  const navigation = useNavigation<any>();
  useEffect(() => {
    const target = resolveHref(href);
    navigation.dispatch(CommonActions.reset({index: 0, routes: [target]}));
  }, [href, navigation]);
  return null;
}

export function Link({href, children, asChild, onPress}: {href: Href; children: React.ReactNode; asChild?: boolean; onPress?: (event: any) => void; className?: string; target?: string}) {
  const router = useRouter();
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<any>, {onPress: (event: any) => { onPress?.(event); if (!event?.defaultPrevented) router.push(href); }});
  }
  return <Pressable onPress={(event) => { onPress?.(event); if (!event.defaultPrevented) router.push(href); }}><Text>{children}</Text></Pressable>;
}

export {useFocusEffect, useNavigation};
