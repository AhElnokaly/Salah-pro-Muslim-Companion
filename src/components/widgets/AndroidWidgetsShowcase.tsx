/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  RotateCw,
  RotateCcw,
  Check,
  Bell,
  BellOff,
  Palette,
  SlidersHorizontal,
  Pin,
  Sparkles,
  Moon,
  MapPin,
} from 'lucide-react';
import { toArabicNumbers } from '../../utils/hijri';
import { getMoonPhaseInfo } from '../../utils/moonPhase';
import type { AppSettings, PrayerTimes } from '../../types';
import type { WidgetTheme } from './WidgetControls';
import type { WallpaperOption } from './useWidgetSimulatorLogic';
import { FourStageWidgetProgressBar } from './FourStageWidgetProgressBar';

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
  onCycleDhikr: () => void;
  prayedTodayMap: Record<string, boolean>;
  currentObligatoryPrayer: string;
  onToggleMarkPrayed: (prayerKey?: string) => void;
  isKhushuPreviewActive: boolean;
  setIsKhushuPreviewActive: React.Dispatch<React.SetStateAction<boolean>>;
  showLiveChronometer: boolean;
  onOpenStudio: (preset?: 'hero' | 'digital' | 'spiritual' | 'minimal' | 'material') => void;
  onPinWidget: () => void;
}

const SHOWCASE_THEMES: Array<{ id: WidgetTheme; label: string; dotClass: string }> = [
  {
    id: 'material_you',
    label: 'تدرج النظام',
    dotClass: 'bg-gradient-to-tr from-teal-400 via-emerald-400 to-sky-400 border border-teal-200',
  },
  {
    id: 'auto',
    label: 'تلقائي حسب الوقت',
    dotClass: 'bg-gradient-to-tr from-indigo-900 via-amber-400 to-sky-400 border border-amber-300',
  },
  { id: 'dark-blue', label: 'كحلي ليلي', dotClass: 'bg-sky-800' },
  { id: 'green', label: 'زمردي', dotClass: 'bg-emerald-500' },
  { id: 'gold', label: 'ذهبي', dotClass: 'bg-amber-400' },
  { id: 'amber', label: 'غروب دافئ', dotClass: 'bg-orange-500' },
  { id: 'onyx', label: 'داكن عميق', dotClass: 'bg-zinc-950 border border-zinc-600' },
  { id: 'glass', label: 'زجاج بلوري', dotClass: 'bg-zinc-200 border border-zinc-400' },
];

