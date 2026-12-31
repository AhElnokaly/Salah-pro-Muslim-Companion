/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Calendar as CalendarIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { PrayerLog, VoluntaryPrayerLog, PrayerName } from '../../../types';
import { toArabicNumbers } from '../../../utils/hijri';
import { getArabicPrayerName } from '../../../utils/prayerCalc';
import { ARABIC_MONTH_NAMES } from './heatmapUtils';

export interface DayDetailsData {
  dateStr: string;
  dateObj: Date;
  dayLog: Record<string, PrayerLog>;
  dailyPrayers: PrayerName[];
  voluntaryForDay: VoluntaryPrayerLog[];
}

export interface HeatmapDayDetailsModalProps {
  selectedDayDetails: DayDetailsData | null;
  onClose: () => void;
}

export const HeatmapDayDetailsModal: React.FC<HeatmapDayDetailsModalProps> = ({
  selectedDayDetails,
  onClose,
}) => {
  return (
    <AnimatePresence>
      {selectedDayDetails && (
        <div 
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="تفاصيل صلوات اليوم"
        >
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="bg-surface-card w-full max-w-lg rounded-t-[var(--radius-card)] sm:rounded-[var(--radius-card)] p-5 border border-line shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto text-right"
          >
            <div className="flex justify-between items-center border-b border-line pb-3 gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <CalendarIcon className="w-5 h-5 text-accent-text shrink-0" />
                <h4 className="font-black text-sm sm:text-base text-text-primary truncate">
                  تفاصيل صلوات يوم {selectedDayDetails.dateObj.toLocaleDateString('ar-EG', { weekday: 'long' })} ({toArabicNumbers(selectedDayDetails.dateObj.getDate())} {ARABIC_MONTH_NAMES[selectedDayDetails.dateObj.getMonth()]} {toArabicNumbers(selectedDayDetails.dateObj.getFullYear())})
                </h4>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق تفاصيل اليوم"
                className="w-9 h-9 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-muted hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* List of 5 daily prayers status */}
            <div className="space-y-2">
              <h5 className="text-xs font-black text-text-muted">الصلوات الخمس:</h5>
              <div className="grid grid-cols-1 gap-2">
                {selectedDayDetails.dailyPrayers.map((pName) => {
                  const st = selectedDayDetails.dayLog[pName]?.status;
                  let badge = { text: 'لم تُسجّل بعد', bg: 'bg-surface-card text-text-muted border-line' };
                  if (st === 'A') badge = { text: 'حاضر (في وقتها)', bg: 'bg-accent/15 text-accent-text border-accent/25' };
                  else if (st === 'B') badge = { text: 'قضاء / متأخر', bg: 'bg-gold/15 text-gold-text border-gold/25' };
                  else if (st === 'E') badge = { text: 'عذر شرعي', bg: 'bg-info/15 text-info border-info/25' };
                  else if (st === 'C' || st === 'D') badge = { text: 'فائتة', bg: 'bg-danger/15 text-danger border-danger/25' };

                  return (
                    <div key={pName} className="flex justify-between items-center p-2.5 rounded-[var(--radius-row)] bg-surface-raised border border-line text-xs font-bold">
                      <span className="text-text-primary font-black">
                        صلاة {getArabicPrayerName(pName, selectedDayDetails.dateObj)}
                      </span>
                      <span className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold whitespace-nowrap ${badge.bg}`}>
                        {badge.text}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Voluntary Prayers if any */}
            {selectedDayDetails.voluntaryForDay.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-line">
                <h5 className="text-xs font-black text-text-muted">النوافل والسنن المسجلة:</h5>
                <div className="flex flex-wrap gap-2">
                  {selectedDayDetails.voluntaryForDay.map((v, i) => (
                    <span key={i} className="px-3 py-1 bg-accent/10 text-accent-text border border-accent/25 rounded-[var(--radius-row)] text-xs font-bold">
                      {v.type === 'duha' ? 'الضحى' : v.type === 'qiyam' ? 'قيام الليل' : v.type === 'witr' ? 'الوتر' : v.type === 'taraweeh' ? 'التراويح' : 'شفع'} ({toArabicNumbers(v.rakaat || 2)} ركعات)
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default HeatmapDayDetailsModal;
