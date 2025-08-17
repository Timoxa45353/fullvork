import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

export const playHapticFeedback = (type: 'success' | 'error' | 'light' = 'success') => {
  if (Platform.OS !== 'web') {
    switch (type) {
      case 'success':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        break;
      case 'error':
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        break;
      case 'light':
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        break;
    }
  }
};