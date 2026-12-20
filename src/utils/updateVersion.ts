interface VersionedApp {
  appid: string;
  version: string;
}

function parseVersion(value: string): number[] | null {
  if (!/^\d+(?:\.\d+)*$/.test(value)) return null;
  const parts = value.split('.').map(Number);
  return parts.every(Number.isSafeInteger) ? parts : null;
}

export function getAvailableUpdate(remote: unknown, current: VersionedApp): string | null {
  if (!remote || typeof remote !== 'object') return null;
  const candidate = remote as Partial<VersionedApp>;
  if (candidate.appid !== current.appid || typeof candidate.version !== 'string') return null;

  const latest = parseVersion(candidate.version);
  const installed = parseVersion(current.version);
  if (!latest || !installed) return null;

  for (let index = 0; index < Math.max(latest.length, installed.length); index++) {
    const difference = (latest[index] ?? 0) - (installed[index] ?? 0);
    if (difference > 0) return candidate.version;
    if (difference < 0) return null;
  }
  return null;
}
