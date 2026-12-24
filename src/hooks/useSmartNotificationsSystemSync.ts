/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
import { Capacitor } from '@capacitor/core';
import { 
  getSmartNotificationsSettings, 
  dispatchSmartNotification,
  SMART_NOTIFICATIONS_STORAGE_KEY 
} from '../domain/smartNotifications/smartNotificationService';
import { SmartNotificationsSettings } from '../domain/smartNotifications/smartNotificationTypes';
import AthanAlarm, { updateNativeWidgetData } from '../services/athanAlarmPlugin';
import { AppSettings, PrayerTimes } from '../types';
import { safeGetJSON, safeSetJSON } from '../utils/storage';
import { getPushSettings, isInQuietHours } from '../utils/pushNotificationService';

interface UseSmartNotificationsSystemSyncProps {
  cityName: string;
  hijriDateStr: string;
  nextPrayerNameArabic: string;
  nextPrayerTimeFormatted: string;
  remainingMsToNextPrayer: number;
  targetTimestampMs?: number;
  times?: Record<string, string> | PrayerTimes;
  dayNameArabic?: string;
  nextPrayerKey?: string;
  moonPhaseText?: string;
  currentTimeFormatted?: string;
  timeRemainingFormatted?: string;
  progressPercent?: number;
  isJumuah?: boolean;
  pinnedWidget?: AppSettings['pinnedWidget'];
  timeZone?: string;
  canPushPrayedToday?: boolean;
  prayedToday?: Record<string, boolean>;
  prayedDateKey?: string;
  prayedYesterdayDateKey?: string;
  prayedYesterdayIsha?: boolean;
}

const DISPATCHED_STORAGE_KEY = 'hemmaty_smart_notifications_dispatched_log';

interface DispatchedLog {
  readingDate?: string;
  listeningDate?: string;
  morningAdhkarDate?: string;
  eveningAdhkarDate?: string;
}

/**
 * Silent Background Hook:
 * Keeps the OS notification shade updated with ongoing prayer bar,
 * and schedules/dispatches smart notifications (Quran reading, listening, adhkar)
 * strictly via the device's actual notification shade / push system (NO in-app UI).
 */
