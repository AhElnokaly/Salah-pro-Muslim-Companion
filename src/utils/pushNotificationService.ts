/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Capacitor } from '@capacitor/core';
import { safeSetItem, safeGetJSON, safeSetJSON } from './storage';
import { parseTimeToMinutes } from './prayerCalc';
import { AppSettings, AlarmSoundType, AlarmNotifyMode } from '../types';
import AthanAlarm, { requestNotificationPermission as requestNativeNotificationPermission } from '../services/athanAlarmPlugin';

export type PeriodicDhikrMode =
  | 'rotate'
  | 'baqiyat'
  | 'tasbeeh'
  | 'tasbeeh_adad'
  | 'salawat'
  | 'istighfar'
  | 'sayyid_istighfar'
  | 'hawqala'
  | 'tahlil'
  | 'hasbiyallah'
  | 'dhun_nun'
  | 'radeetu'
  | 'custom';

export interface CustomDhikrItem {
  id: string;
  text: string;
  soundType?: AlarmSoundType;
}

export interface PushNotificationSettings {
  enabled: boolean;
  prayerAthan: boolean;
  prayerPreAlert: boolean;
  preAlertMinutes: number; // e.g., 10 or 15 mins before Athan
  preAlertSound?: string;
  prayerPostAlert: boolean;
  postAlertMinutes: number; // e.g., 15 or 20 mins after Athan
  postAlertSound?: string;
  adhkarMorning: boolean;
  morningTime: string; // "07:00"
  morningSoundType?: AlarmSoundType;
  morningNotifyMode?: AlarmNotifyMode;
  adhkarEvening: boolean;
  eveningTime: string; // "16:30"
  eveningSoundType?: AlarmSoundType;
  eveningNotifyMode?: AlarmNotifyMode;
  adhkarPeriodic: boolean;
  periodicIntervalHours: number; // e.g. 2
  periodicScheduleStyle?: 'interval' | 'flow';
  periodicHapticFirst?: boolean;
  periodicDhikrMode?: PeriodicDhikrMode;
  periodicCustomText?: string;
  customDhikrList?: CustomDhikrItem[];
  selectedCustomDhikrId?: string;
  periodicSoundType?: AlarmSoundType;
  periodicNotifyMode?: AlarmNotifyMode;
  fridayKahf: boolean;
  fridayKahfTime?: string; // "09:00"
  fridayKahfSoundType?: AlarmSoundType;
  fridayKahfNotifyMode?: AlarmNotifyMode;
  sleepAdhkar: boolean;
  sleepTime: string; // "22:30"
  sleepSoundType?: AlarmSoundType;
  sleepNotifyMode?: AlarmNotifyMode;
  readingSoundType?: AlarmSoundType;
  readingNotifyMode?: AlarmNotifyMode;
  listeningSoundType?: AlarmSoundType;
  listeningNotifyMode?: AlarmNotifyMode;
  quietHours: boolean;
  quietStart: string; // "23:00"
  quietEnd: string; // "04:30"
  quietAllowAthan?: boolean;
  soundEnabled: boolean;
  vibrateEnabled: boolean;
}

