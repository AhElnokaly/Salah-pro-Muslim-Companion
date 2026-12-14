/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Moon, Star, Sparkles, BookOpen } from 'lucide-react';
import { LUNAR_MANSIONS, getMoonPhaseDetails } from './moon/lunarMansionsData';
import MoonHeroVisual from './moon/MoonHeroVisual';
import MoonQuickStats from './moon/MoonQuickStats';
import MoonSubTabs from './moon/MoonSubTabs';

export { LUNAR_MANSIONS };
export type { LunarMansion } from './moon/lunarMansionsData';

interface MoonPhasesProps {
  now?: Date;
  hijriDay?: number;
  hijriMonthName?: string;
  hijriYear?: number;
  cityName?: string;
  toArabicNumbers: (val: string | number) => string;
  onNavigateTab?: (tab: string) => void;
}

const SUBTABS = [
  { id: 'overview' as const, label: 'الأطوار والتحليل', icon: Moon },
  { id: 'mansions' as const, label: 'منازل القمر الـ ٢٨', icon: Star },
  { id: 'islamic' as const, label: 'الشعائر والعبادات القمرية', icon: Sparkles },
  { id: 'phenomena' as const, label: 'الظواهر والتراث العربي', icon: BookOpen },
];

export const MoonPhases: React.FC<MoonPhasesProps> = ({
  now = new Date(),
  hijriDay = 14,
  hijriMonthName = 'شوال',
  hijriYear = 1447,
  cityName = 'الإسكندرية',
  toArabicNumbers,
  onNavigateTab,
}) => {
  const [selectedDayOffset, setSelectedDayOffset] = useState<number>(0);
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'mansions' | 'islamic' | 'phenomena'>('overview');

  void now;

  let targetHijriDay = (hijriDay + selectedDayOffset - 1) % 30;
  if (targetHijriDay <= 0) targetHijriDay += 30;

  const currentPhase = getMoonPhaseDetails(targetHijriDay);
  const currentMansionIndex = Math.min(27, Math.max(0, targetHijriDay - 1));
  const currentMansion = LUNAR_MANSIONS[currentMansionIndex];

  const estimatedDistance = (363300 + Math.sin(targetHijriDay * 0.2) * 21000).toFixed(0);
  const isAyyamBeed = targetHijriDay >= 13 && targetHijriDay <= 15;

  return (
    <div className="w-full max-w-4xl mx-auto space-y-5 text-text-primary pb-12" dir="rtl">
      {/* TOP HERO CANVAS */}
      <MoonHeroVisual
        hijriMonthName={hijriMonthName}
        hijriYear={hijriYear}
        cityName={cityName}
        targetHijriDay={targetHijriDay}
        currentPhase={currentPhase}
        isAyyamBeed={isAyyamBeed}
        selectedDayOffset={selectedDayOffset}
        setSelectedDayOffset={setSelectedDayOffset}
        toArabicNumbers={toArabicNumbers}
      />

      {/* QUICK STATS CARDS */}
      <MoonQuickStats
        currentMansion={currentMansion}
        currentMansionIndex={currentMansionIndex}
        isAyyamBeed={isAyyamBeed}
        targetHijriDay={targetHijriDay}
        estimatedDistance={estimatedDistance}
        toArabicNumbers={toArabicNumbers}
      />

      {/* NAVIGATION TABS */}
      <div className="bg-surface-card p-1.5 rounded-[var(--radius-card)] border border-line flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {SUBTABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id)}
              className={`min-h-10 px-4 py-2 rounded-[var(--radius-row)] text-xs font-black transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                active
                  ? 'bg-accent text-text-on-accent'
                  : 'text-text-secondary hover:text-text-primary hover:bg-surface-raised'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SUBTABS CONTENT */}
      <MoonSubTabs
        activeSubTab={activeSubTab}
        currentPhase={currentPhase}
        targetHijriDay={targetHijriDay}
        currentMansion={currentMansion}
        toArabicNumbers={toArabicNumbers}
        onNavigateTab={onNavigateTab}
      />
    </div>
  );
};

export default MoonPhases;
