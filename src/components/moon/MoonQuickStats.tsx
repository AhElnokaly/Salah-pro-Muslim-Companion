/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Star, Sparkles, Eye } from 'lucide-react';
import { LunarMansion } from './lunarMansionsData';

interface MoonQuickStatsProps {
  currentMansion: LunarMansion;
  currentMansionIndex: number;
  isAyyamBeed: boolean;
  targetHijriDay: number;
  toArabicNumbers: (val: string | number) => string;
}

export default function MoonQuickStats({
  currentMansion,
  currentMansionIndex,
  isAyyamBeed,
  targetHijriDay,
  toArabicNumbers,
}: MoonQuickStatsProps) {
  const daysToAyyamBeed = targetHijriDay < 13
    ? 13 - targetHijriDay
    : targetHijriDay <= 15
    ? 0
    : 30 - targetHijriDay + 13;

  return (
    <div className="grid grid-cols-3 gap-2.5">
      {/* Card 1: Ayyam al-Beed Status */}
      <div
        className={`border rounded-[var(--radius-row)] p-3 space-y-1 ${
          isAyyamBeed
            ? 'bg-gold/10 border-gold/40 text-text-primary'
            : 'bg-surface-card border-line text-text-secondary'
        }`}
      >
        <span className="text-[11px] text-text-muted font-bold flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-gold-text shrink-0" />
          <span className="truncate">أيام البيض</span>
        </span>
        <p className="text-xs sm:text-sm font-black text-gold-text tabular-nums truncate">
          {isAyyamBeed ? 'أيام البيض الآن' : `بعد ${toArabicNumbers(daysToAyyamBeed)} يوم`}
        </p>
        <span className="text-[11px] text-text-muted block truncate">
          {isAyyamBeed ? 'يستحب الصيام' : '١٣ - ١٤ - ١٥'}
        </span>
      </div>

      {/* Card 2: Current Mansion */}
      <div className="bg-surface-card border border-line rounded-[var(--radius-row)] p-3 space-y-1">
        <span className="text-[11px] text-text-muted font-bold flex items-center gap-1">
          <Star className="w-3.5 h-3.5 text-gold-text shrink-0" />
          <span className="truncate">المنزلة ({toArabicNumbers(currentMansionIndex + 1)}/٢٨)</span>
        </span>
        <p className="text-xs sm:text-sm font-black text-text-primary truncate">{currentMansion.name}</p>
        <span className="text-[11px] text-text-muted font-medium block truncate">{currentMansion.season}</span>
      </div>

      {/* Card 3: Hilal Sighting */}
      <div className="bg-surface-card border border-line rounded-[var(--radius-row)] p-3 space-y-1">
        <span className="text-[11px] text-text-muted font-bold flex items-center gap-1">
          <Eye className="w-3.5 h-3.5 text-accent-text shrink-0" />
          <span className="truncate">رؤية القمر</span>
        </span>
        <p className="text-xs sm:text-sm font-black text-accent-text truncate">
          {targetHijriDay <= 2 ? 'بالمناظير' : targetHijriDay >= 28 ? 'صعبة فجراً' : 'واضحة'}
        </p>
        <span className="text-[11px] text-text-muted block font-medium truncate">
          {targetHijriDay <= 15 ? 'جهة الغرب مساءً' : 'فجراً والليل'}
        </span>
      </div>
    </div>
  );
}
