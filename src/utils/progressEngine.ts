/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PrayerLog, QuranSession, QuranKhatma, VoluntaryPrayerLog } from '../types';
import { addDays, formatDateKey, getDateFromPrayerDay, subtractDays } from './prayerDayBoundary';
import { getFastingDayClassification, type FastingDayClassification } from './hijri';
import { getSevenStationsProgress } from './adhkarCalc';
import { calculateStreaks } from '../components/prayer/heatmap/heatmapUtils';

export interface ProgressTierInfo {
  tierLevel: number;
  badgeSymbol: string;
  shortLabel: string;
  title?: string;
  colorClasses: {
    badgeBg: string;
    glow: string;
    text: string;
    stroke: string;
    trackStroke?: string;
    bg?: string;
    border?: string;
    barGradient?: string;
  };
}

export interface ProgressItemData {
  id: string;
  categoryName: string;
  percentage: number;
  detailText: string;
  icon: string;
  tier: ProgressTierInfo;
  lateValue?: number;
  onTimeValue?: number;
  onTimePercentage?: number;
  latePercentage?: number;
  title?: string;
}

export interface UnifiedPeriodProgress {
  overallPercentage: number;
  overallTier: ProgressTierInfo & { title: string };
  items: ProgressItemData[];
}

export const PROGRESS_TIERS_MAP: Record<string, ProgressTierInfo & { title: string }> = {
  perfect: {
    tierLevel: 6,
    badgeSymbol: '👑',
    shortLabel: 'مثالي',
    title: 'الإتقان المثالي 👑',
    colorClasses: {
      badgeBg: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30',
      glow: 'shadow-[0_0_12px_rgba(16,185,129,0.35)]',
      text: 'text-emerald-600 dark:text-emerald-400',
      stroke: 'stroke-emerald-500',
      trackStroke: 'stroke-emerald-500/20',
      bg: 'bg-emerald-500/10 dark:bg-emerald-950/30',
      border: 'border-emerald-500/30',
      barGradient: 'from-emerald-500 to-teal-400',
    },
  },
  crystal: {
    tierLevel: 5,
    badgeSymbol: '💎',
    shortLabel: 'ممتاز',
    title: 'المرتبة الكريستالية 💎',
    colorClasses: {
      badgeBg: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30',
      glow: 'shadow-[0_0_10px_rgba(6,182,212,0.3)]',
      text: 'text-cyan-600 dark:text-cyan-400',
      stroke: 'stroke-cyan-500',
      trackStroke: 'stroke-cyan-500/20',
      bg: 'bg-cyan-500/10 dark:bg-cyan-950/30',
      border: 'border-cyan-500/30',
      barGradient: 'from-cyan-500 to-blue-500',
    },
  },
  gold: {
    tierLevel: 4,
    badgeSymbol: '⭐',
    shortLabel: 'جيد جداً',
    title: 'المرتبة الذهبية ⭐',
    colorClasses: {
      badgeBg: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30',
      glow: 'shadow-[0_0_8px_rgba(245,158,11,0.25)]',
      text: 'text-amber-600 dark:text-amber-400',
      stroke: 'stroke-amber-400',
      trackStroke: 'stroke-amber-400/20',
      bg: 'bg-amber-500/10 dark:bg-amber-950/30',
      border: 'border-amber-500/30',
      barGradient: 'from-amber-400 to-yellow-500',
    },
  },
  silver: {
    tierLevel: 3,
    badgeSymbol: '🌱',
    shortLabel: 'جيد',
    title: 'المرتبة الفضية 🌱',
    colorClasses: {
      badgeBg: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border border-slate-500/30',
      glow: 'shadow-xs',
      text: 'text-slate-600 dark:text-slate-300',
      stroke: 'stroke-slate-400',
      trackStroke: 'stroke-slate-400/20',
      bg: 'bg-slate-500/10 dark:bg-slate-800/40',
      border: 'border-slate-400/30',
      barGradient: 'from-slate-400 to-slate-500',
    },
  },
  bronze: {
    tierLevel: 2,
    badgeSymbol: '⚡',
    shortLabel: 'مقبول',
    title: 'المرتبة البرونزية ⚡',
    colorClasses: {
      badgeBg: 'bg-orange-500/15 text-orange-600 dark:text-orange-400 border border-orange-500/30',
      glow: '',
      text: 'text-orange-600 dark:text-orange-400',
      stroke: 'stroke-orange-500',
      trackStroke: 'stroke-orange-500/20',
      bg: 'bg-orange-500/10 dark:bg-orange-950/30',
      border: 'border-orange-500/30',
      barGradient: 'from-orange-400 to-amber-600',
    },
  },
  initial: {
    tierLevel: 1,
    badgeSymbol: '⏳',
    shortLabel: 'بداية',
    title: 'بداية الانطلاق ⏳',
    colorClasses: {
      badgeBg: 'bg-amber-700/15 text-amber-700 dark:text-amber-600 border border-amber-700/30',
      glow: '',
      text: 'text-amber-700 dark:text-amber-600',
      stroke: 'stroke-amber-600',
      trackStroke: 'stroke-amber-600/20',
      bg: 'bg-amber-700/10 dark:bg-amber-950/20',
      border: 'border-amber-700/20',
      barGradient: 'from-amber-600 to-orange-700',
    },
  },
};

