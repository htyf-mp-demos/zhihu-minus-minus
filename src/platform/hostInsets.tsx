import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {useWindowDimensions} from 'react-native';
import {useSafeAreaInsets as useNativeSafeAreaInsets} from 'react-native-safe-area-context';
import jssdk from '@htyf-mp/js-sdk';
import {
  type HostInsets,
  type RightControlBounds,
  getMenuButtonRightInset,
  normalizeMenuButtonRect,
  withHostMinimumInsets,
} from '@/platform/hostSpacing';

export interface MenuButtonRect {
  top: number;
  right: number;
  bottom: number;
  left: number;
  width: number;
  height: number;
}

const EMPTY_RECT: MenuButtonRect = {top: 0, right: 0, bottom: 0, left: 0, width: 0, height: 0};
type HostLayout = {insets: HostInsets; menuButton: MenuButtonRect};
const HostLayoutContext = createContext<HostLayout | null>(null);

export function useMenuButtonRect() {
  const {width, height} = useWindowDimensions();
  const normalize = useCallback(
    (value: Partial<MenuButtonRect> | null | undefined) =>
      normalizeMenuButtonRect(value, {width, height}) ?? EMPTY_RECT,
    [width, height],
  );
  const [rect, setRect] = useState<MenuButtonRect>(() => {
    try { return normalize(jssdk.getMenuButtonBoundingClientRect()); } catch { return EMPTY_RECT; }
  });

  useEffect(() => {
    let active = true;
    const timers: Array<ReturnType<typeof setTimeout>> = [];
    const update = async () => {
      try {
        const latest = normalize(await jssdk.getMenuButtonBoundingClientRectAsync());
        if (active) setRect(latest);
      } catch {
        if (active) setRect(normalize(jssdk.getMenuButtonBoundingClientRect()));
      }
    };
    void update();
    // SDKPortal may publish the host client shortly after the React tree mounts.
    // Retry briefly so the initial zero fallback cannot become permanent.
    for (const delay of [100, 350, 1000]) timers.push(setTimeout(() => void update(), delay));
    return () => { active = false; timers.forEach(clearTimeout); };
  }, [normalize]);

  return rect;
}

export function HostInsetsProvider({children}: {children: React.ReactNode}) {
  const nativeInsets = useNativeSafeAreaInsets();
  const menuButton = useMenuButtonRect();
  const insets = useMemo(
    () => withHostMinimumInsets(nativeInsets),
    [nativeInsets],
  );
  const value = useMemo(() => ({insets, menuButton}), [insets, menuButton]);
  return <HostLayoutContext.Provider value={value}>{children}</HostLayoutContext.Provider>;
}

export function useHostSafeAreaInsets() {
  const hostLayout = useContext(HostLayoutContext);
  const nativeInsets = useNativeSafeAreaInsets();
  return hostLayout?.insets ?? withHostMinimumInsets(nativeInsets);
}

/** Header bounds and right-control size use RN window logical points. */
export function useMenuButtonAvoidance(
  element: RightControlBounds,
  gap = 8,
) {
  const hostLayout = useContext(HostLayoutContext);
  const {width} = useWindowDimensions();
  const rect = hostLayout?.menuButton ?? EMPTY_RECT;
  return {
    rect,
    right: getMenuButtonRightInset(element, rect.width > 0 ? rect : null, width, gap),
  };
}

export function useDetailHeaderLayout(gap = 8) {
  const insets = useHostSafeAreaInsets();
  const {rect, right} = useMenuButtonAvoidance(
    {top: insets.top, bottom: insets.top + 56},
    gap,
  );
  const top = right > 0 ? Math.max(insets.top, rect.top) : insets.top;
  const height = right > 0 ? Math.max(44, rect.height) : 44;
  return {top, height, bottom: top + height, paddingRight: right, rect};
}
