import React, { useState } from 'react';
import { Pin, SlidersHorizontal, BellOff } from 'lucide-react';
import { AppSettings, PrayerTimes } from '../types';
import { parseTimeToMinutes } from '../utils/prayerCalc';
import CustomModularWidget from './widgets/CustomModularWidget';
import TimelineGridTealWidgets from './widgets/TimelineGridTealWidgets';
import ExtraSpecialtyWidgets from './widgets/ExtraSpecialtyWidgets';
import { getWidgetContextBadge } from './widgets/widgetContentHelpers';

interface PinnedFavoriteWidgetProps {
  pinnedWidget?: AppSettings['pinnedWidget'];
  cityName?: string;
  now?: Date;
  hijri?: {
    day: number;
    month: number;
    year: number;
    monthName: string;
    fullString: string;
  };
  times?: Record<string, string> | PrayerTimes;
  current?: string;
  next?: string;
  timeRemainingStr?: string;
  dayNameArabic?: string;
  gregorianClean?: string;
  toArabicNumbers?: (val: string | number) => string;
  isKhushuActive?: boolean;
  dailyPrayedCount?: number;
  onNavigateWidgets?: () => void;
}

export const PinnedFavoriteWidget: React.FC<PinnedFavoriteWidgetProps> = ({
  pinnedWidget,
  cityName,
  now = new Date(),
  hijri,
  times = {} as Record<string, string>,
  current = 'Dhuhr',
  next = 'Asr',
  timeRemainingStr = '',
  dayNameArabic = '',
  gregorianClean = '',
  toArabicNumbers = (val: string | number) => String(val),
  isKhushuActive = false,
  dailyPrayedCount,
  onNavigateWidgets,
}) => {
  const wType = pinnedWidget?.type || 'custom';
  const wTheme = pinnedWidget?.theme || 'auto';
  const [subhaCount, setSubhaCount] = useState(0);

  const themeClass = (() => {
    if (wType === 'teal') {
      return 'bg-gradient-to-tr from-[#029587] via-[#05ab95] to-[#0ea185] text-white border border-teal-400/30';
    }
    switch (wTheme) {
      case 'material_you':
        return 'bg-gradient-to-br from-[#0F2E2C] via-[#13383B] to-[#172A3A] border border-teal-300/40 text-slate-50 shadow-xl';
      case 'auto': {
        const h = now.getHours();
        const isFriday = now.getDay() === 5;
        if (isFriday && h >= 6 && h <= 17) {
          return 'bg-gradient-to-b from-[#064E3B] via-[#0F766E] to-[#115E59] border border-amber-300/40 text-white shadow-xl';
        }
        if (h >= 16 && h <= 18) {
          return 'bg-gradient-to-tr from-[#2d1706] via-[#581c1c] to-[#1e1b4b] border border-amber-400/35 text-amber-50 shadow-xl';
        }
        if (h >= 6 && h <= 16) {
          return 'bg-gradient-to-b from-[#0F4C5C] via-[#165B6D] to-[#0C2D48] border border-sky-300/35 text-white shadow-xl';
        }
        return 'bg-gradient-to-b from-[#070E20] via-[#0D1B36] to-[#050A18] border border-indigo-400/25 text-white shadow-xl';
      }
      case 'green':
        return 'bg-gradient-to-b from-emerald-950/95 via-emerald-900/95 to-teal-950/95 border border-emerald-500/30 text-white shadow-xl';
      case 'gold':
        return 'bg-gradient-to-b from-[#1c1b18]/95 via-[#23201a]/95 to-[#2b2720]/95 border border-amber-500/30 text-amber-100 shadow-xl';
      case 'glass':
        return 'bg-white/15 backdrop-blur-xl border border-white/25 text-white shadow-xl';
      case 'amber':
        return 'bg-gradient-to-tr from-[#2d1706]/95 via-[#452309]/95 to-[#1c0f04]/95 border border-amber-600/30 text-amber-100 shadow-xl';
      case 'onyx':
        return 'bg-gradient-to-b from-[#090d12]/95 via-[#111823]/95 to-[#080b0f]/95 border border-zinc-700/40 text-zinc-100 shadow-xl';
      case 'dark-blue':
      default:
        return 'bg-gradient-to-b from-[#0c1826]/95 to-[#112236]/95 border border-blue-900/40 text-white shadow-2xl';
    }
  })();

  const getArabicNameLocal = (p: string) => {
    const names: Record<string, string> = {
      Fajr: 'الفجر',
      Sunrise: 'الشروق',
      Dhuhr: 'الظهر',
      Asr: 'العصر',
      Maghrib: 'المغرب',
      Isha: 'العشاء',
    };
    if (p === 'Dhuhr' && now.getDay() === 5) return 'الجمعة';
    return names[p] || p;
  };

  const currentDayDigit = hijri?.day || now.getDate();
  const currentMonthName = hijri?.monthName || 'شوال';
  const currentYear = hijri?.year || 1448;

  const sec = now.getSeconds();
  const min = now.getMinutes();
  const hr = now.getHours();

  const secDeg = sec * 6;
  const minDeg = min * 6 + sec * 0.1;
  const hrDeg = (hr % 12) * 30 + min * 0.5;

  const contextBadge = getWidgetContextBadge(currentDayDigit, times, now);

  const getFormattedTimeRemaining = (tStr: string) => {
    if (!tStr) return '';
    const clean = tStr.replace(/^(متبقي|باقي)[:\s]*/g, '').replace('-', '').trim();
    const parts = clean.split(':');
    if (parts.length >= 2) {
      const h = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10);
      if (h > 0) {
        return `${toArabicNumbers(h)} س و ${toArabicNumbers(m)} د`;
      }
      return `${toArabicNumbers(m)} دقيقة`;
    }
    return toArabicNumbers(clean);
  };

  const getPrayerProgressPercent = () => {
    if (!times || !current || !next) return 50;
    const currMin = parseTimeToMinutes(times[current] || '');
    let nextMin = parseTimeToMinutes(times[next] || '');
    const nowMin = now.getHours() * 60 + now.getMinutes();
    if (nextMin <= currMin) nextMin += 24 * 60;
    let currentAdjusted = nowMin;
    if (currentAdjusted < currMin && nextMin > 24 * 60) currentAdjusted += 24 * 60;
    const total = nextMin - currMin;
    if (total <= 0) return 50;
    const elapsed = currentAdjusted - currMin;
    return Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)));
  };

  const activeWidgetConfig: NonNullable<AppSettings['pinnedWidget']> = pinnedWidget || {
    type: wType,
    theme: wTheme,
    wallpaper: 'starry',
  };

  return (
    <div className="rounded-[var(--radius-card)] p-4 sm:p-5 border bg-surface-card border-line text-text-primary transition-colors relative overflow-hidden flex flex-col gap-3">
      {/* Header */}
      <div className="flex justify-between items-center gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-accent/10 border border-accent/25 text-accent-text flex items-center justify-center shrink-0">
            <Pin className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-bold text-text-primary truncate">
            أداتك المفضلة المثبتة (شاشة الهاتف)
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {isKhushuActive && (
            <span className="text-[11px] font-bold text-accent-text flex items-center gap-1 bg-accent/10 px-2.5 py-1 rounded-lg border border-accent/25 whitespace-nowrap shrink-0">
              <BellOff className="w-3 h-3" />
              <span>الخشوع نشط</span>
            </span>
          )}
          {onNavigateWidgets && (
            <button
              type="button"
              onClick={onNavigateWidgets}
              className="min-h-9 text-xs font-bold text-accent-text hover:bg-accent/15 cursor-pointer flex items-center gap-1.5 bg-accent/10 px-3 py-1.5 rounded-lg border border-accent/25 transition-colors whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              <span>تخصيص الـ Widgets</span>
            </button>
          )}
        </div>
      </div>

      {/* Widget frame on wallpaper backdrop */}
      <div className="w-full flex justify-center items-center">
        <div
          className={`relative w-full max-w-md rounded-2xl p-2 overflow-hidden shadow-lg flex items-center justify-center border border-white/10 ${
            activeWidgetConfig.wallpaper === 'slate'
              ? 'bg-[#111720]'
              : activeWidgetConfig.wallpaper === 'desert'
              ? 'bg-gradient-to-tr from-[#1f1235] via-[#481d3d] to-[#99413b]'
              : activeWidgetConfig.wallpaper === 'forest'
              ? 'bg-gradient-to-b from-[#061f18] via-[#0c2e26] to-[#143d34]'
              : activeWidgetConfig.wallpaper === 'light'
              ? 'bg-gradient-to-br from-amber-50 via-sky-50 to-emerald-50'
              : 'bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-sky-950 via-zinc-950 to-black'
          }`}
        >
          <div className="w-full">
            {wType === 'custom' && (
              <CustomModularWidget
                pinnedWidget={activeWidgetConfig}
                themeClass={themeClass}
                dayNameArabic={dayNameArabic}
                currentDayDigit={currentDayDigit}
                currentMonthName={currentMonthName}
                currentYear={currentYear}
                now={now}
                hrDeg={hrDeg}
                minDeg={minDeg}
                secDeg={secDeg}
                next={next}
                current={current}
                times={times}
                timeRemainingStr={timeRemainingStr}
                cityName={cityName}
                subhaCount={subhaCount}
                setSubhaCount={setSubhaCount}
                toArabicNumbers={toArabicNumbers}
                getArabicNameLocal={getArabicNameLocal}
                getFormattedTimeRemaining={getFormattedTimeRemaining}
                getPrayerProgressPercent={getPrayerProgressPercent}
                dailyPrayedCount={dailyPrayedCount}
                contextBadge={contextBadge}
              />
            )}

            {(wType === 'timeline' || wType === 'grid' || wType === 'teal') && (
              <TimelineGridTealWidgets
                wType={wType}
                themeClass={themeClass}
                cityName={cityName}
                dayNameArabic={dayNameArabic}
                currentDayDigit={currentDayDigit}
                currentMonthName={currentMonthName}
                current={current}
                next={next}
                times={times}
                timeRemainingStr={timeRemainingStr}
                gregorianClean={gregorianClean}
                toArabicNumbers={toArabicNumbers}
                getArabicNameLocal={getArabicNameLocal}
              />
            )}

            {(wType === 'analog' || wType === 'compact' || wType === 'dhikr' || wType === 'qibla' || wType === 'calendar') && (
              <ExtraSpecialtyWidgets
                wType={wType}
                themeClass={themeClass}
                cityName={cityName}
                dayNameArabic={dayNameArabic}
                currentDayDigit={currentDayDigit}
                currentMonthName={currentMonthName}
                currentYear={currentYear}
                current={current}
                next={next}
                times={times}
                timeRemainingStr={timeRemainingStr}
                gregorianClean={gregorianClean}
                subhaCount={subhaCount}
                setSubhaCount={setSubhaCount}
                hrDeg={hrDeg}
                minDeg={minDeg}
                secDeg={secDeg}
                toArabicNumbers={toArabicNumbers}
                getArabicNameLocal={getArabicNameLocal}
                getFormattedTimeRemaining={getFormattedTimeRemaining}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
