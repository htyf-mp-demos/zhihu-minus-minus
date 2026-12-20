import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  BackHandler,
  StyleSheet,
  View,
  type ModalProps,
} from 'react-native';

type OverlayContextValue = {
  mount: (id: number, node: React.ReactNode) => void;
  unmount: (id: number) => void;
  isTopmost: (id: number) => boolean;
};

const OverlayContext = createContext<OverlayContextValue | null>(null);
let nextOverlayId = 1;

export function InTreeOverlayProvider({children}: {children: React.ReactNode}) {
  const [entries, setEntries] = useState<Array<{id: number; node: React.ReactNode}>>([]);
  const entriesRef = useRef(entries);
  const mount = useCallback((id: number, node: React.ReactNode) => {
    setEntries(current => {
      const index = current.findIndex(entry => entry.id === id);
      const next = index < 0 ? [...current, {id, node}] : [...current];
      if (index >= 0) next[index] = {id, node};
      entriesRef.current = next;
      return next;
    });
  }, []);
  const unmount = useCallback((id: number) => {
    setEntries(current => {
      const next = current.filter(entry => entry.id !== id);
      entriesRef.current = next;
      return next;
    });
  }, []);
  const isTopmost = useCallback((id: number) => entriesRef.current.at(-1)?.id === id, []);
  const value = useMemo(() => ({mount, unmount, isTopmost}), [mount, unmount, isTopmost]);

  return (
    <OverlayContext.Provider value={value}>
      <View style={styles.root}>
        {children}
        <View pointerEvents="box-none" style={styles.host}>
          {entries.map(entry => (
            <React.Fragment key={entry.id}>{entry.node}</React.Fragment>
          ))}
        </View>
      </View>
    </OverlayContext.Provider>
  );
}

export function InTreeModal({
  visible = true,
  children,
  onRequestClose,
  onShow,
}: ModalProps) {
  const context = useContext(OverlayContext);
  const id = useRef(nextOverlayId++).current;

  useEffect(() => {
    if (!visible) return;
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (context && !context.isTopmost(id)) return false;
        onRequestClose?.({nativeEvent: {}} as never);
        return true;
      },
    );
    onShow?.({nativeEvent: {}} as never);
    return () => subscription.remove();
  }, [context, id, onRequestClose, onShow, visible]);

  useLayoutEffect(() => {
    if (!visible || !context) {
      context?.unmount(id);
      return;
    }
    context.mount(
      id,
      <View
        accessibilityViewIsModal
        style={styles.overlay}
        testID="in-tree-modal"
      >
        {children}
      </View>,
    );
  }, [children, context, id, visible]);

  useLayoutEffect(() => {
    // Keep the entry's place in the overlay stack when only its content changes.
    return () => context?.unmount(id);
  }, [context, id]);

  if (context || !visible) return null;
  return (
    <View accessibilityViewIsModal style={styles.overlay} testID="in-tree-modal">
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1},
  host: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 1_000_000,
    elevation: 1_000_000,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
});
