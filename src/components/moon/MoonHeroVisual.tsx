/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Moon, ChevronRight, ChevronLeft } from 'lucide-react';
import { MoonPhaseDetails } from './lunarMansionsData';
import MoonPhaseArtwork from './MoonPhaseArtwork';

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
    <div className="relative rounded-[var(--radius-card)] overflow-hidden border border-slate-700/60 bg-gradient-to-b from-[#071124] via-[#0b1830] to-[#102243] p-4 sm:p-5 flex flex-col items-center justify-center text-white shadow-sm">
      {/* Subtle Lunar Atmospheric Aura */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: isAyyamBeed
            ? 'radial-gradient(circle at 50% 42%, rgba(212, 168, 75, 0.16) 0%, transparent 65%)'
            : 'radial-gradient(circle at 50% 42%, rgba(125, 211, 252, 0.12) 0%, transparent 65%)',
        }}
      />

      {/* Slim Top Header */}
      <div className="relative z-10 flex items-center justify-between gap-2 w-full border-b border-white/10 pb-3 mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-[var(--radius-row)] bg-amber-400/15 border border-amber-300/30 flex items-center justify-center text-amber-300 shrink-0">
            <Moon className="w-4.5 h-4.5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-black text-white truncate">
              طور القمر اليوم
            </h2>
            <p className="text-[11px] text-slate-300 font-medium truncate">
              {hijriMonthName} {toArabicNumbers(hijriYear)} هـ • {cityName}
            </p>
          </div>
        </div>

        <div className="text-start tabular-nums shrink-0">
          <span className="text-[11px] text-slate-300 block font-bold">التاريخ القمري</span>
          <span className="text-sm sm:text-base font-black text-amber-300">
            {toArabicNumbers(targetHijriDay)} {hijriMonthName}
          </span>
        </div>
      </div>

      {/* REALISTIC ASTRONOMICAL MOON VISUAL */}
      <div className="relative z-10 my-1 flex flex-col items-center">
        <MoonPhaseArtwork
          hijriDay={targetHijriDay}
          size={182}
          isAyyamBeed={isAyyamBeed}
          showStars
        />

        {/* Current Phase Title */}
        <div className="mt-2.5 text-center space-y-1 px-2">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <h1 className="text-lg sm:text-xl font-black text-white leading-tight">
              {currentPhase.name}
            </h1>
            {isAyyamBeed && (
              <span className="text-xs font-black text-amber-300">
                • أيام البيض
              </span>
            )}
          </div>
          <p className="text-xs text-amber-200/95 font-bold tabular-nums">
            نسبة الإضاءة: %{toArabicNumbers(currentPhase.illumination)} • عمر القمر: {toArabicNumbers(currentPhase.age)} يوم
          </p>
        </div>
      </div>

      {/* SLIM DAY SLIDER SELECTOR */}
      <div className="relative z-10 w-full max-w-md bg-white/[0.06] p-3 rounded-[var(--radius-row)] border border-white/10 mt-3 space-y-2">
        <div className="flex justify-between items-center text-xs text-slate-200 font-bold">
          <button
            type="button"
            onClick={() => setSelectedDayOffset((prev) => prev - 1)}
            className="min-h-9 px-2 flex items-center gap-1 hover:text-amber-300 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4 shrink-0" />
            <span>السابق</span>
          </button>
          <span className="text-amber-300 font-black text-xs tabular-nums">
            {selectedDayOffset === 0
              ? 'اليوم الحالي'
              : `معاينة (${selectedDayOffset > 0 ? '+' : ''}${toArabicNumbers(selectedDayOffset)} يوم)`}
          </span>
          <button
            type="button"
            onClick={() => setSelectedDayOffset((prev) => prev + 1)}
            className="min-h-9 px-2 flex items-center gap-1 hover:text-amber-300 transition-colors cursor-pointer"
          >
            <span>التالي</span>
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
          className="w-full accent-amber-400 cursor-pointer h-1.5 bg-white/15 rounded-lg"
        />
      </div>

      {selectedDayOffset !== 0 && (
        <button
          type="button"
          onClick={() => setSelectedDayOffset(0)}
          className="relative z-10 mt-2 min-h-9 px-3 text-xs font-black text-amber-300 hover:underline cursor-pointer"
        >
          العودة لليوم الحالي
        </button>
      )}
    </div>
  );
}
