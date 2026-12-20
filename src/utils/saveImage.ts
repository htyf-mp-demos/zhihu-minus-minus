import Clipboard from '@react-native-clipboard/clipboard';
import * as FileSystem from 'expo-file-system/legacy';
import * as Haptics from '@/platform/haptics';
import * as Sharing from '@/platform/sharing';
import {CameraRoll} from '@react-native-camera-roll/camera-roll';
import {PermissionsAndroid, Platform} from 'react-native';
import {PERMISSIONS, request, RESULTS} from 'react-native-permissions';
import { showToast } from '@/utils/toast';

/**
 * 从网络 URL 或本地 URI 保存图片至手机相册
 */
export async function saveImageToGallery(imageUrl: string): Promise<boolean> {
  let targetUri = imageUrl;
  try {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // 1. 下载图片到本地临时目录
    showToast('正在准备图片...');
    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
      const cleanUrl = imageUrl.split('?')[0];
      let ext = cleanUrl.split('.').pop()?.toLowerCase();
      if (!ext || !['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) {
        ext = 'jpg';
      }

      const tempDir = FileSystem.cacheDirectory || FileSystem.documentDirectory;
      const fileUri = `${tempDir}downloaded_${Date.now()}.${ext}`;

      const downloadRes = await FileSystem.downloadAsync(imageUrl, fileUri);
      if (downloadRes.status !== 200) {
        showToast('图片下载失败，请稍后重试');
        return false;
      }
      targetUri = downloadRes.uri;
    }

    let galleryFailed = false;
    try {
      if (await requestGalleryWritePermission()) {
        await CameraRoll.saveAsset(targetUri, {type: 'photo'});
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        showToast('图片已保存至系统相册');
        return true;
      }
    } catch (error) {
      galleryFailed = true;
      console.warn('相册保存不可用，尝试系统分享:', error);
    }

    // The source app lets users save through the system sheet when gallery access is unavailable.
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(targetUri, {
        dialogTitle: '保存/分享图片',
        mimeType: 'image/*',
      });
      return true;
    }

    showToast(galleryFailed ? '保存图片失败' : '当前设备未获得相册权限，无法保存');
    return false;
  } catch (error) {
    console.error('保存图片失败:', error);
    showToast('保存图片失败');
    return false;
  } finally {
    cleanupTempFile(targetUri, imageUrl);
  }
}

async function requestGalleryWritePermission(): Promise<boolean> {
  // TODO(htyf-native): Verify the host's iOS photo handler and Android storage declarations on device; see docs/htyf-migration-gaps.md.
  if (Platform.OS === 'ios') {
    const status = await request(PERMISSIONS.IOS.PHOTO_LIBRARY_ADD_ONLY);
    return status === RESULTS.GRANTED || status === RESULTS.LIMITED;
  }
  if (Platform.OS === 'android' && Number(Platform.Version) <= 28) {
    const status = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE);
    return status === PermissionsAndroid.RESULTS.GRANTED;
  }
  return true;
}

/**
 * 分享图片
 */
export async function shareImage(imageUrl: string): Promise<boolean> {
  try {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      showToast('当前设备不支持分享功能');
      return false;
    }

    let targetUri = imageUrl;

    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
      const cleanUrl = imageUrl.split('?')[0];
      let ext = cleanUrl.split('.').pop()?.toLowerCase();
      if (!ext || !['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) {
        ext = 'jpg';
      }

      const tempDir = FileSystem.cacheDirectory || FileSystem.documentDirectory;
      const fileUri = `${tempDir}share_${Date.now()}.${ext}`;

      const downloadRes = await FileSystem.downloadAsync(imageUrl, fileUri);
      if (downloadRes.status !== 200) {
        showToast('图片准备失败，请稍后重试');
        return false;
      }
      targetUri = downloadRes.uri;
    }

    await Sharing.shareAsync(targetUri, {
      dialogTitle: '分享图片',
      mimeType: 'image/*',
    });

    cleanupTempFile(targetUri, imageUrl);
    return true;
  } catch (error) {
    console.error('分享图片失败:', error);
    showToast('分享图片失败');
    return false;
  }
}

/**
 * 复制图片链接
 */
export async function copyImageUrl(imageUrl: string): Promise<boolean> {
  try {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Clipboard.setString(imageUrl);
    showToast('图片链接已复制到剪贴板');
    return true;
  } catch (error) {
    console.error('复制图片链接失败:', error);
    showToast('复制失败');
    return false;
  }
}

function cleanupTempFile(targetUri: string, originalUrl: string) {
  if (targetUri !== originalUrl && targetUri.startsWith('file://')) {
    FileSystem.deleteAsync(targetUri, { idempotent: true }).catch(() => {});
  }
}
