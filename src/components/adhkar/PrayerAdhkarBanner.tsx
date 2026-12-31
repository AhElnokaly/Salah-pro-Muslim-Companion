/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ChevronLeft, Sparkles } from 'lucide-react';
import { PrayerKey } from '../../utils/adhkarCalc';

export interface PrayerAdhkarBannerProps {
  activePrayerKey: PrayerKey;
  onStartPrayerAdhkar: () => void;
}

const BANNER_TITLES: Record<PrayerKey, string> = {
  fajr: 'قد حان وقت أذكار صلاة الفجر المكتوبة وأذكار الصباح',
  dhuhr: 'قد حان وقت أذكار صلاة الظهر المكتوبة',
  asr: 'قد حان وقت أذكار صلاة العصر وأذكار المساء',
  maghrib: 'قد حان وقت أذكار صلاة المغرب المكتوبة',
  isha: 'قد حان وقت أذكار صلاة العشاء المكتوبة',
};

export const PrayerAdhkarBanner: React.FC<PrayerAdhkarBannerProps> = ({
  activePrayerKey,
  onStartPrayerAdhkar,
}) => {
  return (
    <div className="p-3.5 sm:p-4 bg-gradient-to-l from-[#312e81] via-[#3730a3] to-[#2e1065] text-white rounded-[var(--radius-card)] border border-indigo-400/35 shadow-sm flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-9 h-9 rounded-[var(--radius-row)] bg-white/10 text-amber-300 border border-amber-300/25 flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <span className="text-[11px] font-bold text-amber-300 block">
            المرشد الإيماني للوقت الحالي
          </span>
          <h4 className="text-xs sm:text-sm font-black text-white leading-snug">
            {BANNER_TITLES[activePrayerKey]}
          </h4>
        </div>
      </div>

      <button
        type="button"
        onClick={onStartPrayerAdhkar}
        className="min-h-9 py-2 px-3.5 bg-emerald-500 hover:bg-emerald-400 text-white font-extrabold rounded-[var(--radius-row)] text-xs transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm shadow-emerald-950/30"
      >
        <span>ابدأ الورد الآن</span>
        <ChevronLeft className="w-4 h-4 shrink-0" />
      </button>
    </div>
  );
};

export default PrayerAdhkarBanner;