export function getProgressTier(percentage: number): ProgressTierInfo & { title: string } {
  const p = Math.max(0, Math.min(100, Math.round(percentage)));
  if (p >= 100) return PROGRESS_TIERS_MAP.perfect;
  if (p >= 80) return PROGRESS_TIERS_MAP.crystal;
  if (p >= 60) return PROGRESS_TIERS_MAP.gold;
  if (p >= 40) return PROGRESS_TIERS_MAP.silver;
  if (p >= 20) return PROGRESS_TIERS_MAP.bronze;
  return PROGRESS_TIERS_MAP.initial;
}

export interface CalculateUnifiedProgressOptions {
  prayerLogs: Record<string, Record<string, PrayerLog>>;
  fastingLogs: Record<string, { date: string; fasted: boolean; fastType: string }>;
  dhikrLogs: Record<string, Record<string, number>>;
  quranSessions?: QuranSession[];
  khatmat?: QuranKhatma[];
  voluntaryPrayerLogs?: VoluntaryPrayerLog[];
  isWomenExcuse?: boolean;
  latitude?: number;
  longitude?: number;
  calcMethod?: string;
  madhab?: string;
  prayerOffsets?: any;
}

const PRAYER_KEYS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

function safeRakahs(val: unknown): number {
  return typeof val === 'number' && Number.isFinite(val) && val > 0 ? val : 0;
}

function normalizeVoluntaryType(key: string): string {
  return key.trim().toLowerCase();
}

