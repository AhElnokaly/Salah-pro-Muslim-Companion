/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Moon, Star } from 'lucide-react';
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
  { id: 'worship' as const, label: 'الطور والعبادة', icon: Moon },
  { id: 'mansions' as const, label: 'المنازل القمرية (٢٨)', icon: Star },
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
  const [activeSubTab, setActiveSubTab] = useState<'worship' | 'mansions'>('worship');

  void now;

  let targetHijriDay = (hijriDay + selectedDayOffset - 1) % 30;
  if (targetHijriDay <= 0) targetHijriDay += 30;

  const currentPhase = getMoonPhaseDetails(targetHijriDay);
  const currentMansionIndex = Math.min(27, Math.max(0, targetHijriDay - 1));
  const currentMansion = LUNAR_MANSIONS[currentMansionIndex];
  const isAyyamBeed = targetHijriDay >= 13 && targetHijriDay <= 15;

  const handleJumpToHijriDay = (desiredDay: number) => {
    let diff = desiredDay - hijriDay;
    if (diff > 15) diff -= 30;
    if (diff < -15) diff += 30;
    setSelectedDayOffset(diff);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4 text-text-primary pb-10" dir="rtl">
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
        toArabicNumbers={toArabicNumbers}
      />

      {/* SEGMENTED NAVIGATION TABS */}
      <div
        role="tablist"
        aria-label="أقسام أطوار القمر"
        className="flex items-center gap-1 p-1 bg-surface-raised border border-line rounded-[var(--radius-row)]"
      >
        {SUBTABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveSubTab(tab.id)}
              className={`flex-1 min-h-10 px-3 py-2 rounded-lg text-xs font-black transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5 border ${
                active
                  ? 'bg-surface-card text-accent-text border-line shadow-xs'
                  : 'border-transparent text-text-muted hover:text-text-primary'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SMOOTH SUBTABS CONTENT */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeSubTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        >
          <MoonSubTabs
            activeSubTab={activeSubTab}
            currentPhase={currentPhase}
            targetHijriDay={targetHijriDay}
            currentMansion={currentMansion}
            toArabicNumbers={toArabicNumbers}
            onNavigateTab={onNavigateTab}
            onJumpToHijriDay={handleJumpToHijriDay}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default MoonPhases;
