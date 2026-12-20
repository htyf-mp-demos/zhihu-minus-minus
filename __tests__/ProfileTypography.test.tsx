import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import {Text as NativeText} from 'react-native';
import fs from 'node:fs';
import path from 'node:path';
import {Text} from '../src/components/Themed';
import {useThemeStore} from '../src/store/useThemeStore';

jest.mock('../src/platform/icons', () => ({Ionicons: () => null}));
jest.mock('nativewind', () => ({
  cssInterop: () => undefined,
  useColorScheme: () => ({setColorScheme: () => undefined}),
}));
jest.mock('../src/store/useSettingsStore', () => ({
  useSettingsStore: (selector?: (state: object) => unknown) => {
    const state = {primaryColor: null, fontSizeScale: 1, lineHeightScale: 1.5};
    return selector ? selector(state) : state;
  },
}));

test('personal center typography keeps the source default line height in light mode', async () => {
  useThemeStore.setState({isDark: false});

  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(
      <Text style={{fontSize: 22, fontWeight: '700'}}>个人中心</Text>,
    );
  });

  const style = renderer.root.findByType(NativeText).props.style;
  expect(style).toMatchObject({
    color: '#1a1a1a',
    fontWeight: '700',
    fontSize: 22,
    lineHeight: 33,
  });
});

test('personal center medium-weight labels bind an explicit theme color', () => {
  const source = fs.readFileSync(
    path.join(process.cwd(), 'src/app/(tabs)/profile.tsx'),
    'utf8',
  );
  const protectedLabels = source.match(
    /<Text[^>]*font-medium[^>]*style=\{\{ color: textColor \}\}/g,
  );
  expect(protectedLabels).toHaveLength(3);
});
