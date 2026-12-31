/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PrayerTimes } from '../../types';
import { parseTimeToMinutes } from '../../utils/prayerCalc';
import { formatDateKey } from '../../utils/prayerDayBoundary';
import { safeGetItem, safeGetJSON, safeSetItem } from '../../utils/storage';

export const FRIDAY_SUNNAH_KEYS = ['ghusl', 'perfume', 'kahf', 'early', 'dua'] as const;
export type FridaySunnahKey = (typeof FRIDAY_SUNNAH_KEYS)[number];

export const DEFAULT_FRIDAY_CHECKLIST: Record<FridaySunnahKey, boolean> = {
  ghusl: false,
  perfume: false,
  kahf: false,
  early: false,
  dua: false,
};

export const FRIDAY_SALAWAT_GOALS = [100, 300, 500, 1000] as const;

const CHECKLIST_KEY = 'mc_friday_checklist';
const CHECKLIST_DATE_KEY = 'mc_friday_checklist_date';
const SALAWAT_COUNT_KEY = 'mc_friday_salawat_count';
const SALAWAT_DATE_KEY = 'mc_friday_salawat_date';
const SALAWAT_GOAL_KEY = 'mc_friday_salawat_goal';
const SOUND_KEY = 'mc_friday_sound';

/**
 * Returns the local YYYY-MM-DD key representing the active Friday window.
 * On Thursday night (from Maghrib onwards), it maps to Friday's local date
 * so progress logged on Thursday night persists seamlessly until Friday Maghrib.
 */
export function getFridayWindowKey(now: Date): string {
  const target = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (now.getDay() === 4) {
    target.setDate(target.getDate() + 1);
  }
  return formatDateKey(target);
}

/**
 * Safely normalizes persisted checklist data (guards against missing keys or legacy arrays).
 */
export function sanitizeFridayChecklist(raw: unknown): Record<string, boolean> {
  const clean: Record<string, boolean> = { ...DEFAULT_FRIDAY_CHECKLIST };
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const obj = raw as Record<string, unknown>;
    for (const key of FRIDAY_SUNNAH_KEYS) {
      clean[key] = Boolean(obj[key]);
    }
  }
  return clean;
}

/**
 * True during the last 60 minutes before actual Maghrib on Friday.
 */
export function isFridayHourOfAcceptance(now: Date, times?: Partial<PrayerTimes>): boolean {
  if (now.getDay() !== 5) return false;
  if (!times?.Maghrib) return false;

  const maghribMins = parseTimeToMinutes(times.Maghrib);
  const nowMins = now.getHours() * 60 + now.getMinutes();
  return nowMins >= maghribMins - 60 && nowMins < maghribMins;
}

/**
 * Minutes remaining until actual Maghrib on Friday (null if unavailable or already past).
 */
export function getMinutesUntilFridayMaghrib(now: Date, times?: Partial<PrayerTimes>): number | null {
  if (now.getDay() !== 5 || !times?.Maghrib) return null;
  const maghribMins = parseTimeToMinutes(times.Maghrib);
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const diff = maghribMins - nowMins;
  return diff > 0 ? diff : null;
}

/**
 * True on Friday afternoon (from Asr until Maghrib) — used to prioritize the
 * Hour of Acceptance & Duas tab automatically when the user opens the pop-up.
 */
export function isFridayAfternoonPhase(now: Date, times?: Partial<PrayerTimes>): boolean {
  if (now.getDay() !== 5) return false;
  if (!times?.Maghrib) return false;

  const maghribMins = parseTimeToMinutes(times.Maghrib);
  const asrMins = times.Asr ? parseTimeToMinutes(times.Asr) : maghribMins - 150;
  const nowMins = now.getHours() * 60 + now.getMinutes();
  return nowMins >= asrMins && nowMins < maghribMins;
}

export function loadFridayChecklist(now: Date): Record<string, boolean> {
  const windowKey = getFridayWindowKey(now);
  const savedDate = safeGetItem(CHECKLIST_DATE_KEY);
  const todayLocalKey = formatDateKey(now);
  if (savedDate === windowKey || savedDate === todayLocalKey) {
    const raw = safeGetJSON<unknown>(CHECKLIST_KEY, DEFAULT_FRIDAY_CHECKLIST);
    return sanitizeFridayChecklist(raw);
  }
  return { ...DEFAULT_FRIDAY_CHECKLIST };
}

export function saveFridayChecklist(now: Date, checklist: Record<string, boolean>): void {
  const windowKey = getFridayWindowKey(now);
  safeSetItem(CHECKLIST_KEY, JSON.stringify(sanitizeFridayChecklist(checklist)));
  safeSetItem(CHECKLIST_DATE_KEY, windowKey);
}

export function loadFridaySalawatCount(now: Date): number {
  const windowKey = getFridayWindowKey(now);
  const savedDate = safeGetItem(SALAWAT_DATE_KEY);
  const todayLocalKey = formatDateKey(now);
  if (savedDate === windowKey || savedDate === todayLocalKey) {
    const saved = safeGetItem(SALAWAT_COUNT_KEY);
    const parsed = saved ? parseInt(saved, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }
  return 0;
}

export function saveFridaySalawatCount(now: Date, count: number): void {
  const windowKey = getFridayWindowKey(now);
  safeSetItem(SALAWAT_COUNT_KEY, Math.max(0, Math.floor(count)).toString());
  safeSetItem(SALAWAT_DATE_KEY, windowKey);
}

export function loadFridaySalawatGoal(): number {
  const saved = safeGetItem(SALAWAT_GOAL_KEY);
  const parsed = saved ? parseInt(saved, 10) : 300;
  if ((FRIDAY_SALAWAT_GOALS as readonly number[]).includes(parsed)) {
    return parsed;
  }
  return 300;
}

export function saveFridaySalawatGoal(goal: number): void {
  safeSetItem(SALAWAT_GOAL_KEY, goal.toString());
}

export function loadFridaySoundEnabled(): boolean {
  return safeGetItem(SOUND_KEY) !== 'false';
}

export function saveFridaySoundEnabled(enabled: boolean): void {
  safeSetItem(SOUND_KEY, enabled.toString());
}

export function getFridayChecklistStats(checklist: Record<string, boolean>): {
  completedCount: number;
  totalCount: number;
} {
  const totalCount = FRIDAY_SUNNAH_KEYS.length;
  const completedCount = FRIDAY_SUNNAH_KEYS.filter((k) => Boolean(checklist[k])).length;
  return { completedCount, totalCount };
}
