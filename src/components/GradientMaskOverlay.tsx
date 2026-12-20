import NativeMaskedView from '@react-native-masked-view/masked-view';
import type {ComponentType, ReactElement} from 'react';
import { BlurView } from '@/platform/blur';
import { LinearGradient } from 'expo-linear-gradient';
import { View, type ViewProps } from 'react-native';
import {useHostSafeAreaInsets} from '@/platform/hostInsets';

// MaskedView 0.3.2's declaration uses the removed NativeMethods mixin.
// Its runtime is a React component with these View and mask props.
const MaskedView = NativeMaskedView as unknown as ComponentType<ViewProps & {
  maskElement: ReactElement;
  androidRenderingMode?: 'software' | 'hardware';
}>;

export function GradientMaskOverlay({ isDark }: { isDark: boolean }) {
  const insets = useHostSafeAreaInsets();

  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
    >
      {insets.top > 0 && (
        <MaskedView
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: insets.top + 30,
            zIndex: 999,
          }}
          maskElement={
            <LinearGradient
              colors={['rgba(0,0,0,1)', 'rgba(0,0,0,0)']}
              style={{ flex: 1 }}
            />
          }
        >
          <BlurView
            intensity={100}
            tint={isDark ? 'dark' : 'light'}
            style={{
              flex: 1,
              backgroundColor: isDark
                ? 'rgba(26,26,26,0.2)'
                : 'rgba(255,255,255,0.2)',
            }}
          />
        </MaskedView>
      )}
      {insets.bottom > 0 && (
        <MaskedView
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: insets.bottom + 30,
            zIndex: 999,
          }}
          maskElement={
            <LinearGradient
              colors={['rgba(0,0,0,0)', 'rgba(0,0,0,1)']}
              style={{ flex: 1 }}
            />
          }
        >
          <BlurView
            intensity={100}
            tint={isDark ? 'dark' : 'light'}
            style={{
              flex: 1,
              backgroundColor: isDark
                ? 'rgba(26,26,26,0.2)'
                : 'rgba(255,255,255,0.2)',
            }}
          />
        </MaskedView>
      )}
    </View>
  );
}



