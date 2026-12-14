/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Moon, ChevronRight, ChevronLeft } from 'lucide-react';
import { MoonPhaseDetails } from './lunarMansionsData';

interface MoonHeroVisualProps {
  hijriMonthName: string;
  hijriYear: number;
  cityName: string;
  targetHijriDay: number;
  currentPhase: MoonPhaseDetails;
  isAyyamBeed: boolean;
  selectedDayOffset: number;
  setSelectedDayOffset: React.Dispatch<React.SetStateAction<number>>;
  toArabicNumbers: (val: string | number) => string;
}

export default function MoonHeroVisual({
  hijriMonthName,
  hijriYear,
  cityName,
  targetHijriDay,
  currentPhase,
  isAyyamBeed,
  selectedDayOffset,
  setSelectedDayOffset,
  toArabicNumbers,
}: MoonHeroVisualProps) {
  return (
    <div className="relative rounded-[var(--radius-card)] overflow-hidden border border-line bg-surface-card p-5 sm:p-7 flex flex-col items-center justify-center min-h-[360px]">
      {/* Subtle Moon Atmospheric Radial Backdrop */}
      <div
        className="absolute inset-0 pointer-events-none opacity-60"
        style={{
          background: isAyyamBeed
            ? 'radial-gradient(circle at 50% 35%, rgba(212, 168, 75, 0.14) 0%, transparent 65%)'
            : 'radial-gradient(circle at 50% 35%, rgba(56, 189, 248, 0.1) 0%, transparent 65%)',
        }}
      />

      {/* Top Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 w-full border-b border-line pb-4 mb-5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-[var(--radius-row)] bg-gold/15 border border-gold/30 flex items-center justify-center text-gold-text shrink-0">
            <Moon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-black text-text-primary truncate">
                أطوار ومنازل القمر
              </h2>
              <span className="text-[11px] font-bold text-gold-text whitespace-nowrap">
                التقويم القمري
              </span>
            </div>
            <p className="text-xs text-text-muted font-medium">
              {hijriMonthName} {toArabicNumbers(hijriYear)} هـ • {cityName}
            </p>
          </div>
        </div>

        <div className="text-start tabular-nums shrink-0">
          <span className="text-[11px] text-text-muted block font-bold">اليوم الهجري</span>
          <span className="text-lg sm:text-xl font-black text-gold-text">
            {toArabicNumbers(targetHijriDay)} {hijriMonthName}
          </span>
        </div>
      </div>

      {/* MAIN VISUAL MOON DISK */}
      <div className="relative z-10 my-3 flex flex-col items-center">
        <div className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-full flex items-center justify-center p-2 bg-surface-raised border border-line">
          <div className="w-full h-full rounded-full bg-surface-page relative overflow-hidden border border-line flex items-center justify-center">
            {/* Subtle Lunar Surface Details */}
            <div className="absolute w-8 h-8 rounded-full bg-surface-card/70 top-7 start-9" />
            <div className="absolute w-11 h-11 rounded-full bg-surface-card/60 bottom-9 end-7" />
            <div className="absolute w-6 h-6 rounded-full bg-surface-card/80 top-16 end-12" />
            <div className="absolute w-9 h-9 rounded-full bg-surface-card/50 bottom-10 start-10" />

            {/* Illuminated Phase Overlay */}
            <div
              className="absolute inset-0 rounded-full transition-all duration-700 bg-gradient-to-r from-[#fef3c7] via-[#e2e8f0] to-white opacity-90"
              style={{
                clipPath: currentPhase.illumination >= 98
                  ? 'inset(0 0 0 0)'
                  : currentPhase.illumination <= 5
                  ? 'inset(0 100% 0 0)'
                  : `polygon(0 0, ${currentPhase.illumination}% 0, ${currentPhase.illumination}% 100%, 0 100%)`,
              }}
            />
          </div>
        </div>

        {/* Current Phase Title */}
        <div className="mt-4 text-center space-y-1.5 px-2">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-text-primary leading-tight">
              {currentPhase.name}
            </h1>
            <span className="text-xs font-mono font-bold text-text-muted dir-ltr">
              ({currentPhase.enName})
            </span>
            {isAyyamBeed && (
              <span className="text-xs font-black text-gold-text">
                • أيام البيض
              </span>
            )}
          </div>
          <p className="text-xs text-gold-text font-bold tabular-nums">
            نسبة الإضاءة: %{toArabicNumbers(currentPhase.illumination)} • عمر القمر: {toArabicNumbers(currentPhase.age)} يوم
          </p>
        </div>
      </div>

      {/* DAY SLIDER SELECTOR */}
      <div className="relative z-10 w-full max-w-md bg-surface-raised p-3.5 rounded-[var(--radius-row)] border border-line mt-3 space-y-2.5">
        <div className="flex justify-between items-center text-xs text-text-secondary font-bold">
          <button
            type="button"
            onClick={() => setSelectedDayOffset((prev) => prev - 1)}
            className="min-h-9 px-2 flex items-center gap-1 hover:text-gold-text transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4 shrink-0" />
            <span>اليوم السابق</span>
          </button>
          <span className="text-gold-text font-black text-xs tabular-nums">
            {selectedDayOffset === 0
              ? 'اليوم الحقيقي'
              : `تصفح (${selectedDayOffset > 0 ? '+' : ''}${toArabicNumbers(selectedDayOffset)} يوم)`}
          </span>
          <button
            type="button"
            onClick={() => setSelectedDayOffset((prev) => prev + 1)}
            className="min-h-9 px-2 flex items-center gap-1 hover:text-gold-text transition-colors cursor-pointer"
          >
            <span>اليوم التالي</span>
            <ChevronLeft className="w-4 h-4 shrink-0" />
          </button>
        </div>
        <input
          type="range"
          min="-15"
          max="15"
          value={selectedDayOffset}
          onChange={(e) => setSelectedDayOffset(Number(e.target.value))}
          aria-label="تصفح أيام الشهر القمري"
          className="w-full accent-[var(--gold)] cursor-pointer h-1.5 bg-surface-card rounded-lg"
        />
      </div>

      {selectedDayOffset !== 0 && (
        <button
          type="button"
          onClick={() => setSelectedDayOffset(0)}
          className="relative z-10 mt-2.5 min-h-9 px-3 text-xs font-black text-gold-text hover:underline cursor-pointer"
        >
          العودة لليوم الحالي
        </button>
      )}
    </div>
  );
}
