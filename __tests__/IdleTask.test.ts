import {cancelIdleTask, scheduleIdleTask} from '../src/platform/idle';

afterEach(() => {
  delete (globalThis as any).requestIdleCallback;
  delete (globalThis as any).cancelIdleCallback;
  jest.useRealTimers();
});

test('uses host idle scheduling when available', () => {
  const callback = jest.fn();
  const cancel = jest.fn();
  (globalThis as any).requestIdleCallback = (task: () => void) => {
    task();
    return 7;
  };
  (globalThis as any).cancelIdleCallback = cancel;
  const handle = scheduleIdleTask(callback);
  expect(callback).toHaveBeenCalled();
  cancelIdleTask(handle);
  expect(cancel).toHaveBeenCalledWith(7);
});

test('falls back to a cancellable timer when idle scheduling is unavailable', () => {
  jest.useFakeTimers();
  const callback = jest.fn();
  const handle = scheduleIdleTask(callback);
  cancelIdleTask(handle);
  jest.runAllTimers();
  expect(callback).not.toHaveBeenCalled();
});