function computePeriodProgress(
  daysCount: number,
  options: CalculateUnifiedProgressOptions
): UnifiedPeriodProgress {
  const {
    prayerLogs = {},
    fastingLogs = {},
    dhikrLogs = {},
    quranSessions = [],
    voluntaryPrayerLogs = [],
    isWomenExcuse = false,
  } = options;
  const safeVoluntaryLogs = Array.isArray(voluntaryPrayerLogs) ? voluntaryPrayerLogs : [];

  const now = new Date();
  const dateKeys: string[] = [];
  for (let i = 0; i < daysCount; i++) {
    dateKeys.push(formatDateKey(subtractDays(now, i)));
  }

  // 1. Five Obligatory Prayers
  let onTimePrayers = 0;
  let latePrayers = 0;
  const totalExpectedPrayers = daysCount * 5;

  for (const dk of dateKeys) {
    const dayLog = prayerLogs[dk] || {};
    for (const pk of PRAYER_KEYS) {
      const p = dayLog[pk];
      if (p?.status === 'A' || p?.status === 'done') {
        onTimePrayers++;
      } else if (p?.status === 'B') {
        latePrayers++;
      } else if (p?.status === 'E') {
        onTimePrayers++;
      }
    }
  }

  const completedPrayers = onTimePrayers + latePrayers;
  let prayerPercentage = isWomenExcuse
    ? 100
    : totalExpectedPrayers > 0
    ? Math.min(100, Math.round((completedPrayers / totalExpectedPrayers) * 100))
    : 0;

  const onTimePct = totalExpectedPrayers > 0 ? Math.round((onTimePrayers / totalExpectedPrayers) * 100) : 0;
  const latePct = totalExpectedPrayers > 0 ? Math.round((latePrayers / totalExpectedPrayers) * 100) : 0;

  const salahItem: ProgressItemData = {
    id: 'salah',
    categoryName: 'الصلوات الخمس',
    percentage: prayerPercentage,
    detailText: `${completedPrayers}/${totalExpectedPrayers} صلاة`,
    icon: '🕌',
    tier: getProgressTier(prayerPercentage),
    onTimeValue: onTimePrayers,
    lateValue: latePrayers,
    onTimePercentage: onTimePct,
    latePercentage: latePct,
    title: 'الصلوات المكتوبة',
  };

  // 2. Sunnah & Voluntary Prayers
  let completedSunnah = 0;
  const targetSunnah = daysCount * 12; // 12 Rawatib daily target
  for (const dk of dateKeys) {
    const dayLog = prayerLogs?.[dk] || {};
    const countedVoluntaryTypes = new Set<string>();

    // First, count voluntary logs (duha, qiyam, shafi, witr, taraweeh) for this day
    for (const vLog of safeVoluntaryLogs) {
      if (!vLog || vLog.appPrayerDay !== dk || typeof vLog.type !== 'string') continue;
      const normType = normalizeVoluntaryType(vLog.type);
      if (!normType) continue;
      const rakahs = vLog.rakaat === undefined ? 2 : safeRakahs(vLog.rakaat);
      if (rakahs > 0) {
        completedSunnah += rakahs;
        countedVoluntaryTypes.add(normType);
      }
    }

    // Second, count Rawatib (sunnahBefore/sunnahAfter) on obligatory prayers
    // and any extra voluntary entries stored directly in prayerLogs without double counting
    for (const [k, v] of Object.entries(dayLog)) {
      if (PRAYER_KEYS.includes(k)) {
        completedSunnah += safeRakahs(v?.sunnahBefore) + safeRakahs(v?.sunnahAfter);
      } else if (v?.status === 'A' || v?.status === 'done' || (v?.status as any) === 'prayed') {
        const normType = normalizeVoluntaryType(k);
        if (normType && !countedVoluntaryTypes.has(normType)) {
          const rakahs = v?.extraRakahs === undefined ? 2 : safeRakahs(v?.extraRakahs);
          if (rakahs > 0) {
            completedSunnah += rakahs;
            countedVoluntaryTypes.add(normType);
          }
        }
      }
    }
  }
  const sunnahPercentage = Math.max(0, Math.round((completedSunnah / Math.max(1, targetSunnah)) * 100));
  const sunnahItem: ProgressItemData = {
    id: 'sunnah',
    categoryName: 'السنن والرواتب',
    percentage: sunnahPercentage,
    detailText: `${completedSunnah} من ${targetSunnah} ركعة`,
    icon: '✨',
    tier: getProgressTier(sunnahPercentage),
    onTimeValue: completedSunnah,
    lateValue: 0,
    onTimePercentage: sunnahPercentage,
    latePercentage: 0,
    title: 'السنن والنوافل',
  };

  // 3. Adhkar
  let totalDhikrCount = 0;
  const targetDhikr = daysCount * 100;
  for (const dk of dateKeys) {
    const dayDhikr = dhikrLogs[dk] || {};
    for (const count of Object.values(dayDhikr)) {
      if (typeof count === 'number') totalDhikrCount += count;
    }
  }
  const dhikrPercentage = Math.min(100, Math.round((totalDhikrCount / Math.max(1, targetDhikr)) * 100));
  const dhikrItem: ProgressItemData = {
    id: 'dhikr',
    categoryName: 'الأذكار اليومية',
    percentage: dhikrPercentage,
    detailText: `${totalDhikrCount} ذكر وتسبيح`,
    icon: '📿',
    tier: getProgressTier(dhikrPercentage),
    onTimeValue: totalDhikrCount,
    lateValue: 0,
    onTimePercentage: dhikrPercentage,
    latePercentage: 0,
    title: 'الأوراد والأذكار',
  };

  // 4. Fasting
  let fastedDays = 0;
  for (const dk of dateKeys) {
    if (fastingLogs[dk]?.fasted) fastedDays++;
  }
  const expectedFastDays = daysCount === 1 ? 1 : Math.max(1, Math.round(daysCount * (2 / 7))); // ~2 days/week
  const fastingPercentage = Math.min(100, Math.round((fastedDays / expectedFastDays) * 100));
  const fastingItem: ProgressItemData = {
    id: 'fasting',
    categoryName: 'الصيام المبارك',
    percentage: fastingPercentage,
    detailText: `${fastedDays} يوم صيام`,
    icon: '🌾',
    tier: getProgressTier(fastingPercentage),
    onTimeValue: fastedDays,
    lateValue: 0,
    onTimePercentage: fastingPercentage,
    latePercentage: 0,
    title: 'صيام الفرض والنفل',
  };

  // 5. Quran Reading
  let quranPages = 0;
  const targetPages = daysCount * 4; // 4 pages daily target
  for (const sess of quranSessions) {
    if (dateKeys.includes(sess.date)) {
      const val = (sess as any).pagesRead || (sess.unitType === 'pages' ? sess.unitValue : (sess.unitType === 'juz' ? sess.unitValue * 20 : sess.unitValue)) || 0;
      quranPages += val;
    }
  }
  const quranPercentage = Math.min(100, Math.round((quranPages / Math.max(1, targetPages)) * 100));
  const quranItem: ProgressItemData = {
    id: 'quran',
    categoryName: 'القرآن الكريم',
    percentage: quranPercentage,
    detailText: `${quranPages} صفحة مقروءة`,
    icon: '📖',
    tier: getProgressTier(quranPercentage),
    onTimeValue: quranPages,
    lateValue: 0,
    onTimePercentage: quranPercentage,
    latePercentage: 0,
    title: 'الورد القرآني',
  };

  const items = [salahItem, sunnahItem, dhikrItem, fastingItem, quranItem];
  const overallPercentage = Math.round(
    items.reduce((acc, it) => acc + Math.min(100, it.percentage), 0) / items.length
  );
  const overallTier = getProgressTier(overallPercentage);

  return {
    overallPercentage,
    overallTier,
    items,
  };
}

