import { Alert, Share } from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';

let pendingAppClipboardText: string | null = null;

export const consumeAppClipboardText = (text: string): boolean => {
  const wasCopiedByApp = pendingAppClipboardText === text;
  pendingAppClipboardText = null;
  return wasCopiedByApp;
};

/**
 * Copy text with the native clipboard implementation supported by HTYF.
 */
export const copyToClipboard = async (
  text: string,
  _successMessage: string = '已复制到剪贴板',
) => {
  pendingAppClipboardText = null;

  try {
    Clipboard.setString(text);
    pendingAppClipboardText = text;
    return true;
  } catch (error) {
    console.error('Clipboard error:', error);
    // Fallback: If clipboard fails, we can at least offer to share the text
    Alert.alert('复制失败', '无法访问剪贴板喵。是否改为通过系统分享发送？', [
      { text: '取消', style: 'cancel' },
      {
        text: '系统分享',
        onPress: () => Share.share({ message: text }),
      },
    ]);
    return false;
  }
};
