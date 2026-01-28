// lib/notifications.ts
import * as Notifications from 'expo-notifications';

export async function initNotifications() {
  try {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      // Keep this quiet in dev; UI banner will prompt the user instead
      console.log('[notifications] Permission not granted');
      return false;
    }

    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });

    return true;
  } catch (error) {
    console.error('Failed to initialize notifications:', error);
    return false;
  }
}

export async function notify(title: string, body?: string) {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
      },
      trigger: null, // Show immediately
    });
  } catch (error) {
    console.error('Failed to show notification:', error);
    // Fallback to console log for development
    console.log(`📱 Notification: ${title}${body ? ` - ${body}` : ''}`);
  }
}

// Schedule a reminder notification minutes before a target ISO datetime
export async function scheduleReminder(dateISO: string, title: string, body?: string, minutesBefore = 15) {
  try {
    const when = new Date(dateISO);
    const triggerDate = new Date(when.getTime() - minutesBefore * 60 * 1000);
    if (isNaN(triggerDate.getTime())) return false;
    if (triggerDate.getTime() <= Date.now()) {
      // If it's already past, send immediately instead of scheduling in the past
      await notify(title, body);
      return true;
    }
    const secondsFromNow = Math.max(1, Math.ceil((triggerDate.getTime() - Date.now()) / 1000));
    await Notifications.scheduleNotificationAsync({
      content: { title, body },
      // Use a time interval trigger with explicit enum type to satisfy TS
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: secondsFromNow,
        repeats: false,
      },
    });
    return true;
  } catch (error) {
    console.error('Failed to schedule reminder:', error);
    return false;
  }
}

// Domain-specific helper notifications
export async function notifyRideConfirmed(origin: string, destination: string) {
  return notify('Ride confirmed', `${origin} → ${destination}`);
}

export async function notifyDriverArriving(origin: string) {
  return notify('Driver is 2 mins away', `Meet at ${origin}`);
}

export async function notifyPaymentCompleted(amount: number) {
  return notify('Payment completed', `$${amount.toFixed(2)} received`);
}

// Mock lifecycle scheduler: given a ride start date, schedule reminder X minutes prior
export async function scheduleRideLifecycle(dateISO: string, origin: string, destination: string) {
  // 1) 15 minute prior reminder
  await scheduleReminder(dateISO, 'Trip starting soon', `${origin} → ${destination} starts in 15 min`, 15);
  // 2) 2 minute prior driver arriving (simulate with 13 minute before so appears after reminder)
  await scheduleReminder(dateISO, 'Driver is 2 mins away', `Get ready at pickup`, 2);
}