export const DEFAULT_PUSH_SETTINGS: PushNotificationSettings = {
  enabled: true,
  prayerAthan: true,
  prayerPreAlert: false,
  preAlertMinutes: 15,
  preAlertSound: 'reminder',
  prayerPostAlert: false,
  postAlertMinutes: 15,
  postAlertSound: 'reminder',
  adhkarMorning: true,
  morningTime: '07:00',
  morningSoundType: 'reminder',
  morningNotifyMode: 'both',
  adhkarEvening: true,
  eveningTime: '16:30',
  eveningSoundType: 'reminder',
  eveningNotifyMode: 'both',
  adhkarPeriodic: true,
  periodicIntervalHours: 2,
  periodicScheduleStyle: 'interval',
  periodicHapticFirst: false,
  periodicDhikrMode: 'rotate',
  periodicCustomText: 'سبحان الله وبحمده، سبحان الله العظيم',
  customDhikrList: [],
  selectedCustomDhikrId: undefined,
  periodicSoundType: 'baqiyat',
  periodicNotifyMode: 'both',
  fridayKahf: true,
  fridayKahfTime: '09:00',
  fridayKahfSoundType: 'salawat',
  fridayKahfNotifyMode: 'both',
  sleepAdhkar: true,
  sleepTime: '22:30',
  sleepSoundType: 'ayat_kursi',
  sleepNotifyMode: 'both',
  readingSoundType: 'reminder',
  readingNotifyMode: 'both',
  listeningSoundType: 'reminder',
  listeningNotifyMode: 'both',
  quietHours: true,
  quietStart: '23:00',
  quietEnd: '04:30',
  quietAllowAthan: true,
  soundEnabled: true,
  vibrateEnabled: true,
};

const SETTINGS_STORAGE_KEY = 'mc_push_settings_v1';

/**
 * Read saved push settings
 */
export function getPushSettings(): PushNotificationSettings {
  const saved = safeGetJSON<Partial<PushNotificationSettings> | null>(SETTINGS_STORAGE_KEY, null)
    || safeGetJSON<Partial<PushNotificationSettings> | null>('salah_push_settings', null)
    || safeGetJSON<Partial<PushNotificationSettings> | null>('hemmaty_push_settings', null);
  if (saved) {
    return { ...DEFAULT_PUSH_SETTINGS, ...saved };
  }
  return DEFAULT_PUSH_SETTINGS;
}

/**
 * Save push settings
 */
export function savePushSettings(settings: PushNotificationSettings & { changedKey?: string }): void {
  // changedKey is event metadata only: never persisted and never leaked to listeners.
  const { changedKey: _changedKey, ...cleanSettings } = settings;
  safeSetJSON(SETTINGS_STORAGE_KEY, cleanSettings);
  safeSetJSON('salah_push_settings', cleanSettings);
  safeSetJSON('hemmaty_push_settings', cleanSettings);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('push-settings-changed', { detail: cleanSettings }));
  }
}

/**
 * Get current push permission status across Native Android and Browser
 */
export async function getPushPermissionStatus(): Promise<NotificationPermission> {
  if (typeof window !== 'undefined' && (window as any).Capacitor?.isNativePlatform()) {
    try {
      const res = await AthanAlarm.checkNotificationPermission();
      return res.granted ? 'granted' : 'denied';
    } catch {
      return 'denied';
    }
  }
  if (typeof window !== 'undefined' && 'Notification' in window) {
    return Notification.permission;
  }
  return 'denied';
}

/**
 * Check if a given HH:MM time string falls inside quiet hours
 */
export function isTimeStringInQuietHours(
  hhmm: string,
  settings: Pick<PushNotificationSettings, 'quietHours' | 'quietStart' | 'quietEnd'>
): boolean {
  if (!settings.quietHours) return false;
  if (!hhmm || !hhmm.includes(':')) return false;

  const targetMin = parseTimeToMinutes(hhmm);
  const startMin = parseTimeToMinutes(settings.quietStart || '23:00');
  const endMin = parseTimeToMinutes(settings.quietEnd || '04:30');
  if (!Number.isFinite(targetMin) || !Number.isFinite(startMin) || !Number.isFinite(endMin)) {
    return false;
  }
  if (startMin === endMin) return false;

  if (startMin > endMin) {
    // Overnight quiet hours, e.g. 23:00 to 04:30
    return targetMin >= startMin || targetMin < endMin;
  }
  return targetMin >= startMin && targetMin < endMin;
}

/**
 * Check if current time is inside quiet hours
 */
export function isInQuietHours(settings: PushNotificationSettings = getPushSettings()): boolean {
  if (!settings.quietHours) return false;

  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  return isTimeStringInQuietHours(hhmm, settings);
}

