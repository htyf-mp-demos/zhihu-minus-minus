import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {BlurView} from '../src/platform/blur';

jest.mock('nativewind', () => ({cssInterop: () => undefined}));
jest.mock('@react-native-community/blur', () => {
  const NativeReact = require('react');
  const {View: NativeView} = require('react-native');
  return {
    // The native blur paints over nested content on affected Fabric hosts.
    // Model that boundary as a backdrop that cannot display its own children.
    BlurView: ({children: _children, ...props}: {children?: React.ReactNode}) =>
      NativeReact.createElement(NativeView, {...props, testID: 'native-blur-backdrop'}),
  };
});

test.each(['light', 'dark'] as const)('navigation remains visible and actionable over a %s native blur', async tint => {
  const onRecommend = jest.fn();
  const onSearch = jest.fn();
  const onProfile = jest.fn();
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(
      <View>
        <BlurView tint={tint} intensity={100} style={{height: 50, borderRadius: 25, overflow: 'hidden'}}>
          <Pressable testID="recommend-action" onPress={onRecommend}><Text>推荐</Text></Pressable>
          <Pressable testID="search-action" onPress={onSearch}><Text>搜索</Text></Pressable>
        </BlurView>
        <BlurView tint={tint} intensity={130} style={{height: 64, borderRadius: 32, overflow: 'hidden'}}>
          <Pressable testID="profile-action" onPress={onProfile}><Text>我的</Text></Pressable>
        </BlurView>
      </View>,
    );
  });

  expect(renderer.root.findAllByType(Text).map(node => node.props.children)).toEqual(['推荐', '搜索', '我的']);
  await ReactTestRenderer.act(() => {
    for (const testID of ['recommend-action', 'search-action', 'profile-action']) {
      const button = renderer.root.findAllByProps({testID}).find(node => typeof node.props.onPress === 'function');
      expect(button).toBeDefined();
      button!.props.onPress();
    }
  });
  for (const callback of [onRecommend, onSearch, onProfile]) expect(callback).toHaveBeenCalledTimes(1);
  for (const backdrop of renderer.root.findAllByProps({testID: 'native-blur-backdrop'})) {
    expect(backdrop.props.pointerEvents).toBe('none');
    expect(backdrop.props.accessible).toBe(false);
  }
  await ReactTestRenderer.act(() => renderer.unmount());
});

test('blur preserves navigation sizing, clipping and layout events', async () => {
  const onLayout = jest.fn();
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(
      <BlurView testID="navigation-surface" onLayout={onLayout} style={[{width: 280}, {height: 64, borderRadius: 32, overflow: 'hidden'}]}>
        <Text>导航</Text>
      </BlurView>,
    );
  });
  const container = renderer.root.findAllByType(View).find(node => node.props.testID === 'navigation-surface');
  expect(container).toBeDefined();
  expect(StyleSheet.flatten(container!.props.style)).toMatchObject({width: 280, height: 64, borderRadius: 32, overflow: 'hidden'});
  expect(container!.props.onLayout).toBe(onLayout);
  await ReactTestRenderer.act(() => renderer.unmount());
});
