import React from 'react';
import {StyleSheet, View, type ViewProps} from 'react-native';
import {BlurView as NativeBlurView} from '@react-native-community/blur';
import {cssInterop} from 'nativewind';

export type BlurViewProps = ViewProps & {
  intensity?: number;
  tint?: string;
  experimentalBlurMethod?: string;
};

/**
 * Expo-compatible blur surface with ordinary RN layout and interactive content.
 * Keep content outside the native effect view: Fabric can mount its children
 * behind UIVisualEffectView, blurring navigation labels and intercepting touches.
 */
export function BlurView({intensity = 50, tint = 'default', experimentalBlurMethod: _method, children, ...props}: BlurViewProps) {
  const blurType = tint === 'light' ? 'light' : tint === 'dark' ? 'dark' : 'xlight';
  return (
    <View {...props}>
      <NativeBlurView
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        blurType={blurType}
        blurAmount={Math.max(1, Math.min(32, intensity / 3))}
        reducedTransparencyFallbackColor={tint === 'dark' ? '#1a1a1a' : '#ffffff'}
      />
      {children}
    </View>
  );
}

cssInterop(BlurView, {className: 'style'});
