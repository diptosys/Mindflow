import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

const CHANNEL_ID = 'session-end';
const BELL_FILE = 'bell.wav';
const supported = Platform.OS === 'android';

if (supported) {
  // While the app is open, it rings its own bell, so the notification stays silent and hidden.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: false,
      shouldShowList: false,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

/** Sets up the notification channel and asks for permission. Resolves true if the backup end bell can be used. */
export async function prepareEndBell(): Promise<boolean> {
  if (!supported) return false;
  try {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'End of session bell',
      // The export exists (the type check resolves it); the lint rule can't follow the package's re-exports.
      // eslint-disable-next-line import/namespace
      importance: Notifications.AndroidImportance.HIGH,
      sound: BELL_FILE,
    });
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    const asked = await Notifications.requestPermissionsAsync();
    return asked.granted;
  } catch {
    return false;
  }
}

/** Schedules the backup bell for `at` (ms since 1970). Resolves to an id for cancelEndBell, or null if no backup bell can ring. */
export async function scheduleEndBell(at: number): Promise<string | null> {
  if (!supported) return null;
  try {
    // Without permission, Android drops the notification, so nothing is scheduled.
    const permission = await Notifications.getPermissionsAsync();
    if (!permission.granted) return null;
    return await Notifications.scheduleNotificationAsync({
      content: { title: 'Session complete', body: 'Your practice has finished.', sound: BELL_FILE },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL_ID },
    });
  } catch {
    return null;
  }
}

export async function cancelEndBell(id: string | null): Promise<void> {
  if (!supported || id === null) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {
    // Nothing to cancel.
  }
}
