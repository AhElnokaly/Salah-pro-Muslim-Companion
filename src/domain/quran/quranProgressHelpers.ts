/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { QuranKhatma, QuranSession } from '../../types';
import { getSurahForPage, SURAH_PAGE_RANGES } from '../../data/quranSurahPageRanges';
import {
  formatArabicDayCount,
  getArabicMonthNameGregorian,
  getHijriDate,
  toArabicNumbers,
} from '../../utils/hijri';
import { addDays, formatDateKey, getDateFromPrayerDay, subtractDays } from '../../utils/prayerDayBoundary';

/**
 * Standard Madani Mushaf (604 pages) start page for each Juz (1..30).
 */
export const MADANI_JUZ_START_PAGES = [
  1, 22, 42, 62, 82, 102, 121, 142, 162, 182,
  201, 222, 242, 262, 282, 302, 322, 342, 362, 382,
  402, 422, 442, 462, 482, 502, 522, 542, 562, 582,
] as const;

export const QURAN_PRAYER_SHORT_LABELS = ['ف', 'ظ', 'ع', 'م', 'ش'] as const;
export const QURAN_PRAYER_FULL_NAMES = ['الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء'] as const;

export interface JuzRangeInfo {
  juzNumber: number;
  startPage: number;
  endPage: number;
  startSurah: string;
}

export const JUZ_PAGE_RANGES: JuzRangeInfo[] = MADANI_JUZ_START_PAGES.map((startPage, idx) => {
  const nextStart = MADANI_JUZ_START_PAGES[idx + 1];
  const endPage = nextStart ? nextStart - 1 : 604;
  return {
    juzNumber: idx + 1,
    startPage,
    endPage,
    startSurah: getSurahForPage(startPage),
  };
});

