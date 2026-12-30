/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Clock,
  Moon,
  Plus,
  Sparkles,
  TriangleAlert,
  Undo2,
  X,
} from 'lucide-react';
import { colors, shadows } from '../design/tokens';
import type {
  AppSettings,
  PrayerLog,
  PrayerName,
  PrayerTimes,
  QuranKhatma,
  QuranSession,
  VoluntaryPrayerLog,
} from '../types';
import {
  formatArabicDayCount,
  getArabicMonthNameGregorian,
  getFastingCautionReason,
  toArabicNumbers,
} from '../utils/hijri';
import {
  calculatePrayerTimes,
  getArabicPrayerName,
  getCurrentAndNextPrayer,
  getTimezoneOffsetForLocation,
} from '../utils/prayerCalc';
import { getPrayerProgressPercentage } from '../utils/dashboardSky';
import {
  addDays,
  formatDateKey,
  getDateFromPrayerDay,
  subtractDays,
} from '../utils/prayerDayBoundary';
import { getProhibitedPrayerWindows } from '../utils/prohibitedPrayerWindows';
import { AdaptiveKhatmaCalculator } from '../domain/quran/AdaptiveKhatmaCalculator';
import {
  calculateQuranStreak,
  computeTodayReadingRange,
  getQuranPagePosition,
  QURAN_PRAYER_FULL_NAMES,
  QURAN_PRAYER_SHORT_LABELS,
} from '../domain/quran/quranProgressHelpers';
import {
  getNextDueAdhkarAction,
  type DueAdhkarAction,
  type PrayerKey,
} from '../utils/adhkarCalc';
import {
  calculateWeeklyHabitProgress,
  type DayHabitSnapshot,
  type WeeklyHabitId,
} from '../utils/progressEngine';
import { calculateStreaks } from './prayer/heatmap/heatmapUtils';
import {
  canStepForward,
  navigateToWorship,
  scheduleSalahSubtabEvent,
  stepSelectedDateKey,
} from './weeklyProgressNavigation';

export interface WeeklyProgressCardProps {
  prayerLogs: Record<string, Record<string, PrayerLog>>;
  fastingLogs: Record<string, { date?: string; fasted?: boolean; fastType?: string }>;
  dhikrLogs: Record<string, Record<string, number>>;
  quranSessions?: QuranSession[];
  voluntaryPrayerLogs?: VoluntaryPrayerLog[];
  hijriOffset?: number;
  appStyle?: 'glass-dark' | 'faith-bright';
  settings?: AppSettings;
  prayerTimes?: PrayerTimes;
  referenceDate?: Date;
  initialSelectedDateKey?: string;
  onNavigateTab?: (tab: string) => void;
  onOpenDayDetails?: (dateKey: string) => void;
  missingYesterdayCount?: number;
  pendingQadaCount?: number;
  onLogYesterdayPrayers?: () => void;
  onLogCurrentPrayer?: (prayer: PrayerName) => void;
  onOpenNafilahModal?: () => void;
  isTodayFasted?: boolean;
  onToggleTodayFasting?: () => void;
  khatmat?: QuranKhatma[];
  onQuickAddQuranPage?: () => void;
  onQuickAddQuranPages?: (pages: number) => void;
  onUndoLastQuranAdd?: () => void;
  lastQuranAddedPages?: number | null;
  onEditQuranPage?: (currentPage: number) => void;
  onOpenAdhkarCategory?: (
    categoryId: 'morning' | 'evening' | 'sleep' | 'after_prayer',
    prayerKey?: PrayerKey
  ) => void;
}

type AccentTone = 'emerald' | 'amber' | 'blue' | 'danger';

type CardElevation = 'hero' | 'bento';

interface ThemePalette {
  isDark: boolean;
  cardBg: string;
  innerBg: string;
  heroCardBg: string;
  elevatedCardBg: string;
  border: string;
  mutedBorder: string;
  futureBg: string;
  futureDot: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textOnSolidEmerald: string;
  emerald: string;
  accentText: string;
  amber: string;
  blue: string;
  danger: string;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function mixHex(hexA: string, hexB: string, weightB: number): string {
  const cleanA = hexA.replace('#', '');
  const cleanB = hexB.replace('#', '');
  const clampW = Math.max(0, Math.min(1, weightB));
  const channels = [0, 2, 4].map((offset) => {
    const a = parseInt(cleanA.slice(offset, offset + 2), 16);
    const b = parseInt(cleanB.slice(offset, offset + 2), 16);
    return Math.round(a + (b - a) * clampW)
      .toString(16)
      .padStart(2, '0');
  });
  return `#${channels.join('')}`;
}

function buildPalette(isDark: boolean): ThemePalette {
  const textSecondary = isDark
    ? colors.neutral.textSecondaryDark
    : colors.neutral.textSecondaryLight;
  const border = isDark ? colors.neutral.borderDark : colors.neutral.borderLight;
  const cardBg = isDark ? colors.neutral.cardDark : colors.neutral.cardLight;
  const elevatedCardBg = isDark
    ? colors.neutral.cardElevatedDark
    : colors.neutral.cardElevatedLight;
  const heroCardBg = isDark
    ? mixHex(colors.neutral.cardDark, colors.neutral.cardElevatedDark, 0.28)
    : colors.neutral.cardLight;

  return {
    isDark,
    cardBg,
    innerBg: elevatedCardBg,
    heroCardBg,
    elevatedCardBg,
    border,
    mutedBorder: hexToRgba(textSecondary, isDark ? 0.34 : 0.4),
    futureBg: hexToRgba(textSecondary, isDark ? 0.1 : 0.12),
    futureDot: hexToRgba(textSecondary, isDark ? 0.3 : 0.35),
    textPrimary: isDark
      ? colors.neutral.textPrimaryDark
      : colors.neutral.textPrimaryLight,
    textSecondary,
    textMuted: hexToRgba(textSecondary, isDark ? 0.74 : 0.82),
    textOnSolidEmerald: colors.neutral.bgDark,
    emerald: colors.status.success,
    accentText: isDark ? colors.dark.accentText : colors.light.accentText,
    amber: colors.spiritual.amber,
    blue: colors.status.info,
    danger: colors.status.danger,
  };
}

function getToneHex(tone: AccentTone, palette: ThemePalette): string {
  if (tone === 'amber') return palette.amber;
  if (tone === 'blue') return palette.blue;
  if (tone === 'danger') return palette.danger;
  return palette.emerald;
}

function getDirectionalWashStyle(
  tone: AccentTone,
  origin: string,
  palette: ThemePalette,
  elevation: CardElevation = 'bento'
): React.CSSProperties {
  const accent = getToneHex(tone, palette);
  const isHero = elevation === 'hero';
  const peakAlpha = palette.isDark ? (isHero ? 0.22 : 0.24) : 0.11;
  const midAlpha = palette.isDark ? 0.08 : 0.04;
  const borderAlpha = palette.isDark ? 0.34 : 0.25;

  const topInnerRim = `inset 0 1px 0 0 ${hexToRgba(
    colors.neutral.cardLight,
    palette.isDark ? (isHero ? 0.12 : 0.09) : (isHero ? 0.08 : 0.06)
  )}`;

  // Neutral shadow in faith-bright (light theme) only; hero card is one step deeper.
  const lightNeutralShadow = isHero ? shadows.md : shadows.sm;
  const darkAmbientShadow = '0 10px 24px -14px rgba(0, 0, 0, 0.85)';
  const boxShadow = palette.isDark
    ? `${topInnerRim}, ${darkAmbientShadow}`
    : `${topInnerRim}, ${lightNeutralShadow}`;

  return {
    backgroundColor: isHero ? palette.heroCardBg : palette.cardBg,
    backgroundImage: `radial-gradient(circle at ${origin}, ${hexToRgba(
      accent,
      peakAlpha
    )} 0%, ${hexToRgba(accent, midAlpha)} 48%, transparent 80%)`,
    borderColor: hexToRgba(accent, borderAlpha),
    boxShadow,
    color: palette.textPrimary,
  };
}

function getStripSurfaceStyle(palette: ThemePalette): React.CSSProperties {
  const topInnerRim = `inset 0 1px 0 0 ${hexToRgba(colors.neutral.cardLight, 0.06)}`;
  return {
    backgroundColor: palette.isDark ? palette.cardBg : palette.elevatedCardBg,
    borderColor: palette.border,
    boxShadow: palette.isDark ? topInnerRim : `${topInnerRim}, ${shadows.sm}`,
    color: palette.textPrimary,
  };
}

function getEmeraldAlpha(percentage: number): number {
  if (percentage <= 0) return 0;
  if (percentage < 25) return 0.2;
  if (percentage < 50) return 0.38;
  if (percentage < 75) return 0.58;
  if (percentage < 100) return 0.78;
  return 1;
}

function getHeroCircleStyle(
  percentage: number,
  isToday: boolean,
  isFuture: boolean,
  palette: ThemePalette
): React.CSSProperties {
  const alpha = getEmeraldAlpha(percentage);
  const todayRingColor = hexToRgba(palette.emerald, 0.9);
  const todayOutline: React.CSSProperties = isToday
    ? {
        outline: `2px solid ${todayRingColor}`,
        outlineOffset: '2px',
      }
    : {};

  if (alpha === 0) {
    return {
      backgroundColor: isFuture && !isToday ? palette.futureBg : 'transparent',
      borderColor: isToday
        ? todayRingColor
        : isFuture
        ? 'transparent'
        : palette.mutedBorder,
      color: palette.textMuted,
      ...todayOutline,
    };
  }

  if (alpha >= 1) {
    return {
      backgroundColor: palette.emerald,
      borderColor: palette.emerald,
      color: palette.textOnSolidEmerald,
      ...todayOutline,
    };
  }

  return {
    backgroundColor: hexToRgba(palette.emerald, alpha),
    borderColor: hexToRgba(palette.emerald, Math.min(0.9, alpha + 0.2)),
    color:
      alpha >= 0.7 && palette.isDark
        ? palette.textOnSolidEmerald
        : palette.textPrimary,
    ...todayOutline,
  };
}

function getMiniBeadStyle(
  percentage: number,
  isToday: boolean,
  tone: AccentTone,
  palette: ThemePalette
): React.CSSProperties {
  const accent = getToneHex(tone, palette);
  const alpha = getEmeraldAlpha(percentage);
  const todayRing = hexToRgba(accent, 0.9);
  const todayOutline: React.CSSProperties = isToday
    ? {
        outline: `1.5px solid ${todayRing}`,
        outlineOffset: '1.5px',
      }
    : {};

  if (alpha === 0) {
    return {
      backgroundColor: 'transparent',
      borderColor: isToday ? todayRing : palette.mutedBorder,
      ...todayOutline,
    };
  }

  if (alpha >= 1) {
    return {
      backgroundColor: accent,
      borderColor: accent,
      ...todayOutline,
    };
  }

  return {
    backgroundColor: hexToRgba(accent, alpha),
    borderColor: hexToRgba(accent, Math.min(0.9, alpha + 0.2)),
    ...todayOutline,
  };
}

// 1. Salah Emblem: 8-pointed Rub el Hizb framing a Mihrab arch
function RubElHizbMosqueEmblem({
  className,
  strokeColor,
}: {
  className?: string;
  strokeColor: string;
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      stroke={strokeColor}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="8" y="8" width="24" height="24" rx="2" />
      <rect x="8" y="8" width="24" height="24" rx="2" transform="rotate(45 20 20)" />
      <path d="M15 24v-4a5 5 0 0 1 10 0v4" />
      <path d="M13 24h14" />
      <path d="M20 12v3" />
    </svg>
  );
}

// 2. Sunnah Emblem: Islamic Shamseh sunrise over calm horizon
function SunnahShamsehEmblem({
  className,
  strokeColor,
}: {
  className?: string;
  strokeColor: string;
}) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      stroke={strokeColor}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6 25h24" />
      <path d="M11 25a7 7 0 0 1 14 0" />
      <path d="M18 8v3" />
      <path d="M9.5 11.5l2.1 2.1" />
      <path d="M26.5 11.5l-2.1 2.1" />
      <path d="M6 19h3" />
      <path d="M27 19h3" />
      <path d="M10 29h16" />
    </svg>
  );
}

