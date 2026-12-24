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
  const slots = [
    { key: 'fajr', label: 'الفجر', min: fMin },
    { key: 'sunrise', label: 'الشروق', min: sMin },
    { key: 'dhuhr', label: isFriday ? 'الجمعة' : 'الظهر', min: dMin },
    { key: 'asr', label: 'العصر', min: aMin },
    { key: 'maghrib', label: 'المغرب', min: mMin },
    { key: 'isha', label: 'العشاء', min: iMin },
  ];

  const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const nextIdx = slots.findIndex((slot) => slot.min * 60 > nowSec);

  let prevSlot = slots[0];
  let nextSlot = slots[1];
  let prevSec = 0;
  let nextSec = 0;

  if (nextIdx === -1) {
    prevSlot = slots[slots.length - 1];
    nextSlot = slots[0];
    prevSec = prevSlot.min * 60;
    nextSec = (nextSlot.min + 1440) * 60;
  } else if (nextIdx === 0) {
    prevSlot = slots[slots.length - 1];
    nextSlot = slots[0];
    prevSec = (prevSlot.min - 1440) * 60;
    nextSec = nextSlot.min * 60;
  } else {
    prevSlot = slots[nextIdx - 1];
    nextSlot = slots[nextIdx];
    prevSec = prevSlot.min * 60;
    nextSec = nextSlot.min * 60;
  }

  const totalSec = Math.max(1, nextSec - prevSec);
  const elapsedSec = Math.min(totalSec, Math.max(0, nowSec - prevSec));
  const remainingSec = Math.max(0, totalSec - elapsedSec);
  const progress = Math.min(1, Math.max(0, elapsedSec / totalSec));

  const windowLimitSec = Math.min(totalSec * 0.25, 3600);
  const isCountUp = prevSlot.key !== 'sunrise' && elapsedSec < windowLimitSec;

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
