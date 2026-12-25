/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ChevronRight, ChevronLeft, Calendar } from 'lucide-react';
import { toArabicNumbers } from '../../utils/hijri';

export interface PrayerDayNavigationHeaderProps {
  selectedDateOffset: number;
  setSelectedDateOffset: React.Dispatch<React.SetStateAction<number>>;
  targetDate: Date;
  hijri: {
    day: number;
    month: number;
    year: number;
    monthName: string;
    fullString: string;
  };
  setLogSuccessMessage: (msg: string) => void;
}

export const PrayerDayNavigationHeader: React.FC<PrayerDayNavigationHeaderProps> = ({
  selectedDateOffset,
  setSelectedDateOffset,
  targetDate,
  hijri,
  setLogSuccessMessage,
}) => {
  return (
    <div className="bg-surface-card p-4 rounded-[var(--radius-card)] border border-line transition-colors duration-300 space-y-3 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        {/* Right Button in RTL (Previous Day: moves backwards to older days) */}
        <button
          type="button"
          onClick={() => {
            if (selectedDateOffset > -90) {
              setSelectedDateOffset(prev => prev - 1);
            } else {
              setLogSuccessMessage('التسجيل الرجعي متاح لآخر ٩٠ يوماً فقط.');
            }
          }}
          disabled={selectedDateOffset <= -90}
          className="min-w-[40px] min-h-[40px] rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-card border border-line text-text-primary disabled:opacity-30 cursor-pointer transition-all flex items-center justify-center shrink-0"
          title="اليوم السابق"
          aria-label="الانتقال لليوم السابق"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Center Title & Date Display */}
        <div className="text-center space-y-1 min-w-0">
          <div className="flex items-center justify-center gap-1.5">
            <Calendar className="w-4 h-4 text-accent-text shrink-0" />
            <span className="text-xs sm:text-sm font-black text-text-primary truncate">
              {targetDate.toLocaleDateString('ar-EG', { weekday: 'long' })} {hijri.fullString} ({toArabicNumbers(targetDate.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }))})
            </span>
          </div>
          {selectedDateOffset !== 0 && (
            <span className="inline-block text-[11px] font-black bg-gold/15 text-gold-text px-2.5 py-0.5 rounded-[var(--radius-row)] border border-gold/25">
              سجل سابق
            </span>
          )}
        </div>

        {/* Left Button in RTL (Next Day: moves forward towards today, capped at today) */}
        <button
          type="button"
          onClick={() => {
            if (selectedDateOffset < 0) {
              setSelectedDateOffset(prev => prev + 1);
            }
          }}
          disabled={selectedDateOffset >= 0}
          className="min-w-[40px] min-h-[40px] rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-card border border-line text-text-primary disabled:opacity-30 cursor-pointer transition-all flex items-center justify-center shrink-0"
          title="اليوم التالي"
          aria-label="الانتقال لليوم التالي"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      </div>

      {/* Past Day Banner */}
      {selectedDateOffset !== 0 && (
        <div className="p-2.5 bg-gold/10 border border-gold/30 rounded-[var(--radius-row)] flex items-center justify-between gap-2 text-xs font-bold text-gold-text">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 shrink-0" />
            <span>تعرض يوماً سابقاً ({toArabicNumbers(Math.abs(selectedDateOffset))} {Math.abs(selectedDateOffset) === 1 ? 'يوم مضى' : 'أيام مضت'})</span>
          </div>
          <button
            type="button"
            onClick={() => setSelectedDateOffset(0)}
            className="min-h-9 px-3 py-1.5 bg-gold hover:opacity-90 text-surface-page rounded-lg text-[11px] font-black cursor-pointer transition-all shrink-0 whitespace-nowrap"
          >
            ارجع للنهاردة
          </button>
        </div>
      )}
    </div>
  );
};

export default PrayerDayNavigationHeader;
