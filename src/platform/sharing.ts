import Share from 'react-native-share';

export async function isAvailableAsync() { return true; }
export async function shareAsync(uri: string, options: {dialogTitle?: string; mimeType?: string} = {}) {
  return Share.open({url: uri, title: options.dialogTitle, type: options.mimeType, failOnCancel: false, useInternalStorage: true});
}
