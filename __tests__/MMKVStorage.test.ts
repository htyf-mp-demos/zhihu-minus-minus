import {
  APP_STORAGE_ID,
  createZustandStorage,
  type KeyValueStorage,
} from '../src/storage/mmkvAdapter';

const namespaces = new Map<string, Map<string, string>>();
const instance = (id: string): KeyValueStorage => ({
  getString: key => namespaces.get(id)?.get(key),
  set: (key, value) => {
    const values = namespaces.get(id) ?? new Map<string, string>();
    values.set(key, value);
    namespaces.set(id, values);
  },
  remove: key => namespaces.get(id)?.delete(key),
});

beforeEach(() => namespaces.clear());

test('uses a stable application-specific MMKV namespace', () => {
  expect(APP_STORAGE_ID).toBe('zhihu-minus-minus-htyf-v1');
});

test('persists through instance recreation and isolates other namespaces', () => {
  createZustandStorage(instance(APP_STORAGE_ID)).setItem('settings', 'saved');
  expect(createZustandStorage(instance(APP_STORAGE_ID)).getItem('settings')).toBe('saved');
  expect(createZustandStorage(instance('another-app')).getItem('settings')).toBeNull();
});

test('zustand adapter removes persisted values', () => {
  const storage = createZustandStorage(instance(APP_STORAGE_ID));
  storage.setItem('auth', 'value');
  storage.removeItem('auth');
  expect(storage.getItem('auth')).toBeNull();
});