export function calculateUnifiedProgress(options: CalculateUnifiedProgressOptions): {
  daily: UnifiedPeriodProgress;
  weekly: UnifiedPeriodProgress;
  monthly: UnifiedPeriodProgress;
} {
  return {
    daily: computePeriodProgress(1, options),
    weekly: computePeriodProgress(7, options),
    monthly: computePeriodProgress(30, options),
  };
}

// ============================================================================
// Indexed Single-Day & Weekly Habit Progress Engine (Saturday -> Friday)
// ============================================================================

export type WeeklyHabitId = 'salah' | 'sunnah' | 'adhkar' | 'fasting' | 'quran';

export type FastingCircleState = 'fasted' | 'waiting' | 'missed_opportunity' | 'calm_dot';

export interface SalahDayHabit {
  performedCount: number;
  excusedCount: number;
  missedCount: number;
  effectiveTarget: number;
  isExcusedDay: boolean;
  isComplete: boolean;
  percentage: number;
}

export interface SunnahDayHabit {
  rakahs: number;
  target: number;
  percentage: number;
}

export interface AdhkarDayHabit {
  completedStations: number;
  target: number;
  isComplete: boolean;
  percentage: number;
}

export interface FastingDayHabit {
  fasted: boolean;
  classification: FastingDayClassification;
  state: FastingCircleState;
  percentage: number;
}

