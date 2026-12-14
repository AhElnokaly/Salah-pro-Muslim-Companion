/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Star, Sparkles, Compass, Eye } from 'lucide-react';
import { LunarMansion } from './lunarMansionsData';

interface MoonQuickStatsProps {
  currentMansion: LunarMansion;
  currentMansionIndex: number;
  isAyyamBeed: boolean;
  targetHijriDay: number;
  estimatedDistance: string;
  toArabicNumbers: (val: string | number) => string;
}

export default function MoonQuickStats({
  currentMansion,
  currentMansionIndex,
  isAyyamBeed,
  targetHijriDay,
  estimatedDistance,
  toArabicNumbers,
}: MoonQuickStatsProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {/* Card 1: Current Mansion */}
      <div className="bg-surface-card border border-line rounded-[var(--radius-row)] p-3.5 space-y-1">
        <span className="text-[11px] text-text-muted font-bold flex items-center gap-1.5">
          <Star className="w-3.5 h-3.5 text-gold-text shrink-0" />
          <span>المنزلة القمرية ({toArabicNumbers(currentMansionIndex + 1)}/٢٨)</span>
        </span>
        <p className="text-sm font-black text-gold-text">{currentMansion.name}</p>
        <span className="text-[11px] text-text-muted font-medium block truncate">{currentMansion.stars}</span>
      </div>

      {/* Card 2: Ayyam al-Beed Status */}
      <div className={`border rounded-[var(--radius-row)] p-3.5 space-y-1 ${
        isAyyamBeed
          ? 'bg-gold/10 border-gold/40 text-text-primary'
          : 'bg-surface-card border-line text-text-secondary'
      }`}>
        <span className="text-[11px] text-text-muted font-bold flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-gold-text shrink-0" />
          <span>أيام البيض (١٣-١٤-١٥)</span>
        </span>
        <p className="text-sm font-black text-gold-text tabular-nums">
          {isAyyamBeed ? 'أيام البيض الآن' : `متبقي ${toArabicNumbers(Math.max(1, 13 - targetHijriDay))} يوم`}
        </p>
        <span className="text-[11px] text-text-muted block">
          {isAyyamBeed ? 'يستحب الصيام اليوم' : 'استعد لصيام منتصف الشهر'}
        </span>
      </div>

      {/* Card 3: Distance */}
      <div className="bg-surface-card border border-line rounded-[var(--radius-row)] p-3.5 space-y-1">
        <span className="text-[11px] text-text-muted font-bold flex items-center gap-1.5">
          <Compass className="w-3.5 h-3.5 text-info shrink-0" />
          <span>المسافة عن الأرض</span>
        </span>
        <p className="text-sm font-black text-text-primary tabular-nums">{toArabicNumbers(estimatedDistance)} كم</p>
        <span className="text-[11px] text-text-muted block font-medium">متوسط ٣٨٤,٤٠٠ كم</span>
      </div>

      {/* Card 4: Hilal Sighting */}
      <div className="bg-surface-card border border-line rounded-[var(--radius-row)] p-3.5 space-y-1">
        <span className="text-[11px] text-text-muted font-bold flex items-center gap-1.5">
          <Eye className="w-3.5 h-3.5 text-accent-text shrink-0" />
          <span>إمكانية الرؤية بالعين</span>
        </span>
        <p className="text-sm font-black text-accent-text">
          {targetHijriDay <= 2 ? 'ممكنة بالأجهزة' : targetHijriDay >= 28 ? 'صعبة في الفجر' : 'واضحة ممتازة'}
        </p>
        <span className="text-[11px] text-text-muted block font-medium">زاوية الرصد مناسبة</span>
      </div>
    </div>
  );
}
