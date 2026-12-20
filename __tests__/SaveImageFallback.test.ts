import {CameraRoll} from '@react-native-camera-roll/camera-roll';
import * as FileSystem from 'expo-file-system/legacy';
import {request} from 'react-native-permissions';
import * as Sharing from '../src/platform/sharing';
import {saveImageToGallery} from '../src/utils/saveImage';

jest.mock('react-native', () => ({
  Platform: {OS: 'ios', Version: 17},
  PermissionsAndroid: {
    PERMISSIONS: {WRITE_EXTERNAL_STORAGE: 'android.permission.WRITE_EXTERNAL_STORAGE'},
    RESULTS: {GRANTED: 'granted'},
    request: jest.fn(),
  },
}));
jest.mock('react-native-permissions', () => ({
  PERMISSIONS: {IOS: {PHOTO_LIBRARY_ADD_ONLY: 'ios.permission.PHOTO_LIBRARY_ADD_ONLY'}},
  RESULTS: {GRANTED: 'granted', LIMITED: 'limited'},
  request: jest.fn(),
}));
jest.mock('@react-native-camera-roll/camera-roll', () => ({
  CameraRoll: {saveAsset: jest.fn()},
}));
jest.mock('@react-native-clipboard/clipboard', () => ({
  __esModule: true,
  default: {setString: jest.fn()},
}));
jest.mock('expo-file-system/legacy', () => ({
  cacheDirectory: 'file:///cache/',
  documentDirectory: 'file:///documents/',
  downloadAsync: jest.fn(),
  deleteAsync: jest.fn(),
}));
jest.mock('../src/platform/haptics', () => ({
  ImpactFeedbackStyle: {Medium: 'medium'},
  NotificationFeedbackType: {Success: 'success'},
  impactAsync: jest.fn(),
  notificationAsync: jest.fn(),
}));
jest.mock('../src/platform/sharing', () => ({
  isAvailableAsync: jest.fn(),
  shareAsync: jest.fn(),
}));
jest.mock('../src/utils/toast', () => ({showToast: jest.fn()}));

const requestPermission = request as jest.Mock;
const saveAsset = CameraRoll.saveAsset as jest.Mock;
const canShare = Sharing.isAvailableAsync as jest.Mock;
const share = Sharing.shareAsync as jest.Mock;
const download = FileSystem.downloadAsync as jest.Mock;
const remove = FileSystem.deleteAsync as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
  requestPermission.mockResolvedValue('granted');
  saveAsset.mockResolvedValue({});
  canShare.mockResolvedValue(true);
  share.mockResolvedValue(undefined);
  download.mockResolvedValue({status: 200, uri: 'file:///cache/image.jpg'});
  remove.mockResolvedValue(undefined);
});

test('saves to the gallery when write permission is granted', async () => {
  expect(await saveImageToGallery('https://example.com/image.jpg')).toBe(true);
  expect(saveAsset).toHaveBeenCalledWith('file:///cache/image.jpg', {type: 'photo'});
  expect(share).not.toHaveBeenCalled();
  expect(remove).toHaveBeenCalledWith('file:///cache/image.jpg', {idempotent: true});
});

test('offers the system share sheet when gallery permission is denied', async () => {
  requestPermission.mockResolvedValue('denied');
  expect(await saveImageToGallery('file:///photos/image.jpg')).toBe(true);
  expect(saveAsset).not.toHaveBeenCalled();
  expect(share).toHaveBeenCalledWith('file:///photos/image.jpg', {
    dialogTitle: '保存/分享图片',
    mimeType: 'image/*',
  });
});

test('falls back to sharing after a native gallery failure and cleans up the download', async () => {
  saveAsset.mockRejectedValue(new Error('gallery unavailable'));
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  try {
    expect(await saveImageToGallery('https://example.com/image.jpg')).toBe(true);
    expect(share).toHaveBeenCalledWith('file:///cache/image.jpg', expect.any(Object));
    expect(remove).toHaveBeenCalledWith('file:///cache/image.jpg', {idempotent: true});
  } finally {
    warn.mockRestore();
  }
});
