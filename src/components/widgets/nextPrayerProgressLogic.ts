/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { parseTimeToMinutes } from '../../utils/prayerCalc';
import { toArabicNumbers } from '../../utils/hijri';
import type { PrayerTimes } from '../../types';

export interface NextPrayerIntervalState {
  hasValidSchedule: boolean;
  currentKey: string;
  nextKey: string;
  currentLabel: string;
  nextLabel: string;
  progress: number;
  isCountUp: boolean;
  modeLabel: string;
  formattedTime: string;
}

export interface ProgressPeriodColors {
  elapsed: string;
  remaining: string;
  ink: string;
  crest: string;
}

/**
 * 1:1 mirror of Android NextPrayerProgressWidgetRenderer.periodColorsFor (solid saturated, zero blending).
 */
export const PROGRESS_PERIOD_NIGHT_COLORS: Record<string, ProgressPeriodColors> = {
  fajr: { elapsed: '#2563EB', remaining: '#0E1E4F', ink: '#FFFFFF', crest: '#93C5FD' },
  sunrise: { elapsed: '#B45309', remaining: '#542706', ink: '#FFFFFF', crest: '#FDE68A' },
  dhuhr: { elapsed: '#057A55', remaining: '#032E24', ink: '#FFFFFF', crest: '#6EE7B7' },
  asr: { elapsed: '#C2410C', remaining: '#541B0A', ink: '#FFFFFF', crest: '#FDBA74' },
  maghrib: { elapsed: '#A21CAF', remaining: '#3B0B47', ink: '#FFFFFF', crest: '#F0ABFC' },
  isha: { elapsed: '#5B21B6', remaining: '#1F0A4A', ink: '#FFFFFF', crest: '#C4B5FD' },
  midnight: { elapsed: '#1E3A6E', remaining: '#091124', ink: '#FFFFFF', crest: '#7DD3FC' },
};

export const PROGRESS_PERIOD_DAY_COLORS: Record<string, ProgressPeriodColors> = {
  fajr: { elapsed: '#1D4ED8', remaining: '#172554', ink: '#FFFFFF', crest: '#93C5FD' },
  sunrise: { elapsed: '#B45309', remaining: '#713F12', ink: '#FFFFFF', crest: '#FCD34D' },
  dhuhr: { elapsed: '#047857', remaining: '#064E3B', ink: '#FFFFFF', crest: '#6EE7B7' },
  asr: { elapsed: '#C2410C', remaining: '#7C2D12', ink: '#FFFFFF', crest: '#FDBA74' },
  maghrib: { elapsed: '#BE185D', remaining: '#701A75', ink: '#FFFFFF', crest: '#F9A8D4' },
  isha: { elapsed: '#6D28D9', remaining: '#3B0764', ink: '#FFFFFF', crest: '#C4B5FD' },
  midnight: { elapsed: '#1E3A8A', remaining: '#0F172A', ink: '#FFFFFF', crest: '#7DD3FC' },
};

function formatClockMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = clamped % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

/**
 * Exact 1:1 TypeScript mirror of Android NextPrayerProgressWidgetRenderer.resolveIntervalState.
 */
export function computeNextPrayerInterval(
  now: Date,
  prayerTimes: PrayerTimes | Record<string, string>
): NextPrayerIntervalState {
  const pt = (prayerTimes || {}) as Record<string, string>;
  const fMin = pt.Fajr ? parseTimeToMinutes(pt.Fajr) : null;
  const sMin = pt.Sunrise ? parseTimeToMinutes(pt.Sunrise) : null;
  const dMin = pt.Dhuhr ? parseTimeToMinutes(pt.Dhuhr) : null;
  const aMin = pt.Asr ? parseTimeToMinutes(pt.Asr) : null;
  const mMin = pt.Maghrib ? parseTimeToMinutes(pt.Maghrib) : null;
  const iMin = pt.Isha ? parseTimeToMinutes(pt.Isha) : null;

  if (fMin === null || sMin === null || dMin === null || aMin === null || mMin === null || iMin === null) {
    return {
      hasValidSchedule: false,
      currentKey: 'isha',
      nextKey: 'fajr',
      currentLabel: '—',
      nextLabel: '—',
      progress: 0,
      isCountUp: false,
      modeLabel: '',
      formattedTime: 'جارٍ التحميل',
    };
  }

  const isFriday = now.getDay() === 5;
  const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

  const fSec = fMin * 60;
  const sSec = sMin * 60;
  const dSec = dMin * 60;
  const aSec = aMin * 60;
  const mSec = mMin * 60;
  const iSec = iMin * 60;
  const nextFajrSec = fSec + 86_400;

  // Islamic midnight = exact halfway point between Maghrib and next Fajr (matches nightCalcUtils.ts).
  const midnightRawSec = mSec + Math.floor((nextFajrSec - mSec) / 2);
  const hasMidnightSlot = midnightRawSec > iSec && midnightRawSec < nextFajrSec;

  const timeline: Array<{ key: string; label: string; sec: number }> = [
    { key: 'isha', label: 'العشاء', sec: iSec - 86_400 },
  ];
  if (hasMidnightSlot) {
    timeline.push({ key: 'midnight', label: 'منتصف الليل', sec: midnightRawSec - 86_400 });
  }
  timeline.push(
    { key: 'fajr', label: 'الفجر', sec: fSec },
    { key: 'sunrise', label: 'الشروق', sec: sSec },
    { key: 'dhuhr', label: isFriday ? 'الجمعة' : 'الظهر', sec: dSec },
    { key: 'asr', label: 'العصر', sec: aSec },
    { key: 'maghrib', label: 'المغرب', sec: mSec },
    { key: 'isha', label: 'العشاء', sec: iSec }
  );
  if (hasMidnightSlot) {
    timeline.push({ key: 'midnight', label: 'منتصف الليل', sec: midnightRawSec });
  }
  timeline.push({ key: 'fajr', label: 'الفجر', sec: nextFajrSec });

  const foundIdx = timeline.findIndex((slot) => slot.sec > nowSec);
  const nextIdx = foundIdx <= 0 ? timeline.length - 1 : foundIdx;
  const prevSlot = timeline[nextIdx - 1];
  const nextSlot = timeline[nextIdx];
  const prevSec = prevSlot.sec;
  const nextSec = nextSlot.sec;

  const totalSec = Math.max(1, nextSec - prevSec);
  const elapsedSec = Math.min(totalSec, Math.max(0, nowSec - prevSec));
  const remainingSec = Math.max(0, totalSec - elapsedSec);
  const progress = Math.min(1, Math.max(0, elapsedSec / totalSec));

  const windowLimitSec = Math.min(totalSec * 0.25, 3600);
  const isCountUp = prevSlot.key !== 'sunrise' && prevSlot.key !== 'midnight' && elapsedSec < windowLimitSec;

  return {
    hasValidSchedule: true,
    currentKey: prevSlot.key,
    nextKey: nextSlot.key,
    currentLabel: prevSlot.label,
    nextLabel: nextSlot.label,
    progress,
    isCountUp,
    modeLabel: isCountUp ? 'مضى' : 'متبقي',
    formattedTime: isCountUp
      ? `+${toArabicNumbers(formatClockMMSS(elapsedSec))}`
      : toArabicNumbers(formatClockMMSS(remainingSec)),
  };
}
