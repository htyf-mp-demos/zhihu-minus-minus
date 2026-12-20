import {Haptics} from 'react-native-nitro-haptics';

export const ImpactFeedbackStyle = {Light: 'light', Medium: 'medium', Heavy: 'heavy'} as const;
export const NotificationFeedbackType = {Success: 'success', Warning: 'warning', Error: 'error'} as const;
export async function impactAsync(style: typeof ImpactFeedbackStyle[keyof typeof ImpactFeedbackStyle]) { Haptics.impact(style); }
export async function notificationAsync(type: typeof NotificationFeedbackType[keyof typeof NotificationFeedbackType]) { Haptics.notification(type); }
