import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import {BackHandler, Text, View} from 'react-native';
import {InTreeModal, InTreeOverlayProvider} from '../src/components/InTreeModal';

const ChildModal = React.memo(function ChildModal({onRequestClose}: {onRequestClose?: () => void}) {
  return (
    <InTreeModal visible onRequestClose={onRequestClose}>
      <Text>安全验证</Text>
    </InTreeModal>
  );
});

function NestedModals({
  parentLabel,
  onParentClose,
  onChildClose,
  showChild = true,
}: {
  parentLabel: string;
  onParentClose?: () => void;
  onChildClose?: () => void;
  showChild?: boolean;
}) {
  return (
    <InTreeOverlayProvider>
      <InTreeModal visible onRequestClose={() => onParentClose?.()}>
        <Text>{parentLabel}</Text>
      </InTreeModal>
      {showChild && <ChildModal onRequestClose={onChildClose} />}
    </InTreeOverlayProvider>
  );
}

test('a newer modal stays above an older modal when only the older one rerenders', async () => {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(<NestedModals parentLabel="收藏夹列表" />);
  });
  await ReactTestRenderer.act(() => {
    renderer.update(<NestedModals parentLabel="收藏夹列表已刷新" />);
  });

  const overlays = renderer.root.findAllByType(View).filter(
    view => view.props.testID === 'in-tree-modal',
  );
  expect(overlays.map(overlay => overlay.findByType(Text).props.children)).toEqual([
    '收藏夹列表已刷新',
    '安全验证',
  ]);
  await ReactTestRenderer.act(() => {
    renderer.unmount();
  });
});

test('hiding a modal removes its overlay entry', async () => {
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  const render = (visible: boolean) => (
    <InTreeOverlayProvider>
      <InTreeModal visible={visible}>
        <Text>图片预览</Text>
      </InTreeModal>
    </InTreeOverlayProvider>
  );

  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(render(true));
  });
  expect(renderer.root.findAllByType(View).filter(view => view.props.testID === 'in-tree-modal')).toHaveLength(1);

  await ReactTestRenderer.act(() => {
    renderer.update(render(false));
  });
  expect(renderer.root.findAllByType(View).filter(view => view.props.testID === 'in-tree-modal')).toHaveLength(0);
  await ReactTestRenderer.act(() => {
    renderer.unmount();
  });
});

test('Android back closes the topmost modal after an older modal rerenders', async () => {
  const handlers: Array<(event: unknown) => boolean | null | undefined> = [];
  const addListener = jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_event, handler) => {
    handlers.push(handler);
    return {remove: () => {
      const index = handlers.indexOf(handler);
      if (index >= 0) handlers.splice(index, 1);
    }};
  });
  const onParentClose = jest.fn();
  const onChildClose = jest.fn();
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    renderer = ReactTestRenderer.create(
      <NestedModals parentLabel="收藏夹列表" onParentClose={onParentClose} onChildClose={onChildClose} />,
    );
  });
  await ReactTestRenderer.act(() => {
    renderer.update(
      <NestedModals parentLabel="收藏夹列表已刷新" onParentClose={onParentClose} onChildClose={onChildClose} />,
    );
  });

  for (let index = handlers.length - 1; index >= 0; index--) {
    if (handlers[index]({})) break;
  }
  expect(onChildClose).toHaveBeenCalledTimes(1);
  expect(onParentClose).not.toHaveBeenCalled();

  await ReactTestRenderer.act(() => {
    renderer.update(
      <NestedModals parentLabel="收藏夹列表已刷新" onParentClose={onParentClose} showChild={false} />,
    );
  });
  for (let index = handlers.length - 1; index >= 0; index--) {
    if (handlers[index]({})) break;
  }
  expect(onParentClose).toHaveBeenCalledTimes(1);

  await ReactTestRenderer.act(() => {
    renderer.unmount();
  });
  addListener.mockRestore();
});
