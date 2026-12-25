/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { parseTimeToMinutes } from '../../utils/prayerCalc';
import { getHijriDate, toArabicNumbers } from '../../utils/hijri';
import type { PrayerTimes } from '../../types';
import type { NextPrayerIntervalState } from './nextPrayerProgressLogic';

export type WidgetThemePreference = 'auto' | 'day' | 'night';

/**
 * Resolves Day vs Night automatically from Sunrise and Maghrib when preference is 'auto'.
 * Falls back cleanly to clock hours (6:00–18:00) if prayer times are missing.
 */
export function resolveSolarIsDay(
  now: Date,
  prayerTimes: PrayerTimes | Record<string, string>,
  preference: WidgetThemePreference
): boolean {
  if (preference === 'day') return true;
  if (preference === 'night') return false;

  const pt = (prayerTimes || {}) as Record<string, string>;
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const sunriseMin = pt.Sunrise ? parseTimeToMinutes(pt.Sunrise) : NaN;
  const maghribMin = pt.Maghrib ? parseTimeToMinutes(pt.Maghrib) : NaN;

  if (Number.isFinite(sunriseMin) && Number.isFinite(maghribMin) && maghribMin > sunriseMin) {
    return nowMin >= sunriseMin && nowMin < maghribMin;
  }
  return now.getHours() >= 6 && now.getHours() < 18;
}

export type SmartDailyActionId =
  | 'kahf'
  | 'morning_adhkar'
  | 'evening_adhkar'
  | 'witr'
  | 'istighfar';

export interface SmartDailyAction {
  id: SmartDailyActionId;
  label: string;
  hint: string;
  targetSection: 'adhkar' | 'quran';
}

/**
 * Selects one calm, genuinely helpful action button matching the current prayer period:
 * - Friday daytime (before Maghrib): Surah Al-Kahf
 * - Fajr → Dhuhr: Morning Adhkar
 * - Asr → Isha: Evening Adhkar
 * - Isha → Fajr: Witr / Night Prayer
 * - Midday (Dhuhr → Asr): Istighfar
 */
export function resolveSmartDailyAction(
  now: Date,
  prayerTimes: PrayerTimes | Record<string, string>
): SmartDailyAction {
  const pt = (prayerTimes || {}) as Record<string, string>;
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const fMin = pt.Fajr ? parseTimeToMinutes(pt.Fajr) : 300;
  const dMin = pt.Dhuhr ? parseTimeToMinutes(pt.Dhuhr) : 720;
  const aMin = pt.Asr ? parseTimeToMinutes(pt.Asr) : 930;
  const mMin = pt.Maghrib ? parseTimeToMinutes(pt.Maghrib) : 1080;
  const iMin = pt.Isha ? parseTimeToMinutes(pt.Isha) : 1170;
  const isFriday = now.getDay() === 5;

  if (isFriday && nowMin < mMin) {
    return {
      id: 'kahf',
      label: 'سورة الكهف',
      hint: 'نور ما بين الجمعتين',
      targetSection: 'quran',
    };
  }
  if (nowMin >= fMin && nowMin < dMin) {
    return {
      id: 'morning_adhkar',
      label: 'أذكار الصباح',
      hint: 'بداية يومك بالذكر',
      targetSection: 'adhkar',
    };
  }
  if (nowMin >= aMin && nowMin < iMin) {
    return {
      id: 'evening_adhkar',
      label: 'أذكار المساء',
      hint: 'حصّن نفسك قبل الغروب',
      targetSection: 'adhkar',
    };
  }
  if (nowMin >= iMin || nowMin < fMin) {
    return {
      id: 'witr',
      label: 'صلاة الوتر',
      hint: 'اجعل آخر صلاتك وتراً',
      targetSection: 'adhkar',
    };
  }
  return {
    id: 'istighfar',
    label: 'الاستغفار',
    hint: 'راحة القلب وسط النهار',
    targetSection: 'adhkar',
  };
}

function formatClockMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = clamped % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

/**
 * Returns a Ramadan Suhoor/Iftar progress bar state during Ramadan (Hijri month 9),
 * or null outside Ramadan so normal 7-period prayer progress runs untouched.
 */