export interface QuranDayHabit {
  pages: number;
  target: number;
  percentage: number;
}

export interface DayHabitSnapshot {
  dateKey: string;
  isToday: boolean;
  isFuture: boolean;
  isPast: boolean;
  salah: SalahDayHabit;
  sunnah: SunnahDayHabit;
  adhkar: AdhkarDayHabit;
  fasting: FastingDayHabit;
  quran: QuranDayHabit;
}

export interface WeeklyDayHeader {
  dateKey: string;
  shortLabel: string;
  fullLabel: string;
  isToday: boolean;
  isFuture: boolean;
  isPast: boolean;
}

export interface WeeklyProgressBoard {
  weekStartKey: string;
  weekEndKey: string;
  todayKey: string;
  prayerStreak: number;
  days: Array<WeeklyDayHeader & { habits: DayHabitSnapshot }>;
}

export interface CalculateWeeklyHabitOptions {
  prayerLogs: Record<string, Record<string, PrayerLog>>;
  fastingLogs: Record<string, { date?: string; fasted?: boolean; fastType?: string }>;
  dhikrLogs: Record<string, Record<string, number>>;
  quranSessions?: QuranSession[];
  voluntaryPrayerLogs?: VoluntaryPrayerLog[];
  quranDailyTarget?: number;
  hijriOffset?: number;
  referenceDate?: Date;
}

interface ProgressDataIndex {
  voluntaryByDay: Map<string, VoluntaryPrayerLog[]>;
  quranPagesByDay: Map<string, number>;
}

const SATURDAY_START_SHORT_LABELS = ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'] as const;
const SATURDAY_START_FULL_LABELS = [
  'السبت',
  'الأحد',
  'الإثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
] as const;

const SUNNAH_DAILY_TARGET = 12;
const ADHKAR_STATIONS_TARGET = 7;
const QURAN_DAILY_TARGET = 4;

function extractSessionPages(sess: QuranSession): number {
  const raw =
    (sess as { pagesRead?: unknown }).pagesRead !== undefined
      ? (sess as { pagesRead?: unknown }).pagesRead
      : sess.unitType === 'pages'
      ? sess.unitValue
      : sess.unitType === 'juz'
      ? sess.unitValue * 20
      : sess.unitValue;

  return typeof raw === 'number' && Number.isFinite(raw) ? raw : 0;
}

function buildProgressDataIndex(
  voluntaryPrayerLogs: VoluntaryPrayerLog[] = [],
  quranSessions: QuranSession[] = [],
  allowedDateKeys?: Set<string>
): ProgressDataIndex {
  const voluntaryByDay = new Map<string, VoluntaryPrayerLog[]>();
  const safeVoluntary = Array.isArray(voluntaryPrayerLogs) ? voluntaryPrayerLogs : [];

  for (const vLog of safeVoluntary) {
    if (!vLog || typeof vLog.appPrayerDay !== 'string') continue;
    if (allowedDateKeys && !allowedDateKeys.has(vLog.appPrayerDay)) continue;
    const list = voluntaryByDay.get(vLog.appPrayerDay);
    if (list) {
      list.push(vLog);
    } else {
      voluntaryByDay.set(vLog.appPrayerDay, [vLog]);
    }
  }

  const quranPagesByDay = new Map<string, number>();
  const safeSessions = Array.isArray(quranSessions) ? quranSessions : [];

  for (const sess of safeSessions) {
    if (!sess || typeof sess.date !== 'string') continue;
    if (allowedDateKeys && !allowedDateKeys.has(sess.date)) continue;
    const prev = quranPagesByDay.get(sess.date) ?? 0;
    quranPagesByDay.set(sess.date, prev + extractSessionPages(sess));
  }

  return { voluntaryByDay, quranPagesByDay };
}

