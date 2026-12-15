import type { LocalNotificationsPlugin, ScheduleOptions, ScheduleResult } from '@capacitor/local-notifications';

/** Schedules reminders as inexact alarms (a few minutes late is fine for them). The plugin's default is exact, and on
 *  Android 14+, where a new install has exact alarms off, every exact schedule() opens the system "Alarms & reminders"
 *  page over the app (QA run 260). A notification that sets isExactNotification itself keeps it (prayer times ask only
 *  when exactAllowed(), ui/prayerAlerts.ts). */
export const scheduleInexact = (plugin: LocalNotificationsPlugin, o: ScheduleOptions): Promise<ScheduleResult> =>
  plugin.schedule({ ...o, notifications: o.notifications.map((n) => ({ isExactNotification: false, ...n })) });