export function computeRamadanProgressOverride(
  now: Date,
  prayerTimes: PrayerTimes | Record<string, string>,
  hijriOffset = 0,
  forceRamadan = false
): NextPrayerIntervalState | null {
  const h = getHijriDate(now, hijriOffset);
  if (!forceRamadan && h.month !== 9) return null;

  const pt = (prayerTimes || {}) as Record<string, string>;
  const fMin = pt.Fajr ? parseTimeToMinutes(pt.Fajr) : NaN;
  const mMin = pt.Maghrib ? parseTimeToMinutes(pt.Maghrib) : NaN;
  if (!Number.isFinite(fMin) || !Number.isFinite(mMin) || mMin <= fMin) return null;

  const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const fSec = fMin * 60;
  const mSec = mMin * 60;
  const isFasting = nowSec >= fSec && nowSec < mSec;

  if (isFasting) {
    const totalSec = Math.max(1, mSec - fSec);
    const elapsedSec = Math.min(totalSec, Math.max(0, nowSec - fSec));
    const remainingSec = Math.max(0, totalSec - elapsedSec);
    return {
      hasValidSchedule: true,
      currentKey: 'ramadan_fast',
      nextKey: 'maghrib',
      currentLabel: 'الصيام',
      nextLabel: 'الإفطار',
      progress: Math.min(1, Math.max(0, elapsedSec / totalSec)),
      isCountUp: false,
      modeLabel: 'باقي على الإفطار',
      formattedTime: toArabicNumbers(formatClockMMSS(remainingSec)),
    };
  }

  const nextFajrSec = fSec + 86_400;
  const startSec = nowSec >= mSec ? mSec : mSec - 86_400;
  const endSec = nowSec >= mSec ? nextFajrSec : fSec;
  const totalSec = Math.max(1, endSec - startSec);
  const elapsedSec = Math.min(totalSec, Math.max(0, nowSec - startSec));
  const remainingSec = Math.max(0, totalSec - elapsedSec);

  return {
    hasValidSchedule: true,
    currentKey: 'ramadan_night',
    nextKey: 'fajr',
    currentLabel: 'الإفطار',
    nextLabel: 'السحور · الفجر',
    progress: Math.min(1, Math.max(0, elapsedSec / totalSec)),
    isCountUp: false,
    modeLabel: 'باقي على الفجر',
    formattedTime: toArabicNumbers(formatClockMMSS(remainingSec)),
  };
}

const OBLIGATORY_KEYS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const;

function dateKeyFor(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function isFiveOfFiveRecord(record: Record<string, unknown> | undefined): boolean {
  if (!record || typeof record !== 'object') return false;
  return OBLIGATORY_KEYS.every((k) => {
    const val = record[k];
    if (val === true) return true;
    if (typeof val === 'string') return val === 'A' || val === 'G' || val === 'prayed';
    if (val && typeof val === 'object') {
      const status = (val as { status?: string }).status;
      return status === 'A' || status === 'G' || status === 'prayed';
    }
    return false;
  });
}

/**
 * Computes real consecutive 5/5 prayer streak days from stored prayer logs.
 * Never fabricates a number — returns 0 if today and yesterday aren't complete.
 */
export function computeRealPrayerStreak(
  today: Date,
  dailyPrayedCount: number,
  storedLogs?: Record<string, Record<string, unknown>> | null
): number {
  let logs = storedLogs ?? null;
  if (!logs && typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem('hemmaty_prayer_logs');
      if (raw) logs = JSON.parse(raw) as Record<string, Record<string, unknown>>;
    } catch {
      logs = null;
    }
  }

  let streak = 0;
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const todayComplete = dailyPrayedCount >= 5 || isFiveOfFiveRecord(logs?.[dateKeyFor(cursor)]);

  if (todayComplete) {
    streak = 1;
    cursor.setDate(cursor.getDate() - 1);
  } else {
    cursor.setDate(cursor.getDate() - 1);
    if (!isFiveOfFiveRecord(logs?.[dateKeyFor(cursor)])) return 0;
  }

  while (logs && streak < 3650) {
    const key = dateKeyFor(cursor);
    if (isFiveOfFiveRecord(logs[key])) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}
