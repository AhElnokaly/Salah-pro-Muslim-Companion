/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { parseTimeToMinutes } from '../../utils/prayerCalc';
import { getHijriDate, toArabicNumbers } from '../../utils/hijri';
import type { PrayerTimes } from '../../types';
import type { NextPrayerIntervalState } from './nextPrayerProgressLogic';

export type WidgetThemePreference = 'auto' | 'period' | 'day' | 'night';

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
  if (preference === 'night' || preference === 'period') return false;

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
  | 'quran_wird'
  | 'evening_adhkar'
  | 'mulk';

export interface SmartDailyAction {
  id: SmartDailyActionId;
  label: string;
  hint: string;
  targetSection: 'adhkar' | 'quran';
}

export interface QuranWirdSnapshot {
  currentPage?: number;
  completedToday?: boolean;
}

/**
 * Selects one calm, genuinely helpful action button matching the current prayer period:
 * - Friday daytime (before Maghrib): Surah Al-Kahf
 * - Fajr → Dhuhr: Morning Adhkar
 * - Dhuhr → Asr: Daily Quran Wird (with live page number when available)
 * - Asr → Isha: Evening Adhkar
 * - Isha → Fajr: Surah Al-Mulk before sleep
 */
export function resolveSmartDailyAction(
  now: Date,
  prayerTimes: PrayerTimes | Record<string, string>,
  quranWird?: QuranWirdSnapshot | null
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
  if (nowMin >= dMin && nowMin < aMin) {
    const page = quranWird?.currentPage ?? 0;
    const completed = Boolean(quranWird?.completedToday);
    return {
      id: 'quran_wird',
      label: page > 0 && !completed ? `ورد ص ${toArabicNumbers(page)}` : 'ورد القرآن',
      hint: completed ? 'أتممت ورد اليوم بحمد الله' : 'تلاوة هادئة وسط النهار',
      targetSection: 'quran',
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
  return {
    id: 'mulk',
    label: 'سورة الملك',
    hint: 'المُنجية قبل النوم',
    targetSection: 'quran',
  };
}

/**
 * Returns true during the blessed Sunnah window for Surah Al-Kahf:
 * Thursday at/after Maghrib through Friday before Maghrib.
 */
export function isKahfWindow(
  now: Date,
  prayerTimes: PrayerTimes | Record<string, string>
): boolean {
  const pt = (prayerTimes || {}) as Record<string, string>;
  const day = now.getDay(); // 4 = Thursday, 5 = Friday
  if (day !== 4 && day !== 5) return false;
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const mMin = pt.Maghrib ? parseTimeToMinutes(pt.Maghrib) : 1080;
  if (!Number.isFinite(mMin)) return day === 5;
  if (day === 4) return nowMin >= mMin;
  return nowMin < mMin;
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

export interface PeriodQuranVerse {
  period: 'friday' | 'morning' | 'midday' | 'evening' | 'night';
  periodLabel: string;
  text: string;
  reference: string;
}

const PERIOD_QURAN_VERSES: Record<PeriodQuranVerse['period'], Array<{ text: string; reference: string; periodLabel: string }>> = {
  friday: [
    {
      periodLabel: 'آية الجمعة',
      text: '﴿إِنَّ اللَّهَ وَمَلَائِكَتَهُ يُصَلُّونَ عَلَى النَّبِيِّ يَا أَيُّهَا الَّذِينَ آمَنُوا صَلُّوا عَلَيْهِ وَسَلِّمُوا تَسْلِيمًا﴾',
      reference: 'الأحزاب: ٥٦',
    },
    {
      periodLabel: 'آية الجمعة',
      text: '﴿فَاسْعَوْا إِلَىٰ ذِكْرِ اللَّهِ وَذَرُوا الْبَيْعَ ۚ ذَٰلِكُمْ خَيْرٌ لَّكُمْ﴾',
      reference: 'الجمعة: ٩',
    },
  ],
  morning: [
    {
      periodLabel: 'آية الصباح',
      text: '﴿وَقُرْآنَ الْفَجْرِ ۖ إِنَّ قُرْآنَ الْفَجْرِ كَانَ مَشْهُودًا﴾',
      reference: 'الإسراء: ٧٨',
    },
    {
      periodLabel: 'آية الصباح',
      text: '﴿فَسُبْحَانَ اللَّهِ حِينَ تُمْسُونَ وَحِينَ تُصْبِحُونَ﴾',
      reference: 'الروم: ١٧',
    },
  ],
  midday: [
    {
      periodLabel: 'آية الظهيرة',
      text: '﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾',
      reference: 'الرعد: ٢٨',
    },
    {
      periodLabel: 'آية الظهيرة',
      text: '﴿وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ﴾',
      reference: 'البقرة: ٤٥',
    },
  ],
  evening: [
    {
      periodLabel: 'آية المساء',
      text: '﴿وَسَبِّحْ بِحَمْدِ رَبِّكَ بِالْعَشِيِّ وَالْإِبْكَارِ﴾',
      reference: 'غافر: ٥٥',
    },
    {
      periodLabel: 'آية المساء',
      text: '﴿وَاذْكُر رَّبَّكَ فِي نَفْسِكَ تَضَرُّعًا وَخِيفَةً﴾',
      reference: 'الأعراف: ٢٠٥',
    },
  ],
  night: [
    {
      periodLabel: 'آية السكينة',
      text: '﴿إِنَّ نَاشِئَةَ اللَّيْلِ هِيَ أَشَدُّ وَطْئًا وَأَقْوَمُ قِيلًا﴾',
      reference: 'المزمل: ٦',
    },
    {
      periodLabel: 'آية السكينة',
      text: '﴿فَإِنَّ مَعَ الْعُسْرِ يُسْرًا﴾',
      reference: 'الشرح: ٥',
    },
    {
      periodLabel: 'آية السكينة',
      text: '﴿وَتَوَكَّلْ عَلَى الْحَيِّ الَّذِي لَا يَمُوتُ﴾',
      reference: 'الفرقان: ٥٨',
    },
  ],
};

/**
 * Returns a calm, accurate Quran verse matching the current prayer period or Friday.
 * Rotates softly by day-of-year so it stays fresh without noise.
 */
export function resolvePeriodQuranVerse(
  now: Date,
  prayerTimes: PrayerTimes | Record<string, string>,
  rotationOffset = 0
): PeriodQuranVerse {
  const pt = (prayerTimes || {}) as Record<string, string>;
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const fMin = pt.Fajr ? parseTimeToMinutes(pt.Fajr) : 300;
  const dMin = pt.Dhuhr ? parseTimeToMinutes(pt.Dhuhr) : 720;
  const aMin = pt.Asr ? parseTimeToMinutes(pt.Asr) : 930;
  const mMin = pt.Maghrib ? parseTimeToMinutes(pt.Maghrib) : 1080;
  const iMin = pt.Isha ? parseTimeToMinutes(pt.Isha) : 1170;

  let period: PeriodQuranVerse['period'] = 'night';
  if (now.getDay() === 5 && nowMin < mMin) {
    period = 'friday';
  } else if (nowMin >= fMin && nowMin < dMin) {
    period = 'morning';
  } else if (nowMin >= dMin && nowMin < aMin) {
    period = 'midday';
  } else if (nowMin >= aMin && nowMin < iMin) {
    period = 'evening';
  }

  const list = PERIOD_QURAN_VERSES[period];
  const dayStart = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now.getTime() - dayStart.getTime()) / 86_400_000);
  const idx = Math.abs(dayOfYear + rotationOffset) % list.length;
  const picked = list[idx];
  return {
    period,
    periodLabel: picked.periodLabel,
    text: picked.text,
    reference: picked.reference,
  };
}

const MADANI_JUZ_START_PAGES = [
  1, 22, 42, 62, 82, 102, 121, 142, 162, 182,
  201, 222, 242, 262, 282, 302, 322, 342, 362, 382,
  402, 422, 442, 462, 482, 502, 522, 542, 562, 582,
] as const;

export function getJuzForPage(page: number): number {
  const safe = Math.min(604, Math.max(1, Math.floor(page || 1)));
  let juz = 1;
  for (let i = 0; i < MADANI_JUZ_START_PAGES.length; i++) {
    if (safe >= MADANI_JUZ_START_PAGES[i]) {
      juz = i + 1;
    } else {
      break;
    }
  }
  return juz;
}

export interface KhatmaPaceResult {
  status: 'complete' | 'target' | 'steady';
  currentPage: number;
  juz: number;
  remainingPages: number;
  percentComplete: number;
  pagesPerDayNeeded: number;
  estimatedDaysToFinish: number;
  label: string;
}

function formatArabicDaysWord(days: number): string {
  const n = Math.max(1, Math.floor(days));
  if (n === 1) return 'يوم واحد';
  if (n === 2) return 'يومين';
  const mod = n % 100;
  if (mod >= 3 && mod <= 10) return `${toArabicNumbers(n)} أيام`;
  if (mod >= 11 && mod <= 99) return `${toArabicNumbers(n)} يوماً`;
  return `${toArabicNumbers(n)} يوم`;
}

function formatArabicPagesWord(pages: number): string {
  const n = Math.max(1, Math.floor(pages));
  if (n === 1) return 'صفحة واحدة';
  if (n === 2) return 'صفحتان';
  const mod = n % 100;
  if (mod >= 3 && mod <= 10) return `${toArabicNumbers(n)} صفحات`;
  return `${toArabicNumbers(n)} صفحة`;
}

/**
 * Computes a calm, encouraging Khatma pace reminder without pressure.
 * If [targetDaysLeft] > 0 (e.g. remaining Ramadan days or a 30-day cycle), calculates pages/day needed.
 * Otherwise estimates days remaining at the user's current daily pages goal.
 */
export function computeKhatmaPace(
  currentPage: number,
  dailyPagesGoal = 4,
  targetDaysLeft?: number | null
): KhatmaPaceResult {
  const safePage = Math.min(604, Math.max(0, Math.floor(currentPage || 0)));
  const safeGoal = Math.max(1, Math.floor(dailyPagesGoal || 1));
  const remainingPages = Math.max(0, 604 - safePage);
  const juz = getJuzForPage(safePage === 0 ? 1 : safePage);
  const percentComplete = Math.min(100, Math.max(0, Math.round((safePage / 604) * 100)));

  if (remainingPages <= 0) {
    return {
      status: 'complete',
      currentPage: 604,
      juz: 30,
      remainingPages: 0,
      percentComplete: 100,
      pagesPerDayNeeded: 0,
      estimatedDaysToFinish: 0,
      label: 'ما شاء الله · ختمة مكتملة!',
    };
  }

  if (targetDaysLeft != null && targetDaysLeft > 0) {
    const pagesPerDayNeeded = Math.max(1, Math.ceil(remainingPages / targetDaysLeft));
    return {
      status: 'target',
      currentPage: safePage,
      juz,
      remainingPages,
      percentComplete,
      pagesPerDayNeeded,
      estimatedDaysToFinish: Math.ceil(targetDaysLeft),
      label: `باقٍ ${formatArabicPagesWord(pagesPerDayNeeded)}/يوم`,
    };
  }

  const estimatedDaysToFinish = Math.max(1, Math.ceil(remainingPages / safeGoal));
  return {
    status: 'steady',
    currentPage: safePage,
    juz,
    remainingPages,
    percentComplete,
    pagesPerDayNeeded: safeGoal,
    estimatedDaysToFinish,
    label: `على وتيرتك: الختمة خلال ${formatArabicDaysWord(estimatedDaysToFinish)}`,
  };
}

export type KahfStatus = 'not_started' | 'reading' | 'done';

export const KAHF_STATUS_META: Record<KahfStatus, { label: string; shortLabel: string; next: KahfStatus }> = {
  not_started: { label: 'لم تبدأ', shortLabel: 'ابدأ الكهف', next: 'reading' },
  reading: { label: 'جاري القراءة', shortLabel: 'جاري القراءة', next: 'done' },
  done: { label: 'تمت القراءة ✓', shortLabel: 'تمت ✓', next: 'not_started' },
};

export function cycleKahfStatus(current: KahfStatus): KahfStatus {
  return KAHF_STATUS_META[current]?.next ?? 'reading';
}

export function getKahfStorageKey(date: Date): string {
  return `hemmaty_kahf_status_${dateKeyFor(date)}`;
}

export function loadKahfStatus(date: Date): KahfStatus {
  if (typeof window === 'undefined') return 'not_started';
  try {
    const raw = window.localStorage.getItem(getKahfStorageKey(date));
    if (raw === 'reading' || raw === 'done') return raw;
  } catch {
    // Ignore storage error
  }
  return 'not_started';
}

export function saveKahfStatus(date: Date, status: KahfStatus): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getKahfStorageKey(date), status);
  } catch {
    // Ignore storage error
  }
}

