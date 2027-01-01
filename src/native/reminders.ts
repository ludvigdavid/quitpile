// One reminder a day, set for the coming 30 days and renewed whenever the app is opened or a day is answered. That way
// no reminder comes on a day that is already checked in.
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { reminderTimes, type Save } from '../engine/savings';

export const remindersWork = Platform.OS !== 'web';
if (remindersWork) Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }) });

export const askForReminders = async () => {
  if (!remindersWork) return false;
  const p = await Notifications.getPermissionsAsync();
  return p.granted || (p.canAskAgain && (await Notifications.requestPermissionsAsync()).granted);
};
let job = Promise.resolve();
export const planReminders = (s: Save | null, today: string) => {
  if (!remindersWork) return;
  // One after another, so two quick changes can't leave double reminders.
  job = job.then(async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!s?.reminder.on) return;
    for (const date of reminderTimes(s, today, new Date()))
      await Notifications.scheduleNotificationAsync({ content: { title: 'Smoke-free today?', body: 'Check in and watch your coins drop.' }, trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date } });
  }).catch(() => {});
};
