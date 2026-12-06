/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { PrayerLog, PrayerName } from '../../../types';
import { formatDateKey, getDateFromPrayerDay } from '../../../utils/prayerDayBoundary';

export const DAYS_RTL_LABELS = ['ج', 'خ', 'ر', 'ث', 'ن', 'ح', 'س']; // Friday to Saturday RTL

export const DAY_INDEX_MAP: Record<number, number> = {
  5: 0, // Friday
  4: 1, // Thursday
  3: 2, // Wednesday
  2: 3, // Tuesday
  1: 4, // Monday
  0: 5, // Sunday
  6: 6  // Saturday
};

export const ARABIC_MONTH_NAMES = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
];

export function computeIntensity(ratio: number): 0 | 1 | 2 | 3 | 4 | 5 {
  if (ratio <= 0) return 0;
  if (ratio <= 0.2) return 1; // 1 prayer
  if (ratio <= 0.4) return 2; // 2 prayers
  if (ratio <= 0.6) return 3; // 3 prayers
  if (ratio <= 0.8) return 4; // 4 prayers
  return 5;                    // All 5 prayers
}

const ISO_DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

function isDayPrayerComplete(dayLog: Record<string, PrayerLog> | undefined, dailyPrayers: PrayerName[]): boolean {
  if (!dayLog) return false;
  let performedCount = 0;
  for (const p of dailyPrayers) {
    const status = dayLog[p]?.status;
    if (status === 'A' || status === 'B' || status === 'E' || status === 'done') {
      performedCount++;
    }
  }
  return performedCount === 5;
}

export function calculateStreaks(
  prayerLogs: Record<string, Record<string, PrayerLog>>,
  referenceDate: Date = new Date()
) {
  const dailyPrayers: PrayerName[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  const todayStr = formatDateKey(referenceDate);

  // Filter valid YYYY-MM-DD keys up to today so future/malformed keys cannot skew startDate
  const dates = Object.keys(prayerLogs || {})
    .filter((k) => ISO_DATE_KEY_RE.test(k) && k <= todayStr)
    .sort();
  if (dates.length === 0) {
    return { current: 0, best: 0 };
  }

  let currentStreak = 0;
  let bestStreak = 0;
  let runningStreak = 0;

  // Use local noon via getDateFromPrayerDay to avoid UTC midnight day-shift bugs
  const startDate = getDateFromPrayerDay(dates[0]);
  const endDate = getDateFromPrayerDay(todayStr);

  for (let d = new Date(startDate.getTime()); d <= endDate; d.setDate(d.getDate() + 1)) {
    const dStr = formatDateKey(d);
    const dayComplete = isDayPrayerComplete(prayerLogs[dStr], dailyPrayers);

    if (dStr === todayStr) {
      if (dayComplete) {
        runningStreak++;
        if (runningStreak > bestStreak) {
          bestStreak = runningStreak;
        }
      }
      // If today is still in progress (< 5 prayers), keep yesterday's runningStreak intact
      currentStreak = runningStreak;
    } else if (dayComplete) {
      runningStreak++;
      if (runningStreak > bestStreak) {
        bestStreak = runningStreak;
      }
    } else {
      runningStreak = 0;
    }
  }

  return { current: currentStreak, best: bestStreak };
}

export interface HeatmapCellData {
  dayNumber: number;
  dateStr: string;
  completionRatio: number;
  intensity: 0 | 1 | 2 | 3 | 4 | 5;
  isToday: boolean;
  dateObj: Date;
}

export interface MonthPrayerStats {
  totalPerformed: number;
  prayerBreakdown: Record<Exclude<PrayerName, 'Sunrise'>, number>;
  inTimeCount: number;
  qadaCount: number;
  excusedCount: number;
  missedCount: number;
  daysCount: number;
}