// 3. Adhkar Emblem: Circular Tasbeeh loop with tassel finial
function AdhkarTasbeehEmblem({
  className,
  strokeColor,
}: {
  className?: string;
  strokeColor: string;
}) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      stroke={strokeColor}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="18" cy="15" r="8.5" />
      <circle cx="18" cy="6.5" r="1.4" fill={strokeColor} />
      <circle cx="25.2" cy="10.5" r="1.2" fill={strokeColor} />
      <circle cx="25.2" cy="19.5" r="1.2" fill={strokeColor} />
      <circle cx="10.8" cy="10.5" r="1.2" fill={strokeColor} />
      <circle cx="10.8" cy="19.5" r="1.2" fill={strokeColor} />
      <path d="M18 23.5v4.5" />
      <path d="M15.5 30l2.5-2 2.5 2" />
    </svg>
  );
}

// 4. Fasting Emblem: Crescent moon and geometric star over horizon
function FastingCrescentEmblem({
  className,
  strokeColor,
}: {
  className?: string;
  strokeColor: string;
}) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      stroke={strokeColor}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M22.5 9.5a8.5 8.5 0 1 0 3.5 14 7 7 0 0 1-3.5-14z" />
      <path d="M24 11v3" />
      <path d="M22.5 12.5h3" />
      <path d="M7 28h22" />
    </svg>
  );
}

// 5. Quran Emblem: Open Mushaf resting on crossed wooden Rehal stand
function QuranRehalEmblem({
  className,
  strokeColor,
}: {
  className?: string;
  strokeColor: string;
}) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      stroke={strokeColor}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M8 10c4 0 7.5 1.5 10 4 2.5-2.5 6-4 10-4v9c-4 0-7.5 1.5-10 4-2.5-2.5-6-4-10-4v-9z" />
      <path d="M18 14v9" />
      <path d="M11 22l14 8" />
      <path d="M25 22l-14 8" />
    </svg>
  );
}

// Open circular arc ring for Adhkar (inspired by Ihsan Flow "124 of 100" widget)
function AdhkarArcRing({
  completed,
  target,
  accentColor,
  textPrimary,
  textMuted,
}: {
  completed: number;
  target: number;
  accentColor: string;
  textPrimary: string;
  textMuted: string;
}) {
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const sweepFraction = 260 / 360;
  const arcLength = circumference * sweepFraction;
  const ratio = Math.max(0, Math.min(1, completed / Math.max(1, target)));
  const fillLength = arcLength * ratio;

  return (
    <div className="relative w-14 h-14 mx-auto flex flex-col items-center justify-center shrink-0">
      <svg
        viewBox="0 0 56 56"
        className="w-14 h-14"
        aria-hidden="true"
      >
        <g transform="rotate(140 28 28)">
          <circle
            cx="28"
            cy="28"
            r={radius}
            fill="none"
            stroke={hexToRgba(accentColor, 0.2)}
            strokeWidth={4.5}
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeLinecap="round"
          />
          {completed > 0 && (
            <circle
              cx="28"
              cy="28"
              r={radius}
              fill="none"
              stroke={accentColor}
              strokeWidth={4.5}
              strokeDasharray={`${fillLength} ${circumference}`}
              strokeLinecap="round"
            />
          )}
        </g>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pt-0.5">
        <span
          className="text-sm font-semibold leading-none tabular-nums"
          style={{ color: textPrimary }}
        >
          {toArabicNumbers(completed)}
        </span>
        <span
          className="text-[11px] font-normal leading-none tabular-nums mt-0.5"
          style={{ color: textMuted }}
        >
          من {toArabicNumbers(target)}
        </span>
      </div>
    </div>
  );
}

function formatWeekDateRange(startKey: string, endKey: string): string {
  const startDate = getDateFromPrayerDay(startKey);
  const endDate = getDateFromPrayerDay(endKey);
  const startDay = toArabicNumbers(startDate.getDate());
  const endDay = toArabicNumbers(endDate.getDate());
  const startMonth = getArabicMonthNameGregorian(startDate);
  const endMonth = getArabicMonthNameGregorian(endDate);

  return startMonth === endMonth
    ? `${startDay} – ${endDay} ${endMonth}`
    : `${startDay} ${startMonth} – ${endDay} ${endMonth}`;
}

function formatArabicCountUnit(
  count: number,
  singular: string,
  dual: string,
  plural: string
): string {
  if (count === 1) return singular;
  if (count === 2) return dual;
  if (count >= 3 && count <= 10) return `${toArabicNumbers(count)} ${plural}`;
  return `${toArabicNumbers(count)} ${singular}`;
}

function CardShell({
  isInteractive,
  hasChildButtons = false,
  onPress,
  ariaLabel,
  className,
  style,
  children,
}: {
  isInteractive: boolean;
  hasChildButtons?: boolean;
  onPress?: () => void;
  ariaLabel: string;
  className: string;
  style: React.CSSProperties;
  children: React.ReactNode;
}) {
  if (!isInteractive) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    );
  }

  if (hasChildButtons) {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={onPress}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onPress?.();
          }
        }}
        aria-label={ariaLabel}
        className={`${className} min-h-11 text-start cursor-pointer transition-[transform,filter] duration-150 active:translate-y-px focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current`}
        style={style}
      >
        {children}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onPress}
      aria-label={ariaLabel}
      className={`${className} min-h-11 text-start cursor-pointer transition-[transform,filter] duration-150 active:translate-y-px active:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current`}
      style={style}
    >
      {children}
    </button>
  );
}

