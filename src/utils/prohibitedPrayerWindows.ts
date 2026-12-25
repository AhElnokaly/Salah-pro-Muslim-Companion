/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { PrayerTimes } from './prayerCalc';
import { parseTimeToMinutes } from './prayerCalc';

export type ProhibitedWindowId = 'sunrise' | 'zenith' | 'post_asr';

export interface ProhibitedPrayerWindow {
  id: ProhibitedWindowId;
  startMs: number;
  endMs: number;
  isActive: boolean;
  title: string;
  subtitle: string;
  badgeText: string;
  actionText: string;
  actionTab: 'adhkar';
}

export interface ProhibitedPrayerWindowsResult {
  windows: ProhibitedPrayerWindow[];
  activeWindow: ProhibitedPrayerWindow | null;
}

const SUNRISE_WINDOW_MS = 15 * 60 * 1000;
const ZENITH_WINDOW_MS = 10 * 60 * 1000;
const POST_ASR_OFFSET_MS = 20 * 60 * 1000;

function parsePrayerTimestamp(timeStr: string | undefined, referenceNow: Date): number | null {
  if (!timeStr || typeof timeStr !== 'string' || !timeStr.includes(':')) {
    return null;
  }
  const totalMins = parseTimeToMinutes(timeStr);
  if (!Number.isFinite(totalMins)) {
    return null;
  }
  const d = new Date(referenceNow);
  d.setHours(Math.floor(totalMins / 60), totalMins % 60, 0, 0);
  return d.getTime();
}

export function getProhibitedPrayerWindows(
  prayerTimes?: PrayerTimes | null,
  now: Date = new Date()
): ProhibitedPrayerWindowsResult {
  if (!prayerTimes || !(now instanceof Date) || Number.isNaN(now.getTime())) {
    return { windows: [], activeWindow: null };
  }

  const sunriseMs = parsePrayerTimestamp(prayerTimes.Sunrise, now);
  const dhuhrMs = parsePrayerTimestamp(prayerTimes.Dhuhr, now);
  const asrMs = parsePrayerTimestamp(prayerTimes.Asr, now);
  const maghribMs = parsePrayerTimestamp(prayerTimes.Maghrib, now);

  if (sunriseMs === null || dhuhrMs === null || asrMs === null || maghribMs === null) {
    return { windows: [], activeWindow: null };
  }

  const currentMs = now.getTime();

  const sunriseEndMs = sunriseMs + SUNRISE_WINDOW_MS;
  const zenithStartMs = dhuhrMs - ZENITH_WINDOW_MS;
  const postAsrStartMs = asrMs + POST_ASR_OFFSET_MS;

  const windows: ProhibitedPrayerWindow[] = [
    {
      id: 'sunrise',
      startMs: sunriseMs,
      endMs: sunriseEndMs,
      isActive: currentMs >= sunriseMs && currentMs < sunriseEndMs,
      title: 'وقت النهي عن النافلة (عند الشروق)',
      subtitle: 'يُكره ابتداء صلاة النافلة عند شروق الشمس حتى ترتفع قيد رمح (حوالي ١٥ دقيقة بعد الشروق).',
      badgeText: 'وقت نهي شرعي',
      actionText: 'اقرأ أذكار الصباح بدلاً منها',
      actionTab: 'adhkar',
    },
    {
      id: 'zenith',
      startMs: zenithStartMs,
      endMs: dhuhrMs,
      isActive: currentMs >= zenithStartMs && currentMs < dhuhrMs,
      title: 'وقت النهي عند استواء الشمس',
      subtitle: 'قبل أذان الظهر بـ ١٠ دقائق تقريباً حتى تزول الشمس، يُكره فيها صلاة النافلة.',
      badgeText: 'وقت نهي شرعي',
      actionText: 'استغل الوقت بالاستغفار',
      actionTab: 'adhkar',
    },
    {
      id: 'post_asr',
      startMs: postAsrStartMs,
      endMs: maghribMs,
      isActive: currentMs >= postAsrStartMs && currentMs < maghribMs,
      title: 'وقت الكراهة والنهي بعد العصر',
      subtitle: 'لا صلاة نافلة مطلقة بعد صلاة العصر حتى تغرب الشمس، ويُستحب شغل الوقت بالأذكار والدعاء.',
      badgeText: 'وقت نهي عن النافلة',
      actionText: 'اذهب لأذكار المساء',
      actionTab: 'adhkar',
    },
  ];

  const activeWindow = windows.find((w) => w.isActive) ?? null;

  return { windows, activeWindow };
}
