/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  RotateCw,
  RotateCcw,
  Check,
  Palette,
  SlidersHorizontal,
  Pin,
  MapPin,
  Sun,
  Sunset,
  Sunrise,
  Moon,
  Sparkles,
  BookOpen,
  Undo2,
  Droplets,
  Timer,
  Calendar,
  Clock,
  Smartphone,
  VolumeX,
  Type,
  Eye,
  Settings,
  Leaf,
} from 'lucide-react';
import { toArabicNumbers } from '../../utils/hijri';
import { getMoonPhaseInfo } from '../../utils/moonPhase';
import { parseTimeToMinutes } from '../../utils/prayerCalc';
import { formatCountUpLabel, getPrayerWindowTimingInfo } from '../../utils/prayerWindowTiming';
import type { AppSettings, FastingLog, PrayerName, PrayerTimes, QuranKhatma } from '../../types';
import { updateNativeWidgetData, type NativeWidgetKind } from '../../services/athanAlarmPlugin';
import { getSurahForPage } from '../../data/quranSurahPageRanges';
import type { WidgetTheme } from './WidgetControls';
import type { WallpaperOption } from './useWidgetSimulatorLogic';
import {
  resolveSeasonalWidgetMode,
  getActiveIqamaWindow,
  isPrayerTimeArrived,
  type SeasonalWidgetMode,
} from './widgetContentHelpers';
import { StandaloneMosqueWidgetPreview } from './StandaloneMosqueWidgetPreview';
import { getHemmatyLookPalette, type WidgetBackdropSceneId } from './hemmatyLookPalette';
import { RamadanCountdownWidget } from './RamadanCountdownWidget';
import { QuranWirdWidget } from './QuranWirdWidget';
import { CompactStripWidgetPreview } from './CompactStripWidgetPreview';
import { NextPrayerProgressWidgetPreview } from './NextPrayerProgressWidgetPreview';
import {
  computeNextPrayerInterval,
  getSkyPaletteForPeriod,
  PROGRESS_PERIOD_NIGHT_COLORS,
} from './nextPrayerProgressLogic';
import {
  computeRamadanProgressOverride,
  computeRealPrayerStreak,
  resolvePeriodQuranVerse,
  resolveSmartDailyAction,
  resolveSolarIsDay,
  type WidgetThemePreference,
} from './smartWidgetLogic';
import {
  getSmartNotificationsSettings,
  saveSmartNotificationsSettings,
  getReadingPortionInfo,
} from '../../domain/smartNotifications/smartNotificationService';
import type { SmartNotificationsSettings } from '../../domain/smartNotifications/smartNotificationTypes';
import ramadanNightImg from '../../assets/images/widget_ramadan_night_1797681499814.jpg';

export interface AndroidWidgetsShowcaseProps {
  currentWallpaper: WallpaperOption;
  customWallpaperUrl?: string | null;
  widgetTheme: WidgetTheme;
  setWidgetTheme: (t: WidgetTheme) => void;
  getWidgetThemeClass: (overrideTheme?: WidgetTheme) => string;
  internalTime: Date;
  prayerTimes: PrayerTimes | Record<string, string>;
  currentPrayer: string;
  nextPrayer: string;
  timeRemainingStr: string;
  getFormattedTimeRemaining: (tStr: string) => string;
  getChronometerClock: (tStr: string) => string;
  getPrayerProgressPercent: () => number;
  getArabicName: (p: string) => string;
  currentDayDigit: number;
  currentMonthName: string;
  currentYear: number;
  dayNameArabic: string;
  settings: AppSettings;
  subhaCount: number;
  setSubhaCount: React.Dispatch<React.SetStateAction<number>>;
  currentDhikrText: string;
  adhkarPeriodLabel: string;
  onCycleDhikr: () => void;
  prayedTodayMap: Record<string, boolean>;
  dailyPrayedCount: number;
  contextBadge: { text: string; isWarning: boolean } | null;
  currentObligatoryPrayer: string;
  onToggleMarkPrayed: (prayerKey?: string) => void;
  isKhushuPreviewActive: boolean;
  setIsKhushuPreviewActive: React.Dispatch<React.SetStateAction<boolean>>;
  showDate: boolean;
  showMoonPhase: boolean;
  showDhikr: boolean;
  showSubhaBtn: boolean;
  showKhushuBtn: boolean;
  showMarkPrayedBtn: boolean;
  showProgressBar: boolean;
  showDailyCompletion: boolean;
  showContextBadge: boolean;
  showLiveChronometer: boolean;
  clockStyle: 'none' | 'digital' | 'analog';
  prayerDisplay: 'none' | 'next_only' | 'all_prayers';
  onOpenStudio: (widgetKind: NativeWidgetKind) => void;
  onRequestPinWidget: (widgetKind: NativeWidgetKind) => void;
  fastingLogs?: Record<string, FastingLog>;
  setFastingLogs?: React.Dispatch<React.SetStateAction<Record<string, FastingLog>>>;
  onOpenRamadanStudio?: (params: { bg: string; offset: number }) => void;
}

const SHOWCASE_THEMES: Array<{ id: WidgetTheme; label: string; dotClass: string }> = [
  {
    id: 'auto',
    label: 'تلقائي',
    dotClass: 'bg-gradient-to-tr from-emerald-900 via-amber-400 to-sky-400 border border-amber-300',
  },
  {
    id: 'material_you',
    label: 'تدرج النظام',
    dotClass: 'bg-gradient-to-tr from-teal-400 via-emerald-400 to-sky-400 border border-teal-200',
  },
  { id: 'dark-blue', label: 'كحلي', dotClass: 'bg-sky-800' },
  { id: 'green', label: 'زمردي', dotClass: 'bg-emerald-500' },
  { id: 'gold', label: 'ذهبي', dotClass: 'bg-amber-400' },
  { id: 'onyx', label: 'داكن', dotClass: 'bg-zinc-950 border border-zinc-600' },
  { id: 'glass', label: 'بلوري', dotClass: 'bg-zinc-200 border border-zinc-400' },
];

const SEASONAL_TABS: Array<{ id: SeasonalWidgetMode | 'auto'; label: string }> = [
  { id: 'auto', label: 'تلقائي' },
  { id: 'ramadan', label: 'رمضان' },
  { id: 'friday', label: 'الجمعة' },
  { id: 'white_days', label: 'الأيام البيض' },
  { id: 'dhul_hijjah', label: 'ذو الحجة' },
];

const OBLIGATORY_KEYS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const;
const SEASONAL_ACTION_STORAGE_KEY = 'hemmaty_seasonal_widget_checks';

function getTodayDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseMinutesSimple(timeStr?: string): number | null {
  if (!timeStr || !timeStr.includes(':')) return null;
  const mins = parseTimeToMinutes(timeStr);
  return Number.isFinite(mins) ? mins : null;
}

