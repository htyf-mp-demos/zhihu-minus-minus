import {createMMKV} from 'react-native-mmkv';
import {APP_STORAGE_ID, createZustandStorage} from '@/storage/mmkvAdapter';

export const appStorage = createMMKV({id: APP_STORAGE_ID});

export const zustandStorage = createZustandStorage(appStorage);