function computeSingleDaySnapshot(
  dateKey: string,
  todayKey: string,
  options: CalculateWeeklyHabitOptions,
  index: ProgressDataIndex
): DayHabitSnapshot {
  const isToday = dateKey === todayKey;
  const isFuture = dateKey > todayKey;
  const isPast = dateKey < todayKey;

  const dayPrayerLog = options.prayerLogs?.[dateKey] || {};

  // 1. Salah (A/B/done count, C/D missed, E excused -> effectiveTarget = 5 - excusedCount)
  let performedCount = 0;
  let excusedCount = 0;
  let missedCount = 0;

  for (const pk of PRAYER_KEYS) {
    const status = dayPrayerLog[pk]?.status;
    if (status === 'A' || status === 'done' || status === 'B') {
      performedCount++;
    } else if (status === 'E') {
      excusedCount++;
    } else if (status === 'C' || status === 'D') {
      missedCount++;
    }
  }

  const effectiveTarget = Math.max(0, 5 - excusedCount);
  const isExcusedDay = excusedCount === 5;
  const isSalahComplete = effectiveTarget > 0 && performedCount >= effectiveTarget;
  const salahPercentage = isExcusedDay
    ? 100
    : effectiveTarget > 0
    ? Math.min(100, Math.round((performedCount / effectiveTarget) * 100))
    : 0;

  // 2. Sunnah (indexed voluntary logs + Rawatib/extra in prayerLogs without double counting)
  let rakahs = 0;
  const countedVoluntaryTypes = new Set<string>();
  const dayVoluntary = index.voluntaryByDay.get(dateKey) ?? [];

  for (const vLog of dayVoluntary) {
    if (!vLog || typeof vLog.type !== 'string') continue;
    const normType = normalizeVoluntaryType(vLog.type);
    if (!normType) continue;
    const r = vLog.rakaat === undefined ? 2 : safeRakahs(vLog.rakaat);
    if (r > 0) {
      rakahs += r;
      countedVoluntaryTypes.add(normType);
    }
  }

  for (const [k, v] of Object.entries(dayPrayerLog)) {
    if (PRAYER_KEYS.includes(k)) {
      rakahs += safeRakahs(v?.sunnahBefore) + safeRakahs(v?.sunnahAfter);
    } else if (v?.status === 'A' || v?.status === 'done' || (v?.status as string) === 'prayed') {
      const normType = normalizeVoluntaryType(k);
      if (normType && !countedVoluntaryTypes.has(normType)) {
        const r = v?.extraRakahs === undefined ? 2 : safeRakahs(v?.extraRakahs);
        if (r > 0) {
          rakahs += r;
          countedVoluntaryTypes.add(normType);
        }
      }
    }
  }

  const sunnahPercentage = Math.min(100, Math.round((rakahs / SUNNAH_DAILY_TARGET) * 100));

  // 3. Adhkar (reusing getSevenStationsProgress: 0..7 stations, check at 7)
  const rawDayDhikr = options.dhikrLogs?.[dateKey];
  const safeDayDhikr = rawDayDhikr && typeof rawDayDhikr === 'object' ? rawDayDhikr : {};
  const stationsSummary = getSevenStationsProgress(safeDayDhikr);
  const completedStations = stationsSummary.completedStationsCount;
  const adhkarPercentage = Math.min(100, Math.round((completedStations / ADHKAR_STATIONS_TARGET) * 100));

  // 4. Fasting (Hijri/weekday classification + past missed vs waiting vs calm dot)
  const dateObj = getDateFromPrayerDay(dateKey);
  const classification = getFastingDayClassification(dateObj, options.hijriOffset ?? 0);
  const fasted = Boolean(options.fastingLogs?.[dateKey]?.fasted);
  let fastingState: FastingCircleState;
  if (fasted) {
    fastingState = 'fasted';
  } else if (classification === 'ramadan' || classification === 'recommended') {
    fastingState = isPast ? 'missed_opportunity' : 'waiting';
  } else {
    fastingState = 'calm_dot';
  }

  // 5. Quran (daily pages target defaults to 4, or active Khatma daily target when provided)
  const effectiveQuranTarget =
    typeof options.quranDailyTarget === 'number' &&
    Number.isFinite(options.quranDailyTarget) &&
    options.quranDailyTarget >= 1
      ? Math.round(options.quranDailyTarget)
      : QURAN_DAILY_TARGET;
  const rawPages = index.quranPagesByDay.get(dateKey) ?? 0;
  const pages = Math.max(0, rawPages);
  const quranPercentage = Math.min(100, Math.round((pages / effectiveQuranTarget) * 100));

  return {
    dateKey,
    isToday,
    isFuture,
    isPast,
    salah: {
      performedCount,
      excusedCount,
      missedCount,
      effectiveTarget,
      isExcusedDay,
      isComplete: isSalahComplete,
      percentage: salahPercentage,
    },
    sunnah: {
      rakahs,
      target: SUNNAH_DAILY_TARGET,
      percentage: sunnahPercentage,
    },
    adhkar: {
      completedStations,
      target: ADHKAR_STATIONS_TARGET,
      isComplete: completedStations === ADHKAR_STATIONS_TARGET,
      percentage: adhkarPercentage,
    },
    fasting: {
      fasted,
      classification,
      state: fastingState,
      percentage: fasted ? 100 : 0,
    },
    quran: {
      pages,
      target: effectiveQuranTarget,
      percentage: quranPercentage,
    },
  };
}

