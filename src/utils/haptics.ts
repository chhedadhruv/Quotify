import * as Haptics from 'expo-haptics';
import {settingsStore} from '@/store/settings';

const enabled = () => settingsStore.get().haptics;

export const tapHaptic = () => {
  if (enabled()) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }
};

export const successHaptic = () => {
  if (enabled()) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }
};