export function useSmartNotificationsSystemSync({
  cityName,
  hijriDateStr,
  nextPrayerNameArabic,
  nextPrayerTimeFormatted,
  remainingMsToNextPrayer,
  targetTimestampMs,
  times,
  dayNameArabic,
  nextPrayerKey,
  moonPhaseText,
  currentTimeFormatted,
  timeRemainingFormatted,
  progressPercent,
  isJumuah,
  pinnedWidget,
  timeZone,
  canPushPrayedToday = false,
  prayedToday,
  prayedDateKey,
  prayedYesterdayDateKey,
  prayedYesterdayIsha,
}: UseSmartNotificationsSystemSyncProps) {
  const lastOngoingUpdateRef = useRef<number>(0);
  const settingsRef = useRef<SmartNotificationsSettings>(getSmartNotificationsSettings());

  // Listen to settings changes from the Settings Tab
  useEffect(() => {
    const handleSettingsChange = (e: Event) => {
      const customEv = e as CustomEvent<SmartNotificationsSettings>;
      if (customEv.detail) {
        settingsRef.current = customEv.detail;
      } else {
        settingsRef.current = getSmartNotificationsSettings();
      }

      // If user disabled ongoing prayer bar, immediately clear native ongoing notification
      if (!settingsRef.current.ongoingPrayerBar.enabled) {
        if (typeof window !== 'undefined' && window.Capacitor?.isNativePlatform() && AthanAlarm.updateOngoingPrayerNotification) {
          AthanAlarm.updateOngoingPrayerNotification({ enabled: false }).catch(() => {});
        }
      }
    };

    window.addEventListener('smart-notifications-settings-changed', handleSettingsChange);
    return () => {
      window.removeEventListener('smart-notifications-settings-changed', handleSettingsChange);
    };
  }, []);

  // 1. Ongoing Prayer Bar & Android Widget Update
  useEffect(() => {
    const updateOngoing = () => {
      const settings = settingsRef.current;
      
      // Update Android Native Widget (Homescreen)
      if (times && typeof window !== 'undefined' && window.Capacitor?.isNativePlatform()) {
        const hDate = dayNameArabic ? `${dayNameArabic} • ${hijriDateStr}` : hijriDateStr;
        const currentHour = new Date().getHours();
        const isDaytime = currentHour >= 6 && currentHour < 18;
        let timePeriod = 'night';
        if (isJumuah && isDaytime) {
          timePeriod = 'friday';
        } else if (nextPrayerKey === 'fajr' || (currentHour >= 4 && currentHour < 6)) {
          timePeriod = 'fajr';
        } else if (nextPrayerKey === 'maghrib' || (currentHour >= 17 && currentHour < 19)) {
          timePeriod = 'sunset';
        } else if (isDaytime) {
          timePeriod = 'day';
        }

        const pinned = pinnedWidget;
        updateNativeWidgetData(times, cityName, {
          hijriDate: hDate,
          moonPhase: moonPhaseText || '🌓 التربيع الأول',
          currentTime: currentTimeFormatted,
          nextPrayerTitle: `الصلاة القادمة: صلاة ${nextPrayerNameArabic}`,
          nextPrayerTime: nextPrayerTimeFormatted,
          remainingText: `⏳ متبقي: ${timeRemainingFormatted || ''}`,
          progressPercent: progressPercent ?? 80,
          activePrayer: (nextPrayerKey || 'dhuhr').toLowerCase(),
          isJumuah: Boolean(isJumuah),
          timePeriod,
          ...(timeZone ? { timeZone } : {}),
          ...(canPushPrayedToday && prayedToday && prayedDateKey ? { prayedToday, prayedDateKey } : {}),
          ...(canPushPrayedToday && prayedYesterdayDateKey && prayedYesterdayIsha !== undefined
            ? { prayedYesterdayDateKey, prayedYesterdayIsha }
            : {}),
          ...(pinned ? {
            theme: pinned.theme,
            widgetTheme: pinned.theme,
            clockStyle: pinned.clockStyle,
            showMoonPhase: pinned.showMoonPhase,
            prayerDisplay: pinned.prayerDisplay,
            showDate: pinned.showDate,
            showDhikr: pinned.showDhikr,
            showSubhaBtn: pinned.showSubhaBtn,
            showKhushuBtn: pinned.showKhushuBtn,
            showMarkPrayedBtn: pinned.showMarkPrayedBtn,
            showLiveChronometer: pinned.showLiveChronometer,
            showProgressBar: pinned.showProgressBar,
            showDailyCompletion: pinned.showDailyCompletion,
            showContextBadge: pinned.showContextBadge,
            cardSize: pinned.cardSize,
            pinnedWidget: pinned,
          } : {}),
        }).catch(() => {});
      }

      if (!settings.ongoingPrayerBar.enabled) return;

      const currentRemaining = targetTimestampMs
        ? Math.max(0, targetTimestampMs - Date.now())
        : remainingMsToNextPrayer;

      dispatchSmartNotification('ongoing_prayer', settings, {
        locationName: cityName,
        hijriDateStr,
        nextPrayerNameArabic,
        prayerTimeFormatted: nextPrayerTimeFormatted,
        remainingMs: currentRemaining,
        targetTimestamp: targetTimestampMs,
      }).catch((err) => {
        console.warn('[SmartNotificationsSystemSync] Ongoing update failed:', err);
      });
    };

    // Immediate update
    updateOngoing();

    // Regular interval to keep notification countdown accurate even without app re-render
    const interval = setInterval(updateOngoing, 20000);
    return () => clearInterval(interval);
  }, [
    cityName,
    hijriDateStr,
    nextPrayerNameArabic,
    nextPrayerTimeFormatted,
    remainingMsToNextPrayer,
    targetTimestampMs,
    times,
    dayNameArabic,
    nextPrayerKey,
    moonPhaseText,
    currentTimeFormatted,
    timeRemainingFormatted,
    progressPercent,
    isJumuah,
    pinnedWidget,
    timeZone,
    canPushPrayedToday,
    prayedToday,
    prayedDateKey,
    prayedYesterdayDateKey,
    prayedYesterdayIsha,
  ]);

  // 2. Periodic Time Watcher for Contextual Adhkar (Respects Quiet Hours; reading & listening are scheduled via unified alarm pipeline)
  useEffect(() => {
    const checkScheduledSmartReminders = () => {
      const settings = settingsRef.current;
      const pushSettings = getPushSettings();
      if (isInQuietHours(pushSettings)) return;

      const now = new Date();
      const todayStr = now.toISOString().split('T')[0];
      const currentHours = String(now.getHours()).padStart(2, '0');
      const currentMinutes = String(now.getMinutes()).padStart(2, '0');
      const currentTimeStr = `${currentHours}:${currentMinutes}`;

      const dispatched = safeGetJSON<DispatchedLog>(DISPATCHED_STORAGE_KEY, {});

      // Contextual Morning & Evening Adhkar
      if (settings.contextualAdhkar.enabled) {
        const morningTime = settings.contextualAdhkar.morningTime || '05:15';
        if (currentTimeStr === morningTime && dispatched.morningAdhkarDate !== todayStr) {
          dispatchSmartNotification('adhkar', settings, { adhkarType: 'morning' });
          dispatched.morningAdhkarDate = todayStr;
          safeSetJSON(DISPATCHED_STORAGE_KEY, dispatched);
        }

        const eveningTime = settings.contextualAdhkar.eveningTime || '16:56';
        if (currentTimeStr === eveningTime && dispatched.eveningAdhkarDate !== todayStr) {
          dispatchSmartNotification('adhkar', settings, { adhkarType: 'evening' });
          dispatched.eveningAdhkarDate = todayStr;
          safeSetJSON(DISPATCHED_STORAGE_KEY, dispatched);
        }
      }
    };

    checkScheduledSmartReminders();
    const interval = setInterval(checkScheduledSmartReminders, 30000);

    return () => clearInterval(interval);
  }, []);

  // 3. Sync smart + system schedule with Service Worker for background wake-ups (PWA only)
  useEffect(() => {
    if (Capacitor.isNativePlatform() || typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;

    const syncWithServiceWorker = () => {
      const settings = settingsRef.current;
      const pushSettings = getPushSettings();
      navigator.serviceWorker.ready.then((reg) => {
        if (reg.active) {
          reg.active.postMessage({
            type: 'SYNC_SMART_SCHEDULE',
            payload: {
              readingPortion: settings.readingPortion,
              listeningPortion: settings.listeningPortion,
              contextualAdhkar: settings.contextualAdhkar,
              pushSettings,
            },
          });
        }
      }).catch(() => {});
    };

    syncWithServiceWorker();
    window.addEventListener('push-settings-changed', syncWithServiceWorker);
    window.addEventListener('smart-notifications-settings-changed', syncWithServiceWorker);
    return () => {
      window.removeEventListener('push-settings-changed', syncWithServiceWorker);
      window.removeEventListener('smart-notifications-settings-changed', syncWithServiceWorker);
    };
  }, []);
}