export function getJuzForPageMadani(page: number): number {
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

export interface QuranPagePosition {
  page: number;
  totalPages: number;
  surahName: string;
  juzNumber: number;
  /** Example: "ص ٦٥ · آل عمران · الجزء ٤" (or "ص ٠ من ٦٠٤ · لم تبدأ" when page === 0) */
  detailLabel: string;
  /** Compact mobile label: "آل عمران · ج ٤" */
  shortMetaLabel: string;
}

/**
 * #1: Resolves page position with Surah name and exact Madani Juz number.
 */
export function getQuranPagePosition(page: number, totalPages = 604): QuranPagePosition {
  const safeTotal = Math.max(1, Math.floor(totalPages || 604));
  const safePage = Math.min(safeTotal, Math.max(0, Math.floor(Number.isFinite(page) ? page : 0)));
  const lookupPage = safePage === 0 ? 1 : Math.min(604, safePage);
  const surahName = getSurahForPage(lookupPage);
  const juzNumber = getJuzForPageMadani(lookupPage);

  if (safePage === 0) {
    return {
      page: 0,
      totalPages: safeTotal,
      surahName,
      juzNumber,
      detailLabel: `ص ${toArabicNumbers(0)} · بداية ${surahName} · الجزء ${toArabicNumbers(juzNumber)}`,
      shortMetaLabel: `${surahName} · ج ${toArabicNumbers(juzNumber)}`,
    };
  }

  return {
    page: safePage,
    totalPages: safeTotal,
    surahName,
    juzNumber,
    detailLabel: `ص ${toArabicNumbers(safePage)} · ${surahName} · الجزء ${toArabicNumbers(juzNumber)}`,
    shortMetaLabel: `${surahName} · ج ${toArabicNumbers(juzNumber)}`,
  };
}

/**
 * #3: Helper list of Surahs for quick page-jump modal.
 */
export function getSurahStartPage(surahNumber: number): number {
  const found = SURAH_PAGE_RANGES.find((s) => s.number === surahNumber);
  return found ? found.startPage : 1;
}

export function getJuzStartPage(juzNumber: number): number {
  const idx = Math.min(30, Math.max(1, Math.floor(juzNumber))) - 1;
  return MADANI_JUZ_START_PAGES[idx];
}

export function getJuzEndPage(juzNumber: number): number {
  const idx = Math.min(30, Math.max(1, Math.floor(juzNumber))) - 1;
  return JUZ_PAGE_RANGES[idx].endPage;
}

export function formatPagesArabic(count: number): string {
  const n = Math.max(0, Math.floor(count));
  if (n === 1) return 'صفحة واحدة';
  if (n === 2) return 'صفحتان';
  if (n >= 3 && n <= 10) return `${toArabicNumbers(n)} صفحات`;
  return `${toArabicNumbers(n)} صفحة`;
}

export interface TodayReadingRange {
  pagesReadToday: number;
  fromPage: number;
  toPage: number;
  label: string;
  compactLabel: string;
}

/**
 * #4: Computes the Mushaf page range read today (e.g. "قرأت اليوم من ص ٦١ إلى ص ٦٥").
 */
export function computeTodayReadingRange(
  sessions: QuranSession[],
  activeKhatma: QuranKhatma | null | undefined,
  todayKey: string
): TodayReadingRange | null {
  if (!activeKhatma) return null;

  const totalPages = Math.max(1, activeKhatma.totalPages || 604);
  const currentPage = Math.min(totalPages, Math.max(0, Math.floor(activeKhatma.currentPage || 0)));
  if (currentPage <= 0) return null;

  const netReadToday = sessions.reduce((sum, s) => {
    if (s.date !== todayKey || s.sessionType !== 'read') return sum;
    if (s.khatmaId && s.khatmaId !== activeKhatma.id) return sum;
    const weight = s.unitType === 'juz' ? s.unitValue * 20 : s.unitValue;
    return sum + weight;
  }, 0);

  const pagesReadToday = Math.max(0, Math.floor(netReadToday));
  if (pagesReadToday <= 0) return null;

  const toPage = currentPage;
  const fromPage = Math.max(1, toPage - pagesReadToday + 1);

  if (fromPage === toPage) {
    return {
      pagesReadToday,
      fromPage,
      toPage,
      label: `قرأت اليوم ص ${toArabicNumbers(toPage)}`,
      compactLabel: `اليوم: ص ${toArabicNumbers(toPage)}`,
    };
  }

  return {
    pagesReadToday,
    fromPage,
    toPage,
    label: `قرأت اليوم من ص ${toArabicNumbers(fromPage)} إلى ص ${toArabicNumbers(toPage)}`,
    compactLabel: `اليوم: ص ${toArabicNumbers(fromPage)}–${toArabicNumbers(toPage)}`,
  };
}

export interface EstimatedCompletionInfo {
  daysNeeded: number;
  completionDate: Date;
  hijriLabel: string;
  gregorianLabel: string;
  summaryText: string;
}

/**
 * #7: Estimates expected Khatma completion date in both Hijri and Gregorian.
 */
export function estimateKhatmaCompletionDate(
  remainingPages: number,
  dailyPace: number,
  referenceDate: Date = new Date(),
  hijriOffset = 0
): EstimatedCompletionInfo | null {
  const safeRemaining = Math.max(0, Math.floor(remainingPages));
  if (safeRemaining <= 0) return null;

  const safePace = Math.max(1, Math.round(dailyPace));
  const daysNeeded = Math.max(1, Math.ceil(safeRemaining / safePace));

  const completionDate = addDays(referenceDate, daysNeeded - 1);
  const hijri = getHijriDate(completionDate, hijriOffset);
  const hijriLabel = `${toArabicNumbers(hijri.day)} ${hijri.monthName} ${toArabicNumbers(hijri.year)}هـ`;
  const yearSuffix =
    completionDate.getFullYear() !== referenceDate.getFullYear()
      ? ` ${toArabicNumbers(completionDate.getFullYear())}`
      : '';
  const gregorianLabel = `${toArabicNumbers(completionDate.getDate())} ${getArabicMonthNameGregorian(completionDate)}${yearSuffix}`;

  const summaryText =
    daysNeeded === 1
      ? `بمعدلك الحالي ستختم اليوم (${hijriLabel} · ${gregorianLabel}) إن شاء الله`
      : `بمعدلك الحالي ستختم يوم ${hijriLabel} (${gregorianLabel}) إن شاء الله`;

  return {
    daysNeeded,
    completionDate,
    hijriLabel,
    gregorianLabel,
    summaryText,
  };
}

export interface SmartRedistributionResult {
  remainingToday: number;
  remainingPrayerSlots: number;
  perRemainingPrayer: number;
  /** Daily target if the user chooses to spread remaining pages softly over remaining days instead */
  softDailyGoal: number;
  /** How many extra days would be needed at the original daily pace */
  softDaysAdded: number;
  message: string;
}

/**
 * #10: Redistributes remaining pages for today across the remaining prayers,
 * or offers a calm carryover option over the rest of the khatma days.
 */
export function calculateSmartDailyRedistribution(input: {
  dailyTarget: number;
  readToday: number;
  /** 1..5 where 1 = Fajr, 2 = Dhuhr, 3 = Asr, 4 = Maghrib, 5 = Isha */
  currentPrayerSlotIndex: number;
  remainingDays: number;
  remainingTotalPages: number;
}): SmartRedistributionResult | null {
  const dailyTarget = Math.max(1, Math.floor(input.dailyTarget));
  const readToday = Math.max(0, Math.floor(input.readToday));
  const remainingToday = Math.max(0, dailyTarget - readToday);

  if (remainingToday <= 0) return null;

  // How many prayer slots remain including the current slot (1..5)
  const slotIdx = Math.min(5, Math.max(1, Math.floor(input.currentPrayerSlotIndex)));
  const remainingPrayerSlots = Math.max(1, 6 - slotIdx);

  // Only show redistribution helper once at least Fajr slot has elapsed
  if (remainingPrayerSlots >= 5) return null;

  const perRemainingPrayer = Math.max(1, Math.ceil(remainingToday / remainingPrayerSlots));
  const remainingDays = Math.max(1, Math.floor(input.remainingDays));
  const remainingTotalPages = Math.max(remainingToday, Math.floor(input.remainingTotalPages));
  const futureDaysAfterToday = Math.max(1, remainingDays);
  const softDailyGoal = Math.max(1, Math.ceil(remainingTotalPages / futureDaysAfterToday));
  const softDaysAdded = 1;

  const slotsWord =
    remainingPrayerSlots === 1
      ? 'الصلاة المتبقية'
      : remainingPrayerSlots === 2
      ? 'الصلاتين المتبقيتين'
      : `الصلوات الـ ${toArabicNumbers(remainingPrayerSlots)} المتبقية`;

  return {
    remainingToday,
    remainingPrayerSlots,
    perRemainingPrayer,
    softDailyGoal,
    softDaysAdded,
    message: `متبقي اليوم ${formatPagesArabic(remainingToday)}: يمكنك توزيعها (${formatPagesArabic(perRemainingPrayer)} لكل من ${slotsWord}) أو تمديد الخطة يوماً إضافياً بهدوء.`,
  };
}

export interface RecentReadingPaceResult {
  daysWindow: number;
  totalReadPages: number;
  activeDays: number;
  averagePerDay: number;
  averagePerActiveDay: number;
  isSignificantlyBelowGoal: boolean;
  comfortableDurationDays: number | null;
}

/**
 * #11: Compares the user's real reading pace over the last N days (default 7) against their target.
 */
export function calculateRecentReadingPace(
  sessions: QuranSession[],
  referenceDate: Date = new Date(),
  daysWindow = 7,
  targetDailyGoal = 0,
  remainingPages = 0
): RecentReadingPaceResult {
  const safeWindow = Math.max(1, Math.floor(daysWindow));
  const dayTotals = new Map<string, number>();

  for (let i = 0; i < safeWindow; i++) {
    const dKey = formatDateKey(subtractDays(referenceDate, i));
    dayTotals.set(dKey, 0);
  }

  sessions.forEach((s) => {
    if (s.sessionType !== 'read') return;
    if (!dayTotals.has(s.date)) return;
    const weight = s.unitType === 'juz' ? s.unitValue * 20 : s.unitValue;
    dayTotals.set(s.date, (dayTotals.get(s.date) ?? 0) + weight);
  });

  let totalReadPages = 0;
  let activeDays = 0;
  dayTotals.forEach((val) => {
    const positive = Math.max(0, Math.floor(val));
    totalReadPages += positive;
    if (positive > 0) activeDays += 1;
  });

  const averagePerDay = activeDays > 0 ? Math.round((totalReadPages / safeWindow) * 10) / 10 : 0;
  const averagePerActiveDay = activeDays > 0 ? Math.round((totalReadPages / activeDays) * 10) / 10 : 0;

  // Use rounded active-day average when user has read on at least 2 days (fairer than penalizing day 1 of install)
  const effectivePace = activeDays >= 3 ? Math.round(averagePerDay) : Math.round(averagePerActiveDay);

  const isSignificantlyBelowGoal =
    activeDays >= 2 &&
    targetDailyGoal > 0 &&
    effectivePace >= 1 &&
    effectivePace < targetDailyGoal * 0.85;

  const comfortableDurationDays =
    isSignificantlyBelowGoal && remainingPages > 0
      ? Math.max(1, Math.ceil(remainingPages / effectivePace))
      : null;

  return {
    daysWindow: safeWindow,
    totalReadPages,
    activeDays,
    averagePerDay,
    averagePerActiveDay,
    isSignificantlyBelowGoal,
    comfortableDurationDays,
  };
}

export interface QuranStreakResult {
  currentStreak: number;
  longestStreak: number;
  hasReadToday: boolean;
  label: string;
}

/**
 * #12: Calculates standalone Quran reading streak (consecutive days with >= 1 net page read).
 */
export function calculateQuranStreak(
  sessions: QuranSession[],
  referenceDate: Date = new Date()
): QuranStreakResult {
  const dailyTotals = new Map<string, number>();

  sessions.forEach((s) => {
    if (s.sessionType !== 'read') return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s.date)) return;
    const weight = s.unitType === 'juz' ? s.unitValue * 20 : s.unitValue;
    dailyTotals.set(s.date, (dailyTotals.get(s.date) ?? 0) + weight);
  });

  const readDates = new Set<string>();
  dailyTotals.forEach((pages, key) => {
    if (pages >= 1) readDates.add(key);
  });

  const todayKey = formatDateKey(referenceDate);
  const hasReadToday = readDates.has(todayKey);

  // Current streak: start from today if read, otherwise from yesterday (grace while today is ongoing)
  let currentStreak = 0;
  let cursorDate = hasReadToday ? referenceDate : subtractDays(referenceDate, 1);
  while (readDates.has(formatDateKey(cursorDate))) {
    currentStreak += 1;
    cursorDate = subtractDays(cursorDate, 1);
  }

  // Longest streak across all recorded dates
  const sortedDates = Array.from(readDates).sort();
  let longestStreak = 0;
  let running = 0;
  let prevKey: string | null = null;
  for (const key of sortedDates) {
    if (prevKey) {
      const expectedNext = formatDateKey(addDays(getDateFromPrayerDay(prevKey), 1));
      running = key === expectedNext ? running + 1 : 1;
    } else {
      running = 1;
    }
    if (running > longestStreak) longestStreak = running;
    prevKey = key;
  }

  return {
    currentStreak,
    longestStreak,
    hasReadToday,
    label: currentStreak > 0 ? `سلسلة القرآن: ${formatArabicDayCount(currentStreak)}` : 'ابدأ سلسلتك اليوم',
  };
}
