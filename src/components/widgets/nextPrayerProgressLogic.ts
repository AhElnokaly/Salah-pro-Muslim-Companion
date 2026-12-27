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

export interface SkyPeriodPalette {
  /** 5 sky stops ordered from start of period (RTL right) to end of period (RTL left) */
  stops: [string, string, string, string, string];
  /** High-contrast primary foreground ink */
  ink: string;
  /** Slightly softer secondary ink */
  mutedInk: string;
  /** Luminous seam & crest dot accent */
  crest: string;
  /** True when the sky gradient is bright enough for dark ink text */
  isBrightSky: boolean;
  /** Border hairline tint harmonizing with the sky */
  border: string;
  /** Soft translucent control button background */
  controlBg: string;
  /** Soft translucent control button border */
  controlBorder: string;
  /** Accent tint for active/done badges & icons */
  accent: string;
}

/**
 * Exact 5-stop sky palettes from "بالتة ألوان أوقات اليوم: من الفجر إلى الفجر" (Dawn to Dawn).
 * Shared across Progress Bar (4×1), Slim Strip (4×1), and Compact (2×2) for full home-screen harmony.
 */
export const SKY_PERIOD_PALETTES: Record<string, SkyPeriodPalette> = {
  fajr: {
    stops: ['#1A1C38', '#2D2F54', '#5B4870', '#985C71', '#E39474'],
    ink: '#FFFFFF',
    mutedInk: 'rgba(255,255,255,0.86)',
    crest: '#FFE3B3',
    isBrightSky: false,
    border: 'rgba(255,227,179,0.28)',
    controlBg: 'rgba(255,255,255,0.14)',
    controlBorder: 'rgba(255,255,255,0.24)',
    accent: '#F5C48E',
  },
  sunrise: {
    stops: ['#F4A261', '#F6C87E', '#A8D1E7', '#68A8D6', '#3A86C8'],
    ink: '#0F2233',
    mutedInk: 'rgba(15,34,51,0.80)',
    crest: '#FFF8DC',
    isBrightSky: true,
    border: 'rgba(15,34,51,0.16)',
    controlBg: 'rgba(255,255,255,0.46)',
    controlBorder: 'rgba(15,34,51,0.18)',
    accent: '#0B4F7A',
  },
  dhuhr: {
    stops: ['#2874B2', '#4FA1D8', '#8BC6EC', '#C2D9E8', '#EED99F'],
    ink: '#0D2235',
    mutedInk: 'rgba(13,34,53,0.82)',
    crest: '#FFF6CE',
    isBrightSky: true,
    border: 'rgba(13,34,53,0.16)',
    controlBg: 'rgba(255,255,255,0.48)',
    controlBorder: 'rgba(13,34,53,0.18)',
    accent: '#15507D',
  },
  asr: {
    stops: ['#D9822B', '#E25822', '#C73E3A', '#9B3D5B', '#602D54'],
    ink: '#FFFFFF',
    mutedInk: 'rgba(255,255,255,0.88)',
    crest: '#FFE39E',
    isBrightSky: false,
    border: 'rgba(255,227,158,0.30)',
    controlBg: 'rgba(0,0,0,0.22)',
    controlBorder: 'rgba(255,255,255,0.26)',
    accent: '#FFD580',
  },
  maghrib: {
    stops: ['#4E2554', '#322550', '#1F234D', '#131A3A', '#0B1123'],
    ink: '#FFFFFF',
    mutedInk: 'rgba(255,255,255,0.84)',
    crest: '#F5B7D6',
    isBrightSky: false,
    border: 'rgba(245,183,214,0.26)',
    controlBg: 'rgba(255,255,255,0.13)',
    controlBorder: 'rgba(255,255,255,0.22)',
    accent: '#F5B7D6',
  },
  isha: {
    stops: ['#0E122B', '#0A0D1E', '#070915', '#101533', '#162247'],
    ink: '#FFFFFF',
    mutedInk: 'rgba(255,255,255,0.84)',
    crest: '#93C5FD',
    isBrightSky: false,
    border: 'rgba(147,197,253,0.24)',
    controlBg: 'rgba(255,255,255,0.11)',
    controlBorder: 'rgba(255,255,255,0.20)',
    accent: '#93C5FD',
  },
  midnight: {
    stops: ['#050711', '#0A1121', '#111B35', '#182545', '#212F52'],
    ink: '#FFFFFF',
    mutedInk: 'rgba(255,255,255,0.82)',
    crest: '#A5B4FC',
    isBrightSky: false,
    border: 'rgba(165,180,252,0.24)',
    controlBg: 'rgba(255,255,255,0.10)',
    controlBorder: 'rgba(255,255,255,0.20)',
    accent: '#A5B4FC',
  },
  ramadan_fast: {
    stops: ['#0D4B37', '#13614A', '#2D8A6B', '#C9A24B', '#E8C45F'],
    ink: '#FFFFFF',
    mutedInk: 'rgba(255,255,255,0.88)',
    crest: '#FDE68A',
    isBrightSky: false,
    border: 'rgba(232,196,95,0.34)',
    controlBg: 'rgba(255,255,255,0.14)',
    controlBorder: 'rgba(232,196,95,0.32)',
    accent: '#FDE68A',
  },
  ramadan_night: {
    stops: ['#2D1B4E', '#1F234D', '#162247', '#101533', '#0B1123'],
    ink: '#FFFFFF',
    mutedInk: 'rgba(255,255,255,0.86)',
    crest: '#FDE68A',
    isBrightSky: false,
    border: 'rgba(253,230,138,0.28)',
    controlBg: 'rgba(255,255,255,0.12)',
    controlBorder: 'rgba(255,255,255,0.22)',
    accent: '#FDE68A',
  },
};

export function getSkyPaletteForPeriod(currentKey: string): SkyPeriodPalette {
  const k = (currentKey || '').toLowerCase();
  if (k === 'jumuah') return SKY_PERIOD_PALETTES.dhuhr;
  return SKY_PERIOD_PALETTES[k] || SKY_PERIOD_PALETTES.isha;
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