function formatMinutesRemaining(diffMinutes: number): string {
  const safe = Math.max(0, Math.round(diffMinutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h === 0) return `${toArabicNumbers(m)} د`;
  return `${toArabicNumbers(h)} س ${toArabicNumbers(m)} د`;
}

function getPrayerIcon(pKey: string) {
  switch (pKey) {
    case 'Fajr':
      return Moon;
    case 'Sunrise':
      return Sunrise;
    case 'Dhuhr':
    case 'Asr':
      return Sun;
    case 'Maghrib':
      return Sunset;
    default:
      return Moon;
  }
}

interface UndoNotice {
  message: string;
  onUndo?: () => void;
  variant?: 'undo' | 'info';
}

interface TimeOfDayVisuals {
  label: string;
  cardBg: string;
  fadeFromColor: string;
  fadeViaColor: string;
  ambientGlow: string;
  borderColor: string;
  accentText: string;
  useCustomBg: boolean;
}

function getTimeOfDayVisuals(date: Date, theme: WidgetTheme): TimeOfDayVisuals {
  if (theme === 'material_you') {
    return {
      label: 'تدرج النظام',
      cardBg: 'linear-gradient(135deg, #0d4b4a 0%, #0b3340 55%, #071e2b 100%)',
      fadeFromColor: 'rgba(11, 51, 64, 0.94)',
      fadeViaColor: 'rgba(11, 51, 64, 0.44)',
      ambientGlow: 'radial-gradient(circle at 26% 34%, rgba(45, 212, 191, 0.24), transparent 62%)',
      borderColor: 'border-teal-300/40',
      accentText: 'text-teal-200',
      useCustomBg: false,
    };
  }
  if (theme === 'glass') {
    return {
      label: 'بلوري',
      cardBg: 'linear-gradient(135deg, rgba(255,255,255,0.20) 0%, rgba(15,23,42,0.52) 100%)',
      fadeFromColor: 'rgba(15, 23, 42, 0.72)',
      fadeViaColor: 'rgba(15, 23, 42, 0.34)',
      ambientGlow: 'radial-gradient(circle at 22% 28%, rgba(255, 255, 255, 0.18), transparent 60%)',
      borderColor: 'border-white/30',
      accentText: 'text-amber-200',
      useCustomBg: false,
    };
  }
  if (theme === 'green') {
    return {
      label: 'زمردي',
      cardBg: 'linear-gradient(135deg, #064e44 0%, #06322d 55%, #041d1c 100%)',
      fadeFromColor: 'rgba(6, 50, 45, 0.96)',
      fadeViaColor: 'rgba(6, 50, 45, 0.48)',
      ambientGlow: 'radial-gradient(circle at 28% 35%, rgba(52, 211, 153, 0.24), transparent 62%)',
      borderColor: 'border-emerald-300/40',
      accentText: 'text-amber-300',
      useCustomBg: true,
    };
  }
  if (theme === 'gold') {
    return {
      label: 'ذهبي',
      cardBg: 'linear-gradient(135deg, #332714 0%, #1f1911 56%, #13100b 100%)',
      fadeFromColor: 'rgba(31, 25, 17, 0.96)',
      fadeViaColor: 'rgba(31, 25, 17, 0.48)',
      ambientGlow: 'radial-gradient(circle at 26% 35%, rgba(234, 191, 85, 0.28), transparent 62%)',
      borderColor: 'border-amber-300/45',
      accentText: 'text-amber-200',
      useCustomBg: true,
    };
  }
  if (theme === 'onyx') {
    return {
      label: 'داكن',
      cardBg: 'linear-gradient(135deg, #1b242f 0%, #0e141c 56%, #070a0f 100%)',
      fadeFromColor: 'rgba(14, 20, 28, 0.96)',
      fadeViaColor: 'rgba(14, 20, 28, 0.48)',
      ambientGlow: 'radial-gradient(circle at 28% 35%, rgba(184, 197, 201, 0.16), transparent 62%)',
      borderColor: 'border-slate-400/35',
      accentText: 'text-amber-200',
      useCustomBg: true,
    };
  }
  if (theme === 'dark-blue') {
    return {
      label: 'كحلي',
      cardBg: 'linear-gradient(135deg, #12314d 0%, #081c2f 56%, #05111e 100%)',
      fadeFromColor: 'rgba(8, 28, 47, 0.96)',
      fadeViaColor: 'rgba(8, 28, 47, 0.46)',
      ambientGlow: 'radial-gradient(circle at 26% 34%, rgba(234, 191, 85, 0.22), transparent 62%)',
      borderColor: 'border-amber-300/35',
      accentText: 'text-amber-300',
      useCustomBg: true,
    };
  }

  const h = date.getHours();
  const isFriday = date.getDay() === 5;
  if (isFriday && h >= 6 && h <= 17) {
    return {
      label: 'أجواء الجمعة',
      cardBg: 'linear-gradient(135deg, #0d5944 0%, #093b35 56%, #05201f 100%)',
      fadeFromColor: 'rgba(9, 59, 53, 0.95)',
      fadeViaColor: 'rgba(9, 59, 53, 0.42)',
      ambientGlow: 'radial-gradient(circle at 25% 32%, rgba(234, 191, 85, 0.28), transparent 64%)',
      borderColor: 'border-amber-300/45',
      accentText: 'text-amber-200',
      useCustomBg: true,
    };
  }
  if (h >= 4 && h <= 6) {
    return {
      label: 'إشراقة الفجر',
      cardBg: 'linear-gradient(135deg, #272b5e 0%, #141a3c 55%, #2a1a32 100%)',
      fadeFromColor: 'rgba(20, 26, 60, 0.95)',
      fadeViaColor: 'rgba(20, 26, 60, 0.42)',
      ambientGlow: 'radial-gradient(circle at 26% 36%, rgba(244, 180, 118, 0.26), transparent 64%)',
      borderColor: 'border-amber-200/40',
      accentText: 'text-amber-200',
      useCustomBg: true,
    };
  }
  if (h >= 16 && h <= 18) {
    return {
      label: 'دفء الغروب',
      cardBg: 'linear-gradient(135deg, #4f2a15 0%, #2a1824 55%, #0c172b 100%)',
      fadeFromColor: 'rgba(42, 24, 36, 0.95)',
      fadeViaColor: 'rgba(42, 24, 36, 0.42)',
      ambientGlow: 'radial-gradient(circle at 24% 35%, rgba(245, 179, 66, 0.34), transparent 64%)',
      borderColor: 'border-amber-300/50',
      accentText: 'text-amber-200',
      useCustomBg: true,
    };
  }
  if (h >= 7 && h <= 15) {
    return {
      label: 'صفاء النهار',
      cardBg: 'linear-gradient(135deg, #16596b 0%, #0d3a49 55%, #072230 100%)',
      fadeFromColor: 'rgba(13, 58, 73, 0.95)',
      fadeViaColor: 'rgba(13, 58, 73, 0.40)',
      ambientGlow: 'radial-gradient(circle at 26% 34%, rgba(125, 211, 252, 0.22), transparent 64%)',
      borderColor: 'border-sky-200/35',
      accentText: 'text-amber-200',
      useCustomBg: true,
    };
  }
  return {
    label: 'سكينة الليل',
    cardBg: 'linear-gradient(135deg, #102a46 0%, #07192b 56%, #040d18 100%)',
    fadeFromColor: 'rgba(7, 25, 43, 0.96)',
    fadeViaColor: 'rgba(7, 25, 43, 0.44)',
    ambientGlow: 'radial-gradient(circle at 24% 34%, rgba(234, 191, 85, 0.26), transparent 64%)',
    borderColor: 'border-amber-300/40',
    accentText: 'text-amber-300',
    useCustomBg: true,
  };
}

function getSeasonalVisuals(mode: SeasonalWidgetMode): {
  overlay: string;
  border: string;
  glow: string;
} {
  switch (mode) {
    case 'ramadan':
      return {
        overlay: 'linear-gradient(135deg, rgba(16, 20, 52, 0.88) 0%, rgba(44, 24, 18, 0.72) 55%, rgba(8, 16, 32, 0.88) 100%)',
        border: 'border-amber-300/50',
        glow: 'radial-gradient(circle at 18% 25%, rgba(245, 191, 85, 0.30), transparent 58%)',
      };
    case 'friday':
      return {
        overlay: 'linear-gradient(135deg, rgba(6, 56, 44, 0.88) 0%, rgba(8, 42, 38, 0.72) 55%, rgba(4, 24, 22, 0.90) 100%)',
        border: 'border-emerald-300/45',
        glow: 'radial-gradient(circle at 20% 28%, rgba(52, 211, 153, 0.26), transparent 58%)',
      };
    case 'white_days':
      return {
        overlay: 'linear-gradient(135deg, rgba(14, 38, 56, 0.88) 0%, rgba(18, 50, 68, 0.70) 55%, rgba(7, 22, 34, 0.90) 100%)',
        border: 'border-sky-200/45',
        glow: 'radial-gradient(circle at 18% 24%, rgba(226, 232, 240, 0.24), transparent 58%)',
      };
    case 'dhul_hijjah':
    default:
      return {
        overlay: 'linear-gradient(135deg, rgba(58, 36, 14, 0.88) 0%, rgba(36, 28, 18, 0.72) 55%, rgba(14, 22, 30, 0.90) 100%)',
        border: 'border-amber-200/50',
        glow: 'radial-gradient(circle at 20% 28%, rgba(251, 191, 36, 0.28), transparent 58%)',
      };
  }
}

export const AndroidWidgetsShowcase: React.FC<AndroidWidgetsShowcaseProps> = ({
  currentWallpaper,
  customWallpaperUrl,
  widgetTheme,
  setWidgetTheme,
  getWidgetThemeClass,
  internalTime,
  prayerTimes,
  nextPrayer,
  timeRemainingStr,
  getFormattedTimeRemaining,
  getChronometerClock,
  getPrayerProgressPercent,
  getArabicName,
  currentDayDigit,
  currentMonthName,
  currentYear,
  dayNameArabic,
  settings,
  subhaCount,
  setSubhaCount,
  currentDhikrText,
  adhkarPeriodLabel,
  onCycleDhikr,
  prayedTodayMap,
  dailyPrayedCount,
  contextBadge,
  currentObligatoryPrayer,
  onToggleMarkPrayed,
  isKhushuPreviewActive,
  setIsKhushuPreviewActive,
  showDate,
  showMoonPhase,
  showDhikr,
  showKhushuBtn,
  showMarkPrayedBtn,
  showProgressBar,
  showDailyCompletion,
  showContextBadge,
  showLiveChronometer,
  prayerDisplay,
  onOpenStudio,
  onRequestPinWidget,
  fastingLogs,
  setFastingLogs,
  onOpenRamadanStudio,
}) => {
  const [refreshingId, setRefreshingId] = useState<string | null>(null);
  const [tasbihRipples, setTasbihRipples] = useState<number[]>([]);
  const [ramadanImgFailed, setRamadanImgFailed] = useState(false);

  // Practical Feature #4: Transparent / adaptive wallpaper glass mode
  const [isAdaptiveGlass, setIsAdaptiveGlass] = useState(false);
  // Practical Feature #5: Preview toggle for the 15-min post-Athan Iqama window
  const [previewIqama, setPreviewIqama] = useState(false);
  // Simulator UX upgrades: realistic phone frame + accessibility font scale
  const [showPhoneFrame, setShowPhoneFrame] = useState(false);
  const [fontScale, setFontScale] = useState<1 | 1.15 | 1.3>(1);
  // Practical Feature #3: Auto / preview mode for the seasonal widget
  const [seasonalOverride, setSeasonalOverride] = useState<SeasonalWidgetMode | 'auto'>('auto');
  // Solar Auto / Day / Night + Photo/No-Photo + Occasion Scene states mirroring native widget settings
  const [mainWidgetMode, setMainWidgetMode] = useState<WidgetThemePreference>('auto');
  const [mainShowPhoto, setMainShowPhoto] = useState(true);
  const [mainSceneId, setMainSceneId] = useState<WidgetBackdropSceneId>('auto');
  const [wideBWidgetMode, setWideBWidgetMode] = useState<WidgetThemePreference>('auto');
  const [wideBShowPhoto, setWideBShowPhoto] = useState(true);
  const [wideBSceneId, setWideBSceneId] = useState<WidgetBackdropSceneId>('auto');
  // Unified global theme sync across all widgets (individual toggles remain independent overrides)
  const [globalThemeMode, setGlobalThemeMode] = useState<WidgetThemePreference | null>(null);
  const applyGlobalThemeMode = (mode: WidgetThemePreference) => {
    setGlobalThemeMode(mode);
    setMainWidgetMode(mode);
    setWideBWidgetMode(mode);
    const labelMap: Record<WidgetThemePreference, string> = {
      auto: 'تلقائي حسب الشروق والغروب',
      period: 'ألوان الأوقات',
      day: 'النهاري',
      night: 'المسائي',
    };
    showInfo(`تم توحيد مظهر جميع الويدجيت على الوضع: ${labelMap[mode]}`);
  };
  // Dhikr <-> calm period-matched Quran verse toggle
  const [dhikrContentMode, setDhikrContentMode] = useState<'dhikr' | 'verse'>('dhikr');
  const [dhikrVerseOffset, setDhikrVerseOffset] = useState(0);
  const [suggestedCity, setSuggestedCity] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const detected = window.localStorage.getItem('hemmaty_widget_detected_city')?.trim();
      return detected || null;
    } catch {
      return null;
    }
  });
  // Practical Feature #6: Instant Undo toast
  const [undoNotice, setUndoNotice] = useState<UndoNotice | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  const showUndo = (message: string, onUndo: () => void) => {
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    setUndoNotice({ message, onUndo, variant: 'undo' });
    undoTimerRef.current = window.setTimeout(() => {
      setUndoNotice(null);
      undoTimerRef.current = null;
    }, 5200);
  };

  const showInfo = (message: string) => {
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    setUndoNotice({ message, variant: 'info' });
    undoTimerRef.current = window.setTimeout(() => {
      setUndoNotice(null);
      undoTimerRef.current = null;
    }, 3400);
  };

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    };
  }, []);

  // Practical Feature #1: Live Quran Khatma Reading Portion state (synced with Smart Notifications storage)
  const [smartSettings, setSmartSettings] = useState<SmartNotificationsSettings>(() =>
    getSmartNotificationsSettings()
  );

  useEffect(() => {
    const syncHandler = (e: Event) => {
      const detail = (e as CustomEvent<SmartNotificationsSettings>).detail;
      if (detail) setSmartSettings(detail);
    };
    window.addEventListener('smart-notifications-settings-changed', syncHandler);
    return () => window.removeEventListener('smart-notifications-settings-changed', syncHandler);
  }, []);

  const readActiveKhatmaFromStorage = (): QuranKhatma | null => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem('mc_khatmat') || window.localStorage.getItem('mc_quran_khatmat');
      if (!raw) return null;
      const list = JSON.parse(raw) as QuranKhatma[];
      if (!Array.isArray(list)) return null;
      return list.find((k) => k && k.status === 'active') || null;
    } catch {
      return null;
    }
  };

  const [activeKhatma, setActiveKhatma] = useState<QuranKhatma | null>(() => readActiveKhatmaFromStorage());

  useEffect(() => {
    const syncKhatma = () => {
      const syncMatch = readActiveKhatmaFromStorage();
      if (syncMatch) {
        setActiveKhatma(syncMatch);
      } else {
        void import('../../domain/storage/StorageFacade')
          .then(({ StorageFacade }) => StorageFacade.getKhatmat<QuranKhatma[]>([]))
          .then((list) => {
            if (Array.isArray(list)) {
              setActiveKhatma(list.find((k) => k && k.status === 'active') || null);
            }
          })
          .catch(() => undefined);
      }
    };
    syncKhatma();
    window.addEventListener('storage', syncKhatma);
    return () => window.removeEventListener('storage', syncKhatma);
  }, []);

  const readingInfo = getReadingPortionInfo(smartSettings.readingPortion);
  const khatmaTotalPages = Math.max(1, activeKhatma?.totalPages || 604);
  const khatmaCurrentPage = Math.min(
    khatmaTotalPages,
    Math.max(1, activeKhatma?.currentPage || readingInfo.startPage || 1)
  );
  const khatmaDailyGoal = activeKhatma
    ? Math.max(1, Math.ceil(khatmaTotalPages / Math.max(1, activeKhatma.durationDays || 30)))
    : Math.max(1, smartSettings.readingPortion.dailyPagesGoal || 4);
  const khatmaSurahName = activeKhatma ? getSurahForPage(khatmaCurrentPage) : readingInfo.surahName;
  const khatmaPercent = Math.min(100, Math.max(1, Math.round((khatmaCurrentPage / khatmaTotalPages) * 100)));
  const remainingKhatmaPages = Math.max(0, khatmaTotalPages - khatmaCurrentPage);
  const todayKey = getTodayDateKey(internalTime);
  const isReadingDoneToday =
    smartSettings.readingPortion.completedToday &&
    smartSettings.readingPortion.lastCompletedDate === todayKey;

  const handleCompleteReadingPortion = () => {
    const prevSnapshot = smartSettings;
    const prevKhatmaRaw =
      typeof window !== 'undefined'
        ? window.localStorage.getItem('mc_khatmat') || window.localStorage.getItem('mc_quran_khatmat')
        : null;
    const prevActiveKhatma = activeKhatma;
    const goal = khatmaDailyGoal;
    const nextPage = Math.min(khatmaTotalPages, khatmaCurrentPage + goal);
    const wrappedPage = khatmaCurrentPage + goal > khatmaTotalPages ? 1 : khatmaCurrentPage + goal;

    if (activeKhatma && typeof window !== 'undefined') {
      try {
        const list = prevKhatmaRaw ? (JSON.parse(prevKhatmaRaw) as QuranKhatma[]) : [];
        if (Array.isArray(list)) {
          const updated = list.map((k) =>
            k.id === activeKhatma.id
              ? {
                  ...k,
                  currentPage: nextPage,
                  status: nextPage >= khatmaTotalPages ? ('completed' as const) : ('active' as const),
                }
              : k
          );
          window.localStorage.setItem('mc_khatmat', JSON.stringify(updated));
          void import('../../domain/storage/StorageFacade')
            .then(({ StorageFacade }) => StorageFacade.saveKhatmat(updated))
            .catch(() => undefined);
          const refreshedActive = updated.find((k) => k.id === activeKhatma.id) || null;
          setActiveKhatma(refreshedActive);
        }
      } catch {
        // Ignore storage errors
      }
    }

    const nextSettings: SmartNotificationsSettings = {
      ...prevSnapshot,
      readingPortion: {
        ...prevSnapshot.readingPortion,
        currentPage: activeKhatma ? wrappedPage : prevSnapshot.readingPortion.currentPage + goal > 604 ? 1 : prevSnapshot.readingPortion.currentPage + goal,
        completedToday: true,
        lastCompletedDate: todayKey,
        streakDays: isReadingDoneToday
          ? prevSnapshot.readingPortion.streakDays
          : (prevSnapshot.readingPortion.streakDays || 0) + 1,
      },
    };
    setSmartSettings(nextSettings);
    saveSmartNotificationsSettings(nextSettings);
    void updateNativeWidgetData(prayerTimes, settings.cityName || '');

    showUndo(`تم توثيق ورد القراءة (ص ${toArabicNumbers(khatmaCurrentPage)})`, () => {
      if (prevKhatmaRaw !== null && typeof window !== 'undefined') {
        try {
          window.localStorage.setItem('mc_khatmat', prevKhatmaRaw);
          const parsedPrev = JSON.parse(prevKhatmaRaw) as QuranKhatma[];
          if (Array.isArray(parsedPrev)) {
            void import('../../domain/storage/StorageFacade')
              .then(({ StorageFacade }) => StorageFacade.saveKhatmat(parsedPrev))
              .catch(() => undefined);
          }
          setActiveKhatma(prevActiveKhatma);
        } catch {
          // Ignore storage errors
        }
      }
      setSmartSettings(prevSnapshot);
      saveSmartNotificationsSettings(prevSnapshot);
      void updateNativeWidgetData(prayerTimes, settings.cityName || '');
    });
  };

  const handleUndoReadingPortion = () => {
    if (!isReadingDoneToday) return;
    const goal = khatmaDailyGoal;
    const prevPage = Math.max(1, khatmaCurrentPage - goal);

    if (activeKhatma && typeof window !== 'undefined') {
      try {
        const raw = window.localStorage.getItem('mc_khatmat') || window.localStorage.getItem('mc_quran_khatmat');
        const list = raw ? (JSON.parse(raw) as QuranKhatma[]) : [];
        if (Array.isArray(list)) {
          const updated = list.map((k) =>
            k.id === activeKhatma.id
              ? {
                  ...k,
                  currentPage: prevPage,
                  status: 'active' as const,
                }
              : k
          );
          window.localStorage.setItem('mc_khatmat', JSON.stringify(updated));
          void import('../../domain/storage/StorageFacade')
            .then(({ StorageFacade }) => StorageFacade.saveKhatmat(updated))
            .catch(() => undefined);
          const refreshedActive = updated.find((k) => k.id === activeKhatma.id) || null;
          setActiveKhatma(refreshedActive);
        }
      } catch {
        // Ignore storage errors
      }
    }

    const nextSettings: SmartNotificationsSettings = {
      ...smartSettings,
      readingPortion: {
        ...smartSettings.readingPortion,
        currentPage: Math.max(1, (smartSettings.readingPortion.currentPage || 1) - goal),
        completedToday: false,
        lastCompletedDate: '',
        streakDays: Math.max(0, (smartSettings.readingPortion.streakDays || 0) - 1),
      },
    };
    setSmartSettings(nextSettings);
    saveSmartNotificationsSettings(nextSettings);
    void updateNativeWidgetData(prayerTimes, settings.cityName || '');
  };

  // Seasonal checked map persisted per day & mode
  const [seasonalChecks, setSeasonalChecks] = useState<Record<string, boolean>>(() => {
    try {
      const raw = typeof window !== 'undefined' ? window.localStorage.getItem(SEASONAL_ACTION_STORAGE_KEY) : null;
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });

  const seasonalInfo = useMemo(
    () => resolveSeasonalWidgetMode(internalTime, currentDayDigit, currentMonthName, seasonalOverride),
    [internalTime, currentDayDigit, currentMonthName, seasonalOverride]
  );

  const seasonalCheckKey = `${todayKey}_${seasonalInfo.mode}`;
  const isSeasonalDone = Boolean(seasonalChecks[seasonalCheckKey]);

  const handleToggleSeasonalAction = () => {
    const prevValue = isSeasonalDone;
    const nextMap = { ...seasonalChecks, [seasonalCheckKey]: !prevValue };
    setSeasonalChecks(nextMap);
    try {
      window.localStorage.setItem(SEASONAL_ACTION_STORAGE_KEY, JSON.stringify(nextMap));
    } catch {
      // Ignore storage errors
    }
    showUndo(
      !prevValue ? `تم توثيق ${seasonalInfo.title}` : `تم إلغاء توثيق ${seasonalInfo.title}`,
      () => {
        const reverted = { ...nextMap, [seasonalCheckKey]: prevValue };
        setSeasonalChecks(reverted);
        try {
          window.localStorage.setItem(SEASONAL_ACTION_STORAGE_KEY, JSON.stringify(reverted));
        } catch {
          // Ignore storage errors
        }
      }
    );
  };

  // Wrapped prayer toggle with arrived-time guard & Undo
  const handleTogglePrayerWithUndo = (prayerKey: string) => {
    const wasPrayed = prayedTodayMap[prayerKey] === true;
    const pName = getArabicName(prayerKey);
    const hasArrived = isPrayerTimeArrived(prayerKey, prayerTimes, internalTime);

    // Block logging a prayer whose time hasn't arrived yet; always allow unmarking legacy/accidental logs.
    if (!wasPrayed && !hasArrived) {
      showInfo(`لم يدخل وقت صلاة ${pName} بعد`);
      return;
    }

    onToggleMarkPrayed(prayerKey);

    if (wasPrayed && !hasArrived) {
      showInfo(`تم إلغاء توثيق ${pName} (لم يدخل وقتها بعد)`);
      return;
    }

    showUndo(wasPrayed ? `تم إلغاء توثيق ${pName}` : `تم توثيق صلاة ${pName}`, () => {
      onToggleMarkPrayed(prayerKey);
    });
  };

  // Wrapped tasbih reset with Undo
  const handleResetTasbihWithUndo = () => {
    const previous = subhaCount;
    setSubhaCount(0);
    showUndo(`تم تصفير السبحة (${toArabicNumbers(previous)})`, () => {
      setSubhaCount(previous);
    });
  };

  const triggerRefreshSpin = (id: string) => {
    setRefreshingId(id);
    window.setTimeout(() => setRefreshingId((prev) => (prev === id ? null : prev)), 600);
  };

  const handleTasbihTap = () => {
    setSubhaCount((c) => c + 1);
    const id = Date.now() + Math.random();
    setTasbihRipples((prev) => [...prev.slice(-2), id]);
    window.setTimeout(() => {
      setTasbihRipples((prev) => prev.filter((item) => item !== id));
    }, 520);
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(20);
      } catch {
        // Ignore vibration error
      }
    }
  };

  const hour = internalTime.getHours();
  const isFriday = internalTime.getDay() === 5;
  const isDaytime = hour >= 6 && hour <= 17;
  const backdropImageSrc =
    isFriday && isDaytime
      ? '/images/friday_mosque.jpg'
      : isDaytime && (nextPrayer === 'Dhuhr' || nextPrayer === 'Asr')
      ? '/images/mosque_light.jpg'
      : '/images/mosque_dark.jpg';

  const isLightWallpaper = Boolean(currentWallpaper.isLight);
  const labelHeadingClass = isLightWallpaper ? 'text-slate-900' : 'text-white';
  const labelSubClass = isLightWallpaper ? 'text-slate-600' : 'text-white/70';
  const labelBtnClass = isLightWallpaper
    ? 'bg-slate-900/10 hover:bg-slate-900/15 border-slate-900/15 text-slate-900'
    : 'bg-white/10 hover:bg-white/20 border-white/15 text-white';
  const rowDividerClass = isLightWallpaper ? 'border-slate-900/10' : 'border-white/10';

  // Adaptive glass classes when transparent mode is enabled
  const glassSurfaceClass = isLightWallpaper
    ? 'bg-white/62 backdrop-blur-md border-slate-900/15 text-slate-900 shadow-md'
    : 'bg-black/38 backdrop-blur-md border-white/22 text-white shadow-lg';
  const glassMutedText = isLightWallpaper ? 'text-slate-700' : 'text-white/75';
  const glassAccentText = isLightWallpaper ? 'text-emerald-800' : 'text-amber-200';
  const glassDivider = isLightWallpaper ? 'bg-slate-900/15' : 'bg-white/20';

  const showBackdropPhoto = !isAdaptiveGlass && widgetTheme !== 'material_you';
  const themeCardClass = getWidgetThemeClass(widgetTheme);
  const todVisuals = useMemo(
    () => getTimeOfDayVisuals(internalTime, widgetTheme),
    [internalTime, widgetTheme]
  );
  const seasonalVisuals = useMemo(
    () => getSeasonalVisuals(seasonalInfo.mode),
    [seasonalInfo.mode]
  );
  const progressPct = getPrayerProgressPercent();
  const nextPrayerArabic = nextPrayer === 'Sunrise' ? 'الشروق' : getArabicName(nextPrayer);
  const nextPrayerTime = toArabicNumbers((prayerTimes as Record<string, string>)[nextPrayer] || '١٢:٥٤ م');
  const chronometerText = toArabicNumbers(getChronometerClock(timeRemainingStr));
  const remainingFormatted = getFormattedTimeRemaining(timeRemainingStr);
  const isCurrentPrayed = prayedTodayMap[currentObligatoryPrayer] === true;
  const isCurrentArrived = isPrayerTimeArrived(currentObligatoryPrayer, prayerTimes, internalTime);
  const currentObligatoryArabic = getArabicName(currentObligatoryPrayer);
  const cityLabel = settings.cityName && settings.cityName !== 'مواقيت الصلاة' ? settings.cityName : 'القاهرة';
  const moonIcon = getMoonPhaseInfo(currentDayDigit).icon;
  const showNextPrayerBox = prayerDisplay !== 'none';
  const showAllPrayersRow = prayerDisplay === 'all_prayers';
  const dailyBadgeLabel = `${toArabicNumbers(dailyPrayedCount)}/٥`;

  // Real Iqama detection (or calm preview when toggled)
  const detectedIqama = useMemo(
    () => getActiveIqamaWindow(prayerTimes, internalTime, 15),
    [prayerTimes, internalTime]
  );
  const activeIqama =
    detectedIqama ||
    (previewIqama
      ? {
          prayerKey: (currentObligatoryPrayer as 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha') || 'Maghrib',
          elapsedMinutes: 4,
          remainingMinutes: 11,
          progressPct: 27,
        }
      : null);

  // Circular arc metrics for the 2x2 Dial Pocket Widget
  const dialRadius = 46;
  const dialCircumference = 2 * Math.PI * dialRadius;
  const clampedDialPct = Math.min(100, Math.max(0, Math.round(activeIqama ? activeIqama.progressPct : progressPct)));
  const dialOffset = dialCircumference - (clampedDialPct / 100) * dialCircumference;
  const dialAngleRad = ((clampedDialPct / 100) * 360 - 90) * (Math.PI / 180);
  const dialKnobX = 56 + dialRadius * Math.cos(dialAngleRad);
  const dialKnobY = 56 + dialRadius * Math.sin(dialAngleRad);

  // Ramadan Suhoor/Iftar calculation
  const ramadanInfo = useMemo(() => {
    const nowMins = internalTime.getHours() * 60 + internalTime.getMinutes();
    const fajrRaw = (prayerTimes as Record<string, string>).Fajr || '04:55';
    const maghribRaw = (prayerTimes as Record<string, string>).Maghrib || '18:05';
    const fajrMins = parseMinutesSimple(fajrRaw) ?? 295;
    const maghribMins = parseMinutesSimple(maghribRaw) ?? 1085;

    const isBeforeFajr = nowMins < fajrMins;
    const isBeforeMaghrib = nowMins >= fajrMins && nowMins < maghribMins;
    const targetEvent = isBeforeMaghrib ? 'iftar' : 'suhoor';
    const diffToFajr = isBeforeFajr ? fajrMins - nowMins : 1440 - nowMins + fajrMins;
    const diffToMaghrib = nowMins < maghribMins ? maghribMins - nowMins : 1440 - nowMins + maghribMins;

    return {
      fajrFormatted: toArabicNumbers(fajrRaw),
      maghribFormatted: toArabicNumbers(maghribRaw),
      targetEvent,
      suhoorRemaining: formatMinutesRemaining(diffToFajr),
      iftarRemaining: formatMinutesRemaining(diffToMaghrib),
    };
  }, [internalTime, prayerTimes]);

  return (
    <div className="p-4 sm:p-5 space-y-4" dir="rtl">
      {/* Compact Header & Controls */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="text-right">
            <h4 className="text-sm font-extrabold text-text-primary flex items-center gap-1.5">
              <Palette className="w-4 h-4 text-accent-text shrink-0" aria-hidden="true" />
              <span>معرض الويدجيتات المدمجة</span>
            </h4>
            <p className="text-xs text-text-muted mt-0.5">
              مقاسات واقعية ملمومة على الشاشة الرئيسية — مع تراجع فوري (Undo) ووضع شفاف متكيف
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={() => setIsAdaptiveGlass((v) => !v)}
              className={`min-h-9 px-3 py-1.5 rounded-[var(--radius-row)] border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                isAdaptiveGlass
                  ? 'bg-accent/15 border-accent text-accent-text'
                  : 'bg-surface-raised/60 border-line text-text-secondary hover:text-text-primary'
              }`}
            >
              <Droplets className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>شفاف متكيف</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewIqama((v) => !v)}
              className={`min-h-9 px-3 py-1.5 rounded-[var(--radius-row)] border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                previewIqama
                  ? 'bg-gold/15 border-gold text-gold-text'
                  : 'bg-surface-raised/60 border-line text-text-secondary hover:text-text-primary'
              }`}
            >
              <Timer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>معاينة الإقامة</span>
            </button>
            <button
              type="button"
              onClick={() => setIsKhushuPreviewActive((v) => !v)}
              className={`min-h-9 px-3 py-1.5 rounded-[var(--radius-row)] border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                isKhushuPreviewActive
                  ? 'bg-info/15 border-info text-info'
                  : 'bg-surface-raised/60 border-line text-text-secondary hover:text-text-primary'
              }`}
            >
              <VolumeX className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>وضع الخشوع</span>
            </button>
            <button
              type="button"
              onClick={() => setShowPhoneFrame((v) => !v)}
              className={`min-h-9 px-3 py-1.5 rounded-[var(--radius-row)] border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                showPhoneFrame
                  ? 'bg-accent/15 border-accent text-accent-text'
                  : 'bg-surface-raised/60 border-line text-text-secondary hover:text-text-primary'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>إطار الهاتف</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenStudio('main')}
              className="min-h-9 px-3 py-1.5 rounded-[var(--radius-row)] border border-line bg-surface-raised hover:bg-surface-raised/80 text-[11px] font-bold text-text-primary flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-gold-text shrink-0" aria-hidden="true" />
              <span>تخصيص</span>
            </button>
          </div>
        </div>

        {/* Theme Strip + Accessibility Font Scale & Contrast Status */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {!isAdaptiveGlass && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar min-w-0">
              {SHOWCASE_THEMES.map((t) => {
                const isSelected = widgetTheme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setWidgetTheme(t.id)}
                    className={`min-h-8 px-2.5 py-1 rounded-[var(--radius-row)] border text-[11px] font-bold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'bg-accent/15 border-accent text-accent-text'
                        : 'bg-surface-raised/60 border-line text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full shrink-0 ${t.dotClass}`} />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center gap-2 ms-auto flex-wrap">
            <div className="flex items-center gap-1 bg-surface-raised/70 border border-line rounded-[var(--radius-row)] p-0.5">
              <Type className="w-3.5 h-3.5 text-text-muted mx-1 shrink-0" aria-hidden="true" />
              {([1, 1.15, 1.3] as const).map((scale) => (
                <button
                  key={scale}
                  type="button"
                  onClick={() => setFontScale(scale)}
                  aria-label={`حجم خط المعاينة ${Math.round(scale * 100)}%`}
                  className={`min-h-7 px-2 rounded-md text-[10.5px] font-black tabular-nums cursor-pointer transition-colors ${
                    fontScale === scale
                      ? 'bg-accent text-white'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {toArabicNumbers(Math.round(scale * 100))}%
                </button>
              ))}
            </div>

            <span
              className={`text-[10.5px] font-bold inline-flex items-center gap-1 whitespace-nowrap ${
                isLightWallpaper && isAdaptiveGlass ? 'text-gold-text' : 'text-accent-text'
              }`}
              title="فحص وضوح النصوص على الخلفية المختارة"
            >
              <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {isLightWallpaper && isAdaptiveGlass ? 'تباين متوسط — جرّب ثيم داكن' : 'تباين واضح ومريح'}
              </span>
            </span>
          </div>
        </div>

        {/* Unified Theme Sync Bar across ALL Widgets */}
        <div className="pt-2 border-t border-line/60 flex items-center justify-between gap-2 flex-wrap">
          <span className="text-[11px] font-bold text-text-secondary flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-accent-text shrink-0" aria-hidden="true" />
            <span>توحيد مظهر الويدجيت</span>
          </span>
          <div className="flex items-center gap-1 flex-wrap" role="group" aria-label="توحيد مظهر جميع الويدجيت">
            {(
              [
                { id: 'auto', label: 'تلقائي' },
                { id: 'period', label: 'ألوان الأوقات' },
                { id: 'day', label: 'نهاري' },
                { id: 'night', label: 'مسائي' },
              ] as const
            ).map((opt) => {
              const isSynced =
                globalThemeMode === opt.id &&
                mainWidgetMode === opt.id &&
                wideBWidgetMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => applyGlobalThemeMode(opt.id)}
                  aria-pressed={isSynced}
                  className={`min-h-7 px-2.5 rounded-lg text-[10.5px] font-bold cursor-pointer border transition-colors whitespace-nowrap ${
                    isSynced
                      ? 'bg-accent text-white border-accent'
                      : 'bg-surface-raised/70 border-line text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Simulated Launcher Wallpaper (with optional realistic phone chassis) */}
      <div
        className={`relative transition-all duration-500 overflow-hidden ${
          showPhoneFrame
            ? 'max-w-[590px] mx-auto rounded-[38px] border-[8px] border-zinc-900 shadow-2xl'
            : 'rounded-[26px] border'
        } ${customWallpaperUrl ? 'border-line bg-zinc-950' : currentWallpaper.style}`}
      >
        {/* Optional Uploaded Custom Wallpaper Layer */}
        {customWallpaperUrl && (
          <div className="absolute inset-0 pointer-events-none shrink-0 overflow-hidden" aria-hidden="true">
            <img
              src={customWallpaperUrl}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/35" />
          </div>
        )}

        {/* Realistic Android Status Bar (when Phone Frame is enabled) */}
        {showPhoneFrame && (
          <div className="relative z-10 flex items-center justify-between px-5 pt-2.5 pb-1 text-[11px] font-bold text-white/90 bg-black/25 backdrop-blur-xs tabular-nums">
            <span>
              {toArabicNumbers(
                `${String(internalTime.getHours() % 12 || 12)}:${String(internalTime.getMinutes()).padStart(2, '0')}`
              )}
            </span>
            <span className="w-16 h-4 rounded-full bg-black/75 border border-white/10" aria-hidden="true" />
            <span className="flex items-center gap-1.5 text-[10px]">
              <span>٥G</span>
              <span>١٠٠٪</span>
            </span>
          </div>
        )}

        <div
          className="relative z-10 p-3.5 sm:p-5 space-y-5 origin-top"
          style={fontScale !== 1 ? { zoom: fontScale } : undefined}
        >
        {/* Instant Undo Toast Banner (Feature #6) */}
        <AnimatePresence>
          {undoNotice && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className={`sticky top-2 z-30 mx-auto max-w-md rounded-xl border px-3.5 py-2 shadow-xl flex items-center justify-between gap-3 text-xs ${
                undoNotice.variant === 'info'
                  ? 'bg-[#221a09] border-amber-400/45 text-amber-50'
                  : 'bg-[#072421] border-emerald-400/45 text-white'
              }`}
            >
              <span className="font-bold truncate flex items-center gap-1.5 min-w-0">
                {undoNotice.variant === 'info' && (
                  <Clock className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                )}
                <span className="truncate">{undoNotice.message}</span>
              </span>
              {undoNotice.onUndo && undoNotice.variant !== 'info' && (
                <button
                  type="button"
                  onClick={() => {
                    undoNotice.onUndo?.();
                    setUndoNotice(null);
                    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
                  }}
                  className="min-h-7 px-2.5 py-1 rounded-lg bg-amber-300 hover:bg-amber-200 text-slate-950 font-black text-[11px] flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <Undo2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>تراجع</span>
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* 1. MAIN SALAH WIDGET (LOOK A 4×3) — Exact 1:1 Replica of Android Home-Screen Widget */}
        {(() => {
          const isMainDay = resolveSolarIsDay(internalTime, prayerTimes, mainWidgetMode);
          const intervalState = computeNextPrayerInterval(internalTime, prayerTimes);
          const activePeriodColors =
            PROGRESS_PERIOD_NIGHT_COLORS[intervalState.currentKey] || PROGRESS_PERIOD_NIGHT_COLORS.isha;
          const smartAction = resolveSmartDailyAction(internalTime, prayerTimes, {
            currentPage: readingInfo.startPage,
            completedToday: isReadingDoneToday,
          });
          const prayerStreakDays = computeRealPrayerStreak(internalTime, dailyPrayedCount);
          const activeSuggestedCity =
            suggestedCity && suggestedCity !== cityLabel ? suggestedCity : null;
          const prevPrayerKey = (() => {
            const order: PrayerName[] = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
            const idx = order.indexOf(nextPrayer as PrayerName);
            if (idx === -1) return undefined;
            return order[(idx + order.length - 1) % order.length];
          })();
          const mainWindowTiming = getPrayerWindowTimingInfo(
            internalTime,
            prayerTimes as PrayerTimes,
            prevPrayerKey,
            nextPrayer as PrayerName
          );
          const isMainCountUp = mainWindowTiming.isCountUp && !!prevPrayerKey && prevPrayerKey !== 'Sunrise';
          const mainCurrentLabel = isMainCountUp ? getArabicName(prevPrayerKey) : '';
          const heroKicker = isMainCountUp
            ? 'الوقت الحالي'
            : nextPrayer === 'Sunrise'
              ? 'الوقت القادم'
              : 'الصلاة القادمة';
          const heroTitle = isMainCountUp ? mainCurrentLabel : nextPrayerArabic;
          const countdownLabel = isMainCountUp
            ? `مضى ${formatCountUpLabel(mainWindowTiming.elapsedMins, toArabicNumbers)}`
            : showLiveChronometer
              ? `متبقي ${chronometerText}`
              : remainingFormatted;
          const mainMetaTimeText = isMainCountUp
            ? `التالية: ${nextPrayerArabic} ${nextPrayerTime}`
            : nextPrayerTime;
          const isWhiteDaysOccasion = currentDayDigit >= 13 && currentDayDigit <= 15;
          const heroPrayerKey = isMainCountUp && prevPrayerKey ? prevPrayerKey : (nextPrayer as PrayerName);
          const tasbeehTarget =
            subhaCount < 33 ? 33 : subhaCount < 100 ? 100 : (Math.floor(subhaCount / 100) + 1) * 100;
          const hijriShort = `${toArabicNumbers(currentDayDigit)} ${currentMonthName}`;
          const nowMins = internalTime.getHours() * 60 + internalTime.getMinutes();
          const ptRec = prayerTimes as Record<string, string>;
          const maghribMins = parseTimeToMinutes(ptRec.Maghrib || '');
          const isAfterMaghrib = maghribMins > 0 && nowMins >= maghribMins;
          const nextMins = parseTimeToMinutes(nextPrayerTime || '');
          const deltaNext = nextMins > 0 ? (nextMins - nowMins >= 0 ? nextMins - nowMins : nextMins - nowMins + 1440) : 999;
          const isPreAthanSoon = !isMainCountUp && deltaNext >= 1 && deltaNext <= 10;
          const dow = internalTime.getDay();
          const smartHint =
            isAfterMaghrib && currentDayDigit === 12
              ? 'غداً أول الأيام البيض · جهّز نيتك'
              : isAfterMaghrib && dow === 0
              ? 'غداً صيام الإثنين · جهّز نيتك'
              : isAfterMaghrib && dow === 3
              ? 'غداً صيام الخميس · جهّز نيتك'
              : isFriday && !isAfterMaghrib
              ? 'لا تنسَ سورة الكهف'
              : null;

          return (
            <StandaloneMosqueWidgetPreview
              variant="look_a"
              title="١. الويدجت الرئيسية — تصميم أ (٤×٣)"
              subtitle="مطابقة تماماً لشكل الويدجت الفعلية على شاشة الموبايل مع اختيار صورة المناسبة أو بدون صورة"
              internalTime={internalTime}
              prayerTimes={prayerTimes}
              nextPrayer={nextPrayer}
              nextPrayerArabic={nextPrayerArabic}
              nextPrayerTime={nextPrayerTime}
              heroKicker={heroKicker}
              heroTitle={heroTitle}
              countdownLabel={countdownLabel}
              progressPct={progressPct}
              isFriday={isFriday}
              isWhiteDays={isWhiteDaysOccasion}
              showDate={showDate}
              cityLabel={cityLabel}
              hijriDateShort={hijriShort}
              hijriOffset={settings.hijriOffset}
              prayedTodayMap={prayedTodayMap}
              currentObligatoryPrayer={currentObligatoryPrayer}
              currentObligatoryArabic={currentObligatoryArabic}
              isCurrentPrayed={isCurrentPrayed}
              subhaCount={subhaCount}
              tasbeehTarget={tasbeehTarget}
              isDay={isMainDay}
              themePreference={mainWidgetMode}
              onSelectThemePreference={setMainWidgetMode}
              periodColorsOverride={activePeriodColors}
              onToggleDay={(day) => setMainWidgetMode(day ? 'day' : 'night')}
              showPhoto={mainShowPhoto}
              onTogglePhoto={setMainShowPhoto}
              sceneId={mainSceneId}
              onSelectScene={setMainSceneId}
              onTogglePrayer={(pKey) => handleTogglePrayerWithUndo(pKey)}
              onTasbihTap={handleTasbihTap}
              onResetTasbih={handleResetTasbihWithUndo}
              onOpenSettings={() => onOpenStudio('main')}
              onPin={() => onRequestPinWidget('main')}
              onRefresh={() => triggerRefreshSpin('main')}
              isRefreshing={refreshingId === 'main'}
              isLightWallpaper={isLightWallpaper}
              labelHeadingClass={labelHeadingClass}
              labelSubClass={labelSubClass}
              highlightedPrayerKey={heroPrayerKey}
              metaTimeText={mainMetaTimeText}
              warningText={showContextBadge && contextBadge?.isWarning ? contextBadge.text : null}
              dailyPrayedCount={dailyPrayedCount}
              isPreAthanSoon={isPreAthanSoon}
              smartHint={smartHint}
              smartActionLabel={smartAction.label}
              smartActionHint={smartAction.hint}
              onSmartAction={() => showInfo(`${smartAction.label} — ${smartAction.hint}`)}
              prayerStreakDays={prayerStreakDays}
              moonIcon={moonIcon}
              showMoonPhase={showMoonPhase}
              showDhikr={showDhikr}
              dhikrText={currentDhikrText}
              onCycleDhikr={onCycleDhikr}
              showKhushuBtn={showKhushuBtn}
              isKhushuActive={isKhushuPreviewActive}
              onToggleKhushu={() => setIsKhushuPreviewActive((prev) => !prev)}
              suggestedCityName={activeSuggestedCity}
              onAcceptCityChange={() => {
                if (activeSuggestedCity) {
                  try {
                    window.localStorage.removeItem('hemmaty_widget_detected_city');
                  } catch {
                    // ignore
                  }
                  setSuggestedCity(null);
                  showInfo(`تم تحديث المواقيت لمدينة ${activeSuggestedCity}`);
                }
              }}
            />
          );
        })()}

        {/* 2. CLASSIC CLEAN MINIMAL ALTERNATIVE (Photo-Free Everyday Card for Variety) */}
        <div className="space-y-2 max-w-[540px] mx-auto w-full pt-1">
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="text-right min-w-0">
              <span className={`text-xs sm:text-[13px] font-extrabold block leading-snug ${labelHeadingClass}`}>
                ٢. الجدول الكلاسيكي الهادئ (بدون صورة)
              </span>
              <span className={`text-[10.5px] font-medium block mt-0.5 leading-snug ${labelSubClass}`}>
                تصميم عملي بسيط وبتركيز كامل على المواقيت والأرقام لمن يفضّل الهدوء والتنوّع
              </span>
            </div>
            <button
              type="button"
              onClick={() => onRequestPinWidget('main')}
              className={`min-h-8 px-2.5 py-1 rounded-lg border text-[10.5px] font-bold cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1 ${labelBtnClass}`}
            >
              <Pin className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>تثبيت</span>
            </button>
          </div>

          <div
            className={`w-full rounded-[20px] p-3.5 select-none border transition-colors ${
              isAdaptiveGlass
                ? glassSurfaceClass
                : 'bg-[#0e1924] border-white/12 text-slate-50 shadow-[0_10px_24px_-12px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.08)]'
            }`}
          >
            <div
              className={`flex items-center justify-between gap-3 pb-2.5 border-b ${
                isAdaptiveGlass && isLightWallpaper ? 'border-slate-900/12' : 'border-white/10'
              }`}
            >
              <div className="min-w-0">
                <div
                  className={`flex items-center gap-2 text-[10.5px] font-semibold ${
                    isAdaptiveGlass && isLightWallpaper ? 'text-slate-600' : 'text-slate-400'
                  }`}
                >
                  <span className="truncate">{cityLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums truncate">
                    {toArabicNumbers(currentDayDigit)} {currentMonthName}
                  </span>
                </div>
                <p className="text-base font-black mt-0.5 leading-tight truncate">
                  {activeIqama ? `إقامة ${getArabicName(activeIqama.prayerKey)}` : nextPrayerArabic}
                  <span
                    className={`text-sm font-bold mr-2 tabular-nums ${
                      isAdaptiveGlass && isLightWallpaper ? 'text-slate-700' : 'text-slate-300'
                    }`}
                  >
                    {nextPrayerTime}
                  </span>
                </p>
              </div>

              <div className="text-left shrink-0">
                <span
                  dir="ltr"
                  className={`text-2xl font-black tabular-nums leading-none block ${
                    isAdaptiveGlass && isLightWallpaper ? 'text-emerald-800' : 'text-emerald-300'
                  }`}
                >
                  {activeIqama
                    ? `${toArabicNumbers(activeIqama.remainingMinutes)} د`
                    : showLiveChronometer
                    ? chronometerText
                    : nextPrayerTime}
                </span>
                <span
                  className={`text-[10px] block mt-1 ${
                    isAdaptiveGlass && isLightWallpaper ? 'text-slate-600' : 'text-slate-400'
                  }`}
                >
                  {activeIqama ? 'متبقي للإقامة' : remainingFormatted}
                </span>
              </div>
            </div>

            <div
              className={`grid grid-cols-6 gap-0.5 sm:gap-1 py-2.5 text-center border-b ${
                isAdaptiveGlass && isLightWallpaper ? 'border-slate-900/12' : 'border-white/10'
              }`}
            >
              {(['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const).map((pKey) => {
                const isSunrise = pKey === 'Sunrise';
                const isNext = nextPrayer === pKey && !activeIqama;
                const isPrayed = !isSunrise && prayedTodayMap[pKey] === true;
                const isArrived = !isSunrise && isPrayerTimeArrived(pKey, prayerTimes, internalTime);
                const label = isSunrise ? 'الشروق' : getArabicName(pKey);
                const pTime = toArabicNumbers(
                  ((prayerTimes as Record<string, string>)[pKey] || '٠٠:٠٠').replace(/\s*[صم]/g, '')
                );
                return (
                  <button
                    key={pKey}
                    type="button"
                    disabled={isSunrise}
                    aria-disabled={(!isSunrise && !isArrived && !isPrayed) || undefined}
                    onClick={() => !isSunrise && handleTogglePrayerWithUndo(pKey)}
                    className={`py-1.5 px-0.5 rounded-lg flex flex-col items-center gap-0.5 min-w-0 overflow-hidden transition-colors ${
                      isSunrise
                        ? isAdaptiveGlass && isLightWallpaper
                          ? 'text-slate-500 cursor-default'
                          : 'text-slate-400 cursor-default'
                        : isNext
                        ? isAdaptiveGlass && isLightWallpaper
                          ? 'bg-emerald-700/15 text-emerald-900 ring-1 ring-emerald-700/45 cursor-pointer'
                          : 'bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-400/50 cursor-pointer'
                        : isPrayed
                        ? isAdaptiveGlass && isLightWallpaper
                          ? 'text-emerald-800 bg-emerald-600/10 cursor-pointer'
                          : 'text-emerald-300 bg-emerald-500/8 cursor-pointer'
                        : isArrived
                        ? isAdaptiveGlass && isLightWallpaper
                          ? 'text-slate-900 hover:bg-slate-900/5 cursor-pointer'
                          : 'text-slate-100 hover:bg-white/6 cursor-pointer'
                        : isAdaptiveGlass && isLightWallpaper
                        ? 'text-slate-500/80 cursor-not-allowed'
                        : 'text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <span className="text-[9.5px] sm:text-[10px] font-bold leading-tight whitespace-nowrap">{label}</span>
                    <span className="text-[9.5px] sm:text-[10.5px] tabular-nums font-extrabold leading-tight whitespace-nowrap">
                      {pTime}
                    </span>
                    <span className="text-[9px] leading-none h-2.5">
                      {isPrayed ? '✓' : isNext ? '•' : ''}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 pt-2.5 text-[11px]">
              <span
                className={`font-semibold tabular-nums ${
                  isAdaptiveGlass && isLightWallpaper ? 'text-slate-600' : 'text-slate-400'
                }`}
              >
                الإنجاز اليومي:{' '}
                <strong className={isAdaptiveGlass && isLightWallpaper ? 'text-slate-900' : 'text-slate-100'}>
                  {dailyBadgeLabel}
                </strong>
              </span>
              <button
                type="button"
                aria-disabled={(!isCurrentPrayed && !isCurrentArrived) || undefined}
                onClick={() => handleTogglePrayerWithUndo(currentObligatoryPrayer)}
                className={`min-h-8 px-3 rounded-lg font-bold flex items-center gap-1 transition-colors whitespace-nowrap border ${
                  isCurrentPrayed
                    ? isAdaptiveGlass && isLightWallpaper
                      ? 'bg-emerald-700/15 text-emerald-900 border-emerald-700/35 cursor-pointer'
                      : 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40 cursor-pointer'
                    : isCurrentArrived
                    ? isAdaptiveGlass && isLightWallpaper
                      ? 'bg-slate-900/10 hover:bg-slate-900/15 text-slate-900 border-slate-900/15 cursor-pointer'
                      : 'bg-white/10 hover:bg-white/16 text-white border-white/15 cursor-pointer'
                    : isAdaptiveGlass && isLightWallpaper
                    ? 'bg-slate-900/5 text-slate-500 border-slate-900/10 cursor-not-allowed'
                    : 'bg-white/5 text-slate-400 border-white/10 cursor-not-allowed'
                }`}
              >
                {isCurrentPrayed || isCurrentArrived ? (
                  <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {isCurrentPrayed
                    ? `تمت ${currentObligatoryArabic}`
                    : isCurrentArrived
                    ? `توثيق ${currentObligatoryArabic}`
                    : 'لم يدخل وقتها'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* 2. SLIM QUICK STRIPS: 5-Prayer Quick-Log Bar + Concept #5 Compact Strip */}
        <div className={`grid grid-cols-1 lg:grid-cols-2 gap-4 pt-3 border-t ${rowDividerClass}`}>
          {/* New Practical Feature #2: 5-Prayer Quick-Log Bar (4x1) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 px-1">
              <span className={`text-xs font-extrabold truncate ${labelHeadingClass}`}>
                شريط التوثيق السريع (الصلوات الخمس)
              </span>
              <span className={`text-[10px] font-bold tabular-nums shrink-0 ${labelSubClass}`}>
                {dailyBadgeLabel} اليوم
              </span>
            </div>

            <div
              className={`w-full rounded-[22px] p-2.5 border border-b-[3px] grid grid-cols-5 gap-1.5 select-none ${
                isAdaptiveGlass
                  ? glassSurfaceClass
                  : 'bg-gradient-to-br from-[#0b2a2a] via-[#071f22] to-[#041418] border-amber-300/35 border-b-black/60 text-white shadow-[0_14px_26px_-12px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.16)]'
              }`}
            >
              {OBLIGATORY_KEYS.map((pKey) => {
                const isPrayed = prayedTodayMap[pKey] === true;
                const isArrived = isPrayerTimeArrived(pKey, prayerTimes, internalTime);
                const isFutureUnprayed = !isArrived && !isPrayed;
                const isLegacyFuturePrayed = !isArrived && isPrayed;
                const isNext = nextPrayer === pKey && !activeIqama;
                const isCurrent = currentObligatoryPrayer === pKey && isArrived;
                const IconComp = getPrayerIcon(pKey);
                const pName = getArabicName(pKey);
                const barTitle = isLegacyFuturePrayed
                  ? `اضغط لإلغاء توثيق صلاة ${pName} — لم يدخل وقتها بعد`
                  : isFutureUnprayed
                  ? `لم يدخل وقت صلاة ${pName} بعد`
                  : isPrayed
                  ? `اضغط لإلغاء توثيق صلاة ${pName}`
                  : `اضغط لتوثيق صلاة ${pName}`;
                return (
                  <button
                    key={pKey}
                    type="button"
                    aria-disabled={isFutureUnprayed || undefined}
                    title={barTitle}
                    onClick={() => handleTogglePrayerWithUndo(pKey)}
                    className={`min-h-[56px] rounded-xl flex flex-col items-center justify-center gap-1 transition-all border ${
                      isLegacyFuturePrayed
                        ? 'bg-emerald-500/20 border-dashed border-amber-300/60 text-emerald-200 font-black cursor-pointer'
                        : isPrayed
                        ? 'bg-gradient-to-b from-emerald-400/35 to-emerald-800/30 border-emerald-300/60 border-b-[3px] border-b-emerald-950/80 shadow-[0_4px_10px_-3px_rgba(16,185,129,0.45),inset_0_1px_0_rgba(255,255,255,0.3)] text-emerald-100 font-black cursor-pointer'
                        : isCurrent
                        ? isAdaptiveGlass && isLightWallpaper
                          ? 'bg-slate-900/10 border-emerald-700/40 text-emerald-900 font-bold cursor-pointer'
                          : 'bg-gradient-to-b from-amber-300/30 to-amber-700/22 border-amber-200/70 border-b-[3px] border-b-amber-950/75 shadow-[0_4px_10px_-3px_rgba(234,191,85,0.38),inset_0_1px_0_rgba(255,248,214,0.35)] text-amber-100 font-black cursor-pointer'
                        : isNext
                        ? isAdaptiveGlass && isLightWallpaper
                          ? 'bg-amber-400/18 border-amber-500/45 text-slate-900 font-bold cursor-not-allowed'
                          : 'bg-gradient-to-b from-amber-300/15 to-amber-900/10 border-amber-300/40 text-amber-100/90 font-bold cursor-not-allowed'
                        : isFutureUnprayed
                        ? isAdaptiveGlass && isLightWallpaper
                          ? 'bg-transparent border-dashed border-slate-900/12 text-slate-500 opacity-55 cursor-not-allowed'
                          : 'bg-black/25 shadow-[inset_0_2px_4px_rgba(0,0,0,0.4)] border-dashed border-white/10 text-white/45 opacity-60 cursor-not-allowed'
                        : isAdaptiveGlass && isLightWallpaper
                        ? 'bg-transparent border-slate-900/10 text-slate-700 hover:bg-slate-900/5 cursor-pointer'
                        : 'bg-gradient-to-b from-white/[0.08] to-black/20 border-white/12 border-b-2 border-b-black/50 text-white/80 hover:bg-white/12 cursor-pointer'
                    }`}
                  >
                    {isPrayed ? (
                      <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : isFutureUnprayed && !isNext ? (
                      <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <IconComp className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span className="text-[10px] leading-none font-bold">{pName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Concept #5: Isolated Slim Strip Widget Preview (4x1) */}
          <CompactStripWidgetPreview
            internalTime={internalTime}
            prayerTimes={prayerTimes}
            nextPrayer={nextPrayer}
            currentObligatoryPrayer={currentObligatoryPrayer}
            currentObligatoryArabic={currentObligatoryArabic}
            nextPrayerArabic={nextPrayerArabic}
            nextPrayerTime={nextPrayerTime}
            chronometerText={chronometerText}
            remainingFormatted={remainingFormatted}
            progressPct={progressPct}
            isCurrentPrayed={isCurrentPrayed}
            isKhushuActive={isKhushuPreviewActive}
            showLiveChronometer={showLiveChronometer}
            showProgressBar={showProgressBar}
            showKhushuBtn={showKhushuBtn}
            activeIqama={activeIqama}
            getArabicName={getArabicName}
            onToggleMarkPrayed={handleTogglePrayerWithUndo}
            onToggleKhushu={() => setIsKhushuPreviewActive((prev) => !prev)}
            onRequestPinWidget={onRequestPinWidget}
            isLightMode={resolveSolarIsDay(internalTime, prayerTimes, mainWidgetMode)}
            labelHeadingClass={labelHeadingClass}
          />
        </div>

        {/* 3. WARM DHIKR (#3) + SMART SEASONAL WIDGET (Ramadan / Friday / White Days / Dhul Hijjah) */}
        <div className={`grid grid-cols-1 lg:grid-cols-2 gap-4 pt-3 border-t ${rowDividerClass}`}>
          {/* Concept #3: Upgraded Emerald/Mint Day/Night Dhikr & Silent Tasbih (4×2) */}
          {(() => {
            const dp = getHemmatyLookPalette(resolveSolarIsDay(internalTime, prayerTimes, mainWidgetMode));
            const isDhikrMilestone = subhaCount > 0 && (subhaCount % 33 === 0 || subhaCount % 100 === 0);
            const activeVerse = resolvePeriodQuranVerse(internalTime, prayerTimes, dhikrVerseOffset);
            const isVerseView = dhikrContentMode === 'verse';
            return (
              <div className="space-y-1.5 flex flex-col">
                <div className="flex items-center justify-between gap-2 px-1">
                  <span className={`text-xs font-extrabold truncate ${labelHeadingClass}`}>
                    ٣. الذكر والآية والسبحة (٤×٢)
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setDhikrContentMode((m) => (m === 'dhikr' ? 'verse' : 'dhikr'))}
                      className={`min-h-7 px-2 py-0.5 rounded-lg border text-[10px] font-bold cursor-pointer whitespace-nowrap ${labelBtnClass}`}
                      title="التبديل بين الذكر وآية هادئة تناسب هذا الوقت"
                    >
                      {isVerseView ? 'آية ⇆ ذكر' : 'ذكر ⇆ آية'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestPinWidget('dhikr')}
                      className="min-h-7 px-2 py-0.5 rounded-lg bg-accent text-white text-[10px] font-bold cursor-pointer flex items-center gap-1"
                    >
                      <Pin className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                      <span>تثبيت</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenStudio('dhikr')}
                      className={`min-h-7 px-2 py-0.5 rounded-lg border text-[10px] font-bold cursor-pointer ${labelBtnClass}`}
                    >
                      تخصيص
                    </button>
                  </div>
                </div>

                <div
                  className="flex-1 w-full rounded-[24px] relative overflow-hidden select-none border p-3.5 flex flex-col justify-between gap-3 min-h-[154px] transition-colors"
                  style={{
                    background: `linear-gradient(155deg, ${dp.noPhotoGradFrom} 0%, ${dp.noPhotoGradVia} 54%, ${dp.panel} 100%)`,
                    borderColor: dp.panelBorder,
                    color: dp.primaryText,
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => (isVerseView ? setDhikrVerseOffset((o) => o + 1) : onCycleDhikr())}
                      className="flex-1 min-w-0 text-right cursor-pointer hover:opacity-85"
                      title={isVerseView ? 'اضغط لعرض آية أخرى' : 'اضغط لتبديل الذكر'}
                    >
                      <span
                        className="text-[11px] font-bold flex items-center gap-1 truncate"
                        style={{ color: dp.accentText }}
                      >
                        <Leaf className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>{isVerseView ? `${activeVerse.periodLabel} · ${activeVerse.reference}` : adhkarPeriodLabel}</span>
                      </span>
                      <p
                        className="text-[14px] sm:text-[15px] font-black leading-snug line-clamp-2 mt-1"
                        style={{ color: dp.primaryText }}
                      >
                        {isVerseView
                          ? activeVerse.text
                          : showDhikr
                          ? currentDhikrText
                          : '«سبحان الله وبحمده»'}
                      </p>
                      <span
                        className="text-[11px] font-semibold mt-1 block truncate"
                        style={{ color: dp.secondaryText }}
                      >
                        ورد ص {toArabicNumbers(readingInfo.startPage)} · {nextPrayerArabic} {nextPrayerTime}
                      </span>
                    </button>

                    <div
                      className="relative shrink-0 text-center min-w-[64px] px-2 py-2 rounded-2xl border flex flex-col items-center justify-center transition-colors"
                      style={{
                        backgroundColor: isDhikrMilestone ? dp.activeCellBg : dp.btnSecondaryBg,
                        borderColor: isDhikrMilestone ? dp.activeCellBorder : dp.divider,
                      }}
                    >
                      <span className="text-[10px] font-bold" style={{ color: dp.secondaryText }}>
                        العداد
                      </span>
                      <div className="relative flex items-center justify-center mt-0.5">
                        <AnimatePresence>
                          {tasbihRipples.map((id) => (
                            <motion.span
                              key={id}
                              aria-hidden="true"
                              initial={{ scale: 0.7, opacity: 0.6 }}
                              animate={{ scale: 1.9, opacity: 0 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                              className="absolute w-7 h-7 rounded-full border-2 pointer-events-none"
                              style={{ borderColor: dp.accentText }}
                            />
                          ))}
                        </AnimatePresence>
                        <motion.span
                          key={subhaCount}
                          initial={{ scale: 1.22 }}
                          animate={{ scale: 1 }}
                          transition={{ duration: 0.16 }}
                          className="relative text-2xl font-black tabular-nums leading-none"
                          style={{ color: isDhikrMilestone ? dp.accentText : dp.primaryText }}
                        >
                          {toArabicNumbers(subhaCount)}
                        </motion.span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96, y: 1 }}
                      onClick={handleTasbihTap}
                      className="flex-1 min-h-10 font-black text-[12px] px-3 rounded-full border flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                      style={{
                        backgroundColor: dp.btnPrimaryBg,
                        borderColor: dp.btnPrimaryBorder,
                        color: dp.btnPrimaryText,
                      }}
                    >
                      <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>سبّح الآن</span>
                    </motion.button>

                    {subhaCount > 0 && (
                      <button
                        type="button"
                        onClick={handleResetTasbihWithUndo}
                        aria-label="تصفير التسبيح"
                        className="w-10 h-10 rounded-full border cursor-pointer shrink-0 flex items-center justify-center hover:opacity-85"
                        style={{
                          backgroundColor: dp.btnSecondaryBg,
                          borderColor: dp.btnSecondaryBorder,
                          color: dp.btnSecondaryText,
                        }}
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => (dhikrContentMode === 'verse' ? setDhikrVerseOffset((o) => o + 1) : onCycleDhikr())}
                      className="min-h-10 px-3.5 rounded-full border text-[11.5px] font-bold cursor-pointer shrink-0 whitespace-nowrap hover:opacity-85"
                      style={{
                        backgroundColor: dp.btnSecondaryBg,
                        borderColor: dp.btnSecondaryBorder,
                        color: dp.btnSecondaryText,
                      }}
                    >
                      {dhikrContentMode === 'verse' ? 'آية أخرى' : 'تبديل'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Practical Feature #3: Single Auto-Switching Seasonal Widget */}
          <div className="space-y-1.5 flex flex-col">
            <div className="flex items-center justify-between gap-2 px-1">
              <span className={`text-xs font-extrabold truncate ${labelHeadingClass}`}>
                المناسبات الذكية (تتبدّل تلقائياً)
              </span>
              <span className={`text-[10px] font-bold shrink-0 ${labelSubClass}`}>
                {seasonalInfo.badge}
              </span>
            </div>

            {/* Tiny preview mode switcher */}
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar px-0.5">
              {SEASONAL_TABS.map((tab) => {
                const active = seasonalOverride === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSeasonalOverride(tab.id)}
                    className={`min-h-6 px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer whitespace-nowrap shrink-0 border transition-colors ${
                      active
                        ? 'bg-amber-300/90 border-amber-200 text-slate-950'
                        : isLightWallpaper
                        ? 'bg-slate-900/8 border-slate-900/12 text-slate-700 hover:bg-slate-900/12'
                        : 'bg-white/10 border-white/15 text-white/80 hover:bg-white/15'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div
              className={`flex-1 w-full rounded-[24px] relative overflow-hidden select-none border border-b-[3px] border-b-black/65 shadow-[0_16px_30px_-14px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.2)] text-white min-h-[132px] flex flex-col justify-between transition-all duration-500 ${seasonalVisuals.border}`}
            >
              <div className="absolute inset-0 pointer-events-none overflow-hidden shrink-0 z-0">
                {!ramadanImgFailed && (
                  <img
                    src={ramadanNightImg}
                    alt="خلفية موسمية هادئة"
                    onError={() => setRamadanImgFailed(true)}
                    className="w-full h-full object-cover object-center"
                    referrerPolicy="no-referrer"
                  />
                )}
                <div style={{ background: seasonalVisuals.overlay }} className="absolute inset-0" />
                <div style={{ background: seasonalVisuals.glow }} className="absolute inset-0" />
              </div>

              <div className="relative z-10 p-3 flex flex-col justify-between gap-2 h-full">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        if (isSeasonalDone) handleToggleSeasonalAction();
                      }}
                      disabled={!isSeasonalDone}
                      title={isSeasonalDone ? 'تم الإنجاز — اضغط للتراجع' : undefined}
                      className={`text-xs font-black text-amber-100 inline-flex items-center gap-1.5 max-w-full bg-transparent border-0 p-0 ${
                        isSeasonalDone ? 'cursor-pointer hover:opacity-85' : 'cursor-default'
                      }`}
                    >
                      <span className="truncate">{seasonalInfo.title}</span>
                      {isSeasonalDone && (
                        <span
                          className="w-4 h-4 rounded-full inline-flex items-center justify-center shrink-0 bg-emerald-400 text-slate-950"
                          aria-label="تم الإنجاز"
                        >
                          <Check className="w-2.5 h-2.5 stroke-[3]" aria-hidden="true" />
                        </span>
                      )}
                    </button>
                    <span className="text-[10px] text-white/75 block truncate">
                      {seasonalInfo.subtitle}
                    </span>
                  </div>
                  <Moon className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                </div>

                {seasonalInfo.mode === 'ramadan' ? (
                  <div className="grid grid-cols-2 gap-2 text-[10.5px]">
                    <div
                      className={`rounded-xl px-2.5 py-1.5 border ${
                        ramadanInfo.targetEvent === 'suhoor'
                          ? 'bg-amber-300/18 border-amber-300/50'
                          : 'bg-white/[0.06] border-white/12'
                      }`}
                    >
                      <span className="text-amber-200 font-bold block">السحور · {ramadanInfo.fajrFormatted}</span>
                      <span className="text-white/80 tabular-nums text-[10px]">متبقي {ramadanInfo.suhoorRemaining}</span>
                    </div>
                    <div
                      className={`rounded-xl px-2.5 py-1.5 border ${
                        ramadanInfo.targetEvent === 'iftar'
                          ? 'bg-emerald-400/20 border-emerald-300/55'
                          : 'bg-white/[0.06] border-white/12'
                      }`}
                    >
                      <span className="text-emerald-200 font-bold block">الإفطار · {ramadanInfo.maghribFormatted}</span>
                      <span className="text-white/80 tabular-nums text-[10px]">متبقي {ramadanInfo.iftarRemaining}</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-[11px] font-bold text-amber-100/90 leading-snug line-clamp-2">
                    «{seasonalInfo.note}»
                  </p>
                )}

                <div className="flex items-center justify-between gap-2">
                  {!isSeasonalDone && (
                    <button
                      type="button"
                      onClick={handleToggleSeasonalAction}
                      className="min-h-8 px-3 py-1 rounded-[10px] text-[10.5px] font-black transition-opacity hover:opacity-90 flex items-center gap-1 cursor-pointer bg-amber-300/90 text-[#1b160a] whitespace-nowrap"
                    >
                      <span>{seasonalInfo.actionLabel}</span>
                    </button>
                  )}
                  <span className="text-[9.5px] text-white/70 truncate">
                    {seasonalOverride === 'auto' && seasonalInfo.isAutoDetected ? 'مُفعّل تلقائياً' : dayNameArabic}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4. QURAN KHATMA WIDGET (Feature #1) + COMPACT 2x2 SQUARE */}
        <div className={`grid grid-cols-1 lg:grid-cols-12 gap-4 items-center pt-3 border-t ${rowDividerClass}`}>
          {/* Practical Feature #1: Quran Khatma & Daily Reading Portion Widget */}
          <div className="lg:col-span-8 space-y-1.5">
            <div className="flex items-center justify-between gap-2 px-1">
              <span className={`text-xs font-extrabold truncate ${labelHeadingClass}`}>
                ويدجيت ورد القرآن والختمة (٤×١)
              </span>
              <span className={`text-[10px] font-bold tabular-nums shrink-0 ${labelSubClass}`}>
                متبقي {toArabicNumbers(remainingKhatmaPages)} صفحة
              </span>
            </div>

            <div
              className={`w-full rounded-[24px] p-3.5 border border-b-[3px] select-none flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isAdaptiveGlass
                  ? glassSurfaceClass
                  : 'bg-gradient-to-br from-[#0b2f28] via-[#06201c] to-[#031312] border-amber-300/35 border-b-black/65 text-white shadow-[0_14px_28px_-12px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.18)]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border-t border-white/25 border-b-2 ${
                    isAdaptiveGlass && isLightWallpaper
                      ? 'bg-emerald-700/12 border-emerald-700/25 text-emerald-900'
                      : 'bg-gradient-to-b from-emerald-400/25 to-emerald-800/30 border border-emerald-300/40 border-b-emerald-950 text-amber-200 shadow-[0_4px_10px_-3px_rgba(16,185,129,0.4)]'
                  }`}
                >
                  <BookOpen className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (isReadingDoneToday) handleUndoReadingPortion();
                      }}
                      disabled={!isReadingDoneToday}
                      title={isReadingDoneToday ? 'أتممت ورد اليوم — اضغط للتراجع' : undefined}
                      className={`text-xs font-black truncate inline-flex items-center gap-1.5 bg-transparent border-0 p-0 ${
                        isReadingDoneToday ? 'cursor-pointer hover:opacity-85' : 'cursor-default'
                      }`}
                    >
                      <span className="truncate">
                        {khatmaSurahName} · ص {toArabicNumbers(khatmaCurrentPage)}
                      </span>
                      {isReadingDoneToday && (
                        <span
                          className="w-4 h-4 rounded-full inline-flex items-center justify-center shrink-0 bg-emerald-400 text-slate-950"
                          aria-label="أتممت ورد اليوم"
                        >
                          <Check className="w-2.5 h-2.5 stroke-[3]" aria-hidden="true" />
                        </span>
                      )}
                    </button>
                    <span
                      className={`text-[10.5px] font-black tabular-nums shrink-0 ${
                        isAdaptiveGlass ? glassMutedText : 'text-amber-300'
                      }`}
                    >
                      {toArabicNumbers(khatmaPercent)}٪
                    </span>
                  </div>
                  <div
                    className={`h-2 rounded-full overflow-hidden p-[1px] ${
                      isAdaptiveGlass && isLightWallpaper
                        ? 'bg-slate-900/12'
                        : 'bg-black/45 shadow-[inset_0_1px_3px_rgba(0,0,0,0.6)] border border-white/10'
                    }`}
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-l from-emerald-300 via-emerald-400 to-amber-300 transition-all duration-300"
                      style={{ width: `${khatmaPercent}%` }}
                    />
                  </div>
                  <span className={`text-[10px] font-medium block truncate ${isAdaptiveGlass ? glassMutedText : 'text-white/75'}`}>
                    الورد اليومي: {toArabicNumbers(smartSettings.readingPortion.dailyPagesGoal)} صفحة · التزام{' '}
                    {toArabicNumbers(smartSettings.readingPortion.streakDays || 0)} يوم
                  </span>
                </div>
              </div>

              {!isReadingDoneToday && (
                <button
                  type="button"
                  onClick={handleCompleteReadingPortion}
                  className="min-h-10 px-4 py-1.5 rounded-[12px] text-[11px] font-black transition-opacity hover:opacity-90 active:translate-y-[1px] flex items-center justify-center gap-1.5 cursor-pointer bg-emerald-500 text-white whitespace-nowrap shrink-0 shadow-[0_4px_12px_-4px_rgba(16,185,129,0.5)]"
                >
                  <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>أتممت ورد اليوم</span>
                </button>
              )}
            </div>
          </div>

          {/* Distinctive 2×2 Compact Widget on shared 5-stop Sky Palette */}
          {(() => {
            const compactRamadan = computeRamadanProgressOverride(internalTime, prayerTimes, settings.hijriOffset);
            const compactInterval = compactRamadan || computeNextPrayerInterval(internalTime, prayerTimes);
            const sky = getSkyPaletteForPeriod(compactInterval.currentKey);
            const [s0, s1, s2, s3, s4] = sky.stops;
            const skyDiagonalGrad = `linear-gradient(225deg, ${s0} 0%, ${s1} 25%, ${s2} 50%, ${s3} 75%, ${s4} 100%)`;
            const compactTextShadow = sky.isBrightSky
              ? '0 1px 1px rgba(255,255,255,0.45)'
              : '0 1px 3px rgba(0,0,0,0.42)';
            const compactTrack = sky.isBrightSky ? 'rgba(15,34,51,0.18)' : 'rgba(255,255,255,0.22)';
            const primaryBtnBg = sky.isBrightSky ? '#0B4F7A' : sky.crest;
            const primaryBtnFg = sky.isBrightSky ? '#FFFFFF' : '#0B1123';
            const clampedCompact = Math.min(100, Math.max(0, progressPct));
            return (
              <div className="lg:col-span-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2 px-1">
                  <span className={`text-xs font-extrabold truncate ${labelHeadingClass}`}>
                    ساعة القوس (٢×٢)
                  </span>
                  <button
                    type="button"
                    onClick={() => onRequestPinWidget('compact')}
                    className="min-h-7 px-2 py-0.5 rounded-lg bg-accent text-white text-[10px] font-bold cursor-pointer flex items-center gap-1 shrink-0"
                  >
                    <Pin className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                    <span>تثبيت</span>
                  </button>
                </div>

                <div
                  className="w-full max-w-[196px] mx-auto aspect-square rounded-[26px] p-3 relative overflow-hidden select-none flex flex-col items-center justify-between border transition-all duration-700 shadow-[0_12px_24px_-12px_rgba(0,0,0,0.46)]"
                  style={{
                    background: skyDiagonalGrad,
                    borderColor: sky.border,
                    color: sky.ink,
                  }}
                >
                  <div className="relative z-10 w-full flex items-center justify-between gap-1 text-[10.5px] font-extrabold">
                    <span className="truncate tabular-nums" style={{ color: sky.mutedInk, textShadow: compactTextShadow }}>
                      {toArabicNumbers(currentDayDigit)} {currentMonthName}
                    </span>
                    <span
                      className="tabular-nums px-1.5 py-0.5 rounded-md"
                      style={{ backgroundColor: sky.controlBg, color: sky.ink }}
                    >
                      {dailyBadgeLabel}
                    </span>
                  </div>

                  {/* Sky-harmonized Radial Prayer Progress Arc Gauge */}
                  <div className="relative z-10 flex items-center justify-center w-[114px] h-[114px] my-auto">
                    <svg
                      width="114"
                      height="114"
                      viewBox="0 0 112 112"
                      className="overflow-visible"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id="hemmatyDialGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor={sky.accent} />
                          <stop offset="100%" stopColor={sky.crest} />
                        </linearGradient>
                      </defs>
                      <circle
                        cx="56"
                        cy="56"
                        r={dialRadius}
                        fill={sky.isBrightSky ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.22)'}
                        stroke={compactTrack}
                        strokeWidth="7"
                      />
                      <circle
                        cx="56"
                        cy="56"
                        r={dialRadius}
                        fill="none"
                        stroke="url(#hemmatyDialGrad)"
                        strokeWidth="6.5"
                        strokeLinecap="round"
                        strokeDasharray={dialCircumference}
                        strokeDashoffset={dialOffset}
                        transform="rotate(-90 56 56)"
                      />
                      <circle
                        cx={dialKnobX}
                        cy={dialKnobY}
                        r="5.5"
                        fill={sky.crest}
                        stroke={sky.accent}
                        strokeWidth="1.5"
                      />
                    </svg>

                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (isCurrentPrayed) handleTogglePrayerWithUndo(currentObligatoryPrayer);
                        }}
                        disabled={!isCurrentPrayed}
                        title={isCurrentPrayed ? `تمت صلاة ${currentObligatoryArabic} — اضغط للتراجع` : undefined}
                        className={`text-[11px] font-extrabold inline-flex items-center gap-1 max-w-[88px] bg-transparent border-0 p-0 ${
                          isCurrentPrayed ? 'cursor-pointer hover:opacity-80' : 'cursor-default'
                        }`}
                        style={{ color: sky.mutedInk, textShadow: compactTextShadow }}
                      >
                        <span className="truncate">
                          {activeIqama ? `إقامة ${getArabicName(activeIqama.prayerKey)}` : nextPrayerArabic}
                        </span>
                        {isCurrentPrayed && (
                          <span
                            className="w-3.5 h-3.5 rounded-full inline-flex items-center justify-center shrink-0"
                            style={{ backgroundColor: primaryBtnBg, color: primaryBtnFg }}
                            aria-label={`تمت صلاة ${currentObligatoryArabic}`}
                          >
                            <Check className="w-2.5 h-2.5 stroke-[3]" aria-hidden="true" />
                          </span>
                        )}
                      </button>
                      <span
                        dir="ltr"
                        className="text-[19px] tabular-nums font-black leading-tight mt-0.5"
                        style={{ color: sky.ink, textShadow: compactTextShadow }}
                      >
                        {activeIqama
                          ? `${toArabicNumbers(activeIqama.remainingMinutes)} د`
                          : showLiveChronometer
                          ? chronometerText
                          : nextPrayerTime}
                      </span>
                      <span
                        className="text-[10px] font-extrabold truncate max-w-[78px] mt-0.5"
                        style={{ color: sky.accent, textShadow: compactTextShadow }}
                      >
                        {activeIqama ? 'للإقامة' : remainingFormatted}
                      </span>
                    </div>
                  </div>

                  {/* Subtle luminous sky progress seam */}
                  <div className="relative w-full h-[3.5px] rounded-full mb-1.5" style={{ backgroundColor: compactTrack }}>
                    <div
                      className="absolute top-0 bottom-0 right-0 rounded-full"
                      style={{
                        width: `${clampedCompact}%`,
                        background: `linear-gradient(to left, ${sky.accent}, ${sky.crest})`,
                      }}
                    />
                  </div>

                  {!isCurrentPrayed && (
                    <button
                      type="button"
                      aria-disabled={!isCurrentArrived || undefined}
                      onClick={() => handleTogglePrayerWithUndo(currentObligatoryPrayer)}
                      className={`relative z-10 w-full min-h-8 py-1 px-2 rounded-[10px] text-[11px] font-extrabold transition-opacity flex items-center justify-center gap-1 whitespace-nowrap ${
                        isCurrentArrived
                          ? 'cursor-pointer hover:opacity-90 shadow-[0_3px_10px_-3px_rgba(0,0,0,0.28)]'
                          : 'cursor-not-allowed opacity-70'
                      }`}
                      style={
                        isCurrentArrived
                          ? {
                              backgroundColor: primaryBtnBg,
                              color: primaryBtnFg,
                            }
                          : {
                              backgroundColor: sky.controlBg,
                              color: sky.mutedInk,
                            }
                      }
                    >
                      {!isCurrentArrived && <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />}
                      <span>
                        {isCurrentArrived ? `توثيق ${currentObligatoryArabic}` : 'انتظار الوقت'}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
        </div>

        {/* 4.5. DEDICATED TACTILE STITCHED RAMADAN COUNTDOWN WIDGET */}
        <div className={`pt-4 border-t ${rowDividerClass}`}>
          <RamadanCountdownWidget
            internalTime={internalTime}
            prayerTimes={prayerTimes}
            settings={settings}
            fastingLogs={fastingLogs}
            setFastingLogs={setFastingLogs}
            onPinWidget={() => onRequestPinWidget('ramadan')}
            onOpenStudio={(params) => onOpenRamadanStudio?.(params)}
            isLightWallpaper={isLightWallpaper}
          />
        </div>

        {/* 4.6. DEDICATED TACTILE STITCHED QURAN & KHATMA WIDGET (4×2) */}
        <div className={`pt-4 border-t ${rowDividerClass}`}>
          <QuranWirdWidget
            internalTime={internalTime}
            prayerTimes={prayerTimes}
            currentPage={khatmaCurrentPage}
            totalPages={khatmaTotalPages}
            dailyPagesGoal={khatmaDailyGoal}
            streakDays={smartSettings.readingPortion.streakDays || 0}
            isCompletedToday={isReadingDoneToday}
            khatmaName={activeKhatma?.name}
            surahName={khatmaSurahName}
            hijriOffset={settings.hijriOffset}
            onCompleteWird={handleCompleteReadingPortion}
            onUndoWird={handleUndoReadingPortion}
            onPinWidget={() => onRequestPinWidget('quran_wird')}
            isLightWallpaper={isLightWallpaper}
          />
        </div>

        {/* 4.75. ISOLATED NEXT PRAYER FULL-SURFACE PROGRESS WIDGET (4x1) */}
        <div className={`pt-3 border-t ${rowDividerClass}`}>
          <NextPrayerProgressWidgetPreview
            internalTime={internalTime}
            prayerTimes={prayerTimes}
            onRequestPinWidget={onRequestPinWidget}
            isLightMode={resolveSolarIsDay(internalTime, prayerTimes, mainWidgetMode)}
            labelHeadingClass={labelHeadingClass}
            hijriOffset={settings.hijriOffset}
          />
        </div>

        {/* 5. STANDALONE WIDE DESIGN B (4×2) — Replaces old duplicate PrayerHubPremium slot */}
        <div className={`pt-4 border-t ${rowDividerClass}`}>
          {(() => {
            const isWhiteDaysOccasion = currentDayDigit >= 13 && currentDayDigit <= 15;
            const hijriShort = `${toArabicNumbers(currentDayDigit)} ${currentMonthName}`;
            const tasbeehTarget =
              subhaCount < 33 ? 33 : subhaCount < 100 ? 100 : (Math.floor(subhaCount / 100) + 1) * 100;
            return (
              <StandaloneMosqueWidgetPreview
                variant="look_b"
                title="٧. المسجد العريض — تصميم ب مستقل (٤×٢)"
                subtitle="ويدجيت مستقل تماماً بنسبة عرض مثالية للمسجد دون أي قص للصورة"
                internalTime={internalTime}
                prayerTimes={prayerTimes}
                nextPrayer={nextPrayer}
                nextPrayerArabic={nextPrayerArabic}
                nextPrayerTime={nextPrayerTime}
                heroKicker="الصلاة القادمة"
                heroTitle={nextPrayerArabic}
                countdownLabel={showLiveChronometer ? `متبقي ${chronometerText}` : remainingFormatted}
                progressPct={progressPct}
                isFriday={isFriday}
                isWhiteDays={isWhiteDaysOccasion}
                showDate={showDate}
                cityLabel={cityLabel}
                hijriDateShort={hijriShort}
                hijriOffset={settings.hijriOffset}
                prayedTodayMap={prayedTodayMap}
                currentObligatoryPrayer={currentObligatoryPrayer}
                currentObligatoryArabic={currentObligatoryArabic}
                isCurrentPrayed={isCurrentPrayed}
                subhaCount={subhaCount}
                tasbeehTarget={tasbeehTarget}
                isDay={resolveSolarIsDay(internalTime, prayerTimes, wideBWidgetMode)}
                themePreference={wideBWidgetMode}
                onSelectThemePreference={setWideBWidgetMode}
                periodColorsOverride={
                  PROGRESS_PERIOD_NIGHT_COLORS[computeNextPrayerInterval(internalTime, prayerTimes).currentKey] ||
                  PROGRESS_PERIOD_NIGHT_COLORS.isha
                }
                onToggleDay={(day) => setWideBWidgetMode(day ? 'day' : 'night')}
                showPhoto={wideBShowPhoto}
                onTogglePhoto={setWideBShowPhoto}
                sceneId={wideBSceneId}
                onSelectScene={setWideBSceneId}
                onTogglePrayer={(pKey) => handleTogglePrayerWithUndo(pKey)}
                onOpenSettings={() => onOpenStudio('prayer_hub_premium')}
                onPin={() => onRequestPinWidget('prayer_hub_premium')}
                onRefresh={() => triggerRefreshSpin('wide_b')}
                isRefreshing={refreshingId === 'wide_b'}
                isLightWallpaper={isLightWallpaper}
                labelHeadingClass={labelHeadingClass}
                labelSubClass={labelSubClass}
                highlightedPrayerKey={nextPrayer}
                metaTimeText={nextPrayerTime}
                dailyPrayedCount={dailyPrayedCount}
              />
            );
          })()}
        </div>
        </div>
        {showPhoneFrame && (
          <div className="relative z-10 flex justify-center py-2.5 bg-black/25 backdrop-blur-xs" aria-hidden="true">
            <span className="w-28 h-1 rounded-full bg-white/55" />
          </div>
        )}
      </div>

      {/* Single Clear Pin CTA */}
      <button
        type="button"
        onClick={() => onRequestPinWidget('main')}
        className="w-full min-h-11 py-3 px-4 bg-accent hover:opacity-95 active:scale-[0.99] text-white font-extrabold text-sm rounded-[var(--radius-row)] transition-all flex items-center justify-center gap-2 cursor-pointer"
      >
        <Pin className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>تثبيت الويدجيت الرئيسي المدمج على شاشة الهاتف</span>
      </button>
    </div>
  );
};

export default AndroidWidgetsShowcase;