export const AndroidWidgetsShowcase: React.FC<AndroidWidgetsShowcaseProps> = ({
  currentWallpaper,
  widgetTheme,
  setWidgetTheme,
  getWidgetThemeClass,
  internalTime,
  prayerTimes,
  currentPrayer,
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
  onCycleDhikr,
  prayedTodayMap,
  currentObligatoryPrayer,
  onToggleMarkPrayed,
  isKhushuPreviewActive,
  setIsKhushuPreviewActive,
  showLiveChronometer,
  onOpenStudio,
  onPinWidget,
}) => {
  const [refreshingId, setRefreshingId] = useState<string | null>(null);

  const triggerRefreshSpin = (id: string) => {
    setRefreshingId(id);
    setTimeout(() => setRefreshingId((prev) => (prev === id ? null : prev)), 600);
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

  const showBackdropPhoto = widgetTheme !== 'material_you';
  const themeCardClass = getWidgetThemeClass(widgetTheme);
  const progressPct = getPrayerProgressPercent();
  const nextPrayerArabic = nextPrayer === 'Sunrise' ? 'الشروق' : `صلاة ${getArabicName(nextPrayer)}`;
  const nextPrayerTime = toArabicNumbers((prayerTimes as Record<string, string>)[nextPrayer] || '١٢:٥٤ م');
  const chronometerText = toArabicNumbers(getChronometerClock(timeRemainingStr));
  const remainingFormatted = getFormattedTimeRemaining(timeRemainingStr);
  const isCurrentPrayed = prayedTodayMap[currentObligatoryPrayer] === true;
  const currentObligatoryArabic = getArabicName(currentObligatoryPrayer);
  const cityLabel = settings.cityName && settings.cityName !== 'مواقيت الصلاة' ? settings.cityName : 'القاهرة';
  const moonPhaseName = getMoonPhaseInfo(currentDayDigit).name;

  const tasbeehMilestoneReached = subhaCount > 0 && (subhaCount % 33 === 0 || subhaCount % 100 === 0);

  return (
    <div className="p-4 sm:p-5 space-y-5" dir="rtl">
      {/* Top Bar: Theme Strip + Jump to Studio */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="text-right">
            <h4 className="text-sm font-extrabold text-text-primary flex items-center gap-1.5">
              <Palette className="w-4 h-4 text-accent-text shrink-0" />
              <span>جرّب أشكال الويدجيت الـ ٤ قبل التثبيت على الأندرويد</span>
            </h4>
            <p className="text-xs text-text-muted mt-0.5">
              جميع الأزرار داخل البطاقات تفاعلية: جرّب ✓ صليت، التسبيح، تبديل الذكر، وعدّاد الثواني الحي
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenStudio()}
            className="min-h-10 px-3.5 py-2 rounded-[var(--radius-row)] border border-line bg-surface-raised hover:bg-surface-raised/80 text-xs font-bold text-text-primary flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-gold-text shrink-0" />
            <span>استوديو التخصيص التفصيلي</span>
          </button>
        </div>

        {/* Theme Selector Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {SHOWCASE_THEMES.map((t) => {
            const isSelected = widgetTheme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setWidgetTheme(t.id)}
                className={`min-h-10 px-2.5 py-2 rounded-[var(--radius-row)] border text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  isSelected
                    ? 'bg-accent/15 border-accent text-accent-text'
                    : 'bg-surface-raised/60 border-line text-text-secondary hover:text-text-primary'
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${t.dotClass}`} />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive 4 Android Widgets Gallery on Simulated Launcher Wallpaper */}
      <div
        className={`rounded-[26px] border p-4 sm:p-5 transition-all duration-500 space-y-6 ${currentWallpaper.style}`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* WIDGET 1: 4x3 Main Integrated Widget */}
          <div className="lg:col-span-7 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-white/90 px-1">
              <div className="text-right min-w-0">
                <span className="text-xs font-extrabold block truncate">
                  ١. هِمَّتي — الويدجيت المتكامل
                </span>
                <span className="text-[11px] text-white/65 font-medium">
                  المقاس: ٤×٣ · مواقيت يومية، عدّاد ثوانٍ حي، وتوثيق الصلاة
                </span>
              </div>
              <button
                type="button"
                onClick={() => onOpenStudio('hero')}
                className="min-h-9 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-bold text-white cursor-pointer whitespace-nowrap shrink-0"
              >
                تخصيص المحتوى
              </button>
            </div>

            {/* Authentic 4x3 Android Card */}
            <div
              className={`w-full rounded-[24px] p-3.5 relative overflow-hidden select-none transition-all duration-300 ${themeCardClass}`}
            >
              {showBackdropPhoto && (
                <div className="absolute inset-0 pointer-events-none overflow-hidden shrink-0 z-0">
                  <img
                    src={backdropImageSrc}
                    alt="خلفية المسجد"
                    className="w-full h-full object-cover object-center"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-[#070E20]/75" />
                </div>
              )}

              <div className="relative z-10 space-y-2.5">
                {/* Header: Hijri Date, City, Moon Phase */}
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2 text-[11px] font-bold">
                  <span className="text-white/95 truncate">
                    {dayNameArabic} •{' '}
                    <span className="text-amber-300 tabular-nums">
                      {toArabicNumbers(currentDayDigit)} {currentMonthName} {toArabicNumbers(currentYear)} هـ
                    </span>
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-slate-300 text-[10px] flex items-center gap-0.5 truncate max-w-[95px]">
                      <MapPin className="w-3 h-3 text-amber-300 shrink-0" />
                      <span className="truncate">{cityLabel}</span>
                    </span>
                    <span className="text-amber-300 bg-black/35 px-2 py-0.5 rounded-full text-[10px] flex items-center gap-1 border border-white/10">
                      <Moon className="w-2.5 h-2.5 shrink-0" />
                      <span>{moonPhaseName}</span>
                    </span>
                  </div>
                </div>

                {/* Next Prayer + Live Chronometer + Progress Bar */}
                <div className="space-y-1.5 py-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-black text-white truncate">
                      {nextPrayer === 'Sunrise' ? 'الوقت القادم: الشروق' : `الصلاة القادمة: ${nextPrayerArabic}`}
                    </span>
                    <span className="text-xs tabular-nums font-black text-amber-300 bg-black/35 px-2.5 py-0.5 rounded-lg border border-white/10 shrink-0">
                      {nextPrayerTime}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                    <span className="text-amber-200 truncate">
                      ⏳ متبقي: {remainingFormatted}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {showLiveChronometer && (
                        <span
                          dir="ltr"
                          className="tabular-nums font-mono font-black text-[11px] text-emerald-300 bg-black/35 px-2 py-0.5 rounded-md border border-emerald-400/25"
                        >
                          {chronometerText}
                        </span>
                      )}
                      <span className="text-slate-300 tabular-nums text-[10px]">
                        ({toArabicNumbers(progressPct)}٪)
                      </span>
                      <button
                        type="button"
                        onClick={() => triggerRefreshSpin('main')}
                        aria-label="تحديث الويدجيت المتكامل"
                        className="w-6 h-6 rounded-md bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/30 text-amber-300 flex items-center justify-center cursor-pointer"
                      >
                        <RotateCw
                          className={`w-3 h-3 transition-transform duration-500 ${
                            refreshingId === 'main' ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  <FourStageWidgetProgressBar progressPct={progressPct} />
                </div>

                {/* 6 Prayers Row */}
                <div className="grid grid-cols-6 gap-1 text-center">
                  {(['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const).map((pKey) => {
                    const isNext = nextPrayer === pKey;
                    const isPrayed = pKey !== 'Sunrise' && prayedTodayMap[pKey] === true;
                    const label = pKey === 'Sunrise' ? 'الشروق' : getArabicName(pKey);
                    const pTime = toArabicNumbers((prayerTimes as Record<string, string>)[pKey] || '٠٠:٠٠');
                    return (
                      <button
                        key={pKey}
                        type="button"
                        disabled={pKey === 'Sunrise'}
                        onClick={() => pKey !== 'Sunrise' && onToggleMarkPrayed(pKey)}
                        className={`py-1.5 px-1 rounded-xl border transition-colors cursor-pointer disabled:cursor-default ${
                          isNext
                            ? 'bg-amber-400 border-amber-300 text-slate-950 font-black'
                            : isPrayed
                            ? 'bg-emerald-500/25 border-emerald-400/40 text-emerald-200 font-bold'
                            : 'bg-white/10 border-white/10 text-white hover:bg-white/15'
                        }`}
                      >
                        <span
                          className={`text-[9.5px] block truncate ${
                            isNext
                              ? 'text-slate-950 font-black'
                              : isPrayed
                              ? 'text-emerald-300 font-bold'
                              : pKey === 'Sunrise'
                              ? 'text-amber-300 font-bold'
                              : 'text-slate-300'
                          }`}
                        >
                          {isPrayed ? `${label} ✓` : label}
                        </span>
                        <span className="text-[9.5px] tabular-nums font-black block mt-0.5 leading-none">
                          {pTime}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Tappable Spiritual Dhikr */}
                <button
                  type="button"
                  onClick={onCycleDhikr}
                  className="w-full text-center py-1 px-2 rounded-xl hover:bg-white/5 transition-colors cursor-pointer"
                  title="اضغط لتبديل الذكر"
                >
                  <p className="text-[11px] font-bold text-amber-100 font-serif leading-snug line-clamp-2">
                    {currentDhikrText}
                  </p>
                </button>

                {/* Bottom Interactive Action Bar */}
                <div className="flex items-center gap-1.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() => setSubhaCount((c) => c + 1)}
                    className="flex-1 min-h-9 bg-amber-400 hover:bg-amber-300 active:scale-[0.98] text-slate-950 font-black text-[11px] px-2.5 py-1.5 rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <span>
                      📿 تسبيح ({toArabicNumbers(subhaCount)}){tasbeehMilestoneReached ? ' ✓' : ''}
                    </span>
                  </button>

                  {subhaCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setSubhaCount(0)}
                      aria-label="تصفير عداد التسبيح"
                      className="min-h-9 px-2.5 py-1.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/30 text-amber-300 text-xs font-bold cursor-pointer shrink-0 flex items-center justify-center"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onToggleMarkPrayed(currentObligatoryPrayer)}
                    className={`min-h-9 px-2.5 py-1.5 rounded-xl text-[10.5px] font-black transition-all flex items-center justify-center gap-1 cursor-pointer shrink-0 border whitespace-nowrap ${
                      isCurrentPrayed
                        ? 'bg-emerald-400 border-emerald-300 text-slate-950'
                        : 'bg-emerald-500/20 hover:bg-emerald-500/30 border-emerald-400/35 text-emerald-200'
                    }`}
                  >
                    <Check className="w-3 h-3 shrink-0" />
                    <span>{isCurrentPrayed ? `تم (${currentObligatoryArabic})` : `صليت ${currentObligatoryArabic}`}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsKhushuPreviewActive((k) => !k)}
                    className={`min-h-9 px-2.5 py-1.5 rounded-xl text-[10.5px] font-black transition-all flex items-center justify-center gap-1 cursor-pointer shrink-0 border whitespace-nowrap ${
                      isKhushuPreviewActive
                        ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                        : 'bg-white/10 hover:bg-white/15 border-white/15 text-white'
                    }`}
                  >
                    {isKhushuPreviewActive ? (
                      <BellOff className="w-3 h-3 shrink-0" />
                    ) : (
                      <Bell className="w-3 h-3 shrink-0" />
                    )}
                    <span>{isKhushuPreviewActive ? 'الخشوع نشط' : 'الخشوع'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* WIDGET 2: 2x2 Compact Countdown Widget */}
          <div className="lg:col-span-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-white/90 px-1">
              <div className="text-right min-w-0">
                <span className="text-xs font-extrabold block truncate">
                  ٢. العد التنازلي المصغر
                </span>
                <span className="text-[11px] text-white/65 font-medium">
                  المقاس: ٢×٢ · مثالي للزاوية السريعة
                </span>
              </div>
              <button
                type="button"
                onClick={() => onOpenStudio('minimal')}
                className="min-h-9 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-bold text-white cursor-pointer whitespace-nowrap shrink-0"
              >
                تخصيص
              </button>
            </div>

            <div
              className={`w-full max-w-[230px] mx-auto aspect-square rounded-[24px] p-3.5 relative overflow-hidden select-none flex flex-col justify-between transition-all duration-300 ${themeCardClass}`}
            >
              {showBackdropPhoto && (
                <div className="absolute inset-0 pointer-events-none overflow-hidden shrink-0 z-0">
                  <img
                    src={backdropImageSrc}
                    alt="خلفية المسجد"
                    className="w-full h-full object-cover object-center"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-[#070E20]/75" />
                </div>
              )}

              <div className="relative z-10 flex flex-col justify-between h-full">
                {/* Header */}
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-[10px] font-bold text-amber-300 truncate tabular-nums">
                    {toArabicNumbers(currentDayDigit)} {currentMonthName}
                  </span>
                  <button
                    type="button"
                    onClick={() => triggerRefreshSpin('compact')}
                    aria-label="تحديث المصغر"
                    className="w-6 h-6 rounded-md bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/30 text-amber-300 flex items-center justify-center cursor-pointer shrink-0"
                  >
                    <RotateCw
                      className={`w-3 h-3 transition-transform duration-500 ${
                        refreshingId === 'compact' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>

                {/* Center Countdown */}
                <div className="text-center space-y-1 my-auto">
                  <p className="text-sm font-black text-white truncate">{nextPrayerArabic}</p>
                  <span className="inline-block text-[11px] tabular-nums font-black text-amber-300 bg-black/35 px-2.5 py-0.5 rounded-lg border border-white/10">
                    {nextPrayerTime}
                  </span>
                  {showLiveChronometer && (
                    <p
                      dir="ltr"
                      className="text-sm tabular-nums font-mono font-black text-emerald-300 leading-tight pt-0.5"
                    >
                      {chronometerText}
                    </p>
                  )}
                  <p className="text-[10px] font-bold text-emerald-200 truncate">
                    {remainingFormatted}
                  </p>
                </div>

                {/* Bottom Progress & Mark Prayed */}
                <div className="space-y-2">
                  <FourStageWidgetProgressBar progressPct={progressPct} compact />
                  <button
                    type="button"
                    onClick={() => onToggleMarkPrayed(currentObligatoryPrayer)}
                    className={`w-full min-h-8 py-1 px-2 rounded-xl text-[10px] font-black transition-all flex items-center justify-center gap-1 cursor-pointer border whitespace-nowrap ${
                      isCurrentPrayed
                        ? 'bg-emerald-400 border-emerald-300 text-slate-950'
                        : 'bg-emerald-500/20 hover:bg-emerald-500/30 border-emerald-400/35 text-emerald-200'
                    }`}
                  >
                    <Check className="w-3 h-3 shrink-0" />
                    <span>{isCurrentPrayed ? `تم (${currentObligatoryArabic})` : `صليت ${currentObligatoryArabic}`}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Row: 4x1 Strip Bar + 4x2 Adhkar & Tasbeeh */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start pt-2 border-t border-white/10">
          {/* WIDGET 3: 4x1 Slim Strip Bar */}
          <div className="lg:col-span-6 space-y-2.5">
            <div className="text-right px-1">
              <span className="text-xs font-extrabold text-white block">
                ٣. الشريط الموجز
              </span>
              <span className="text-[11px] text-white/65 font-medium">
                المقاس: ٤×١ · شريط علوي رفيع بأزرار الصلاة والخشوع
              </span>
            </div>

            <div
              className={`w-full rounded-[20px] px-3.5 py-3 flex items-center justify-between gap-2.5 select-none transition-all duration-300 ${themeCardClass}`}
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs sm:text-sm font-black text-white truncate">
                    {nextPrayerArabic}
                  </span>
                  <span className="text-[10.5px] tabular-nums font-black text-amber-300 bg-black/35 px-2 py-0.5 rounded-md border border-white/10 shrink-0">
                    {nextPrayerTime}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[10.5px] font-bold text-emerald-200">
                  <span className="truncate">⏳ {remainingFormatted}</span>
                  {showLiveChronometer && (
                    <span dir="ltr" className="tabular-nums font-mono font-black text-emerald-300 shrink-0">
                      {chronometerText}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleMarkPrayed(currentObligatoryPrayer)}
                  className={`min-h-9 px-2.5 py-1.5 rounded-xl text-[10.5px] font-black transition-all flex items-center justify-center gap-1 cursor-pointer border whitespace-nowrap ${
                    isCurrentPrayed
                      ? 'bg-emerald-400 border-emerald-300 text-slate-950'
                      : 'bg-emerald-500/20 hover:bg-emerald-500/30 border-emerald-400/35 text-emerald-200'
                  }`}
                >
                  <Check className="w-3 h-3 shrink-0" />
                  <span>{isCurrentPrayed ? 'تم' : 'صليت'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsKhushuPreviewActive((k) => !k)}
                  className={`min-h-9 px-2.5 py-1.5 rounded-xl text-[10.5px] font-black transition-all flex items-center justify-center gap-1 cursor-pointer border whitespace-nowrap ${
                    isKhushuPreviewActive
                      ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                      : 'bg-white/10 hover:bg-white/15 border-white/15 text-white'
                  }`}
                >
                  {isKhushuPreviewActive ? (
                    <BellOff className="w-3 h-3 shrink-0" />
                  ) : (
                    <Bell className="w-3 h-3 shrink-0" />
                  )}
                  <span>{isKhushuPreviewActive ? 'نشط' : 'خشوع'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* WIDGET 4: 4x2 Adhkar & Tasbeeh Widget */}
          <div className="lg:col-span-6 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-white/90 px-1">
              <div className="text-right min-w-0">
                <span className="text-xs font-extrabold block truncate">
                  ٤. الأذكار والتسبيح
                </span>
                <span className="text-[11px] text-white/65 font-medium">
                  المقاس: ٤×٢ · ورد متجدد وسبحة يومية مستقلة
                </span>
              </div>
              <button
                type="button"
                onClick={() => onOpenStudio('spiritual')}
                className="min-h-9 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-bold text-white cursor-pointer whitespace-nowrap shrink-0"
              >
                تخصيص
              </button>
            </div>

            <div
              className={`w-full rounded-[24px] p-3.5 relative overflow-hidden select-none flex flex-col justify-between min-h-[155px] transition-all duration-300 ${themeCardClass}`}
            >
              {showBackdropPhoto && (
                <div className="absolute inset-0 pointer-events-none overflow-hidden shrink-0 z-0">
                  <img
                    src={backdropImageSrc}
                    alt="خلفية المسجد"
                    className="w-full h-full object-cover object-center"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-[#070E20]/75" />
                </div>
              )}

              <div className="relative z-10 flex flex-col justify-between h-full space-y-2.5">
                {/* Header */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10.5px] font-bold text-amber-300 flex items-center gap-1 truncate">
                    <Sparkles className="w-3 h-3 shrink-0" />
                    <span>ذكر وآية اليوم (اضغط للتبديل)</span>
                  </span>
                  <span className="text-[10px] tabular-nums font-bold text-amber-100 bg-black/35 px-2 py-0.5 rounded-lg border border-white/10 shrink-0">
                    {getArabicName(nextPrayer)} {nextPrayerTime}
                  </span>
                </div>

                {/* Quote Body */}
                <button
                  type="button"
                  onClick={onCycleDhikr}
                  className="my-auto py-1 text-center cursor-pointer hover:opacity-90 transition-opacity"
                >
                  <p className="text-xs sm:text-[13px] font-bold text-amber-100 font-serif leading-relaxed line-clamp-2">
                    {currentDhikrText}
                  </p>
                </button>

                {/* Bottom Action Bar */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSubhaCount((c) => c + 1)}
                    className="flex-1 min-h-9 bg-amber-400 hover:bg-amber-300 active:scale-[0.98] text-slate-950 font-black text-[11px] px-3 py-1.5 rounded-xl transition-all flex items-center justify-center cursor-pointer whitespace-nowrap"
                  >
                    <span>
                      📿 سبّح الآن ({toArabicNumbers(subhaCount)}){tasbeehMilestoneReached ? ' ✓' : ''}
                    </span>
                  </button>

                  {subhaCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setSubhaCount(0)}
                      aria-label="تصفير التسبيح"
                      className="min-h-9 px-2.5 py-1.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/30 text-amber-300 font-bold cursor-pointer shrink-0 flex items-center justify-center"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onCycleDhikr}
                    className="min-h-9 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-[10.5px] font-bold cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    تبديل الذكر
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Save & Sync CTA */}
      <button
        type="button"
        onClick={onPinWidget}
        className="w-full min-h-11 py-3 px-4 bg-accent hover:opacity-95 active:scale-[0.99] text-white font-extrabold text-sm rounded-[var(--radius-row)] transition-all flex items-center justify-center gap-2 cursor-pointer"
      >
        <Pin className="w-4 h-4 shrink-0" />
        <span>حفظ وتطبيق هذا النمط على ويدجيتات الأندرويد الآن</span>
      </button>
    </div>
  );
};

export default AndroidWidgetsShowcase;
