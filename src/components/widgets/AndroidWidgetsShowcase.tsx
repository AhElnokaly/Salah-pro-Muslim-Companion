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
} from 'lucide-react';
import { toArabicNumbers } from '../../utils/hijri';
import { getMoonPhaseInfo } from '../../utils/moonPhase';
import { parseTimeToMinutes } from '../../utils/prayerCalc';
import type { AppSettings, FastingLog, PrayerTimes } from '../../types';
import type { NativeWidgetKind } from '../../services/athanAlarmPlugin';
import type { WidgetTheme } from './WidgetControls';
import type { WallpaperOption } from './useWidgetSimulatorLogic';
import { FourStageWidgetProgressBar } from './FourStageWidgetProgressBar';
import MoonPhaseArtwork from '../moon/MoonPhaseArtwork';
import {
  resolveSeasonalWidgetMode,
  getActiveIqamaWindow,
  isPrayerTimeArrived,
  type SeasonalWidgetMode,
} from './widgetContentHelpers';
import { PrayerHubPremiumPreview } from './PrayerHubPremiumPreview';
import { RamadanCountdownWidget } from './RamadanCountdownWidget';
import {
  getSmartNotificationsSettings,
  saveSmartNotificationsSettings,
  getReadingPortionInfo,
} from '../../domain/smartNotifications/smartNotificationService';
import type { SmartNotificationsSettings } from '../../domain/smartNotifications/smartNotificationTypes';
import courtyardWarmImg from '../../assets/images/widget_courtyard_warm_1797681499573.jpg';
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
  const [courtyardFailed, setCourtyardFailed] = useState(false);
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
  // Explicit Day / Night theme state for Widget 1 (Main Salah Widget) matching native config
  const [mainWidgetMode, setMainWidgetMode] = useState<'day' | 'night'>('night');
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

  const readingInfo = getReadingPortionInfo(smartSettings.readingPortion);
  const khatmaPercent = Math.min(100, Math.max(1, Math.round((readingInfo.startPage / 604) * 100)));
  const remainingKhatmaPages = Math.max(0, 604 - readingInfo.startPage);
  const todayKey = getTodayDateKey(internalTime);
  const isReadingDoneToday =
    smartSettings.readingPortion.completedToday &&
    smartSettings.readingPortion.lastCompletedDate === todayKey;

  const handleCompleteReadingPortion = () => {
    const prevSnapshot = smartSettings;
    const goal = Math.max(1, prevSnapshot.readingPortion.dailyPagesGoal || 2);
    const nextStart = prevSnapshot.readingPortion.currentPage + goal;
    const nextPage = nextStart > 604 ? 1 : nextStart;
    const nextSettings: SmartNotificationsSettings = {
      ...prevSnapshot,
      readingPortion: {
        ...prevSnapshot.readingPortion,
        currentPage: nextPage,
        completedToday: true,
        lastCompletedDate: todayKey,
        streakDays: isReadingDoneToday
          ? prevSnapshot.readingPortion.streakDays
          : (prevSnapshot.readingPortion.streakDays || 0) + 1,
      },
    };
    setSmartSettings(nextSettings);
    saveSmartNotificationsSettings(nextSettings);
    showUndo(`تم توثيق ورد القراءة (ص ${toArabicNumbers(prevSnapshot.readingPortion.currentPage)})`, () => {
      setSmartSettings(prevSnapshot);
      saveSmartNotificationsSettings(prevSnapshot);
    });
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

        {/* 1. MAIN SALAH WIDGET — Exact 1:1 Flat Replica of salah_widget_layout.xml (Day / Night ONLY) */}
        {(() => {
          const isMainDay = mainWidgetMode === 'day';
          // Exact mirror of WidgetAppearanceResolver.resolveMainDayNight(...) in WidgetAppearance.kt
          const p = isMainDay
            ? {
                surfaceBg: '#FFFFFF',
                surfaceBorder: '#E2D8C3',
                divider: '#E2D8C3',
                primaryText: '#1E293B',
                secondaryText: '#475569',
                mutedText: '#556377',
                accentBg: '#047857',
                onAccentFg: '#FFFFFF',
                accentText: '#047857',
                activeCellBg: '#ECFDF5',
                activeCellText: '#047857',
                doneSoftBg: '#ECFDF5',
                doneText: '#047857',
                warningText: '#DC2626',
                progressTrack: '#F3EEE3',
                progressFill: '#059669',
                secondaryBtnBg: '#F3EEE3',
                secondaryBtnBorder: '#E2D8C3',
                secondaryBtnText: '#1E293B',
                headerIconTint: '#475569',
              }
            : {
                surfaceBg: '#14191B',
                surfaceBorder: '#252E32',
                divider: '#252E32',
                primaryText: '#F3F5F6',
                secondaryText: '#A3ADB3',
                mutedText: '#8B969C',
                accentBg: '#10B981',
                onAccentFg: '#0B0F10',
                accentText: '#10B981',
                activeCellBg: '#1A2B26',
                activeCellText: '#6EE7B7',
                doneSoftBg: '#1A2B26',
                doneText: '#6EE7B7',
                warningText: '#F87171',
                progressTrack: '#1D2427',
                progressFill: '#10B981',
                secondaryBtnBg: '#1D2427',
                secondaryBtnBorder: '#252E32',
                secondaryBtnText: '#F3F5F6',
                headerIconTint: '#A3ADB3',
              };

          const heroKicker = nextPrayer === 'Sunrise' ? 'الوقت القادم' : 'الصلاة القادمة';
          const mainShortDate = `${dayNameArabic} ${toArabicNumbers(currentDayDigit)} ${currentMonthName}`;
          const mainScheduleKeys: Array<{ key: 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha'; label: string }> = [
            { key: 'Fajr', label: 'الفجر' },
            { key: 'Sunrise', label: 'الشروق' },
            { key: 'Dhuhr', label: isFriday ? 'الجمعة' : 'الظهر' },
            { key: 'Asr', label: 'العصر' },
            { key: 'Maghrib', label: 'المغرب' },
            { key: 'Isha', label: 'العشاء' },
          ];
          const clampedProgress = Math.min(100, Math.max(0, Math.round(progressPct)));

          return (
            <div className="space-y-2.5 max-w-[540px] mx-auto w-full">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
                <div className="text-right min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-xs sm:text-[13px] font-extrabold leading-snug ${labelHeadingClass}`}>
                      ١. الويدجت الرئيسية للصلاة (٤×٣)
                    </span>
                    <span className={`text-[10px] font-bold ${labelSubClass}`}>
                      · {isMainDay ? 'نهاري' : 'مسائي'}
                    </span>
                  </div>
                  <span className={`text-[10.5px] font-medium block mt-0.5 leading-snug ${labelSubClass}`}>
                    تصميم مسطح هادئ (نهاري / مسائي) متطابق مع مخطط RemoteViews الفعلي على أندرويد
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0 self-start sm:self-auto flex-wrap">
                  {/* Explicit Day / Night Toggle — mirrors native SalahWidgetConfigActivity */}
                  <div
                    role="group"
                    aria-label="مظهر الويدجت الرئيسية"
                    className={`flex items-center p-0.5 rounded-lg border ${
                      isLightWallpaper ? 'bg-slate-900/5 border-slate-900/15' : 'bg-white/10 border-white/15'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setMainWidgetMode('day')}
                      className={`min-h-7 px-2.5 py-0.5 rounded-md text-[11px] font-bold cursor-pointer whitespace-nowrap transition-colors ${
                        isMainDay
                          ? 'bg-[#047857] text-white'
                          : isLightWallpaper
                          ? 'text-slate-700 hover:text-slate-900'
                          : 'text-white/75 hover:text-white'
                      }`}
                    >
                      نهاري
                    </button>
                    <button
                      type="button"
                      onClick={() => setMainWidgetMode('night')}
                      className={`min-h-7 px-2.5 py-0.5 rounded-md text-[11px] font-bold cursor-pointer whitespace-nowrap transition-colors ${
                        !isMainDay
                          ? 'bg-[#10B981] text-[#0B0F10]'
                          : isLightWallpaper
                          ? 'text-slate-700 hover:text-slate-900'
                          : 'text-white/75 hover:text-white'
                      }`}
                    >
                      مسائي
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRequestPinWidget('main')}
                    className="min-h-8 px-3 py-1 rounded-lg bg-accent text-white text-[11px] font-bold cursor-pointer whitespace-nowrap flex items-center gap-1"
                  >
                    <Pin className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>تثبيت</span>
                  </button>
                </div>
              </div>

              {/* Exact Flat Surface Card (mirrors salah_widget_layout.xml) */}
              <div
                dir="rtl"
                style={{
                  backgroundColor: p.surfaceBg,
                  borderColor: p.surfaceBorder,
                  color: p.primaryText,
                }}
                className="w-full rounded-[20px] border px-[14px] pt-[10px] pb-[12px] flex flex-col select-none transition-colors duration-200"
              >
                {/* 1. Minimal Header: Real Astronomical Moon Phase + Hijri Date + City | Settings + Refresh */}
                <div className="flex items-center min-h-[28px] gap-1.5">
                  {showMoonPhase && (
                    <MoonPhaseArtwork
                      hijriDay={currentDayDigit}
                      size={18}
                      isAyyamBeed={currentDayDigit >= 13 && currentDayDigit <= 15}
                    />
                  )}
                  <span
                    className="flex-1 min-w-0 truncate text-[11px] font-normal text-right"
                    style={{ color: p.secondaryText }}
                  >
                    {showDate ? mainShortDate : ''}
                  </span>
                  {cityLabel && (
                    <span
                      className="flex items-center gap-[3px] shrink-0 max-w-[92px] text-[10.5px] font-normal"
                      style={{ color: p.secondaryText }}
                    >
                      <MapPin
                        className="w-[11px] h-[11px] shrink-0"
                        style={{ color: p.mutedText }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{cityLabel}</span>
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onOpenStudio('main')}
                    aria-label="تخصيص مظهر الويدجت"
                    className="w-[30px] h-[28px] flex items-center justify-center cursor-pointer shrink-0 rounded-md hover:opacity-80"
                    style={{ color: p.headerIconTint }}
                  >
                    <Settings className="w-[14px] h-[14px]" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerRefreshSpin('main')}
                    aria-label="تحديث"
                    className="w-[28px] h-[28px] flex items-center justify-center cursor-pointer shrink-0 rounded-md hover:opacity-80"
                    style={{ color: p.headerIconTint }}
                  >
                    <RotateCw
                      className={`w-[13px] h-[13px] transition-transform duration-500 ${
                        refreshingId === 'main' ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                {/* 2. Primary Hero Focus: Next Prayer + Borderless Countdown */}
                {showNextPrayerBox && (
                  <div className="flex flex-col items-center justify-center text-center pt-2 pb-2.5">
                    <span
                      className="text-[10.5px] font-normal leading-tight"
                      style={{ color: p.secondaryText }}
                    >
                      {heroKicker}
                    </span>
                    <span
                      className="text-[23px] font-bold leading-tight mt-0.5"
                      style={{ color: p.primaryText }}
                    >
                      {nextPrayerArabic}
                    </span>
                    {/* Borderless Countdown directly on the surface (NO white pill) */}
                    <div className="flex items-center justify-center gap-1.5 mt-0.5">
                      <Clock
                        className="w-[14px] h-[14px] shrink-0"
                        style={{ color: p.accentText }}
                        aria-hidden="true"
                      />
                      <span
                        dir={showLiveChronometer ? 'ltr' : 'rtl'}
                        className="text-[23px] font-bold tabular-nums leading-tight tracking-tight"
                        style={{ color: p.primaryText }}
                      >
                        {showLiveChronometer ? chronometerText : remainingFormatted}
                      </span>
                    </div>
                    {/* Quiet Secondary Meta Line */}
                    <div
                      className="flex items-center justify-center gap-1.5 mt-1 text-[10.5px] flex-wrap"
                      style={{ color: p.secondaryText }}
                    >
                      <span className="tabular-nums">{nextPrayerTime}</span>
                      {showDailyCompletion && (
                        <>
                          <span style={{ color: p.mutedText }}>•</span>
                          <span
                            className="tabular-nums"
                            style={{ color: dailyPrayedCount >= 5 ? p.doneText : p.secondaryText }}
                          >
                            {dailyBadgeLabel} اليوم
                          </span>
                        </>
                      )}
                      {showContextBadge && contextBadge && (
                        <span
                          className="truncate max-w-[140px]"
                          style={{ color: contextBadge.isWarning ? p.warningText : p.secondaryText }}
                        >
                          • {contextBadge.text}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* 3. Hero Card 4-Stage Color-Coded RTL Progress Bar */}
                {showProgressBar && showNextPrayerBox && (
                  <div className="mb-2">
                    <FourStageWidgetProgressBar
                      progressPct={clampedProgress}
                      isLight={isMainDay}
                    />
                    <span
                      className="block text-center text-[9.5px] mt-1 tabular-nums"
                      style={{ color: p.mutedText }}
                    >
                      مضى {toArabicNumbers(clampedProgress)}٪ •{' '}
                      {clampedProgress < 25
                        ? 'أول الوقت'
                        : clampedProgress < 50
                        ? 'الربع الثاني'
                        : clampedProgress < 75
                        ? 'الربع الثالث'
                        : 'نهاية الوقت'}
                    </span>
                  </div>
                )}

                {/* Single Hairline Divider separating Hero from Open Prayer Schedule */}
                {showAllPrayersRow && (
                  <div
                    className="w-full h-[1px] mb-1.5"
                    style={{ backgroundColor: p.divider }}
                  />
                )}

                {/* 4. Open 6-Prayer Schedule Row (NO outer card box, NO per-cell borders) */}
                {showAllPrayersRow && (
                  <div className="grid grid-cols-6 gap-0.5 text-center">
                    {mainScheduleKeys.map(({ key, label }) => {
                      const isSunrise = key === 'Sunrise';
                      const isActive = nextPrayer === key;
                      const isPrayed = !isSunrise && prayedTodayMap[key] === true;
                      const isArrived = !isSunrise && isPrayerTimeArrived(key, prayerTimes, internalTime);
                      const rawTime = ((prayerTimes as Record<string, string>)[key] || '00:00')
                        .replace(/\s*[صم]\s*$/g, '')
                        .replace(/\s*(AM|PM)\s*$/gi, '')
                        .trim();
                      const formattedTime = toArabicNumbers(rawTime);

                      const nameColor = isActive
                        ? p.activeCellText
                        : isPrayed
                        ? p.doneText
                        : isSunrise
                        ? p.mutedText
                        : isArrived
                        ? p.secondaryText
                        : p.mutedText;
                      const timeColor = isActive
                        ? p.activeCellText
                        : isPrayed
                        ? p.primaryText
                        : isSunrise
                        ? p.mutedText
                        : isArrived
                        ? p.primaryText
                        : p.secondaryText;

                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            if (!isSunrise) handleTogglePrayerWithUndo(key);
                          }}
                          disabled={isSunrise}
                          style={{
                            backgroundColor: isActive ? p.activeCellBg : 'transparent',
                          }}
                          className={`min-h-[44px] rounded-[12px] py-[5px] px-[1px] flex flex-col items-center justify-center transition-colors ${
                            isSunrise ? 'cursor-default' : 'cursor-pointer'
                          }`}
                        >
                          <span
                            className={`text-[10.5px] leading-tight truncate max-w-full ${
                              isActive ? 'font-bold' : 'font-normal'
                            }`}
                            style={{ color: nameColor }}
                          >
                            {label}
                          </span>
                          <span
                            className={`text-[10px] tabular-nums leading-tight mt-0.5 truncate max-w-full ${
                              isActive ? 'font-bold' : 'font-normal'
                            }`}
                            style={{ color: timeColor }}
                          >
                            {formattedTime}
                          </span>
                          <span
                            className="text-[9px] leading-none mt-0.5 h-[9px]"
                            style={{
                              color: isActive ? p.activeCellText : p.doneText,
                              visibility: isActive || isPrayed ? 'visible' : 'hidden',
                            }}
                          >
                            {isPrayed ? '✓' : '•'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* 5. Quiet Optional Dhikr Quote */}
                {showDhikr && (
                  <button
                    type="button"
                    onClick={onCycleDhikr}
                    className="mt-1.5 w-full text-center truncate text-[10px] cursor-pointer hover:opacity-80"
                    style={{ color: p.mutedText }}
                  >
                    {currentDhikrText}
                  </button>
                )}

                {/* 6. Flat Bottom Action Bar: Mark Prayed (primary) | Tasbeeh | Khushu | Reset */}
                <div className="mt-2 flex items-center gap-[6px]">
                  {showMarkPrayedBtn && (
                    <button
                      type="button"
                      onClick={() => handleTogglePrayerWithUndo(currentObligatoryPrayer)}
                      style={{
                        backgroundColor: isCurrentPrayed ? p.doneSoftBg : p.accentBg,
                        color: isCurrentPrayed ? p.doneText : p.onAccentFg,
                      }}
                      className="flex-[1.25] min-w-0 h-[40px] px-2.5 rounded-[12px] text-[11px] font-bold flex items-center justify-center cursor-pointer transition-opacity hover:opacity-90"
                    >
                      <span className="truncate">
                        {isCurrentPrayed ? `✓ تم: ${currentObligatoryArabic}` : 'تسجيل الصلاة'}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleTasbihTap}
                    aria-label={`التسبيح ${toArabicNumbers(subhaCount)} من ٣٣`}
                    style={{
                      backgroundColor: p.secondaryBtnBg,
                      borderColor: p.secondaryBtnBorder,
                      color: p.secondaryBtnText,
                    }}
                    className="flex-[0.9] min-w-[64px] shrink-0 h-[40px] px-2.5 rounded-[12px] border flex flex-col items-center justify-center leading-none cursor-pointer transition-opacity hover:opacity-90"
                  >
                    <span className="text-[10px] font-bold whitespace-nowrap">التسبيح</span>
                    <span
                      dir="ltr"
                      className="text-[10.5px] font-bold tabular-nums whitespace-nowrap mt-[2px]"
                    >
                      {toArabicNumbers(subhaCount)}/٣٣
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsKhushuPreviewActive(!isKhushuPreviewActive)}
                    style={{
                      backgroundColor: isKhushuPreviewActive ? p.activeCellBg : p.secondaryBtnBg,
                      borderColor: isKhushuPreviewActive ? p.activeCellBg : p.secondaryBtnBorder,
                      color: isKhushuPreviewActive ? p.activeCellText : p.secondaryBtnText,
                    }}
                    className="shrink-0 h-[40px] px-2.5 rounded-[12px] border text-[10.5px] font-bold flex items-center justify-center whitespace-nowrap cursor-pointer transition-opacity hover:opacity-90"
                  >
                    {isKhushuPreviewActive ? 'الخشوع نشط' : 'الخشوع'}
                  </button>

                  {subhaCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResetTasbihWithUndo}
                      aria-label="إعادة تعيين التسبيح"
                      style={{
                        backgroundColor: p.secondaryBtnBg,
                        borderColor: p.secondaryBtnBorder,
                        color: p.secondaryBtnText,
                      }}
                      className="w-[34px] h-[40px] rounded-[12px] border flex items-center justify-center shrink-0 cursor-pointer transition-opacity hover:opacity-90"
                    >
                      <RotateCcw className="w-[14px] h-[14px]" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>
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

          {/* Concept #5: Compact Next Prayer Strip */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 px-1">
              <span className={`text-xs font-extrabold truncate ${labelHeadingClass}`}>
                ٥. الصلاة القادمة بإيجاز (٤×١)
              </span>
              <button
                type="button"
                onClick={() => onRequestPinWidget('strip')}
                className="min-h-7 px-2 py-0.5 rounded-lg bg-accent text-white text-[10px] font-bold cursor-pointer flex items-center gap-1 shrink-0"
              >
                <Pin className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                <span>تثبيت</span>
              </button>
            </div>

            <div
              style={!isAdaptiveGlass && todVisuals.useCustomBg ? { background: todVisuals.cardBg } : undefined}
              className={`w-full rounded-[28px] overflow-hidden select-none border border-b-[3px] flex items-center justify-between min-h-[76px] relative ${
                isAdaptiveGlass
                  ? glassSurfaceClass
                  : `${todVisuals.borderColor} border-b-black/60 text-white shadow-[0_14px_26px_-12px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.2)] ${themeCardClass}`
              }`}
            >
              {showBackdropPhoto && (
                <div className="relative w-24 self-stretch overflow-hidden shrink-0">
                  <img
                    src={backdropImageSrc}
                    alt="صورة المسجد المصغرة"
                    className="w-full h-full object-cover object-center"
                    referrerPolicy="no-referrer"
                  />
                  <div
                    style={{
                      background: `linear-gradient(to left, ${todVisuals.fadeFromColor} 0%, ${todVisuals.fadeViaColor} 45%, transparent 100%)`,
                    }}
                    className="absolute inset-0 pointer-events-none"
                  />
                </div>
              )}

              <div className="flex-1 min-w-0 px-3 text-center">
                <span
                  className={`text-[11px] font-bold block truncate ${
                    isAdaptiveGlass && isLightWallpaper ? 'text-slate-800' : 'text-white/90'
                  }`}
                >
                  {activeIqama ? `إقامة ${getArabicName(activeIqama.prayerKey)}` : nextPrayerArabic}
                </span>
                <span
                  dir="ltr"
                  className={`text-xl font-black tabular-nums leading-tight block ${
                    isAdaptiveGlass ? glassAccentText : todVisuals.accentText
                  }`}
                >
                  {activeIqama
                    ? `${toArabicNumbers(activeIqama.remainingMinutes)} د`
                    : showLiveChronometer
                    ? chronometerText
                    : nextPrayerTime}
                </span>
              </div>

              <div className={`w-px h-9 shrink-0 ${isAdaptiveGlass ? glassDivider : 'bg-amber-200/20'}`} />

              <div className="px-3.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleTogglePrayerWithUndo(currentObligatoryPrayer)}
                  aria-label={isCurrentPrayed ? `تمت صلاة ${currentObligatoryArabic}` : `توثيق صلاة ${currentObligatoryArabic}`}
                  className={`w-11 h-11 rounded-full flex items-center justify-center transition-all active:translate-y-[1px] cursor-pointer border-t border-white/40 ${
                    isCurrentPrayed
                      ? 'bg-gradient-to-b from-emerald-300 via-emerald-500 to-emerald-600 border-b-[3px] border-b-emerald-900 text-slate-950 shadow-[0_6px_14px_-4px_rgba(16,185,129,0.6),inset_0_1px_0_rgba(255,255,255,0.6)]'
                      : 'bg-gradient-to-b from-emerald-500/35 to-emerald-900/35 hover:from-emerald-400/45 border border-emerald-300/60 border-b-[3px] border-b-black/60 text-emerald-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]'
                  }`}
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 3. WARM DHIKR (#3) + SMART SEASONAL WIDGET (Ramadan / Friday / White Days / Dhul Hijjah) */}
        <div className={`grid grid-cols-1 lg:grid-cols-2 gap-4 pt-3 border-t ${rowDividerClass}`}>
          {/* Concept #3: Compact Warm Spiritual Dhikr & Silent Tasbih */}
          <div className="space-y-1.5 flex flex-col">
            <div className="flex items-center justify-between gap-2 px-1">
              <span className={`text-xs font-extrabold truncate ${labelHeadingClass}`}>
                ٣. الذكر والسبحة (طابع روحاني)
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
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

            <div className="flex-1 w-full rounded-[24px] relative overflow-hidden select-none border border-[#c9a45e]/80 border-b-[3px] border-b-[#785923] shadow-[0_16px_30px_-14px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,252,240,0.75)] bg-gradient-to-br from-[#fbf3df] via-[#f1e1bc] to-[#e0c791] text-[#0f2e25] flex flex-row items-stretch min-h-[150px]">
              {/* Feathered Warm Courtyard Image */}
              <div className="relative w-[34%] min-w-[88px] overflow-hidden shrink-0 bg-gradient-to-br from-[#d9b47a] to-[#8f6734]">
                {!courtyardFailed && (
                  <img
                    src={courtyardWarmImg}
                    alt="رواق المسجد المضيء"
                    onError={() => setCourtyardFailed(true)}
                    className="w-full h-full object-cover object-center"
                    referrerPolicy="no-referrer"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-l from-[#f7ecd2] via-[#f7ecd2]/35 to-transparent pointer-events-none" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#ebd6a6]/65 via-transparent to-transparent pointer-events-none" />
              </div>

              <div className="flex-1 min-w-0 p-3 flex flex-col justify-between gap-2">
                <div className="flex items-start justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={onCycleDhikr}
                    className="flex-1 min-w-0 text-right cursor-pointer hover:opacity-80"
                    title="اضغط لتبديل الذكر"
                  >
                    <span className="text-[9.5px] font-bold text-[#7a5b24] block truncate">
                      {adhkarPeriodLabel}
                    </span>
                    <p className="text-xs sm:text-[13px] font-black text-[#0f2e25] leading-snug line-clamp-2 mt-0.5">
                      {showDhikr ? currentDhikrText : '«سبحان الله وبحمده»'}
                    </p>
                  </button>

                  <div className="w-px self-stretch bg-[#0f2e25]/15 shrink-0" />

                  <div className="relative shrink-0 text-center min-w-[54px] px-1.5 py-1 rounded-xl bg-white/45 border border-[#b48f48]/35 shadow-[inset_0_2px_4px_rgba(120,89,35,0.16)] flex flex-col items-center justify-center">
                    <span className="text-[9px] font-bold text-[#475d55]">العداد</span>
                    <div className="relative flex items-center justify-center">
                      <AnimatePresence>
                        {tasbihRipples.map((id) => (
                          <motion.span
                            key={id}
                            aria-hidden="true"
                            initial={{ scale: 0.7, opacity: 0.6 }}
                            animate={{ scale: 1.9, opacity: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                            className="absolute w-7 h-7 rounded-full border-2 border-[#0b5c43] pointer-events-none"
                          />
                        ))}
                      </AnimatePresence>
                      <motion.span
                        key={subhaCount}
                        initial={{ scale: 1.22 }}
                        animate={{ scale: 1 }}
                        transition={{ duration: 0.16 }}
                        className="relative text-2xl font-black text-[#0f2e25] tabular-nums leading-none"
                      >
                        {toArabicNumbers(subhaCount)}
                      </motion.span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96, y: 1 }}
                    onClick={handleTasbihTap}
                    className="flex-1 min-h-10 bg-gradient-to-b from-[#137a5a] via-[#0b5c43] to-[#084532] text-[#fef9ee] font-black text-[11.5px] px-2.5 py-1.5 rounded-xl border-t border-emerald-200/40 border-b-[3px] border-b-[#03261b] shadow-[0_6px_14px_-4px_rgba(8,69,50,0.55),inset_0_1px_0_rgba(255,255,255,0.28)] flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-200 shrink-0" aria-hidden="true" />
                    <span>سبّح الآن</span>
                  </motion.button>

                  {subhaCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResetTasbihWithUndo}
                      aria-label="تصفير التسبيح"
                      className="min-h-10 px-2.5 py-1.5 rounded-xl bg-[#0f2e25]/10 hover:bg-[#0f2e25]/18 border-b-2 border-b-[#0f2e25]/25 text-[#0f2e25] cursor-pointer shrink-0 flex items-center justify-center"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onCycleDhikr}
                    className="min-h-10 px-3 py-1.5 rounded-xl bg-gradient-to-b from-white/75 to-[#f1e1bc] hover:from-white border border-[#a37f39]/50 border-b-2 border-b-[#8b6928]/65 text-[#0f2e25] text-[10.5px] font-bold cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    تبديل
                  </button>
                </div>
              </div>
            </div>
          </div>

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
                    <span className="text-xs font-black text-amber-100 block truncate">
                      {seasonalInfo.title}
                    </span>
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
                  <button
                    type="button"
                    onClick={handleToggleSeasonalAction}
                    className={`min-h-8 px-3 py-1 rounded-xl text-[10.5px] font-black transition-colors flex items-center gap-1 cursor-pointer border whitespace-nowrap ${
                      isSeasonalDone
                        ? 'bg-emerald-400 border-emerald-200 text-slate-950'
                        : 'bg-amber-300/20 hover:bg-amber-300/30 border-amber-300/45 text-amber-100'
                    }`}
                  >
                    <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>{isSeasonalDone ? seasonalInfo.doneLabel.replace(/\s*✓$/, '') : seasonalInfo.actionLabel}</span>
                  </button>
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
                    <span className="text-xs font-black truncate">
                      {readingInfo.surahName} · ص {toArabicNumbers(readingInfo.startPage)}
                    </span>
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

              <button
                type="button"
                onClick={handleCompleteReadingPortion}
                className={`min-h-10 px-4 py-1.5 rounded-xl text-[11px] font-black transition-all active:translate-y-[1px] flex items-center justify-center gap-1.5 cursor-pointer border-t border-white/35 whitespace-nowrap shrink-0 ${
                  isReadingDoneToday
                    ? 'bg-gradient-to-b from-emerald-300 to-emerald-500 border-b-[3px] border-b-emerald-900 text-slate-950 shadow-[0_6px_12px_-4px_rgba(16,185,129,0.5)]'
                    : 'bg-gradient-to-b from-emerald-400 via-emerald-500 to-emerald-700 border-b-[3px] border-b-emerald-950 text-white shadow-[0_6px_12px_-4px_rgba(16,185,129,0.45)]'
                }`}
              >
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{isReadingDoneToday ? 'تم ورد اليوم' : 'أتممت ورد اليوم'}</span>
              </button>
            </div>
          </div>

          {/* Distinctive 2x2 Circular Prayer-Arc Dial Pocket Widget */}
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
              style={!isAdaptiveGlass && todVisuals.useCustomBg ? { background: todVisuals.cardBg } : undefined}
              className={`w-full max-w-[190px] mx-auto aspect-square rounded-[26px] p-3 relative overflow-hidden select-none flex flex-col items-center justify-between border border-b-[3px] transition-all duration-500 ${
                isAdaptiveGlass
                  ? glassSurfaceClass
                  : `${todVisuals.borderColor} border-b-black/65 shadow-[0_16px_30px_-12px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.22)] text-white ${themeCardClass}`
              }`}
            >
              {!isAdaptiveGlass && (
                <div
                  style={{ background: todVisuals.ambientGlow }}
                  className="absolute inset-0 pointer-events-none"
                />
              )}

              <div className="relative z-10 w-full flex items-center justify-between gap-1 text-[9.5px] font-bold">
                <span className={`truncate tabular-nums ${isAdaptiveGlass ? glassMutedText : 'text-amber-200'}`}>
                  {toArabicNumbers(currentDayDigit)} {currentMonthName}
                </span>
                <span className={`tabular-nums ${isAdaptiveGlass ? glassAccentText : 'text-emerald-300'}`}>
                  {dailyBadgeLabel}
                </span>
              </div>

              {/* 3D Radial Prayer Progress Arc Gauge */}
              <div className="relative z-10 flex items-center justify-center w-[112px] h-[112px] my-auto">
                <svg
                  width="112"
                  height="112"
                  viewBox="0 0 112 112"
                  className="overflow-visible"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="hemmatyDialGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#34D399" />
                      <stop offset="100%" stopColor="#EABF55" />
                    </linearGradient>
                  </defs>
                  {/* Recessed outer dial groove */}
                  <circle
                    cx="56"
                    cy="56"
                    r={dialRadius}
                    fill={isAdaptiveGlass && isLightWallpaper ? 'rgba(255, 255, 255, 0.45)' : 'rgba(4, 14, 24, 0.42)'}
                    stroke={isAdaptiveGlass && isLightWallpaper ? 'rgba(15, 23, 42, 0.14)' : 'rgba(255, 255, 255, 0.14)'}
                    strokeWidth="7"
                  />
                  {/* Active emerald-to-gold arc */}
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
                  {/* Tactile golden tip bead */}
                  <circle
                    cx={dialKnobX}
                    cy={dialKnobY}
                    r="5.2"
                    fill="#FDE68A"
                    stroke="#785106"
                    strokeWidth="1.5"
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
                  <span
                    className={`text-[10px] font-bold truncate max-w-[78px] ${
                      isAdaptiveGlass && isLightWallpaper ? 'text-slate-800' : 'text-white/85'
                    }`}
                  >
                    {activeIqama ? `إقامة ${getArabicName(activeIqama.prayerKey)}` : nextPrayerArabic}
                  </span>
                  <span
                    dir="ltr"
                    className={`text-[18px] tabular-nums font-black leading-tight mt-0.5 ${
                      isAdaptiveGlass ? glassAccentText : 'text-amber-200'
                    }`}
                  >
                    {activeIqama
                      ? `${toArabicNumbers(activeIqama.remainingMinutes)} د`
                      : showLiveChronometer
                      ? chronometerText
                      : nextPrayerTime}
                  </span>
                  <span
                    className={`text-[8.5px] font-semibold truncate max-w-[76px] mt-0.5 ${
                      isAdaptiveGlass && isLightWallpaper ? 'text-emerald-800' : 'text-emerald-200/85'
                    }`}
                  >
                    {activeIqama ? 'للإقامة' : remainingFormatted}
                  </span>
                </div>
              </div>

              <button
                type="button"
                aria-disabled={(!isCurrentPrayed && !isCurrentArrived) || undefined}
                onClick={() => handleTogglePrayerWithUndo(currentObligatoryPrayer)}
                className={`relative z-10 w-full min-h-8 py-1 px-2 rounded-xl text-[10px] font-black transition-all flex items-center justify-center gap-1 border-t whitespace-nowrap ${
                  isCurrentPrayed
                    ? 'bg-gradient-to-b from-emerald-300 to-emerald-500 border-white/30 border-b-2 border-b-emerald-900 text-slate-950 cursor-pointer active:translate-y-[1px]'
                    : isCurrentArrived
                    ? isAdaptiveGlass && isLightWallpaper
                      ? 'bg-emerald-700/18 hover:bg-emerald-700/25 border-emerald-700/25 border-b-2 border-b-emerald-900/35 text-emerald-950 cursor-pointer active:translate-y-[1px]'
                      : 'bg-gradient-to-b from-emerald-500/45 to-emerald-800/45 hover:from-emerald-400/55 border-white/30 border-b-2 border-b-black/60 text-emerald-100 cursor-pointer active:translate-y-[1px]'
                    : isAdaptiveGlass && isLightWallpaper
                    ? 'bg-slate-900/8 border-slate-900/10 text-slate-600 cursor-not-allowed'
                    : 'bg-black/25 border-white/10 text-white/60 cursor-not-allowed'
                }`}
              >
                {isCurrentPrayed || isCurrentArrived ? (
                  <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
                ) : (
                  <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {isCurrentPrayed
                    ? 'تم'
                    : isCurrentArrived
                    ? `صليت ${currentObligatoryArabic}`
                    : 'انتظار الوقت'}
                </span>
              </button>
            </div>
          </div>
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

        {/* 5. NEW STANDALONE WIDGET PREVIEW: Prayer Hub Premium (مركز الصلاة) */}
        <PrayerHubPremiumPreview
          prayerTimes={prayerTimes}
          internalTime={internalTime}
          nextPrayer={nextPrayer}
          currentObligatoryPrayer={currentObligatoryPrayer}
          timeRemainingStr={timeRemainingStr}
          chronometerText={chronometerText}
          remainingFormatted={remainingFormatted}
          progressPct={progressPct}
          getArabicName={getArabicName}
          hijriDateText={`${toArabicNumbers(currentDayDigit)} ${currentMonthName} ${toArabicNumbers(currentYear)}`}
          cityLabel={cityLabel}
          backdropImageSrc={backdropImageSrc}
          prayedTodayMap={prayedTodayMap}
          dailyPrayedCount={dailyPrayedCount}
          onTogglePrayer={handleTogglePrayerWithUndo}
          onRequestPinWidget={onRequestPinWidget}
          isLightWallpaper={isLightWallpaper}
        />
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
