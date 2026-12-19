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
} from 'lucide-react';
import { toArabicNumbers } from '../../utils/hijri';
import { getMoonPhaseInfo } from '../../utils/moonPhase';
import type { AppSettings, PrayerTimes } from '../../types';
import type { NativeWidgetKind } from '../../services/athanAlarmPlugin';
import type { WidgetTheme } from './WidgetControls';
import type { WallpaperOption } from './useWidgetSimulatorLogic';
import { FourStageWidgetProgressBar } from './FourStageWidgetProgressBar';
import {
  resolveSeasonalWidgetMode,
  getActiveIqamaWindow,
  type SeasonalWidgetMode,
} from './widgetContentHelpers';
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
  if (!timeStr) return null;
  const match = timeStr.match(/(\d{1,2}):(\d{2})/);
  if (!match) return null;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  if (/م|pm/i.test(timeStr) && hours < 12) hours += 12;
  if (/ص|am/i.test(timeStr) && hours === 12) hours = 0;
  return hours * 60 + minutes;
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
  onUndo: () => void;
}

export const AndroidWidgetsShowcase: React.FC<AndroidWidgetsShowcaseProps> = ({
  currentWallpaper,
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
}) => {
  const [refreshingId, setRefreshingId] = useState<string | null>(null);
  const [tasbihRipples, setTasbihRipples] = useState<number[]>([]);
  const [courtyardFailed, setCourtyardFailed] = useState(false);
  const [ramadanImgFailed, setRamadanImgFailed] = useState(false);

  // Practical Feature #4: Transparent / adaptive wallpaper glass mode
  const [isAdaptiveGlass, setIsAdaptiveGlass] = useState(false);
  // Practical Feature #5: Preview toggle for the 15-min post-Athan Iqama window
  const [previewIqama, setPreviewIqama] = useState(false);
  // Practical Feature #3: Auto / preview mode for the seasonal widget
  const [seasonalOverride, setSeasonalOverride] = useState<SeasonalWidgetMode | 'auto'>('auto');
  // Practical Feature #6: Instant Undo toast
  const [undoNotice, setUndoNotice] = useState<UndoNotice | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  const showUndo = (message: string, onUndo: () => void) => {
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    setUndoNotice({ message, onUndo });
    undoTimerRef.current = window.setTimeout(() => {
      setUndoNotice(null);
      undoTimerRef.current = null;
    }, 5200);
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

  // Wrapped prayer toggle with Undo
  const handleTogglePrayerWithUndo = (prayerKey: string) => {
    const wasPrayed = prayedTodayMap[prayerKey] === true;
    const pName = getArabicName(prayerKey);
    onToggleMarkPrayed(prayerKey);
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
  const progressPct = getPrayerProgressPercent();
  const nextPrayerArabic = nextPrayer === 'Sunrise' ? 'الشروق' : getArabicName(nextPrayer);
  const nextPrayerTime = toArabicNumbers((prayerTimes as Record<string, string>)[nextPrayer] || '١٢:٥٤ م');
  const chronometerText = toArabicNumbers(getChronometerClock(timeRemainingStr));
  const remainingFormatted = getFormattedTimeRemaining(timeRemainingStr);
  const isCurrentPrayed = prayedTodayMap[currentObligatoryPrayer] === true;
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
    const diffToMaghrib = isBeforeMaghrib ? maghribMins - nowMins : 1440 - nowMins + maghribMins;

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
              onClick={() => onOpenStudio('main')}
              className="min-h-9 px-3 py-1.5 rounded-[var(--radius-row)] border border-line bg-surface-raised hover:bg-surface-raised/80 text-[11px] font-bold text-text-primary flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-gold-text shrink-0" aria-hidden="true" />
              <span>تخصيص</span>
            </button>
          </div>
        </div>

        {/* Compact Single-Row Theme Strip */}
        {!isAdaptiveGlass && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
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
      </div>

      {/* Simulated Launcher Wallpaper */}
      <div
        className={`relative rounded-[26px] border p-3.5 sm:p-5 transition-all duration-500 space-y-5 ${currentWallpaper.style}`}
      >
        {/* Instant Undo Toast Banner (Feature #6) */}
        <AnimatePresence>
          {undoNotice && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="sticky top-2 z-30 mx-auto max-w-md rounded-xl bg-[#072421] border border-emerald-400/45 text-white px-3.5 py-2 shadow-xl flex items-center justify-between gap-3 text-xs"
            >
              <span className="font-bold truncate">{undoNotice.message}</span>
              <button
                type="button"
                onClick={() => {
                  undoNotice.onUndo();
                  setUndoNotice(null);
                  if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
                }}
                className="min-h-7 px-2.5 py-1 rounded-lg bg-amber-300 hover:bg-amber-200 text-slate-950 font-black text-[11px] flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Undo2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>تراجع</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 1. COMPACT MAIN INTEGRATED WIDGET (Tightened to match concept #1 proportions) */}
        <div className="space-y-2 max-w-[540px] mx-auto w-full">
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="text-right min-w-0">
              <span className={`text-xs font-extrabold block truncate ${labelHeadingClass}`}>
                ١. المركز الشامل للصلاة (حجم مدمج ٤×٢)
              </span>
              <span className={`text-[10.5px] font-medium ${labelSubClass}`}>
                أصغر وأرتب · صفّ واحد للصلوات + عدّاد الإقامة بعد الأذان
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onRequestPinWidget('main')}
                className="min-h-7 px-2.5 py-1 rounded-lg bg-accent text-white text-[10.5px] font-bold cursor-pointer whitespace-nowrap flex items-center gap-1"
              >
                <Pin className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>تثبيت</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenStudio('main')}
                className={`min-h-7 px-2 py-1 rounded-lg border text-[10.5px] font-bold cursor-pointer whitespace-nowrap ${labelBtnClass}`}
              >
                تخصيص
              </button>
            </div>
          </div>

          <div
            className={`w-full rounded-[22px] relative overflow-hidden select-none border transition-all duration-300 ${
              isAdaptiveGlass
                ? glassSurfaceClass
                : `border-amber-300/35 shadow-xl text-white ${themeCardClass}`
            }`}
          >
            {!isAdaptiveGlass && (
              <div className="absolute inset-0 bg-gradient-to-l from-[#041416]/72 via-[#061c1d]/62 to-[#041418]/76 pointer-events-none" />
            )}

            <div className="relative z-10 flex flex-col">
              {/* Compact Always-Horizontal Split (no stacked tall banner!) */}
              <div className="flex flex-row items-stretch">
                {/* Side Mosque Thumbnail */}
                {showBackdropPhoto && (
                  <div className="relative w-[24%] sm:w-[27%] min-w-[78px] overflow-hidden shrink-0">
                    <img
                      src={backdropImageSrc}
                      alt="خلفية المسجد"
                      className="w-full h-full object-cover object-center"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-l from-[#051a1b] via-[#051a1b]/25 to-transparent pointer-events-none" />
                    {showMoonPhase && (
                      <span
                        title={getMoonPhaseInfo(currentDayDigit).name}
                        className="absolute top-1.5 right-1.5 text-[11px] leading-none bg-black/45 px-1.5 py-0.5 rounded-md border border-white/10"
                      >
                        {moonIcon}
                      </span>
                    )}
                  </div>
                )}

                {/* Compact Content Column */}
                <div className="flex-1 min-w-0 px-3 pt-2.5 pb-2 flex flex-col justify-between gap-1.5">
                  {/* Tight Header */}
                  {showDate && (
                    <div
                      className={`flex items-center justify-between gap-2 pb-1 border-b text-[10px] font-bold ${
                        isAdaptiveGlass && isLightWallpaper ? 'border-slate-900/10' : 'border-white/12'
                      }`}
                    >
                      <span className="truncate tabular-nums flex items-center gap-1">
                        <Calendar className={`w-3 h-3 shrink-0 ${isAdaptiveGlass ? glassAccentText : 'text-emerald-300'}`} aria-hidden="true" />
                        <span>
                          {toArabicNumbers(currentDayDigit)} {currentMonthName} {toArabicNumbers(currentYear)}
                        </span>
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className={`truncate max-w-[72px] flex items-center gap-0.5 ${isAdaptiveGlass ? glassMutedText : 'text-amber-100/85'}`}>
                          <MapPin className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                          <span>{cityLabel}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => triggerRefreshSpin('main')}
                          aria-label="تحديث الويدجيت"
                          className="w-5 h-5 rounded-md hover:bg-white/10 flex items-center justify-center cursor-pointer"
                        >
                          <RotateCw
                            className={`w-2.5 h-2.5 transition-transform duration-500 ${
                              refreshingId === 'main' ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Center Row: Countdown OR Active Iqama Window + Clean Unboxed Prayer Row */}
                  {showNextPrayerBox && (
                    <div className="flex items-center gap-2.5 py-0.5">
                      {/* Countdown / Iqama */}
                      <div className="shrink-0 text-center min-w-[78px] sm:min-w-[88px]">
                        <span
                          className={`text-[10px] font-extrabold block leading-tight truncate ${
                            activeIqama
                              ? isAdaptiveGlass && isLightWallpaper
                                ? 'text-emerald-800'
                                : 'text-emerald-300'
                              : ''
                          }`}
                        >
                          {activeIqama
                            ? `إقامة ${getArabicName(activeIqama.prayerKey)}`
                            : nextPrayerArabic}
                        </span>
                        <span
                          dir="ltr"
                          className={`text-xl sm:text-2xl font-black tabular-nums leading-tight block ${
                            isAdaptiveGlass ? glassAccentText : 'text-amber-300'
                          }`}
                        >
                          {activeIqama
                            ? `${toArabicNumbers(activeIqama.remainingMinutes)} د`
                            : showLiveChronometer
                            ? chronometerText
                            : nextPrayerTime}
                        </span>
                        {showContextBadge && contextBadge && !activeIqama && (
                          <span className="text-[9px] font-bold text-amber-200 block truncate">
                            {contextBadge.text}
                          </span>
                        )}
                      </div>

                      {showAllPrayersRow && (
                        <div className={`w-px self-stretch shrink-0 ${isAdaptiveGlass ? glassDivider : 'bg-amber-200/20'}`} />
                      )}

                      {/* Unboxed Compact 5/6 Prayer Row (no nested pill clutter!) */}
                      {showAllPrayersRow && (
                        <div className="flex-1 min-w-0 grid grid-cols-5 gap-0.5 text-center">
                          {OBLIGATORY_KEYS.map((pKey) => {
                            const isNext = nextPrayer === pKey && !activeIqama;
                            const isIqamaNow = activeIqama?.prayerKey === pKey;
                            const isPrayed = prayedTodayMap[pKey] === true;
                            const IconComp = getPrayerIcon(pKey);
                            const pTime = toArabicNumbers(
                              ((prayerTimes as Record<string, string>)[pKey] || '٠٠:٠٠').replace(/\s*[صم]/g, '')
                            );
                            return (
                              <button
                                key={pKey}
                                type="button"
                                onClick={() => handleTogglePrayerWithUndo(pKey)}
                                className={`py-1 px-0.5 rounded-lg transition-colors cursor-pointer flex flex-col items-center gap-0.5 ${
                                  isIqamaNow
                                    ? 'bg-emerald-500/25 text-emerald-200 font-black'
                                    : isNext
                                    ? isAdaptiveGlass && isLightWallpaper
                                      ? 'bg-emerald-700/15 text-emerald-950 font-black'
                                      : 'bg-amber-300/20 text-amber-200 font-black'
                                    : isPrayed
                                    ? isAdaptiveGlass && isLightWallpaper
                                      ? 'text-emerald-800 font-bold'
                                      : 'text-emerald-300 font-bold'
                                    : 'opacity-80 hover:opacity-100 hover:bg-white/10'
                                }`}
                                title={`اضغط لتوثيق صلاة ${getArabicName(pKey)}`}
                              >
                                <IconComp className="w-3 h-3 shrink-0" aria-hidden="true" />
                                <span className="text-[9px] leading-none truncate w-full">
                                  {getArabicName(pKey)}
                                </span>
                                <span className="text-[9px] tabular-nums font-bold leading-none">
                                  {isPrayed ? '✓' : pTime}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Slim Progress Bar */}
                  {showProgressBar && (
                    <FourStageWidgetProgressBar
                      progressPct={activeIqama ? activeIqama.progressPct : progressPct}
                      slim
                    />
                  )}
                </div>
              </div>

              {/* Single Sleek Bottom Status/Log Bar (matches concept #1) */}
              {showMarkPrayedBtn && (
                <div
                  className={`px-3 py-1.5 border-t flex items-center justify-between gap-2 text-[10.5px] ${
                    isAdaptiveGlass
                      ? isLightWallpaper
                        ? 'bg-white/45 border-slate-900/10'
                        : 'bg-black/25 border-white/15'
                      : 'bg-[#031514]/88 border-amber-200/15'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleTogglePrayerWithUndo(currentObligatoryPrayer)}
                    className={`min-h-7 px-3 py-1 rounded-full font-black flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
                      isCurrentPrayed
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    }`}
                  >
                    <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>{isCurrentPrayed ? `تمت ${currentObligatoryArabic}` : 'توثيق الصلاة'}</span>
                  </button>

                  <div className="flex items-center gap-2 shrink-0 font-bold">
                    {showDailyCompletion && (
                      <span className={`tabular-nums text-[10px] ${isAdaptiveGlass ? glassMutedText : 'text-emerald-300'}`}>
                        {dailyBadgeLabel}
                      </span>
                    )}
                    <span className={`text-[10px] ${isAdaptiveGlass ? glassMutedText : 'text-white/75'}`}>
                      {isCurrentPrayed ? 'تقبل الله' : 'لم تُصلَّ بعد'}
                    </span>
                  </div>
                </div>
              )}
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
              className={`w-full rounded-[22px] p-2 border grid grid-cols-5 gap-1.5 select-none ${
                isAdaptiveGlass
                  ? glassSurfaceClass
                  : 'bg-gradient-to-l from-[#061e1d] to-[#05181c] border-amber-300/30 text-white shadow-lg'
              }`}
            >
              {OBLIGATORY_KEYS.map((pKey) => {
                const isPrayed = prayedTodayMap[pKey] === true;
                const isCurrent = currentObligatoryPrayer === pKey;
                const IconComp = getPrayerIcon(pKey);
                return (
                  <button
                    key={pKey}
                    type="button"
                    onClick={() => handleTogglePrayerWithUndo(pKey)}
                    className={`min-h-[54px] rounded-xl flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer border ${
                      isPrayed
                        ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-300 font-black'
                        : isCurrent
                        ? isAdaptiveGlass && isLightWallpaper
                          ? 'bg-slate-900/10 border-emerald-700/40 text-emerald-900 font-bold'
                          : 'bg-amber-300/15 border-amber-300/45 text-amber-200 font-bold'
                        : isAdaptiveGlass && isLightWallpaper
                        ? 'bg-transparent border-slate-900/10 text-slate-700 hover:bg-slate-900/5'
                        : 'bg-white/[0.04] border-white/10 text-white/75 hover:bg-white/10'
                    }`}
                  >
                    {isPrayed ? (
                      <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <IconComp className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span className="text-[10px] leading-none">{getArabicName(pKey)}</span>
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
              className={`w-full rounded-[24px] overflow-hidden select-none border flex items-center justify-between min-h-[70px] ${
                isAdaptiveGlass
                  ? glassSurfaceClass
                  : 'bg-gradient-to-l from-[#061e1d] via-[#072626] to-[#05181c] border-amber-300/30 text-white shadow-lg'
              }`}
            >
              {showBackdropPhoto && (
                <div className="relative w-20 self-stretch overflow-hidden shrink-0">
                  <img
                    src={backdropImageSrc}
                    alt="صورة المسجد المصغرة"
                    className="w-full h-full object-cover object-center"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-l from-[#061e1d] via-[#061e1d]/30 to-transparent pointer-events-none" />
                </div>
              )}

              <div className="flex-1 min-w-0 px-3 text-center">
                <span className="text-[11px] font-bold block truncate">
                  {activeIqama ? `إقامة ${getArabicName(activeIqama.prayerKey)}` : nextPrayerArabic}
                </span>
                <span
                  dir="ltr"
                  className={`text-xl font-black tabular-nums leading-tight block ${
                    isAdaptiveGlass ? glassAccentText : 'text-amber-200'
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

              <div className="px-3 shrink-0">
                <button
                  type="button"
                  onClick={() => handleTogglePrayerWithUndo(currentObligatoryPrayer)}
                  aria-label={isCurrentPrayed ? `تمت صلاة ${currentObligatoryArabic}` : `توثيق صلاة ${currentObligatoryArabic}`}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer border-2 ${
                    isCurrentPrayed
                      ? 'bg-emerald-500 border-emerald-200 text-slate-950'
                      : 'bg-emerald-600/25 hover:bg-emerald-500/40 border-emerald-400/70 text-emerald-200'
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

            <div className="flex-1 w-full rounded-[22px] relative overflow-hidden select-none border border-[#c9a86a]/65 shadow-lg bg-gradient-to-l from-[#f7ecd2] via-[#f1e1be] to-[#e4cf9f] text-[#0f2e25] flex flex-row items-stretch min-h-[146px]">
              {/* Always-horizontal Warm Courtyard Side Image */}
              <div className="relative w-[30%] min-w-[82px] overflow-hidden shrink-0 bg-gradient-to-br from-[#d9b47a] to-[#8f6734]">
                {!courtyardFailed && (
                  <img
                    src={courtyardWarmImg}
                    alt="رواق المسجد المضيء"
                    onError={() => setCourtyardFailed(true)}
                    className="w-full h-full object-cover object-center"
                    referrerPolicy="no-referrer"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-l from-[#f7ecd2] via-[#f7ecd2]/20 to-transparent pointer-events-none" />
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
                      «{showDhikr ? currentDhikrText : 'سبحان الله وبحمده'}»
                    </p>
                  </button>

                  <div className="w-px self-stretch bg-[#0f2e25]/15 shrink-0" />

                  <div className="relative shrink-0 text-center min-w-[48px] flex flex-col items-center justify-center">
                    <span className="text-[9.5px] font-bold text-[#475d55]">العداد</span>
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
                    whileTap={{ scale: 0.96 }}
                    onClick={handleTasbihTap}
                    className="flex-1 min-h-9 bg-[#0b5c43] hover:bg-[#094a36] text-[#fef9ee] font-black text-[11px] px-2.5 py-1.5 rounded-xl flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-3 h-3 text-amber-200 shrink-0" aria-hidden="true" />
                    <span>سبّح الآن</span>
                  </motion.button>

                  {subhaCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResetTasbihWithUndo}
                      aria-label="تصفير التسبيح"
                      className="min-h-9 px-2 py-1.5 rounded-xl bg-[#0f2e25]/10 hover:bg-[#0f2e25]/18 text-[#0f2e25] cursor-pointer shrink-0 flex items-center justify-center"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onCycleDhikr}
                    className="min-h-9 px-2.5 py-1.5 rounded-xl bg-[#f7ecd2]/85 hover:bg-white/60 border border-[#a37f39]/45 text-[#0f2e25] text-[10.5px] font-bold cursor-pointer shrink-0 whitespace-nowrap"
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

            <div className="flex-1 w-full rounded-[22px] relative overflow-hidden select-none border border-amber-300/35 shadow-lg bg-gradient-to-br from-[#072629] via-[#061c24] to-[#081523] text-white min-h-[126px] flex flex-col justify-between">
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
                <div className="absolute inset-0 bg-gradient-to-t from-[#041418]/92 via-[#061e24]/70 to-[#051822]/70" />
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
                    <span>{isSeasonalDone ? seasonalInfo.doneLabel : seasonalInfo.actionLabel}</span>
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
              className={`w-full rounded-[22px] p-3.5 border select-none flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isAdaptiveGlass
                  ? glassSurfaceClass
                  : 'bg-gradient-to-l from-[#072320] via-[#061e1c] to-[#041416] border-amber-300/30 text-white shadow-lg'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                    isAdaptiveGlass && isLightWallpaper
                      ? 'bg-emerald-700/12 border-emerald-700/25 text-emerald-900'
                      : 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300'
                  }`}
                >
                  <BookOpen className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black truncate">
                      {readingInfo.surahName} · ص {toArabicNumbers(readingInfo.startPage)}
                    </span>
                    <span
                      className={`text-[10px] font-bold tabular-nums shrink-0 ${
                        isAdaptiveGlass ? glassMutedText : 'text-amber-200'
                      }`}
                    >
                      {toArabicNumbers(khatmaPercent)}٪
                    </span>
                  </div>
                  <div className={`h-1.5 rounded-full overflow-hidden ${isAdaptiveGlass && isLightWallpaper ? 'bg-slate-900/12' : 'bg-white/15'}`}>
                    <div
                      className="h-full rounded-full bg-gradient-to-l from-emerald-400 to-amber-300 transition-all duration-300"
                      style={{ width: `${khatmaPercent}%` }}
                    />
                  </div>
                  <span className={`text-[10px] font-medium block truncate ${isAdaptiveGlass ? glassMutedText : 'text-white/70'}`}>
                    الورد اليومي: {toArabicNumbers(smartSettings.readingPortion.dailyPagesGoal)} صفحة · التزام{' '}
                    {toArabicNumbers(smartSettings.readingPortion.streakDays || 0)} يوم
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCompleteReadingPortion}
                className={`min-h-9 px-3.5 py-1.5 rounded-xl text-[11px] font-black transition-colors flex items-center justify-center gap-1.5 cursor-pointer border whitespace-nowrap shrink-0 ${
                  isReadingDoneToday
                    ? 'bg-emerald-500 border-emerald-300 text-slate-950'
                    : 'bg-emerald-600 hover:bg-emerald-500 border-emerald-400/50 text-white'
                }`}
              >
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{isReadingDoneToday ? 'تم ورد اليوم ✓' : 'أتممت ورد اليوم'}</span>
              </button>
            </div>
          </div>

          {/* Harmonized 2x2 Pocket Square */}
          <div className="lg:col-span-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2 px-1">
              <span className={`text-xs font-extrabold truncate ${labelHeadingClass}`}>
                المصغّر (٢×٢)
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
              className={`w-full max-w-[178px] mx-auto aspect-square rounded-[22px] p-3 relative overflow-hidden select-none flex flex-col justify-between border ${
                isAdaptiveGlass
                  ? glassSurfaceClass
                  : 'border-amber-300/35 shadow-lg bg-[#061d1c] text-white'
              }`}
            >
              {showBackdropPhoto && (
                <div className="absolute inset-0 pointer-events-none overflow-hidden shrink-0 z-0">
                  <img
                    src={backdropImageSrc}
                    alt="خلفية المسجد"
                    className="w-full h-full object-cover object-center"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-[#05181a]/78" />
                </div>
              )}

              <div className="relative z-10 flex flex-col justify-between h-full">
                <div className="flex items-center justify-between gap-1 text-[9.5px] font-bold">
                  <span className={`truncate tabular-nums ${isAdaptiveGlass ? glassMutedText : 'text-amber-200'}`}>
                    {toArabicNumbers(currentDayDigit)} {currentMonthName}
                  </span>
                  <span className={`tabular-nums ${isAdaptiveGlass ? glassAccentText : 'text-emerald-300'}`}>
                    {dailyBadgeLabel}
                  </span>
                </div>

                <div className="text-center my-auto space-y-0.5">
                  <p className="text-xs font-black truncate">
                    {activeIqama ? `إقامة ${getArabicName(activeIqama.prayerKey)}` : nextPrayerArabic}
                  </p>
                  <p
                    dir="ltr"
                    className={`text-xl tabular-nums font-black leading-tight ${
                      isAdaptiveGlass ? glassAccentText : 'text-amber-300'
                    }`}
                  >
                    {activeIqama
                      ? `${toArabicNumbers(activeIqama.remainingMinutes)} د`
                      : showLiveChronometer
                      ? chronometerText
                      : nextPrayerTime}
                  </p>
                  {!activeIqama && (
                    <p className={`text-[9.5px] font-semibold truncate ${isAdaptiveGlass ? glassMutedText : 'text-emerald-200/90'}`}>
                      {remainingFormatted}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleTogglePrayerWithUndo(currentObligatoryPrayer)}
                  className={`w-full min-h-7 py-1 px-2 rounded-lg text-[9.5px] font-black transition-colors flex items-center justify-center gap-1 cursor-pointer border whitespace-nowrap ${
                    isCurrentPrayed
                      ? 'bg-emerald-400 border-emerald-200 text-slate-950'
                      : 'bg-emerald-600/35 hover:bg-emerald-500/45 border-emerald-400/45 text-emerald-100'
                  }`}
                >
                  <Check className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                  <span>{isCurrentPrayed ? 'تم' : `صليت ${currentObligatoryArabic}`}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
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
