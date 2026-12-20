export type IdleTask = {kind: 'idle' | 'timeout'; id: number};

export function scheduleIdleTask(
  callback: () => void,
  timeout = 1500,
): IdleTask {
  const requestIdle = (globalThis as any).requestIdleCallback;
  if (typeof requestIdle === 'function') {
    return {kind: 'idle', id: requestIdle(callback, {timeout})};
  }
  return {
    kind: 'timeout',
    id: setTimeout(callback, Math.min(timeout, 50)) as unknown as number,
  };
}

export function cancelIdleTask(task: IdleTask) {
  if (task.kind === 'idle') {
    const cancelIdle = (globalThis as any).cancelIdleCallback;
    if (typeof cancelIdle === 'function') cancelIdle(task.id);
    return;
  }
  clearTimeout(task.id);
}
