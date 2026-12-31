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
  isKahfWindow,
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
  totalPages?: number;
  dailyPagesGoal: number;
  streakDays: number;
  isCompletedToday: boolean;
  khatmaName?: string;
  surahName?: string;
  hijriOffset?: number;
  onCompleteWird: () => void;
  onUndoWird?: () => void;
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
  totalPages = 604,
  dailyPagesGoal,
  streakDays,
  isCompletedToday,
  khatmaName,
  surahName,
  hijriOffset = 0,
  onCompleteWird,
  onUndoWird,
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
  const showKahfPill = useMemo(() => isKahfWindow(internalTime, prayerTimes), [internalTime, prayerTimes]);
  const isRamadan = hijri.month === 9;
  const safeTotal = Math.max(1, Math.floor(totalPages || 604));
  const safePage = Math.min(safeTotal, Math.max(1, Math.floor(currentPage || 1)));
  const remainingPages = Math.max(0, safeTotal - safePage);
  const realPct = Math.min(100, Math.max(0, Math.round((safePage / safeTotal) * 100)));

  const targetDaysLeft = useMemo(() => {
    if (isRamadan) return Math.max(1, 30 - hijri.day + 1);
    if (paceMode === 'cycle30') {
      return Math.max(1, Math.min(30, Math.ceil(remainingPages / 20)));
    }
    return null;
  }, [isRamadan, hijri.day, paceMode, remainingPages]);

  const pace = useMemo(
    () => computeKhatmaPace(Math.min(604, safePage), dailyPagesGoal, targetDaysLeft),
    [safePage, dailyPagesGoal, targetDaysLeft]
  );

  const displayPercent = safeTotal === 604 ? pace.percentComplete : realPct;
  const juz = useMemo(() => getJuzForPage(safePage), [safePage]);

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
  const headerKicker =
    khatmaName && khatmaName.trim().length > 0
      ? khatmaName.trim()
      : isFriday
      ? 'ورد الجمعة والقرآن'
      : 'ورد القرآن والختمة';
  const nonKahfTag =
    surahName && surahName.trim().length > 0
      ? `سورة ${surahName.trim()}`
      : `متبقي ${toArabicNumbers(remainingPages)} ص`;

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
        className="relative w-full rounded-[26px] overflow-hidden select-none px-4 py-3 sm:px-5 sm:py-3.5 transition-colors duration-300"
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

        {/* Delicate embroidered star & hanging crescent watermark matching Ramadan stitched card */}
        <svg
          aria-hidden="true"
          viewBox="0 0 120 70"
          className="absolute top-2 left-1/2 -translate-x-1/2 w-[110px] h-[56px] pointer-events-none"
          style={{ opacity: isLightPatch ? 0.14 : 0.18 }}
        >
          <line x1="28" y1="0" x2="28" y2="26" stroke={accentColor} strokeWidth="1.2" />
          <path d="M28 24 L31 30 L37 31 L32 35 L33 41 L28 38 L23 41 L24 35 L19 31 L25 30 Z" fill={accentColor} />
          <line x1="60" y1="0" x2="60" y2="18" stroke={accentColor} strokeWidth="1.2" />
          <circle cx="60" cy="21" r="3" fill={accentColor} />
          <line x1="92" y1="0" x2="92" y2="24" stroke={accentColor} strokeWidth="1.2" />
          <path
            d="M96 26 A9 9 0 1 0 96 42 A7 7 0 1 1 96 26 Z"
            fill={accentColor}
          />
        </svg>

        {/* Card Content (tight balanced rhythm) */}
        <div className="relative z-10 flex flex-col gap-2 px-1.5 py-0.5">
          {/* Top Row: Khatma Kicker + Hero Page + Complete Button */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <BookOpen className="w-3 h-3 shrink-0" style={{ color: accentColor }} aria-hidden="true" />
                <span className="text-[11px] font-bold tracking-wide truncate max-w-[190px]" style={{ color: accentColor }}>
                  {headerKicker}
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
                <button
                  type="button"
                  onClick={() => {
                    if (isCompletedToday && onUndoWird) onUndoWird();
                  }}
                  disabled={!isCompletedToday || !onUndoWird}
                  title={isCompletedToday ? 'أتممت ورد اليوم — اضغط للتراجع' : undefined}
                  className={`inline-flex items-center gap-2 bg-transparent border-0 p-0 ${
                    isCompletedToday && onUndoWird ? 'cursor-pointer hover:opacity-85' : 'cursor-default'
                  }`}
                >
                  <span className="text-[24px] sm:text-[26px] font-black leading-none tabular-nums">
                    ص {toArabicNumbers(safePage)}
                  </span>
                  {isCompletedToday && (
                    <span
                      className="w-5 h-5 rounded-full inline-flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: accentColor,
                        color: isLightPatch ? '#faf4e6' : '#10241d',
                      }}
                      aria-label="أتممت ورد اليوم"
                    >
                      <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />
                    </span>
                  )}
                </button>
                <span className="text-xs font-bold tabular-nums" style={{ color: mutedColor }}>
                  من {toArabicNumbers(safeTotal)} · الجزء {toArabicNumbers(juz)}
                </span>
              </div>
            </div>

            {!isCompletedToday && (
              <button
                type="button"
                onClick={onCompleteWird}
                className="min-h-9 px-3.5 rounded-[10px] text-[11.5px] font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap transition-transform active:scale-95"
                style={{
                  backgroundColor: btnBg,
                  color: btnText,
                  border: `1.5px dashed ${stitchColor}`,
                }}
              >
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>أتممت ورد اليوم</span>
              </button>
            )}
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
                  width: `${Math.max(2, displayPercent)}%`,
                  backgroundColor: accentColor,
                }}
              />
            </div>
            <div className="flex items-center justify-between gap-2 text-[10.5px] font-bold tabular-nums" style={{ color: mutedColor }}>
              <span>{pace.label}</span>
              <span>{toArabicNumbers(displayPercent)}٪ من الختمة</span>
            </div>
          </div>

          {/* Bottom Row: Period-Matched Quran Verse + Conditional Kahf / Current Surah Tag */}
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
              <p className="text-[12px] sm:text-[12.5px] font-bold leading-snug line-clamp-2 mt-0.5" style={{ color: fgColor }}>
                {verse.text}
              </p>
            </button>

            {showKahfPill ? (
              <button
                type="button"
                onClick={handleCycleKahf}
                className="min-h-8 px-3 rounded-[9px] text-[10.5px] font-extrabold cursor-pointer shrink-0 whitespace-nowrap transition-transform active:scale-95 flex items-center gap-1.5"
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
                  border: `1.5px dashed ${kahfStatus === 'not_started' ? stitchColor : accentColor}`,
                }}
                title="تتبع قراءة سورة الكهف (ليلة ويوم الجمعة)"
              >
                <span>سورة الكهف:</span>
                <span>{kahfMeta.shortLabel}</span>
              </button>
            ) : (
              <span
                className="min-h-8 px-3 rounded-[9px] text-[10.5px] font-extrabold shrink-0 whitespace-nowrap flex items-center gap-1 tabular-nums"
                style={{
                  backgroundColor: isLightPatch ? 'rgba(16,59,45,0.08)' : 'rgba(255,255,255,0.08)',
                  color: fgColor,
                  border: `1.5px dashed ${stitchColor}`,
                }}
              >
                {nonKahfTag}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuranWirdWidget;