/**
 * Request notification permission from browser or native Android environment
 */
export async function requestPushPermission(): Promise<NotificationPermission> {
  // If running in native Android / Capacitor container, request native POST_NOTIFICATIONS
  if (typeof window !== 'undefined' && (window as any).Capacitor?.isNativePlatform()) {
    try {
      const res = await AthanAlarm.requestNotificationPermission();
      if (res.granted) {
        return 'granted';
      }
      const check = await AthanAlarm.checkNotificationPermission();
      return check.granted ? 'granted' : 'denied';
    } catch (nativeErr) {
      console.warn('[PushService]: Native permission check error:', nativeErr);
      return 'denied';
    }
  }

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'denied';
  }

  try {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      await registerServiceWorker();
    }
    return permission;
  } catch (err) {
    console.error('Error requesting notification permission:', err);
    return 'denied';
  }
}

import { syncUpcomingPrayerSchedule } from './prayerScheduleSync';

/**
 * Sync calculated prayer schedule with Service Worker for background notifications when browser is minimized/closed
 */
export async function syncPrayerScheduleWithSW(settings: AppSettings): Promise<void> {
  if (Capacitor.isNativePlatform() || !('serviceWorker' in navigator)) return;

  try {
    let reg: ServiceWorkerRegistration | null | undefined = await navigator.serviceWorker.getRegistration();
    if (!reg) {
      reg = await registerServiceWorker();
    }
    if (!reg) return;

    // Register periodic sync if supported
    if (reg.periodicSync) {
      try {
        const tags = await reg.periodicSync.getTags();
        if (!tags.includes('prayer-check')) {
          await reg.periodicSync.register('prayer-check', {
            minInterval: 15 * 60 * 1000 // Every 15 mins
          });
        }
      } catch (e) {
        // Periodic sync permission may not be granted, fallback to SW internal timer
      }
    }

    const schedule = syncUpcomingPrayerSchedule(settings);
    const sw = reg.active || navigator.serviceWorker.controller;
    
    if (sw) {
      sw.postMessage({
        type: 'SYNC_PRAYER_SCHEDULE',
        payload: {
          schedule,
          cityName: settings.cityName || 'القاهرة',
          adhanEnabled: settings.adhanEnabled || {}
        }
      });
      console.log('[PushService] Synced prayer schedule to SW:', schedule.length, 'items');
    }
  } catch (err) {
    console.error('[PushService] Failed to sync prayer schedule with SW:', err);
  }
}

/**
 * Register Service Worker for background push / offline support
 */
export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (Capacitor.isNativePlatform() || !('serviceWorker' in navigator)) {
    return null;
  }

  try {
    const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    console.log('[PushService] Service Worker registered successfully:', reg);
    return reg;
  } catch (err) {
    console.error('[PushService] SW registration failed:', err);
    return null;
  }
}

/**
 * Cleanup any active Service Worker and caches when running on native Capacitor app
 */
export async function cleanupNativeServiceWorkerAndCaches(): Promise<void> {
  if (typeof window === 'undefined' || !Capacitor.isNativePlatform()) return;
  try {
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      for (const reg of registrations) {
        await reg.unregister();
        console.log('[PushService] Unregistered native leftover ServiceWorker:', reg.scope);
      }
    }
    if ('caches' in window) {
      const keys = await caches.keys();
      for (const key of keys) {
        await caches.delete(key);
        console.log('[PushService] Cleared native cache storage:', key);
      }
    }
  } catch (err) {
    console.warn('[PushService] Native cleanup error:', err);
  }
}

/**
 * Display a notification safely across Mobile/Android (Chrome/PWA) and Desktop browsers.
 * Uses ServiceWorkerRegistration.showNotification() when available, with a resilient fallback
 * that prevents "Failed to construct 'Notification': Illegal constructor" crashes on Android.
 */