export function calculateDayProgress(
  dateKey: string,
  options: CalculateWeeklyHabitOptions
): DayHabitSnapshot {
  const referenceDate = options.referenceDate ?? new Date();
  const todayKey = formatDateKey(referenceDate);
  const allowed = new Set([dateKey]);
  const index = buildProgressDataIndex(options.voluntaryPrayerLogs, options.quranSessions, allowed);
  return computeSingleDaySnapshot(dateKey, todayKey, options, index);
}

export function calculateWeeklyHabitProgress(
  options: CalculateWeeklyHabitOptions
): WeeklyProgressBoard {
  const referenceDate = options.referenceDate ?? new Date();
  const todayKey = formatDateKey(referenceDate);
  const todayNoon = getDateFromPrayerDay(todayKey);

  // Week starts on Saturday (day 6 -> offset 0, Sun 0 -> 1, ..., Fri 5 -> 6)
  const daysSinceSaturday = (todayNoon.getDay() + 1) % 7;
  const weekStart = subtractDays(todayNoon, daysSinceSaturday);

  const weekKeys: string[] = [];
  for (let i = 0; i < 7; i++) {
    weekKeys.push(formatDateKey(addDays(weekStart, i)));
  }

  const allowed = new Set(weekKeys);
  const index = buildProgressDataIndex(options.voluntaryPrayerLogs, options.quranSessions, allowed);
  const prayerStreak = calculateStreaks(options.prayerLogs || {}, referenceDate).current;

  const days = weekKeys.map((dk, i) => {
    const habits = computeSingleDaySnapshot(dk, todayKey, options, index);
    return {
      dateKey: dk,
      shortLabel: SATURDAY_START_SHORT_LABELS[i],
      fullLabel: SATURDAY_START_FULL_LABELS[i],
      isToday: habits.isToday,
      isFuture: habits.isFuture,
      isPast: habits.isPast,
      habits,
    };
  });

  return {
    weekStartKey: weekKeys[0],
    weekEndKey: weekKeys[6],
    todayKey,
    prayerStreak,
    days,
  };
}

// ============================================================================
// Indexed Monthly Habit Progress Engine (Calendar-Month Agnostic: Hijri/Gregorian)
// ============================================================================

export interface CalculateMonthlyHabitOptions extends CalculateWeeklyHabitOptions {
  monthStart: Date;
  monthEnd: Date;
  referenceDate?: Date;
}

export interface MonthlyHabitMetric {
  achieved: number;
  target: number;
  percentage: number;
  countedDays: number;
}

export interface MonthlyProgressBoard {
  monthStartKey: string;
  monthEndKey: string;
  todayKey: string;
  totalDays: number;
  countedDays: number;
  habits: Record<WeeklyHabitId, MonthlyHabitMetric>;
}

