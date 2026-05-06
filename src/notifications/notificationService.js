import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

let androidChannelEnsured = false;
async function ensureAndroidChannel() {
  if (Platform.OS !== 'android' || androidChannelEnsured) return;
  await Notifications.setNotificationChannelAsync('reminders', {
    name: 'Daily reminders',
    importance: Notifications.AndroidImportance.DEFAULT,
    sound: 'default',
    vibrationPattern: [0, 250, 250, 250],
  });
  androidChannelEnsured = true;
}

export async function getPermissionStatus() {
  const { status } = await Notifications.getPermissionsAsync();
  return status;
}

export async function requestPermissions() {
  await ensureAndroidChannel();
  const { status } = await Notifications.requestPermissionsAsync({
    ios: {
      allowAlert: true,
      allowSound: true,
      allowBadge: false,
    },
  });
  return status;
}

const REMINDER_PREFIX = 'wc_reminder_';

function reminderId(hour, minute) {
  return `${REMINDER_PREFIX}${String(hour).padStart(2, '0')}${String(minute).padStart(2, '0')}`;
}

export async function cancelAllReminders() {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  for (const n of all) {
    if (typeof n.identifier === 'string' && n.identifier.startsWith(REMINDER_PREFIX)) {
      await Notifications.cancelScheduledNotificationAsync(n.identifier);
    }
  }
}

export async function scheduleDailyReminders(times) {
  await ensureAndroidChannel();
  await cancelAllReminders();

  const ids = [];
  for (const t of times || []) {
    const hour = Number(t.hour);
    const minute = Number(t.minute);
    if (!Number.isFinite(hour) || !Number.isFinite(minute)) continue;
    if (hour < 0 || hour > 23 || minute < 0 || minute > 59) continue;

    const id = await Notifications.scheduleNotificationAsync({
      identifier: reminderId(hour, minute),
      content: {
        title: 'Time to check in',
        body: 'How are you feeling right now?',
        data: { screen: 'Home' },
        sound: 'default',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        ...(Platform.OS === 'android' ? { channelId: 'reminders' } : null),
      },
    });
    ids.push(id);
  }
  return ids;
}

export async function getScheduledReminders() {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  return all.filter((n) => typeof n.identifier === 'string' && n.identifier.startsWith(REMINDER_PREFIX));
}

export const NOTIF_KEYS = {
  enabled: 'notif_enabled',
  frequency: 'notif_frequency',
  morning: 'notif_time_morning',
  evening: 'notif_time_evening',
};

export const NOTIF_DEFAULTS = {
  enabled: false,
  frequency: 'once',
  morning: '09:00',
  evening: '20:00',
};

export function parseHHMM(s) {
  if (typeof s !== 'string') return { hour: 9, minute: 0 };
  const [h, m] = s.split(':').map((v) => Number(v));
  return {
    hour: Number.isFinite(h) ? h : 9,
    minute: Number.isFinite(m) ? m : 0,
  };
}

export function formatHHMM(hour, minute) {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export function timesFromPrefs({ frequency, morning, evening }) {
  const out = [parseHHMM(morning)];
  if (frequency === 'twice') out.push(parseHHMM(evening));
  return out;
}
