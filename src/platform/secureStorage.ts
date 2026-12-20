import {appStorage} from '@/storage/appStorage';

export async function getItemAsync(key: string) { return appStorage.getString(key) ?? null; }
export async function setItemAsync(key: string, value: string) { appStorage.set(key, value); }
export async function deleteItemAsync(key: string) { appStorage.remove(key); }