export default function WeeklyProgressCard({
  prayerLogs,
  fastingLogs,
  dhikrLogs,
  quranSessions = [],
  voluntaryPrayerLogs = [],
  hijriOffset,
  appStyle,
  settings,
  prayerTimes,
  referenceDate,
  initialSelectedDateKey,
  onNavigateTab,
  onOpenDayDetails,
  missingYesterdayCount = 0,
  pendingQadaCount = 0,
  onLogYesterdayPrayers,
  onLogCurrentPrayer,
  onOpenNafilahModal,
  isTodayFasted = false,
  onToggleTodayFasting,
  khatmat = [],
  onQuickAddQuranPage,
  onQuickAddQuranPages,
  onUndoLastQuranAdd,
  lastQuranAddedPages = null,
  onEditQuranPage,
  onOpenAdhkarCategory,
}: WeeklyProgressCardProps) {
  const isInteractive = Boolean(onNavigateTab || onOpenDayDetails);

  const actualNow = referenceDate ?? new Date();
  const actualTodayKey = formatDateKey(actualNow);

  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(() =>
    initialSelectedDateKey && initialSelectedDateKey !== actualTodayKey
      ? initialSelectedDateKey
      : null
  );
  const activeDateKey = selectedDateKey ?? actualTodayKey;
  const isSelectedRealToday = activeDateKey === actualTodayKey;
  const isSelectedPast = activeDateKey < actualTodayKey;
  const isSelectedFuture = activeDateKey > actualTodayKey;
  const isAwayFromToday = activeDateKey !== actualTodayKey;

  const handleCardPress = (worshipId: WeeklyHabitId) => {
    if (isAwayFromToday && onOpenDayDetails) {
      onOpenDayDetails(activeDateKey);
      return;
    }
    navigateToWorship(worshipId, onNavigateTab);
  };

  const actualTodayDate = useMemo(
    () => getDateFromPrayerDay(actualTodayKey),
    [actualTodayKey]
  );

  const effectiveReferenceDate = useMemo(
    () => getDateFromPrayerDay(activeDateKey),
    [activeDateKey]
  );

  const handleSelectDay = (dateKey: string) => {
    setSelectedDateKey(dateKey === actualTodayKey ? null : dateKey);
    if (onOpenDayDetails) {
      onOpenDayDetails(dateKey);
    }
  };

  const isForwardDisabled = !canStepForward(activeDateKey, actualTodayKey);

  const handleStepDate = (deltaDays: number) => {
    const nextKey = stepSelectedDateKey(activeDateKey, deltaDays, actualTodayKey);
    if (nextKey === activeDateKey) return;
    setSelectedDateKey(nextKey === actualTodayKey ? null : nextKey);
  };

  const handleResetToToday = () => {
    setSelectedDateKey(null);
  };

  const resolvedHijriOffset = hijriOffset ?? settings?.hijriOffset ?? 0;

  const activeKhatma = useMemo(
    () => khatmat?.find((k) => k.status === 'active') ?? null,
    [khatmat]
  );

  const activeKhatmaPlan = useMemo(() => {
    if (!activeKhatma) return null;
    const start = new Date(activeKhatma.startDate);
    const refDay = new Date(actualTodayDate);
    start.setHours(0, 0, 0, 0);
    refDay.setHours(0, 0, 0, 0);
    const diffDays = Number.isNaN(start.getTime())
      ? 0
      : Math.max(0, Math.floor((refDay.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
    return AdaptiveKhatmaCalculator.calculatePlan({
      totalPages: activeKhatma.totalPages,
      startPage: 1,
      currentPage: activeKhatma.currentPage,
      targetDays: activeKhatma.durationDays,
      daysPassed: diffDays,
    });
  }, [activeKhatma, actualTodayDate]);

  const board = useMemo(
    () =>
      calculateWeeklyHabitProgress({
        prayerLogs,
        fastingLogs,
        dhikrLogs,
        quranSessions,
        voluntaryPrayerLogs,
        quranDailyTarget: activeKhatmaPlan?.recommendedPagesPerDay,
        hijriOffset: resolvedHijriOffset,
        referenceDate: effectiveReferenceDate,
      }),
    [
      prayerLogs,
      fastingLogs,
      dhikrLogs,
      quranSessions,
      voluntaryPrayerLogs,
      activeKhatmaPlan?.recommendedPagesPerDay,
      resolvedHijriOffset,
      effectiveReferenceDate,
    ]
  );

  const actualPrayerStreak = useMemo(
    () => calculateStreaks(prayerLogs || {}, actualTodayDate).current,
    [prayerLogs, actualTodayDate]
  );

  const resolvedPrayerTimes = useMemo<PrayerTimes | undefined>(() => {
    if (prayerTimes) return prayerTimes;
    if (
      settings &&
      typeof settings.latitude === 'number' &&
      Number.isFinite(settings.latitude) &&
      typeof settings.longitude === 'number' &&
      Number.isFinite(settings.longitude)
    ) {
      const tzOffset = getTimezoneOffsetForLocation(actualNow, settings.timezoneId);
      return calculatePrayerTimes(
        actualNow,
        settings.latitude,
        settings.longitude,
        tzOffset,
        settings.calcMethod,
        settings.madhab,
        settings.prayerOffsets || {}
      );
    }
    return undefined;
  }, [
    prayerTimes,
    settings?.latitude,
    settings?.longitude,
    settings?.timezoneId,
    settings?.calcMethod,
    settings?.madhab,
    settings?.prayerOffsets,
    actualTodayKey,
  ]);

  const currentHour = actualNow.getHours();
  const currentMinute = actualNow.getMinutes();
  const currentMinuteKey = `${actualTodayKey}:${currentHour}:${currentMinute}`;

  const prohibitedResult = useMemo(() => {
    if (!isSelectedRealToday || !resolvedPrayerTimes) {
      return { windows: [], activeWindow: null };
    }
    const minuteEvalDate = getDateFromPrayerDay(actualTodayKey);
    minuteEvalDate.setHours(currentHour, currentMinute, 0, 0);
    return getProhibitedPrayerWindows(resolvedPrayerTimes, minuteEvalDate);
  }, [
    isSelectedRealToday,
    resolvedPrayerTimes?.Sunrise,
    resolvedPrayerTimes?.Dhuhr,
    resolvedPrayerTimes?.Asr,
    resolvedPrayerTimes?.Maghrib,
    currentMinuteKey,
  ]);

  const activeProhibitedWindow = prohibitedResult.activeWindow;
  const isSunnahProhibited = isSelectedRealToday && activeProhibitedWindow !== null;

  const isDark =
    appStyle !== undefined
      ? appStyle === 'glass-dark'
      : settings?.theme === 'dark' ||
        ((!settings?.theme || settings?.theme === 'system') &&
          typeof window !== 'undefined' &&
          window.matchMedia('(prefers-color-scheme: dark)').matches);

  const palette = buildPalette(isDark);
  const weekRangeLabel = formatWeekDateRange(board.weekStartKey, board.weekEndKey);
  const weekStartYear = getDateFromPrayerDay(board.weekStartKey).getFullYear();
  const weekHeaderLabel =
    weekStartYear !== actualNow.getFullYear()
      ? `${weekRangeLabel} ${toArabicNumbers(weekStartYear)}`
      : weekRangeLabel;

  const selectedDayIndex = board.days.findIndex((d) => d.dateKey === activeDateKey);
  const selectedDayMeta = selectedDayIndex >= 0 ? board.days[selectedDayIndex] : undefined;
  const selectedSnapshot: DayHabitSnapshot | undefined = selectedDayMeta?.habits;
  const selectedNextDay =
    selectedDayIndex >= 0 && selectedDayIndex + 1 < board.days.length
      ? board.days[selectedDayIndex + 1]
      : undefined;
  const selectedDateObj = getDateFromPrayerDay(activeDateKey);
  const selectedDateBadge = isSelectedRealToday
    ? weekRangeLabel
    : `${selectedDayMeta?.fullLabel ?? ''} ${toArabicNumbers(
        selectedDateObj.getDate()
      )} ${getArabicMonthNameGregorian(selectedDateObj)}`.trim();

  const heroTitle =
    actualPrayerStreak >= 1
      ? `سلسلة ${formatArabicDayCount(actualPrayerStreak)}`
      : 'الصلوات الخمس';

  let heroSubtitle = 'تابع صلواتك الخمس هذا الأسبوع';
  if (selectedSnapshot) {
    const { performedCount, effectiveTarget, isExcusedDay, isComplete } =
      selectedSnapshot.salah;
    if (isExcusedDay) {
      heroSubtitle = isSelectedRealToday
        ? 'اليوم مسجّل بعذر شرعي — حفظ الله قلبك'
        : 'يوم مسجّل بعذر شرعي — حفظ الله قلبك';
    } else if (isSelectedFuture && performedCount === 0) {
      heroSubtitle = 'يوم قادم — للعرض فقط';
    } else if (isComplete) {
      if (isSelectedRealToday) {
        heroSubtitle =
          actualPrayerStreak >= 1
            ? 'أتممت صلوات اليوم وحافظت على سلسلتك'
            : 'أتممت صلواتك المكتوبة اليوم';
      } else {
        heroSubtitle = 'أتممت الصلوات المكتوبة في هذا اليوم';
      }
    } else if (performedCount === 0) {
      if (isSelectedRealToday) {
        heroSubtitle =
          actualPrayerStreak >= 1
            ? 'سجّل صلوات اليوم لتبقى سلسلتك مستمرة'
            : 'ابدأ بأول صلاة مسجّلة اليوم';
      } else {
        heroSubtitle = 'لم تُسجّل صلوات في هذا اليوم';
      }
    } else {
      const remaining = Math.max(0, effectiveTarget - performedCount);
      heroSubtitle = isSelectedRealToday
        ? `أدّيت ${toArabicNumbers(performedCount)} من ${toArabicNumbers(
            effectiveTarget
          )} اليوم — متبقي ${formatArabicCountUnit(
            remaining,
            'صلاة',
            'صلاتين',
            'صلوات'
          )}`
        : `أدّيت ${toArabicNumbers(performedCount)} من ${toArabicNumbers(
            effectiveTarget
          )} — متبقي ${formatArabicCountUnit(
            remaining,
            'صلاة',
            'صلاتين',
            'صلوات'
          )}`;
    }
  }

  // Smart mid-window obligatory prayer reminder (only on actual today when current prayer is >50% elapsed and unlogged)
  const midWindowPrayerReminder = useMemo<{ prayer: PrayerName; label: string } | null>(() => {
    if (
      !isSelectedRealToday ||
      !resolvedPrayerTimes ||
      !selectedSnapshot ||
      selectedSnapshot.salah.isExcusedDay ||
      selectedSnapshot.salah.isComplete
    ) {
      return null;
    }
    const { current: currentPrayer } = getCurrentAndNextPrayer(resolvedPrayerTimes, actualNow);
    if (!currentPrayer || currentPrayer === 'Sunrise') return null;
    const status = prayerLogs?.[actualTodayKey]?.[currentPrayer]?.status;
    const isLogged = status === 'A' || status === 'B' || status === 'D' || status === 'E';
    if (isLogged) return null;
    const elapsedPct = getPrayerProgressPercentage(actualNow, resolvedPrayerTimes);
    if (elapsedPct < 50) return null;
    return {
      prayer: currentPrayer,
      label: `انتصف وقت ${getArabicPrayerName(currentPrayer, actualNow)} — لا تنسَ تسجيلها`,
    };
  }, [
    isSelectedRealToday,
    resolvedPrayerTimes,
    selectedSnapshot,
    actualNow,
    prayerLogs,
    actualTodayKey,
  ]);

  // Sunnah data
  const sunnahRakahs = selectedSnapshot?.sunnah.rakahs ?? 0;
  const sunnahTarget = selectedSnapshot?.sunnah.target ?? 12;
  const sunnahPct = selectedSnapshot?.sunnah.percentage ?? 0;
  let sunnahSubtitle =
    sunnahRakahs > sunnahTarget
      ? `تجاوزت الهدف (+${toArabicNumbers(sunnahRakahs - sunnahTarget)})`
      : sunnahRakahs === sunnahTarget
      ? 'أتممت السنن الراتبة'
      : sunnahRakahs > 0
      ? `متبقي ${toArabicNumbers(sunnahTarget - sunnahRakahs)} ركعة`
      : isSelectedFuture
      ? 'يوم قادم — للعرض فقط'
      : isSelectedPast
      ? 'لم تُسجّل سنن'
      : 'هدف ١٢ ركعة يومياً';

  if (isSunnahProhibited && activeProhibitedWindow) {
    sunnahSubtitle = activeProhibitedWindow.badgeText;
  }

  // Adhkar data
  const adhkarStations = selectedSnapshot?.adhkar.completedStations ?? 0;
  const adhkarTarget = selectedSnapshot?.adhkar.target ?? 7;

  const nextDueAdhkarAction = useMemo<DueAdhkarAction | null>(() => {
    if (!isSelectedRealToday) return null;
    return getNextDueAdhkarAction(
      dhikrLogs?.[actualTodayKey] || {},
      actualNow,
      resolvedPrayerTimes
    );
  }, [isSelectedRealToday, dhikrLogs, actualTodayKey, actualNow, resolvedPrayerTimes]);

  const adhkarSubtitle = isSelectedRealToday
    ? adhkarStations >= adhkarTarget
      ? 'أتممت محطات اليوم'
      : nextDueAdhkarAction === null
      ? 'أتممت أذكار الوقت'
      : 'محطات اليوم'
    : isSelectedFuture
    ? 'يوم قادم — للعرض فقط'
    : 'محطات اليوم المختار';

  // Fasting data
  const fastedWeekCount = board.days.filter((d) => d.habits.fasting.fasted).length;
  const isSelectedForbiddenFast = selectedSnapshot?.fasting.classification === 'forbidden';
  const prevDayKey = formatDateKey(subtractDays(selectedDateObj, 1));
  const nextDayKey = formatDateKey(addDays(selectedDateObj, 1));
  const fastingCaution = getFastingCautionReason(
    selectedDateObj,
    resolvedHijriOffset,
    {
      thursdayFasted: Boolean(fastingLogs?.[prevDayKey]?.fasted),
      saturdayFasted: Boolean(fastingLogs?.[nextDayKey]?.fasted),
    }
  );
  const showFastingCaution = Boolean(
    !isSelectedForbiddenFast &&
      !selectedSnapshot?.fasting.fasted &&
      fastingCaution !== null
  );
  const fastingTone: AccentTone = isSelectedForbiddenFast ? 'danger' : 'emerald';
  const fastingAccentHex = getToneHex(fastingTone, palette);
  let fastingPrimary = 'أيام الأسبوع';
  let fastingSubtitle =
    fastedWeekCount > 0
      ? `صمت ${formatArabicDayCount(fastedWeekCount)} هذا الأسبوع`
      : 'الاثنين والخميس والبيض';

  if (isSelectedForbiddenFast) {
    fastingPrimary = 'يوم لا يُصام';
    fastingSubtitle = 'أيام العيد والتشريق';
  } else if (selectedSnapshot?.fasting.fasted) {
    fastingPrimary = isSelectedRealToday ? 'صائم اليوم' : 'يوم صيام مسجّل';
    fastingSubtitle = `الإجمالي ${formatArabicDayCount(fastedWeekCount)}`;
  } else if (fastingCaution === 'day_of_doubt') {
    fastingPrimary = 'يوم الشك (٣٠ شعبان)';
    fastingSubtitle = isSelectedFuture
      ? 'يُكره التطوع فيه — للعرض فقط'
      : 'يُكره التطوع فيه إلا لعادة أو قضاء';
  } else if (fastingCaution === 'friday_single') {
    fastingPrimary = 'تنبيه: إفراد الجمعة';
    fastingSubtitle = 'يُكره إفراده؛ صُمه مع الخميس أو السبت';
  } else if (selectedSnapshot?.fasting.classification === 'ramadan') {
    fastingPrimary = 'رمضان';
    fastingSubtitle = isSelectedFuture
      ? 'شهر رمضان — للعرض فقط'
      : isSelectedPast
      ? 'لم يُسجّل صيام'
      : 'سجّل صيام اليوم';
  } else if (selectedSnapshot?.fasting.classification === 'recommended') {
    fastingPrimary = isSelectedRealToday ? 'مستحب اليوم' : 'صيام مستحب';
    fastingSubtitle = isSelectedFuture
      ? 'فرصة صيام قادمة'
      : isSelectedPast
      ? 'لم يُسجّل صيام'
      : 'فرصة صيام نافلة';
  } else if (
    isSelectedRealToday &&
    selectedNextDay &&
    (selectedNextDay.habits.fasting.classification === 'recommended' ||
      selectedNextDay.habits.fasting.classification === 'ramadan')
  ) {
    fastingPrimary = `غداً ${selectedNextDay.fullLabel}`;
    fastingSubtitle = 'يوم مستحب لصيام النافلة';
  } else if (isSelectedFuture) {
    fastingPrimary = 'يوم قادم';
    fastingSubtitle = 'للعرض فقط';
  }

  // Quran data
  const quranPages = selectedSnapshot?.quran.pages ?? 0;
  const quranTarget =
    selectedSnapshot?.quran.target ??
    (activeKhatmaPlan?.recommendedPagesPerDay ?? 4);
  const quranPerPrayer = activeKhatmaPlan
    ? Math.max(1, Math.ceil(quranTarget / 5))
    : null;
  const activeKhatmaTotalPages = activeKhatma
    ? Math.max(1, activeKhatma.totalPages || 604)
    : 604;
  const activeKhatmaCurrentPage =
    activeKhatma !== null
      ? Math.min(
          activeKhatmaTotalPages,
          Math.max(0, Math.floor(activeKhatma.currentPage || 0))
        )
      : null;
  const activeKhatmaPct =
    activeKhatma && activeKhatmaCurrentPage !== null
      ? Math.min(
          100,
          Math.round((activeKhatmaCurrentPage / activeKhatmaTotalPages) * 100)
        )
      : null;
  const activeKhatmaPosition =
    activeKhatma && activeKhatmaCurrentPage !== null
      ? getQuranPagePosition(activeKhatmaCurrentPage, activeKhatmaTotalPages)
      : null;
  const todayReadingRange = useMemo(
    () =>
      isSelectedRealToday
        ? computeTodayReadingRange(quranSessions, activeKhatma, actualTodayKey)
        : null,
    [isSelectedRealToday, quranSessions, activeKhatma, actualTodayKey]
  );
  const quranStreak = useMemo(
    () => calculateQuranStreak(quranSessions, actualTodayDate),
    [quranSessions, actualTodayDate]
  );
  const quranUnitLabel =
    quranTarget >= 3 && quranTarget <= 10 ? 'صفحات' : 'صفحة';
  const quranSubtitle =
    quranPages > quranTarget
      ? `تجاوزت وردك (+${toArabicNumbers(quranPages - quranTarget)})`
      : quranPages === quranTarget
      ? isSelectedRealToday
        ? 'أتممت ورد اليوم'
        : 'أتممت الورد'
      : quranPages > 0
      ? `متبقي ${toArabicNumbers(quranTarget - quranPages)} للورد`
      : isSelectedFuture
      ? 'يوم قادم — للعرض فقط'
      : isSelectedPast
      ? 'لم يُسجّل ورد'
      : activeKhatmaPct !== null
      ? `الختمة ${toArabicNumbers(activeKhatmaPct)}٪`
      : 'ورد اليوم ٤ صفحات';

  const quranSlotHint = useMemo<string | null>(() => {
    if (
      !isSelectedRealToday ||
      !activeKhatma ||
      quranPerPrayer === null ||
      quranPages >= quranTarget
    ) {
      return null;
    }
    const currentPrayerName = resolvedPrayerTimes
      ? getCurrentAndNextPrayer(resolvedPrayerTimes, actualNow).current
      : undefined;
    let slotIndex = 1;
    let slotLabel = 'الفجر';
    if (currentPrayerName === 'Dhuhr') {
      slotIndex = 2;
      slotLabel = 'الظهر';
    } else if (currentPrayerName === 'Asr') {
      slotIndex = 3;
      slotLabel = 'العصر';
    } else if (currentPrayerName === 'Maghrib') {
      slotIndex = 4;
      slotLabel = 'المغرب';
    } else if (currentPrayerName === 'Isha') {
      slotIndex = 5;
      slotLabel = 'العشاء';
    } else if (!currentPrayerName) {
      const hr = actualNow.getHours();
      if (hr >= 19) {
        slotIndex = 5;
        slotLabel = 'العشاء';
      } else if (hr >= 17) {
        slotIndex = 4;
        slotLabel = 'المغرب';
      } else if (hr >= 15) {
        slotIndex = 3;
        slotLabel = 'العصر';
      } else if (hr >= 12) {
        slotIndex = 2;
        slotLabel = 'الظهر';
      }
    }
    const expectedBySlot = Math.min(quranTarget, slotIndex * quranPerPrayer);
    if (quranPages < expectedBySlot) {
      const remainingSlot = expectedBySlot - quranPages;
      const unit = remainingSlot >= 3 && remainingSlot <= 10 ? 'صفحات' : 'صفحة';
      return `ورد ${slotLabel}: متبقي ${toArabicNumbers(remainingSlot)} ${unit}`;
    }
    return `أتممت ورد ${slotLabel}`;
  }, [
    isSelectedRealToday,
    activeKhatma,
    quranPerPrayer,
    quranPages,
    quranTarget,
    resolvedPrayerTimes,
    actualNow,
  ]);

  const handleAddQuranPages = (pages: number) => {
    if (onQuickAddQuranPages) {
      onQuickAddQuranPages(pages);
    } else if (pages === 1 && onQuickAddQuranPage) {
      onQuickAddQuranPage();
    }
  };

  const renderMiniBead = (
    habit: 'sunnah' | 'adhkar' | 'fasting' | 'quran',
    day: DayHabitSnapshot,
    fullLabel: string,
    tone: AccentTone
  ) => {
    const accent = getToneHex(tone, palette);
    const isSelectedDay = day.dateKey === activeDateKey;
    const isActualFutureDay = day.dateKey > actualTodayKey;

    if (habit === 'fasting') {
      if (day.fasting.classification === 'forbidden' && !day.fasting.fasted) {
        return (
          <div
            className="w-3 h-3 rounded-full border flex items-center justify-center shrink-0"
            style={{
              backgroundColor: hexToRgba(palette.danger, isDark ? 0.16 : 0.1),
              borderColor: hexToRgba(palette.danger, isSelectedDay ? 0.9 : 0.65),
              ...(isSelectedDay
                ? {
                    outline: `1.5px solid ${hexToRgba(palette.danger, 0.9)}`,
                    outlineOffset: '1.5px',
                  }
                : {}),
            }}
            aria-label={`${fullLabel}: يوم لا يُصام`}
          >
            <X
              className="w-2.5 h-2.5 shrink-0"
              strokeWidth={2.5}
              style={{ color: palette.danger }}
              aria-hidden="true"
            />
          </div>
        );
      }
      if (day.fasting.state === 'fasted') {
        return (
          <div
            className="w-3 h-3 rounded-full border shrink-0"
            style={getMiniBeadStyle(100, isSelectedDay, tone, palette)}
            aria-label={`${fullLabel}: تم الصيام`}
          />
        );
      }
      if (
        day.fasting.state === 'waiting' ||
        (isActualFutureDay &&
          (day.fasting.classification === 'ramadan' ||
            day.fasting.classification === 'recommended'))
      ) {
        return (
          <div
            className="w-3 h-3 rounded-full border shrink-0"
            style={{
              backgroundColor: 'transparent',
              borderColor: hexToRgba(accent, isSelectedDay ? 0.9 : 0.55),
              ...(isSelectedDay
                ? {
                    outline: `1.5px solid ${hexToRgba(accent, 0.9)}`,
                    outlineOffset: '1.5px',
                  }
                : {}),
            }}
            aria-label={`${fullLabel}: صيام مستحب منتظر`}
          />
        );
      }
      if (day.fasting.state === 'missed_opportunity') {
        return (
          <div
            className="w-3 h-3 rounded-full border shrink-0"
            style={{
              backgroundColor: 'transparent',
              borderColor: isSelectedDay ? hexToRgba(accent, 0.9) : palette.mutedBorder,
              ...(isSelectedDay
                ? {
                    outline: `1.5px solid ${hexToRgba(accent, 0.9)}`,
                    outlineOffset: '1.5px',
                  }
                : {}),
            }}
            aria-label={`${fullLabel}: صيام مستحب غير مسجل`}
          />
        );
      }
      return (
        <div
          className="w-3 h-3 flex items-center justify-center shrink-0 rounded-full"
          style={
            isSelectedDay
              ? {
                  outline: `1.5px solid ${hexToRgba(accent, 0.9)}`,
                  outlineOffset: '1.5px',
                }
              : undefined
          }
          aria-label={`${fullLabel}: يوم عادي`}
        >
          <span
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{
              backgroundColor: isSelectedDay
                ? hexToRgba(accent, 0.7)
                : palette.futureDot,
            }}
          />
        </div>
      );
    }

    const percentage =
      habit === 'sunnah'
        ? day.sunnah.percentage
        : habit === 'adhkar'
        ? day.adhkar.percentage
        : day.quran.percentage;

    if (isActualFutureDay && percentage === 0) {
      return (
        <div
          className="w-3 h-3 flex items-center justify-center shrink-0 rounded-full"
          style={
            isSelectedDay
              ? {
                  outline: `1.5px solid ${hexToRgba(accent, 0.9)}`,
                  outlineOffset: '1.5px',
                }
              : undefined
          }
          aria-label={`${fullLabel}: قادم`}
        >
          <span
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{
              backgroundColor: isSelectedDay
                ? hexToRgba(accent, 0.7)
                : palette.futureDot,
            }}
          />
        </div>
      );
    }

    return (
      <div
        className="w-3 h-3 rounded-full border shrink-0"
        style={getMiniBeadStyle(percentage, isSelectedDay, tone, palette)}
        aria-label={`${fullLabel}: ${toArabicNumbers(percentage)} بالمئة`}
      />
    );
  };

  const salahSelectedCount = selectedSnapshot?.salah.performedCount ?? 0;
  const salahSelectedTarget = selectedSnapshot?.salah.effectiveTarget ?? 5;
  const salahAriaLabel = selectedSnapshot?.salah.isExcusedDay
    ? 'الصلوات: عذر شرعي'
    : `الصلوات: ${toArabicNumbers(salahSelectedCount)} من ${toArabicNumbers(
        salahSelectedTarget
      )}`;
  const sunnahAriaLabel =
    isSunnahProhibited && activeProhibitedWindow
      ? `السنن: ${activeProhibitedWindow.title}`
      : `السنن: ${toArabicNumbers(sunnahRakahs)} من ${toArabicNumbers(
          sunnahTarget
        )} ركعة`;
  const adhkarAriaLabel = `الأذكار: ${toArabicNumbers(
    adhkarStations
  )} من ${toArabicNumbers(adhkarTarget)} محطات`;
  const fastingAriaLabel = isSelectedForbiddenFast
    ? 'الصيام: يوم لا يُصام'
    : `الصيام: ${toArabicNumbers(fastedWeekCount)} من ٧ أيام`;
  const quranAriaLabel =
    isSelectedRealToday && activeKhatma && activeKhatmaCurrentPage !== null
      ? `القرآن: ${toArabicNumbers(quranPages)} من ${toArabicNumbers(
          quranTarget
        )} ${quranUnitLabel}، الصفحة ${toArabicNumbers(
          activeKhatmaCurrentPage
        )} من ${toArabicNumbers(activeKhatmaTotalPages)}`
      : `القرآن: ${toArabicNumbers(quranPages)} من ${toArabicNumbers(
          quranTarget
        )} ${quranUnitLabel}`;

  const navBtnStyle: React.CSSProperties = {
    backgroundColor: isDark ? palette.cardBg : palette.heroCardBg,
    borderColor: palette.border,
    color: palette.textPrimary,
  };

  const todayBtnStyle: React.CSSProperties = {
    backgroundColor: hexToRgba(palette.emerald, isDark ? 0.18 : 0.12),
    borderColor: hexToRgba(palette.emerald, 0.55),
    color: palette.accentText,
  };

  const sunnahTone: AccentTone = isSunnahProhibited ? 'danger' : 'amber';
  const sunnahAccentHex = getToneHex(sunnahTone, palette);

  return (
    <section dir="rtl" aria-label="هذا الأسبوع" className="w-full space-y-2.5 font-normal">
      {/* 0. Shared Week Navigator & 7-Day Selector Strip */}
      <div
        className="w-full rounded-2xl border p-2 space-y-1.5"
        style={getStripSurfaceStyle(palette)}
      >
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => handleStepDate(-7)}
              aria-label="الأسبوع السابق"
              className="min-h-11 min-w-11 w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 cursor-pointer transition-[transform,filter] duration-150 active:translate-y-px active:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
              style={navBtnStyle}
            >
              <ChevronsRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => handleStepDate(-1)}
              aria-label="اليوم السابق"
              className="min-h-11 min-w-11 w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 cursor-pointer transition-[transform,filter] duration-150 active:translate-y-px active:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
              style={navBtnStyle}
            >
              <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 min-w-0 flex-1 text-center">
            <span
              className="text-xs sm:text-sm font-semibold leading-tight tabular-nums truncate max-w-full"
              style={{ color: palette.textPrimary }}
            >
              {weekHeaderLabel}
            </span>
            {isAwayFromToday && (
              <button
                type="button"
                onClick={handleResetToToday}
                aria-label="العودة إلى اليوم"
                className="min-h-11 px-3 rounded-xl border text-xs font-semibold shrink-0 whitespace-nowrap cursor-pointer transition-[transform,filter] duration-150 active:translate-y-px active:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                style={todayBtnStyle}
              >
                اليوم
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => handleStepDate(1)}
              disabled={isForwardDisabled}
              aria-label="اليوم التالي"
              className="min-h-11 min-w-11 w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 cursor-pointer transition-[transform,filter] duration-150 active:translate-y-px active:brightness-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:active:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
              style={navBtnStyle}
            >
              <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => handleStepDate(7)}
              disabled={isForwardDisabled}
              aria-label="الأسبوع التالي"
              className="min-h-11 min-w-11 w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 cursor-pointer transition-[transform,filter] duration-150 active:translate-y-px active:brightness-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:active:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
              style={navBtnStyle}
            >
              <ChevronsLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-0 sm:gap-1" role="group" aria-label="أيام الأسبوع">
          {board.days.map((day) => {
            const isSelectedDay = day.dateKey === activeDateKey;
            const isActualTodayDay = day.dateKey === actualTodayKey;
            const isActualFutureDay = day.dateKey > actualTodayKey;
            const dayObj = getDateFromPrayerDay(day.dateKey);
            const dayNumAr = toArabicNumbers(dayObj.getDate());
            const dayMonthAr = getArabicMonthNameGregorian(dayObj);

            const dayBtnStyle: React.CSSProperties = isSelectedDay
              ? {
                  backgroundColor: palette.emerald,
                  borderColor: palette.emerald,
                  color: palette.textOnSolidEmerald,
                }
              : isActualTodayDay
              ? {
                  backgroundColor: hexToRgba(palette.emerald, isDark ? 0.14 : 0.1),
                  borderColor: hexToRgba(palette.emerald, 0.55),
                  color: palette.accentText,
                }
              : {
                  backgroundColor: 'transparent',
                  borderColor: 'transparent',
                  color: isActualFutureDay ? palette.textMuted : palette.textPrimary,
                };

            return (
              <button
                key={`strip-${day.dateKey}`}
                type="button"
                onClick={() => handleSelectDay(day.dateKey)}
                aria-pressed={isSelectedDay}
                aria-label={`${day.fullLabel} ${dayNumAr} ${dayMonthAr}${
                  isActualTodayDay ? ' (اليوم)' : ''
                }${isActualFutureDay ? ' (قادم)' : ''}`}
                className="w-full min-h-11 py-0.5 rounded-xl border flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-[transform,filter,background-color] duration-150 active:translate-y-px focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                style={dayBtnStyle}
              >
                <span
                  className={`text-xs leading-none whitespace-nowrap ${
                    isSelectedDay || isActualTodayDay ? 'font-semibold' : 'font-normal'
                  }`}
                  style={{
                    color: isSelectedDay
                      ? palette.textOnSolidEmerald
                      : isActualTodayDay
                      ? palette.accentText
                      : palette.textSecondary,
                  }}
                >
                  {day.shortLabel}
                </span>
                <span
                  className={`text-xs leading-none tabular-nums whitespace-nowrap ${
                    isSelectedDay || isActualTodayDay ? 'font-semibold' : 'font-normal'
                  }`}
                >
                  {dayNumAr}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. Hero Card: Obligatory Prayers Streak (Directional top-left Emerald wash) */}
      <CardShell
        isInteractive={isInteractive}
        hasChildButtons={Boolean(
          onOpenDayDetails ||
            (isSelectedRealToday && missingYesterdayCount > 0 && onLogYesterdayPrayers) ||
            (midWindowPrayerReminder && onLogCurrentPrayer)
        )}
        onPress={() => handleCardPress('salah')}
        ariaLabel={salahAriaLabel}
        className="w-full rounded-2xl border p-3 block"
        style={getDirectionalWashStyle('emerald', '12% 15%', palette, 'hero')}
      >
        <div className="flex items-start justify-between gap-2.5 mb-2.5">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-sm sm:text-base font-semibold leading-tight block">
                {heroTitle}
              </span>
              <span
                className="text-xs font-normal tabular-nums"
                style={{ color: palette.textMuted }}
              >
                {selectedDateBadge}
              </span>
            </div>
            <span
              className="text-xs font-normal leading-snug mt-0.5 block"
              style={{
                color:
                  isSelectedRealToday && selectedSnapshot?.salah.isComplete
                    ? palette.accentText
                    : palette.textSecondary,
              }}
            >
              {heroSubtitle}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {midWindowPrayerReminder &&
                (onLogCurrentPrayer ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onLogCurrentPrayer(midWindowPrayerReminder.prayer);
                    }}
                    className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer"
                    style={{
                      backgroundColor: hexToRgba(palette.amber, isDark ? 0.16 : 0.12),
                      borderColor: hexToRgba(palette.amber, 0.4),
                      color: isDark ? colors.dark.goldText : colors.light.goldText,
                    }}
                  >
                    <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>{midWindowPrayerReminder.label}</span>
                  </button>
                ) : (
                  <span
                    className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium"
                    style={{ color: isDark ? colors.dark.goldText : colors.light.goldText }}
                  >
                    <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>{midWindowPrayerReminder.label}</span>
                  </span>
                ))}
              {isSelectedRealToday && missingYesterdayCount > 0 && onLogYesterdayPrayers && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onLogYesterdayPrayers();
                  }}
                  className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer"
                  style={{
                    backgroundColor: hexToRgba(palette.amber, isDark ? 0.16 : 0.12),
                    borderColor: hexToRgba(palette.amber, 0.4),
                    color: isDark ? colors.dark.goldText : colors.light.goldText,
                  }}
                >
                  <span>متبقي {toArabicNumbers(missingYesterdayCount)} من الأمس — سجّلها</span>
                  <ChevronLeft className="w-3 h-3 shrink-0" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: hexToRgba(palette.emerald, isDark ? 0.16 : 0.12) }}
            >
              <RubElHizbMosqueEmblem
                className="w-6 h-6 shrink-0"
                strokeColor={palette.emerald}
              />
            </div>
            {isInteractive && (
              <ChevronLeft
                className="w-4 h-4 shrink-0"
                style={{ color: palette.textMuted }}
                aria-hidden="true"
              />
            )}
          </div>
        </div>

        {/* 7 Day Circles + Day Anchors Below */}
        <div className="grid grid-cols-7 gap-1 justify-items-center">
          {board.days.map((day) => {
            const s = day.habits.salah;
            const isSelectedDay = day.dateKey === activeDateKey;
            const isActualTodayDay = day.dateKey === actualTodayKey;
            const isActualFutureDay = day.dateKey > actualTodayKey;

            const circleNode = s.isExcusedDay ? (
              <div
                className="w-7 h-7 rounded-full border flex items-center justify-center shrink-0 select-none"
                style={{
                  backgroundColor: palette.innerBg,
                  borderColor: isSelectedDay
                    ? hexToRgba(palette.emerald, 0.9)
                    : palette.border,
                  color: palette.textSecondary,
                  ...(isSelectedDay
                    ? {
                        outline: `2px solid ${hexToRgba(palette.emerald, 0.9)}`,
                        outlineOffset: '2px',
                      }
                    : {}),
                }}
                aria-label={onOpenDayDetails ? undefined : `${day.fullLabel}: عذر شرعي`}
              >
                <Moon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
              </div>
            ) : s.isComplete ? (
              <div
                className="w-7 h-7 rounded-full border flex items-center justify-center shrink-0 select-none"
                style={getHeroCircleStyle(
                  100,
                  isSelectedDay,
                  isActualFutureDay,
                  palette
                )}
                aria-label={onOpenDayDetails ? undefined : `${day.fullLabel}: الصلوات مكتملة`}
              >
                <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} />
              </div>
            ) : (
              <div
                className="w-7 h-7 rounded-full border flex items-center justify-center shrink-0 tabular-nums select-none text-xs font-semibold leading-none"
                style={getHeroCircleStyle(
                  s.percentage,
                  isSelectedDay,
                  isActualFutureDay,
                  palette
                )}
                aria-label={
                  onOpenDayDetails
                    ? undefined
                    : `${day.fullLabel}: ${toArabicNumbers(s.performedCount)} صلوات`
                }
              >
                {s.performedCount > 0 ? toArabicNumbers(s.performedCount) : ''}
              </div>
            );

            const dayLabelNode = (
              <span
                className={`text-xs leading-none whitespace-nowrap ${
                  isSelectedDay || isActualTodayDay ? 'font-semibold' : 'font-normal'
                }`}
                style={{
                  color:
                    isSelectedDay || isActualTodayDay
                      ? palette.accentText
                      : palette.textSecondary,
                }}
              >
                {isActualTodayDay ? 'اليوم' : day.shortLabel}
              </span>
            );

            if (onOpenDayDetails) {
              return (
                <button
                  key={`hero-${day.dateKey}`}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectDay(day.dateKey);
                  }}
                  aria-label={`فتح تفاصيل ${day.fullLabel} في التقويم`}
                  className="w-full min-h-11 py-0.5 rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer transition-transform duration-150 active:scale-95 hover:bg-black/5 dark:hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
                >
                  {circleNode}
                  {dayLabelNode}
                </button>
              );
            }

            return (
              <div
                key={`hero-${day.dateKey}`}
                className="flex flex-col items-center gap-1"
              >
                {circleNode}
                {dayLabelNode}
              </div>
            );
          })}
        </div>
      </CardShell>

      {/* 2. Distinct 2x2 Bento Grid (each card with unique directional lighting & visual widget) */}
      <div className="grid grid-cols-2 gap-2.5">
        {/* Card A: Sunnah (Warm Dawn Amber wash, or Semantic Danger Red during Prohibited Prayer Window) */}
        <CardShell
          isInteractive={isInteractive}
          hasChildButtons={Boolean(
            isSelectedRealToday &&
              (isSunnahProhibited
                ? Boolean(onNavigateTab)
                : Boolean(onOpenNafilahModal))
          )}
          onPress={() => handleCardPress('sunnah')}
          ariaLabel={sunnahAriaLabel}
          className="rounded-2xl border p-2.5 flex flex-col justify-between gap-2 min-w-0 w-full"
          style={getDirectionalWashStyle(sunnahTone, '10% 95%', palette)}
        >
          <div className="flex items-start justify-between gap-1 min-w-0 w-full">
            <div className="min-w-0">
              <span className="text-sm font-semibold leading-tight block truncate">
                السنن
              </span>
              <span
                className={`text-[11px] block mt-0.5 line-clamp-2 ${
                  isSunnahProhibited ? 'font-semibold' : 'font-normal'
                }`}
                style={{
                  color: isSunnahProhibited ? palette.danger : palette.textSecondary,
                }}
              >
                {sunnahSubtitle}
              </span>
            </div>
            <div className="flex items-center gap-0.5 shrink-0">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: hexToRgba(
                    sunnahAccentHex,
                    isDark ? 0.16 : 0.12
                  ),
                }}
              >
                {isSunnahProhibited ? (
                  <TriangleAlert
                    className="w-4 h-4 shrink-0"
                    style={{ color: palette.danger }}
                    aria-hidden="true"
                  />
                ) : (
                  <SunnahShamsehEmblem
                    className="w-4 h-4 shrink-0"
                    strokeColor={palette.amber}
                  />
                )}
              </div>
              {isInteractive && (
                <ChevronLeft
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: palette.textMuted }}
                  aria-hidden="true"
                />
              )}
            </div>
          </div>

          {isSunnahProhibited && activeProhibitedWindow ? (
            <div className="space-y-1.5 min-w-0 w-full">
              <div className="space-y-0.5 min-w-0">
                <span
                  className="text-xs font-semibold leading-snug block"
                  style={{ color: palette.danger }}
                >
                  {activeProhibitedWindow.title}
                </span>
                <span
                  className="text-[11px] font-normal leading-snug block"
                  style={{ color: palette.textSecondary }}
                >
                  {activeProhibitedWindow.subtitle}
                </span>
              </div>
              <div
                className="w-full h-1.5 rounded-full overflow-hidden"
                style={{ backgroundColor: hexToRgba(palette.danger, 0.18) }}
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.min(100, Math.max(0, sunnahPct))}%`,
                    backgroundColor: palette.danger,
                  }}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-1.5 min-w-0 w-full">
              <div className="flex items-baseline gap-1 min-w-0">
                <span className="text-xl font-semibold leading-none tabular-nums">
                  {toArabicNumbers(sunnahRakahs)}
                </span>
                <span
                  className="text-[11px] font-normal tabular-nums truncate"
                  style={{ color: palette.textMuted }}
                >
                  من {toArabicNumbers(sunnahTarget)} ركعة
                </span>
              </div>

              <div
                className="w-full h-1.5 rounded-full overflow-hidden"
                style={{ backgroundColor: hexToRgba(palette.amber, 0.18) }}
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.min(100, Math.max(0, sunnahPct))}%`,
                    backgroundColor: palette.amber,
                  }}
                />
              </div>
            </div>
          )}

          {isSelectedRealToday && isSunnahProhibited ? (
            <div className="space-y-1.5 w-full">
              <div
                className="w-full py-1 px-2 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1"
                style={{
                  backgroundColor: hexToRgba(palette.danger, isDark ? 0.14 : 0.08),
                  borderColor: hexToRgba(palette.danger, 0.35),
                  color: palette.danger,
                }}
              >
                <X className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>تتوقف النافلة حتى يزول النهي</span>
              </div>
              {onNavigateTab && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (pendingQadaCount > 0) {
                      onNavigateTab('salah');
                      scheduleSalahSubtabEvent('qada');
                    } else {
                      onNavigateTab('adhkar');
                    }
                  }}
                  className="w-full py-1 px-2 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  style={{
                    backgroundColor: hexToRgba(
                      pendingQadaCount > 0 ? palette.amber : palette.blue,
                      isDark ? 0.14 : 0.09
                    ),
                    borderColor: hexToRgba(
                      pendingQadaCount > 0 ? palette.amber : palette.blue,
                      0.35
                    ),
                    color:
                      pendingQadaCount > 0
                        ? isDark
                          ? colors.dark.goldText
                          : colors.light.goldText
                        : palette.blue,
                  }}
                >
                  {pendingQadaCount > 0 ? (
                    <>
                      <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>قضاء فائتة ({toArabicNumbers(pendingQadaCount)})</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>الذكر والاستغفار</span>
                    </>
                  )}
                </button>
              )}
            </div>
          ) : (
            isSelectedRealToday &&
            onOpenNafilahModal && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenNafilahModal();
                }}
                className="w-full py-1 px-2 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                style={{
                  backgroundColor: hexToRgba(palette.amber, isDark ? 0.14 : 0.1),
                  borderColor: hexToRgba(palette.amber, 0.35),
                  color: isDark ? colors.dark.goldText : colors.light.goldText,
                }}
              >
                <Plus className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>الضحى والقيام والوتر</span>
              </button>
            )
          )}

          <div className="grid grid-cols-7 gap-1 justify-items-center pt-0.5 w-full">
            {board.days.map((day) => (
              <React.Fragment key={`sunnah-${day.dateKey}`}>
                {renderMiniBead('sunnah', day.habits, day.fullLabel, sunnahTone)}
              </React.Fragment>
            ))}
          </div>
        </CardShell>

        {/* Card B: Adhkar (Twilight Blue wash from bottom-center + Open Arc Ring like "124 of 100") */}
        <CardShell
          isInteractive={isInteractive}
          hasChildButtons={Boolean(
            isSelectedRealToday && onOpenAdhkarCategory && nextDueAdhkarAction
          )}
          onPress={() => handleCardPress('adhkar')}
          ariaLabel={adhkarAriaLabel}
          className="rounded-2xl border p-2.5 flex flex-col justify-between gap-1.5 min-w-0 w-full"
          style={getDirectionalWashStyle('blue', '50% 105%', palette)}
        >
          <div className="flex items-start justify-between gap-1 min-w-0 w-full">
            <div className="min-w-0">
              <span className="text-sm font-semibold leading-tight block truncate">
                الأذكار
              </span>
              <span
                className="text-[11px] font-normal block mt-0.5 line-clamp-2"
                style={{ color: palette.textSecondary }}
              >
                {adhkarSubtitle}
              </span>
            </div>
            <div className="flex items-center gap-0.5 shrink-0">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: hexToRgba(palette.blue, isDark ? 0.18 : 0.12),
                }}
              >
                <AdhkarTasbeehEmblem
                  className="w-4 h-4 shrink-0"
                  strokeColor={palette.blue}
                />
              </div>
              {isInteractive && (
                <ChevronLeft
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: palette.textMuted }}
                  aria-hidden="true"
                />
              )}
            </div>
          </div>

          <AdhkarArcRing
            completed={adhkarStations}
            target={adhkarTarget}
            accentColor={palette.blue}
            textPrimary={palette.textPrimary}
            textMuted={palette.textMuted}
          />

          {isSelectedRealToday && onOpenAdhkarCategory && nextDueAdhkarAction && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenAdhkarCategory(
                  nextDueAdhkarAction.id,
                  nextDueAdhkarAction.prayerKey
                );
              }}
              className="w-full py-1 px-2 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
              style={{
                backgroundColor: hexToRgba(palette.blue, isDark ? 0.14 : 0.1),
                borderColor: hexToRgba(palette.blue, 0.35),
                color: palette.blue,
              }}
            >
              <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span className="truncate">{nextDueAdhkarAction.label}</span>
            </button>
          )}

          <div className="grid grid-cols-7 gap-1 justify-items-center pt-0.5 w-full">
            {board.days.map((day) => (
              <React.Fragment key={`adhkar-${day.dateKey}`}>
                {renderMiniBead('adhkar', day.habits, day.fullLabel, 'blue')}
              </React.Fragment>
            ))}
          </div>
        </CardShell>

        {/* Card C: Fasting (Deep Emerald wash, or Semantic Danger Red on Forbidden Fasting Days) */}
        <CardShell
          isInteractive={isInteractive}
          hasChildButtons={Boolean(
            isSelectedRealToday && !isSelectedForbiddenFast && onToggleTodayFasting
          )}
          onPress={() => handleCardPress('fasting')}
          ariaLabel={fastingAriaLabel}
          className="rounded-2xl border p-2.5 flex flex-col justify-between gap-2 min-w-0 w-full"
          style={getDirectionalWashStyle(fastingTone, '90% 10%', palette)}
        >
          <div className="flex items-start justify-between gap-1 min-w-0 w-full">
            <div className="min-w-0">
              <span className="text-sm font-semibold leading-tight block truncate">
                الصيام
              </span>
              <span
                className="text-[11px] font-normal tabular-nums block mt-0.5"
                style={{
                  color: isSelectedForbiddenFast ? palette.danger : palette.textMuted,
                }}
              >
                {fastedWeekCount > 0
                  ? `${toArabicNumbers(fastedWeekCount)} من ٧`
                  : 'أسبوعي'}
              </span>
            </div>
            <div className="flex items-center gap-0.5 shrink-0">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: hexToRgba(
                    fastingAccentHex,
                    isDark ? 0.16 : 0.12
                  ),
                }}
              >
                {isSelectedForbiddenFast ? (
                  <TriangleAlert
                    className="w-4 h-4 shrink-0"
                    style={{ color: palette.danger }}
                    aria-hidden="true"
                  />
                ) : (
                  <FastingCrescentEmblem
                    className="w-4 h-4 shrink-0"
                    strokeColor={palette.emerald}
                  />
                )}
              </div>
              {isInteractive && (
                <ChevronLeft
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: palette.textMuted }}
                  aria-hidden="true"
                />
              )}
            </div>
          </div>

          <div className="min-w-0 w-full">
            <span
              className="text-sm font-semibold leading-tight line-clamp-2 block"
              style={
                isSelectedForbiddenFast
                  ? { color: palette.danger }
                  : showFastingCaution
                  ? { color: isDark ? colors.dark.goldText : colors.light.goldText }
                  : undefined
              }
            >
              {fastingPrimary}
            </span>
            <span
              className="text-[11px] font-normal leading-snug mt-0.5 line-clamp-2 block"
              style={{ color: palette.textSecondary }}
            >
              {fastingSubtitle}
            </span>
          </div>

          {isSelectedRealToday && isSelectedForbiddenFast ? (
            <div
              className="w-full py-1 px-2 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1"
              style={{
                backgroundColor: hexToRgba(palette.danger, isDark ? 0.14 : 0.08),
                borderColor: hexToRgba(palette.danger, 0.35),
                color: palette.danger,
              }}
            >
              <X className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>التسجيل غير متاح شرعاً</span>
            </div>
          ) : (
            isSelectedRealToday &&
            onToggleTodayFasting && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleTodayFasting();
                }}
                aria-pressed={Boolean(isTodayFasted)}
                className="w-full py-1 px-2 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                style={
                  isTodayFasted
                    ? {
                        backgroundColor: palette.emerald,
                        borderColor: palette.emerald,
                        color: palette.textOnSolidEmerald,
                      }
                    : {
                        backgroundColor: hexToRgba(palette.emerald, isDark ? 0.14 : 0.1),
                        borderColor: hexToRgba(palette.emerald, 0.38),
                        color: palette.accentText,
                      }
                }
              >
                {isTodayFasted ? (
                  <>
                    <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>صائم اليوم</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>سجّل صيام اليوم</span>
                  </>
                )}
              </button>
            )
          )}

          <div className="grid grid-cols-7 gap-1 justify-items-center pt-0.5 w-full">
            {board.days.map((day) => (
              <React.Fragment key={`fasting-${day.dateKey}`}>
                {renderMiniBead('fasting', day.habits, day.fullLabel, fastingTone)}
              </React.Fragment>
            ))}
          </div>
        </CardShell>

        {/* Card D: Quran (Warm Amber wash from bottom-right + Milestone Node Track) */}
        <CardShell
          isInteractive={isInteractive}
          hasChildButtons={Boolean(
            isSelectedRealToday &&
              (onQuickAddQuranPages ||
                onQuickAddQuranPage ||
                onEditQuranPage ||
                (onUndoLastQuranAdd && lastQuranAddedPages && lastQuranAddedPages > 0))
          )}
          onPress={() => handleCardPress('quran')}
          ariaLabel={quranAriaLabel}
          className="rounded-2xl border p-2.5 flex flex-col justify-between gap-2 min-w-0 w-full"
          style={getDirectionalWashStyle('amber', '90% 90%', palette)}
        >
          <div className="flex items-start justify-between gap-1 min-w-0 w-full">
            <div className="min-w-0">
              <span className="text-sm font-semibold leading-tight block truncate">
                القرآن
              </span>
              <span
                className="text-[11px] font-normal block mt-0.5 line-clamp-2"
                style={{ color: palette.textSecondary }}
              >
                {quranSubtitle}
              </span>
            </div>
            <div className="flex items-center gap-0.5 shrink-0">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: hexToRgba(palette.amber, isDark ? 0.16 : 0.12),
                }}
              >
                <QuranRehalEmblem
                  className="w-4 h-4 shrink-0"
                  strokeColor={palette.amber}
                />
              </div>
              {isInteractive && (
                <ChevronLeft
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: palette.textMuted }}
                  aria-hidden="true"
                />
              )}
            </div>
          </div>

          <div className="space-y-1.5 min-w-0 w-full">
            <div className="flex items-baseline justify-between gap-1 min-w-0">
              <div className="flex items-baseline gap-1 min-w-0">
                <span className="text-xl font-semibold leading-none tabular-nums">
                  {toArabicNumbers(quranPages)}
                </span>
                <span
                  className="text-[11px] font-normal tabular-nums truncate"
                  style={{ color: palette.textMuted }}
                >
                  من {toArabicNumbers(quranTarget)} {quranUnitLabel}
                </span>
              </div>
              {quranPerPrayer !== null && isSelectedRealToday && (
                <span
                  className="text-[10px] font-medium tabular-nums shrink-0"
                  style={{ color: palette.textSecondary }}
                >
                  {toArabicNumbers(quranPerPrayer)}/صلاة
                </span>
              )}
            </div>

            {/* Milestone Node Track (5 prayer milestones ف/ظ/ع/م/ش when Khatma is active, or 4 default page nodes) */}
            <div className="relative flex items-center justify-between py-0.5">
              <div
                aria-hidden="true"
                className="absolute inset-x-1 h-px"
                style={{ backgroundColor: hexToRgba(palette.amber, 0.28) }}
              />
              {(quranPerPrayer !== null ? [1, 2, 3, 4, 5] : [1, 2, 3, 4]).map((step, idx, arr) => {
                const threshold = Math.min(
                  quranTarget,
                  Math.ceil((quranTarget * step) / arr.length)
                );
                const reached = quranPages >= threshold;
                if (quranPerPrayer !== null) {
                  const shortLabel = QURAN_PRAYER_SHORT_LABELS[idx];
                  const fullLabel = QURAN_PRAYER_FULL_NAMES[idx];
                  return (
                    <span
                      key={`q-step-${step}`}
                      title={`ورد ${fullLabel}: ${reached ? 'مكتمل' : 'متبقي'}`}
                      aria-label={`ورد ${fullLabel}: ${reached ? 'مكتمل' : 'متبقي'}`}
                      className="relative z-10 w-5 h-5 rounded-full border flex items-center justify-center text-[9px] font-bold leading-none shrink-0 select-none transition-colors"
                      style={{
                        backgroundColor: reached ? palette.amber : palette.elevatedCardBg,
                        borderColor: reached
                          ? palette.amber
                          : hexToRgba(palette.amber, 0.45),
                        color: reached
                          ? palette.textOnSolidEmerald
                          : palette.textSecondary,
                      }}
                    >
                      {shortLabel}
                    </span>
                  );
                }
                return (
                  <span
                    key={`q-step-${step}`}
                    className="relative z-10 w-2 h-2 rounded-full border shrink-0"
                    style={{
                      backgroundColor: reached ? palette.amber : palette.elevatedCardBg,
                      borderColor: reached
                        ? palette.amber
                        : hexToRgba(palette.amber, 0.45),
                    }}
                  />
                );
              })}
            </div>
            {isSelectedRealToday && activeKhatma && activeKhatmaCurrentPage !== null && (
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center justify-between gap-1 text-[11px] font-semibold tabular-nums min-w-0">
                  {onEditQuranPage ? (
                    <button
                      type="button"
                      data-testid="quran-current-page"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditQuranPage(activeKhatmaCurrentPage);
                      }}
                      title="اضغط لتعديل رقم الصفحة أو اختيار السورة والجزء"
                      className="truncate text-right bg-transparent border-0 p-0 cursor-pointer hover:underline focus-visible:outline focus-visible:outline-1 focus-visible:outline-current rounded-sm"
                      style={{ color: isDark ? colors.dark.goldText : colors.light.goldText }}
                    >
                      الصفحة {toArabicNumbers(activeKhatmaCurrentPage)} من {toArabicNumbers(activeKhatmaTotalPages)}
                    </button>
                  ) : (
                    <span
                      data-testid="quran-current-page"
                      className="truncate"
                      style={{ color: isDark ? colors.dark.goldText : colors.light.goldText }}
                    >
                      الصفحة {toArabicNumbers(activeKhatmaCurrentPage)} من {toArabicNumbers(activeKhatmaTotalPages)}
                    </span>
                  )}
                  {activeKhatmaPct !== null && quranPages > 0 && (
                    <span
                      className="text-[10px] font-medium shrink-0"
                      style={{ color: palette.textMuted }}
                    >
                      {toArabicNumbers(activeKhatmaPct)}٪
                    </span>
                  )}
                </div>
                {activeKhatmaPosition && (
                  <div
                    className="flex items-center justify-between gap-1 text-[10px] font-medium min-w-0"
                    style={{ color: palette.textSecondary }}
                  >
                    <span className="truncate">{activeKhatmaPosition.shortMetaLabel}</span>
                    {todayReadingRange && (
                      <span
                        data-testid="quran-today-range"
                        className="shrink-0 tabular-nums"
                        style={{ color: palette.textMuted }}
                      >
                        {todayReadingRange.compactLabel}
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}
            {isSelectedRealToday && quranStreak.currentStreak > 0 && (
              <span
                data-testid="quran-streak-badge"
                className="text-[10px] font-medium block truncate tabular-nums"
                style={{ color: palette.accentText }}
              >
                {quranStreak.label}
              </span>
            )}
            {quranSlotHint && (
              <span
                className="text-[10px] font-medium block truncate"
                style={{ color: isDark ? colors.dark.goldText : colors.light.goldText }}
              >
                {quranSlotHint}
              </span>
            )}
          </div>

          {isSelectedRealToday && onUndoLastQuranAdd && lastQuranAddedPages && lastQuranAddedPages > 0 && (
            <button
              type="button"
              data-testid="quran-undo-btn"
              onClick={(e) => {
                e.stopPropagation();
                onUndoLastQuranAdd();
              }}
              className="w-full py-1 px-2 rounded-lg border text-[10px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
              style={{
                backgroundColor: hexToRgba(palette.danger, isDark ? 0.14 : 0.08),
                borderColor: hexToRgba(palette.danger, 0.35),
                color: palette.danger,
              }}
            >
              <Undo2 className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>تراجع عن آخر إضافة (+{toArabicNumbers(lastQuranAddedPages)})</span>
            </button>
          )}

          {isSelectedRealToday && (onQuickAddQuranPages || onQuickAddQuranPage) && (
            activeKhatma && quranPerPrayer !== null && onQuickAddQuranPages ? (
              <div className="flex items-center gap-1.5 w-full">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAddQuranPages(quranPerPrayer);
                  }}
                  className="flex-1 min-w-0 py-1 px-2 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  style={{
                    backgroundColor: hexToRgba(palette.amber, isDark ? 0.14 : 0.1),
                    borderColor: hexToRgba(palette.amber, 0.35),
                    color: isDark ? colors.dark.goldText : colors.light.goldText,
                  }}
                >
                  <Plus className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    ورد صلاة (+{toArabicNumbers(quranPerPrayer)})
                  </span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAddQuranPages(1);
                  }}
                  aria-label="إضافة صفحة واحدة"
                  className="shrink-0 py-1 px-2 rounded-lg border text-[11px] font-semibold tabular-nums transition-colors cursor-pointer"
                  style={{
                    backgroundColor: hexToRgba(palette.amber, isDark ? 0.1 : 0.06),
                    borderColor: hexToRgba(palette.amber, 0.3),
                    color: isDark ? colors.dark.goldText : colors.light.goldText,
                  }}
                >
                  +{toArabicNumbers(1)}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleAddQuranPages(1);
                }}
                className="w-full py-1 px-2 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                style={{
                  backgroundColor: hexToRgba(palette.amber, isDark ? 0.14 : 0.1),
                  borderColor: hexToRgba(palette.amber, 0.35),
                  color: isDark ? colors.dark.goldText : colors.light.goldText,
                }}
              >
                <Plus className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>صفحة لورد اليوم</span>
              </button>
            )
          )}

          <div className="grid grid-cols-7 gap-1 justify-items-center pt-0.5 w-full">
            {board.days.map((day) => (
              <React.Fragment key={`quran-${day.dateKey}`}>
                {renderMiniBead('quran', day.habits, day.fullLabel, 'amber')}
              </React.Fragment>
            ))}
          </div>
        </CardShell>
      </div>
    </section>
  );
}
