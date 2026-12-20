import React from 'react';
import {StatusBar as NativeStatusBar} from 'react-native';
import {useColorScheme} from '@/components/useColorScheme';

type StatusBarProps = {
  style?: 'auto' | 'light' | 'dark' | 'inverted';
  hidden?: boolean;
};

/** Maps the source app's status-bar theme to the RN 0.88 supported props. */
export function StatusBar({style = 'auto', hidden}: StatusBarProps) {
  const colorScheme = useColorScheme();
  const lightContent = style === 'light' ||
    (style === 'auto' && colorScheme === 'dark') ||
    (style === 'inverted' && colorScheme !== 'dark');
  return <NativeStatusBar barStyle={lightContent ? 'light-content' : 'dark-content'} hidden={hidden} />;
}
