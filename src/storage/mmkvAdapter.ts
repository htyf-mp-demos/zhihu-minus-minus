export const APP_STORAGE_ID = 'zhihu-minus-minus-htyf-v1';

export interface KeyValueStorage {
  getString: (key: string) => string | undefined;
  set: (key: string, value: string) => void;
  remove: (key: string) => void;
}

export function createZustandStorage(storage: KeyValueStorage) {
  return {
    getItem: (key: string) => storage.getString(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.remove(key),
  };
}
