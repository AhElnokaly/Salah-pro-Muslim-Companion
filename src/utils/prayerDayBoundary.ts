/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { calculatePrayerTimes, parseTimeToMinutes } from './prayerCalc';

/**
 * Formats a Date object to YYYY-MM-DD
 */
export function formatDateKey(date: Date): string {
  if (!date || isNaN(date.getTime())) {
    date = new Date();
  }
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Returns YYYY-MM-DD string representing the standard calendar date.
 * @deprecated Inactive / Deprecated: Reverted to standard calendar midnight (00:00) boundary.
 * Usability testing on real physical devices showed that calculating day boundaries
 * from Fajr-to-Fajr caused user confusion (e.g. logging missed/night prayers after midnight
 * was recorded under the new day instead of the intended day). The entire app now uses 
 * standard calendar midnight dates uniformly across Prayer, Quran, Fasting, and Adhkar.
 */
export function getAppPrayerDay(
  timestamp: Date = new Date(),
  _lat?: number,
  _lng?: number,
  _calcMethod?: string,
  _madhab?: 'standard' | 'hanafi',
  _offsets?: Record<string, number>
): string {
  return formatDateKey(timestamp);
}

/**
 * Gets the Date object for an appPrayerDay string (YYYY-MM-DD)
 */
export function getDateFromPrayerDay(prayerDayStr: string): Date {
  if (!prayerDayStr || typeof prayerDayStr !== 'string' || prayerDayStr.includes('NaN')) {
    return new Date();
  }
  const parts = prayerDayStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(p => isNaN(p))) {
    return new Date();
  }
  return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0); // Noon to avoid timezone boundary issues
}

export function subtractDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() - days);
  return result;
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * Formats a Date as YYYY-MM-DD in the given IANA timeZone (falls back to device local timezone).
 */
export function formatDateKeyInTimeZone(date: Date, timeZone?: string): string {
  const safeDate = !date || isNaN(date.getTime()) ? new Date() : date;
  if (!timeZone || !timeZone.trim()) {
    return formatDateKey(safeDate);
  }
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timeZone.trim(),
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(safeDate);
    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    if (y && m && d) {
      return `${y}-${m}-${d}`;
    }
  } catch {
    // Invalid IANA timezone; fall back to local date key
  }
  return formatDateKey(safeDate);
}

/**
 * Returns minutes since local midnight [0..1439] for the given Date in timeZone.
 */
export function getMinutesInTimeZone(date: Date, timeZone?: string): number {
  const safeDate = !date || isNaN(date.getTime()) ? new Date() : date;
  if (timeZone && timeZone.trim()) {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: timeZone.trim(),
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).formatToParts(safeDate);
      const rawHour = Number(parts.find((p) => p.type === 'hour')?.value);
      const rawMin = Number(parts.find((p) => p.type === 'minute')?.value);
      if (Number.isFinite(rawHour) && Number.isFinite(rawMin)) {
        const hour = rawHour === 24 ? 0 : rawHour;
        return hour * 60 + rawMin;
      }
    } catch {
      // Fall back to local clock
    }
  }
  return safeDate.getHours() * 60 + safeDate.getMinutes();
}

/**
 * Shifts a YYYY-MM-DD calendar date key by deltaDays without local-timezone drift.
 */
export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some((p) => !Number.isFinite(p))) {
    return dateKey;
  }
  const utc = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + deltaDays, 12, 0, 0));
  const y = utc.getUTCFullYear();
  const m = String(utc.getUTCMonth() + 1).padStart(2, '0');
  const d = String(utc.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Resolves the target YYYY-MM-DD date key for a prayer in the given timezone.
 * Between 00:00 and Fajr, Isha belongs to yesterday's calendar date.
 */
export function resolvePrayerTargetDateKey(
  prayerKey: string,
  now: Date,
  fajrTime: string,
  timeZone?: string
): string {
  const todayKey = formatDateKeyInTimeZone(now, timeZone);
  if (prayerKey.toLowerCase() !== 'isha') {
    return todayKey;
  }
  const fajrMin = parseTimeToMinutes(fajrTime);
  if (!Number.isFinite(fajrMin) || fajrMin < 0 || !fajrTime) {
    return todayKey;
  }
  const nowMin = getMinutesInTimeZone(now, timeZone);
  return nowMin < fajrMin ? shiftDateKey(todayKey, -1) : todayKey;
}
