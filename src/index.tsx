import 'react-native-gesture-handler';
import '../global.css';
import Clipboard from '@react-native-clipboard/clipboard';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {AppState, Linking, StatusBar} from 'react-native';
import Orientation from 'react-native-orientation-locker';
import jssdk from '@htyf-mp/js-sdk';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {DarkTheme, DefaultTheme, NavigationContainer} from '@react-navigation/native';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {RootSiblingParent} from 'react-native-root-siblings';
import {AppNavigator} from '@/navigation/AppNavigator';
import {navigationRef, pushHref} from '@/navigation/router';
import {ClipboardLinkModal} from '@/components/ClipboardLinkModal';
import {VerificationModal} from '@/components/VerificationModal';
import {CollectionSelectorModal} from '@/components/CollectionSelectorModal';
import {CollectionToastOverlay} from '@/components/CollectionToastOverlay';
import {GradientMaskOverlay} from '@/components/GradientMaskOverlay';
import {UpdateChecker} from '@/components/UpdateChecker';
import {InTreeOverlayProvider} from '@/components/InTreeModal';
import {useSyncThemeWithNativeWind, useThemeStore} from '@/store/useThemeStore';
import {HostInsetsProvider} from '@/platform/hostInsets';
import {consumeAppClipboardText} from '@/utils/clipboard';
import {parseZhihuUrl} from '@/utils/url';
import {resolveHostLaunchPath, resolveIncomingZhihuUrl} from '@/platform/launchRoute';

const queryClient = new QueryClient({defaultOptions: {queries: {
  retry: (count, error: any) => error?.response?.data?.error?.code !== 40352 && count < 2,
}}});

export function App() {
  const isDark = useThemeStore(state => state.isDark);
  const [clipboardUrl, setClipboardUrl] = useState('');
  const lastClipboardText = useRef<string | null>(null);
  const pendingExternalPath = useRef<string | null>(null);
  const lastExternalPath = useRef<string | null>(null);
  const externalEventCount = useRef(0);
  useSyncThemeWithNativeWind();

  const handleExternalUrl = useCallback((url: string) => {
    const path = resolveIncomingZhihuUrl(url);
    if (!path) return;
    externalEventCount.current += 1;
    lastExternalPath.current = path;
    setClipboardUrl('');
    if (path === '/' && (!navigationRef.isReady() || navigationRef.getCurrentRoute()?.name === 'Home')) return;
    if (!pushHref(path)) pendingExternalPath.current = path;
  }, []);

  useEffect(() => {
    // TODO(htyf-native): The host must forward OS URLs to RN Linking; see docs/htyf-migration-gaps.md.
    const subscription = Linking.addEventListener('url', ({url}) => handleExternalUrl(url));
    return () => subscription.remove();
  }, [handleExternalUrl]);

  useEffect(() => {
    // TODO(htyf-native): iOS Pods、权限声明与真机能力仍需宿主原生工程验证，详见 docs/htyf-migration-gaps.md。
    Orientation.unlockAllOrientations();
  }, []);

  useEffect(() => {
    const inspectClipboard = async () => {
      try {
        const text = await Clipboard.getString();
        if (!text || text === lastClipboardText.current) return;
        lastClipboardText.current = text;
        if (consumeAppClipboardText(text)) return;
        const match = text.match(/https?:\/\/(?:www\.|zhuanlan\.)?zhihu\.com\/[^\s]*/);
        const url = match?.[0] ?? '';
        const externalPath = lastExternalPath.current;
        lastExternalPath.current = null;
        const clipboardPath = url ? parseZhihuUrl(url) : null;
        if (clipboardPath && clipboardPath !== externalPath) setClipboardUrl(url);
      } catch (error) {
        console.warn('Failed to inspect clipboard:', error);
      }
    };
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'background') {
        lastExternalPath.current = null;
      } else if (state === 'active') {
        void inspectClipboard();
      }
    });
    return () => subscription.remove();
  }, []);

  return <GestureHandlerRootView style={{flex: 1}}>
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <HostInsetsProvider><RootSiblingParent><InTreeOverlayProvider>
          <NavigationContainer
            ref={navigationRef}
            theme={isDark ? DarkTheme : DefaultTheme}
            onReady={() => {
              // A URL event received during startup is newer than the SDK's
              // launch snapshot; otherwise use the snapshot before getInitialURL.
              const path = pendingExternalPath.current ?? resolveHostLaunchPath(jssdk.getLaunchOptionsSync());
              pendingExternalPath.current = null;
              if (path) {
                lastExternalPath.current = path;
                pushHref(path);
                return;
              }
              if (externalEventCount.current > 0) return;
              void Linking.getInitialURL().then(url => {
                if (externalEventCount.current === 0 && url) handleExternalUrl(url);
              }).catch(error => console.warn('Failed to get initial URL:', error));
            }}
          >
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
            <AppNavigator />
            <UpdateChecker />
            <GradientMaskOverlay isDark={isDark} />
            <ClipboardLinkModal
              visible={Boolean(clipboardUrl)}
              url={clipboardUrl}
              onClose={() => setClipboardUrl('')}
              onOpen={() => {
                const path = parseZhihuUrl(clipboardUrl);
                setClipboardUrl('');
                if (path) pushHref(path);
              }}
            />
            <VerificationModal />
            <CollectionSelectorModal />
            <CollectionToastOverlay />
          </NavigationContainer>
        </InTreeOverlayProvider></RootSiblingParent></HostInsetsProvider>
      </SafeAreaProvider>
    </QueryClientProvider>
  </GestureHandlerRootView>;
}

export default App;
