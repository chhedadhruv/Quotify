import {Platform} from 'react-native';
import * as Notifications from 'expo-notifications';
import {settingsStore} from '@/store/settings';
import {planDailyQuotes} from './notificationPlan';

const CHANNEL_ID = 'daily-quote';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

async function ensureChannel() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Daily quote',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
}

/** Asks for permission if needed. Returns whether notifications are allowed. */
export async function requestNotificationPermission(): Promise<boolean> {
  await ensureChannel();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) {
    return true;
  }
  if (!current.canAskAgain) {
    return false;
  }
  const next = await Notifications.requestPermissionsAsync();
  return next.granted;
}

export async function cancelDailyQuotes(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

/** Replaces every scheduled reminder with the next 30 days, from the saved settings. */
export async function scheduleDailyQuotes(): Promise<void> {
  const {notifications} = settingsStore.get();
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!notifications.enabled) {
    return;
  }
  await ensureChannel();
  const plan = planDailyQuotes(new Date(), notifications.hour, notifications.minute, notifications.tags);
  await Promise.all(
    plan.map(({at, quote}) =>
      Notifications.scheduleNotificationAsync({
        content: {
          title: quote.author,
          body: quote.content,
          data: {quoteId: quote.id},
        },
        trigger: {type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL_ID},
      }),
    ),
  );
}
