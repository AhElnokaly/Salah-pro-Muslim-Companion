/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Check, Pin, RotateCw, Sparkles } from 'lucide-react';
import type { PrayerTimes } from '../../types';
import { getHijriDate, toArabicNumbers } from '../../utils/hijri';
import {
  computeKhatmaPace,
  cycleKahfStatus,
  getJuzForPage,
  KAHF_STATUS_META,
  loadKahfStatus,
  resolvePeriodQuranVerse,
  saveKahfStatus,
  type KahfStatus,
} from './smartWidgetLogic';

export interface QuranWirdWidgetProps {
  internalTime: Date;
  prayerTimes: PrayerTimes | Record<string, string>;
  currentPage: number;
  dailyPagesGoal: number;
  streakDays: number;
  isCompletedToday: boolean;
  hijriOffset?: number;
  onCompleteWird: () => void;
  onPinWidget: () => void;
  isLightWallpaper?: boolean;
}

const QURAN_PATCH_COLORS = [
  { id: '#0d4b37', label: 'زمردي' },
  { id: '#2d1b4e', label: 'كحلي ليلي' },
  { id: '#5a3210', label: 'عنبر دافئ' },
  { id: '#faf4e6', label: 'رقّ عتيق' },
] as const;

const FABRIC_STORAGE_KEY = 'hemmaty_quran_patch_bg';
const PACE_MODE_STORAGE_KEY = 'hemmaty_quran_pace_mode';

function getLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const rgb = [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

export const QuranWirdWidget: React.FC<QuranWirdWidgetProps> = ({
  internalTime,
  prayerTimes,
  currentPage,
  dailyPagesGoal,
  streakDays,
  isCompletedToday,
  hijriOffset = 0,
  onCompleteWird,
  onPinWidget,
  isLightWallpaper = false,
}) => {
  const [selectedBg, setSelectedBg] = useState<string>(() => {
    try {
      const saved = window.localStorage.getItem(FABRIC_STORAGE_KEY);
      if (saved && QURAN_PATCH_COLORS.some((c) => c.id === saved.toLowerCase())) {
        return saved.toLowerCase();
      }
    } catch {
      // Ignore storage error
    }
    return '#0d4b37';
  });

  const [paceMode, setPaceMode] = useState<'steady' | 'cycle30'>(() => {
    try {
      const saved = window.localStorage.getItem(PACE_MODE_STORAGE_KEY);
      return saved === 'cycle30' ? 'cycle30' : 'steady';
    } catch {
      return 'steady';
    }
  });

  const [verseOffset, setVerseOffset] = useState(0);

  const [kahfStatus, setKahfStatus] = useState<KahfStatus>(() => loadKahfStatus(internalTime));

  const dateStamp = `${internalTime.getFullYear()}-${internalTime.getMonth() + 1}-${internalTime.getDate()}`;
  useEffect(() => {
    setKahfStatus(loadKahfStatus(internalTime));
  }, [dateStamp]);

  const handleSelectBg = (hex: string) => {
    setSelectedBg(hex);
    try {
      window.localStorage.setItem(FABRIC_STORAGE_KEY, hex);
    } catch {
      // Ignore storage error
    }
  };

  const handleCyclePaceMode = () => {
    const next = paceMode === 'steady' ? 'cycle30' : 'steady';
    setPaceMode(next);
    try {
      window.localStorage.setItem(PACE_MODE_STORAGE_KEY, next);
    } catch {
      // Ignore storage error
    }
  };

  const handleCycleKahf = () => {
    const next = cycleKahfStatus(kahfStatus);
    setKahfStatus(next);
    saveKahfStatus(internalTime, next);
  };

  const hijri = useMemo(() => getHijriDate(internalTime, hijriOffset), [internalTime, hijriOffset]);
  const isFriday = internalTime.getDay() === 5;
  const isRamadan = hijri.month === 9;

  const targetDaysLeft = useMemo(() => {
    if (isRamadan) return Math.max(1, 30 - hijri.day + 1);
    if (paceMode === 'cycle30') {
      const remaining = Math.max(0, 604 - currentPage);
      return Math.max(1, Math.min(30, Math.ceil(remaining / 20)));
    }
    return null;
  }, [isRamadan, hijri.day, paceMode, currentPage]);

  const pace = useMemo(
    () => computeKhatmaPace(currentPage, dailyPagesGoal, targetDaysLeft),
    [currentPage, dailyPagesGoal, targetDaysLeft]
  );

  const juz = useMemo(() => getJuzForPage(currentPage || 1), [currentPage]);

  const verse = useMemo(
    () => resolvePeriodQuranVerse(internalTime, prayerTimes, verseOffset),
    [internalTime, prayerTimes, verseOffset]
  );

  const isLightPatch = useMemo(() => getLuminance(selectedBg) >= 0.44, [selectedBg]);
  const fgColor = isLightPatch ? '#103b2d' : '#f7f3e8';
  const mutedColor = isLightPatch ? 'rgba(16, 59, 45, 0.78)' : 'rgba(247, 243, 232, 0.80)';
  const accentColor = isLightPatch ? '#9c7212' : '#e8c45f';
  const stitchColor = isLightPatch ? 'rgba(156, 114, 18, 0.72)' : 'rgba(217, 123, 56, 0.88)';
  const innerLineColor = isLightPatch ? 'rgba(16, 59, 45, 0.16)' : 'rgba(247, 243, 232, 0.18)';
  const trackBg = isLightPatch ? 'rgba(16, 59, 45, 0.14)' : 'rgba(255, 255, 255, 0.16)';
  const btnBg = isCompletedToday
    ? isLightPatch
      ? '#0d4b37'
      : '#e8c45f'
    : isLightPatch
    ? 'rgba(16, 59, 45, 0.10)'
    : 'rgba(247, 243, 232, 0.14)';
  const btnText = isCompletedToday
    ? isLightPatch
      ? '#faf4e6'
      : '#10241d'
    : fgColor;

  const kahfMeta = KAHF_STATUS_META[kahfStatus];
  const labelHeadingClass = isLightWallpaper ? 'text-slate-900' : 'text-white';
  const labelBtnClass = isLightWallpaper
    ? 'bg-slate-900/10 hover:bg-slate-900/15 border-slate-900/15 text-slate-900'
    : 'bg-white/10 hover:bg-white/20 border-white/15 text-white';

  const noiseBg =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.85'/%3E%3C/svg%3E\")";

  return (
    <div className="space-y-2" dir="rtl">
      <div className="flex items-center justify-between gap-2 px-1 flex-wrap">
        <span className={`text-xs font-extrabold flex items-center gap-1.5 ${labelHeadingClass}`}>
          <BookOpen className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
          <span>ويدجيت الورد والختمة (٤×٢ مطرز)</span>
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Fabric Color Swatches */}
          <div className="flex items-center gap-1" role="group" aria-label="لون نسيج ويدجيت القرآن">
            {QURAN_PATCH_COLORS.map((c) => {
              const active = selectedBg === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleSelectBg(c.id)}
                  title={c.label}
                  aria-label={`لون ${c.label}`}
                  aria-pressed={active}
                  className={`w-5 h-5 rounded-full border cursor-pointer transition-transform ${
                    active ? 'scale-110 ring-2 ring-amber-300 border-white' : 'border-white/35 hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.id }}
                />
              );
            })}
          </div>
          <button
            type="button"
            onClick={onPinWidget}
            className="min-h-7 px-2.5 py-0.5 rounded-lg bg-accent text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Pin className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
            <span>تثبيت</span>
          </button>
          <button
            type="button"
            onClick={handleCyclePaceMode}
            className={`min-h-7 px-2 py-0.5 rounded-lg border text-[10px] font-bold cursor-pointer whitespace-nowrap shrink-0 ${labelBtnClass}`}
            title="التبديل بين وتيرتك اليومية أو هدف الختمة في ٣٠ يوماً"
          >
            {isRamadan ? 'هدف رمضان' : paceMode === 'cycle30' ? 'دورة ٣٠ يوماً' : 'وتيرتك اليومية'}
          </button>
        </div>
      </div>

      {/* Tactile Stitched 4×2 Quran & Khatma Card */}
      <div
        className="relative w-full rounded-[26px] overflow-hidden select-none px-4 py-3.5 sm:px-5 sm:py-4 transition-colors duration-300"
        style={{
          backgroundColor: selectedBg,
          color: fgColor,
          boxShadow: isLightPatch
            ? '0 14px 28px -12px rgba(16,59,45,0.22), inset 0 2px 3px rgba(255,255,255,0.7), inset 0 -2px 4px rgba(16,59,45,0.08)'
            : '0 16px 32px -12px rgba(0,0,0,0.62), inset 0 2px 3px rgba(255,255,255,0.16), inset 0 -3px 6px rgba(0,0,0,0.26)',
        }}
      >
        {/* Woven fabric texture */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(255,255,255,0.045) 0px, rgba(255,255,255,0.045) 2px, rgba(0,0,0,0.055) 2px, rgba(0,0,0,0.055) 4px), repeating-linear-gradient(90deg, rgba(255,255,255,0.035) 0px, rgba(255,255,255,0.035) 2px, rgba(0,0,0,0.045) 2px, rgba(0,0,0,0.045) 5px)',
            opacity: isLightPatch ? 0.35 : 0.65,
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: noiseBg,
            backgroundSize: '160px 160px',
            mixBlendMode: isLightPatch ? 'multiply' : 'soft-light',
            opacity: isLightPatch ? 0.14 : 0.28,
          }}
        />

        {/* Hand-sewn running-stitch double border */}
        <div
          aria-hidden="true"
          className="absolute pointer-events-none"
          style={{
            inset: '7px',
            borderRadius: '19px',
            border: `2px dashed ${stitchColor}`,
          }}
        />
        <div
          aria-hidden="true"
          className="absolute pointer-events-none"
          style={{
            inset: '11px',
            borderRadius: '15px',
            border: `1px solid ${innerLineColor}`,
          }}
        />

        {/* Card Content */}
        <div className="relative z-10 flex flex-col gap-2.5 px-1.5 py-0.5">
          {/* Top Row: Title + Juz/Streak + Complete Button */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold tracking-wide" style={{ color: accentColor }}>
                  {isFriday ? 'ورد الجمعة والقرآن' : 'ورد القرآن والختمة'}
                </span>
                {streakDays > 0 && (
                  <span
                    className="text-[11px] font-extrabold tabular-nums inline-flex items-center gap-0.5"
                    style={{ color: accentColor }}
                    title="أيام الاستمرار المتتالية"
                  >
                    <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>{toArabicNumbers(streakDays)}</span>
                  </span>
                )}
              </div>

              <div className="flex items-baseline gap-2.5 mt-0.5 flex-wrap">
                <span className="text-[22px] sm:text-[25px] font-black leading-none tabular-nums">
                  ص {toArabicNumbers(currentPage || 1)}
                </span>
                <span className="text-xs font-bold tabular-nums" style={{ color: mutedColor }}>
                  من ٦٠٤ · الجزء {toArabicNumbers(juz)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onCompleteWird}
              className="min-h-9 px-3.5 rounded-full text-[11.5px] font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap transition-transform active:scale-95"
              style={{
                backgroundColor: btnBg,
                color: btnText,
                border: `1.5px solid ${isCompletedToday ? accentColor : innerLineColor}`,
              }}
            >
              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{isCompletedToday ? 'أتممت اليوم ✓' : 'أتممت ورد اليوم'}</span>
            </button>
          </div>

          {/* Khatma Progress Bar + Smart Pace Caption */}
          <div className="space-y-1">
            <div
              className="h-2 w-full rounded-full overflow-hidden"
              style={{ backgroundColor: trackBg }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.max(2, pace.percentComplete)}%`,
                  backgroundColor: accentColor,
                }}
              />
            </div>
            <div className="flex items-center justify-between gap-2 text-[10.5px] font-bold tabular-nums" style={{ color: mutedColor }}>
              <span>{pace.label}</span>
              <span>{toArabicNumbers(pace.percentComplete)}٪ من الختمة</span>
            </div>
          </div>

          {/* Bottom Row: Calm Period-Matched Quran Verse + Friday Surah Al-Kahf Tracker */}
          <div
            className="pt-2 border-t flex items-center justify-between gap-3 flex-wrap sm:flex-nowrap"
            style={{ borderColor: innerLineColor }}
          >
            <button
              type="button"
              onClick={() => setVerseOffset((v) => v + 1)}
              className="min-w-0 flex-1 text-right cursor-pointer hover:opacity-85 transition-opacity group"
              title="اضغط لعرض آية أخرى مناسبة لهذا الوقت"
            >
              <div className="flex items-center gap-1.5 text-[10px] font-bold" style={{ color: accentColor }}>
                <span>{verse.periodLabel}</span>
                <span>·</span>
                <span>{verse.reference}</span>
                <RotateCw className="w-2.5 h-2.5 opacity-60 group-hover:opacity-100 shrink-0" aria-hidden="true" />
              </div>
              <p className="text-[12px] sm:text-[12.5px] font-bold leading-snug line-clamp-1 mt-0.5" style={{ color: fgColor }}>
                {verse.text}
              </p>
            </button>

            <button
              type="button"
              onClick={handleCycleKahf}
              className="min-h-8 px-3 rounded-full text-[10.5px] font-extrabold cursor-pointer shrink-0 whitespace-nowrap transition-transform active:scale-95 flex items-center gap-1.5"
              style={{
                backgroundColor:
                  kahfStatus === 'done'
                    ? accentColor
                    : kahfStatus === 'reading'
                    ? isLightPatch
                      ? 'rgba(16,59,45,0.16)'
                      : 'rgba(232,196,95,0.22)'
                    : isLightPatch
                    ? 'rgba(16,59,45,0.08)'
                    : 'rgba(255,255,255,0.10)',
                color:
                  kahfStatus === 'done'
                    ? isLightPatch
                      ? '#faf4e6'
                      : '#10241d'
                    : fgColor,
                border: `1px solid ${kahfStatus === 'not_started' ? innerLineColor : accentColor}`,
              }}
              title="تتبع قراءة سورة الكهف ليوم الجمعة (لم تبدأ ← جاري القراءة ← تمت القراءة)"
            >
              <span>{isFriday ? 'سورة الكهف:' : 'الكهف:'}</span>
              <span>{kahfMeta.shortLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuranWirdWidget;