export function calculateMonthlyHabitProgress(
  options: CalculateMonthlyHabitOptions
): MonthlyProgressBoard {
  const referenceDate = options.referenceDate ?? new Date();
  const todayKey = formatDateKey(referenceDate);
  const monthStartKey = formatDateKey(options.monthStart);
  const monthEndKey = formatDateKey(options.monthEnd);

  const allMonthKeys: string[] = [];
  if (monthStartKey <= monthEndKey) {
    let cursor = getDateFromPrayerDay(monthStartKey);
    for (let guard = 0; guard < 62; guard++) {
      const dk = formatDateKey(cursor);
      allMonthKeys.push(dk);
      if (dk >= monthEndKey) break;
      cursor = addDays(cursor, 1);
    }
  }

  // Future days within the month are excluded from both achieved and target denominator; today is included.
  const countedKeys = allMonthKeys.filter((dk) => dk <= todayKey);
  const countedDays = countedKeys.length;

  const allowed = new Set(countedKeys);
  const index = buildProgressDataIndex(
    options.voluntaryPrayerLogs,
    options.quranSessions,
    allowed
  );

  let salahAchieved = 0;
  let salahTarget = 0;
  let sunnahAchieved = 0;
  let sunnahTarget = 0;
  let adhkarAchieved = 0;
  let adhkarTarget = 0;
  let fastingAchieved = 0;
  let fastingTarget = 0;
  let quranAchieved = 0;
  let quranTarget = 0;

  for (const dk of countedKeys) {
    const day = computeSingleDaySnapshot(dk, todayKey, options, index);

    salahAchieved += day.salah.performedCount;
    salahTarget += day.salah.effectiveTarget;

    sunnahAchieved += day.sunnah.rakahs;
    sunnahTarget += day.sunnah.target;

    adhkarAchieved += day.adhkar.completedStations;
    adhkarTarget += day.adhkar.target;

    if (day.fasting.fasted) {
      fastingAchieved++;
    }
    if (
      day.fasting.classification === 'ramadan' ||
      day.fasting.classification === 'recommended'
    ) {
      fastingTarget++;
    }

    quranAchieved += day.quran.pages;
    quranTarget += day.quran.target;
  }

  const salahPercentage =
    countedDays === 0
      ? 0
      : salahTarget === 0
      ? 100
      : Math.min(100, Math.round((salahAchieved / salahTarget) * 100));

  const sunnahPercentage =
    sunnahTarget > 0
      ? Math.min(100, Math.round((sunnahAchieved / sunnahTarget) * 100))
      : 0;

  const adhkarPercentage =
    adhkarTarget > 0
      ? Math.min(100, Math.round((adhkarAchieved / adhkarTarget) * 100))
      : 0;

  const fastingPercentage =
    countedDays === 0
      ? 0
      : fastingTarget === 0
      ? fastingAchieved > 0
        ? 100
        : 0
      : Math.min(100, Math.round((fastingAchieved / fastingTarget) * 100));

  const quranPercentage =
    quranTarget > 0
      ? Math.min(100, Math.round((quranAchieved / quranTarget) * 100))
      : 0;

  return {
    monthStartKey,
    monthEndKey,
    todayKey,
    totalDays: allMonthKeys.length,
    countedDays,
    habits: {
      salah: {
        achieved: salahAchieved,
        target: salahTarget,
        percentage: salahPercentage,
        countedDays,
      },
      sunnah: {
        achieved: sunnahAchieved,
        target: sunnahTarget,
        percentage: sunnahPercentage,
        countedDays,
      },
      adhkar: {
        achieved: adhkarAchieved,
        target: adhkarTarget,
        percentage: adhkarPercentage,
        countedDays,
      },
      fasting: {
        achieved: fastingAchieved,
        target: fastingTarget,
        percentage: fastingPercentage,
        countedDays,
      },
      quran: {
        achieved: quranAchieved,
        target: quranTarget,
        percentage: quranPercentage,
        countedDays,
      },
    },
  };
}