export async function showAppNotification(
  title: string,
  options?: NotificationOptions & { soundType?: string; url?: string }
): Promise<boolean> {
  // In native Capacitor platform, all notifications are strictly handled by Kotlin
  if (Capacitor.isNativePlatform()) {
    return false;
  }

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }

  if (Notification.permission !== 'granted') {
    return false;
  }

  const defaultOptions: NotificationOptions = {
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    dir: 'rtl',
    lang: 'ar',
    ...options,
  };

  // 1. Try Service Worker showNotification first (Mandatory for Android Chrome & Mobile PWAs)
  if ('serviceWorker' in navigator) {
    try {
      let reg: ServiceWorkerRegistration | undefined = await navigator.serviceWorker.getRegistration();
      if (!reg) {
        reg = await Promise.race([
          navigator.serviceWorker.ready,
          new Promise<undefined>((r) => setTimeout(() => r(undefined), 2000))
        ]) as ServiceWorkerRegistration | undefined;
      }

      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, defaultOptions);
        return true;
      }
    } catch (swErr) {
      console.warn('[PushNotification] SW showNotification error:', swErr);
    }
  }

  // 2. Fallback to desktop window Notification constructor
  try {
    new Notification(title, defaultOptions);
    return true;
  } catch (winNotifErr) {
    // On Android Chrome, 'new Notification()' throws TypeError: Illegal constructor.
    console.warn('[PushNotification] Window Notification constructor not supported on this platform:', winNotifErr);
    return false;
  }
}

/**
 * Trigger a Push Notification via Service Worker or Native Notification API
 */
export async function sendPushNotification(
  title: string,
  options?: NotificationOptions & { soundType?: string; url?: string }
): Promise<boolean> {
  const settings = getPushSettings();
  
  if (!settings.enabled) return false;
  const isSilentOngoing = options?.silent || options?.tag === 'ongoing_prayer_tracker';
  if (!isSilentOngoing && isInQuietHours(settings)) {
    console.log('[PushService] Notification suppressed due to quiet hours');
    return false;
  }

  // 1. Native Android dispatch via Capacitor plugin
  if (typeof window !== 'undefined' && (window as any).Capacitor?.isNativePlatform()) {
    try {
      const perm = await AthanAlarm.checkNotificationPermission();
      if (!perm.granted) {
        console.warn('[PushService] Native notification permission not granted');
        return false;
      }
      const res = await AthanAlarm.sendNotification?.({
        title,
        body: options?.body || '',
        soundType: options?.soundType || 'default'
      });
      return res?.success ?? false;
    } catch (nativeErr) {
      console.warn('[PushService] Native send notification error:', nativeErr);
      return false;
    }
  }

  // 2. Web browser dispatch
  if (!('Notification' in window) || Notification.permission !== 'granted') {
    return false;
  }

  const defaultOptions: NotificationOptions & { soundType?: string; url?: string; vibrate?: number | number[] } = {
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    dir: 'rtl',
    lang: 'ar',
    vibrate: (settings.vibrateEnabled && !options?.silent) ? [200, 100, 200] : undefined,
    ...options,
  };

  try {
    const shown = await showAppNotification(title, defaultOptions);
    if (shown && !options?.silent) {
      triggerNotificationSound(options?.soundType, settings);
    }
    return shown;
  } catch (e) {
    console.error('[PushService] Error triggering notification:', e);
    return false;
  }
}

/**
 * Trigger notification audio feedback
 */
function triggerNotificationSound(soundType?: string, settings: PushNotificationSettings = getPushSettings()) {
  if (!settings.soundEnabled) return;

  try {
    let soundUrl = 'https://assets.mixkit.co/active_storage/sfx/2869/2869-200.wav'; // Soft chime
    if (soundType === 'athan') {
      soundUrl = 'https://archive.org/download/90---azan---90---azan--many----sound----mp3---alazan/003--.mp3';
    }

    const audio = new Audio(soundUrl);
    audio.volume = 0.6;
    audio.play().catch(() => {});
  } catch (e) {
    console.error('Audio play error', e);
  }
}
