/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  CheckCircle2, 
  ChevronDown, 
  Flame, 
  Award, 
  Clock 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toArabicNumbers } from '../../../utils/hijri';
import type { MonthPrayerStats } from './heatmapUtils';

export interface HeatmapSummaryCardsProps {
  monthStats: MonthPrayerStats;
  streaks: { current: number; best: number };
  expandedCard: 'monthly' | 'streak' | 'status' | null;
  onToggleCard: (card: 'monthly' | 'streak' | 'status') => void;
}

export const HeatmapSummaryCards: React.FC<HeatmapSummaryCardsProps> = ({
  monthStats,
  streaks,
  expandedCard,
  onToggleCard,
}) => {
  return (
    <div className="space-y-2.5 pt-1">
      {/* Card 1: Total Performed This Month */}
      <div className="bg-surface-raised border border-line rounded-[var(--radius-row)] overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => onToggleCard('monthly')}
          className="w-full p-3.5 flex items-center justify-between text-right cursor-pointer hover:bg-surface-card/60 transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-accent-text shrink-0" />
            <span className="font-black text-sm text-text-primary">
              صلوات مؤداة هذا الشهر: {toArabicNumbers(monthStats.totalPerformed)}
            </span>
          </div>
          <ChevronDown className={`w-4 h-4 text-text-muted transition-transform shrink-0 ${expandedCard === 'monthly' ? 'rotate-180' : ''}`} />
        </button>

        <AnimatePresence>
          {expandedCard === 'monthly' && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="px-4 pb-4 border-t border-line pt-3 space-y-2 text-xs"
            >
              <p className="text-text-muted font-bold mb-2">توزيع الصلوات المؤداة هذا الشهر حسب الفريضة:</p>
              <div className="grid grid-cols-5 gap-1.5 text-center">
                {[
                  { key: 'Fajr', label: 'الفجر', count: monthStats.prayerBreakdown.Fajr },
                  { key: 'Dhuhr', label: 'الظهر', count: monthStats.prayerBreakdown.Dhuhr },
                  { key: 'Asr', label: 'العصر', count: monthStats.prayerBreakdown.Asr },
                  { key: 'Maghrib', label: 'المغرب', count: monthStats.prayerBreakdown.Maghrib },
                  { key: 'Isha', label: 'العشاء', count: monthStats.prayerBreakdown.Isha }
                ].map(item => (
                  <div key={item.key} className="bg-surface-card p-2 rounded-[var(--radius-row)] border border-line space-y-1">
                    <span className="block text-[10px] text-text-muted font-bold">{item.label}</span>
                    <span className="block text-sm font-black text-accent-text font-mono">
                      {toArabicNumbers(item.count)}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Card 2: Streak Stats */}
      <div className="bg-surface-raised border border-line rounded-[var(--radius-row)] overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => onToggleCard('streak')}
          className="w-full p-3.5 flex items-center justify-between text-right cursor-pointer hover:bg-surface-card/60 transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <Flame className="w-5 h-5 text-gold-text shrink-0" />
            <span className="font-black text-sm text-text-primary">
              السلسلة الحالية: {toArabicNumbers(streaks.current)} يوم
            </span>
          </div>
          <ChevronDown className={`w-4 h-4 text-text-muted transition-transform shrink-0 ${expandedCard === 'streak' ? 'rotate-180' : ''}`} />
        </button>

        <AnimatePresence>
          {expandedCard === 'streak' && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="px-4 pb-4 border-t border-line pt-3 space-y-2 text-xs"
            >
              <div className="flex items-center justify-between p-3 bg-gold/10 rounded-[var(--radius-row)] border border-gold/25 text-gold-text font-bold">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 shrink-0" />
                  <span>أفضل سلسلة محققة تاريخياً:</span>
                </div>
                <span className="font-black text-base font-mono">
                  {toArabicNumbers(streaks.best)} يوم متواصل
                </span>
              </div>
              <p className="text-[11px] text-text-muted leading-relaxed pt-1">
                تزداد السلسلة بانتظام عند أداء كافة الصلوات الخمس يومياً بدون انقطاع.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Card 3: Breakdown By Status */}
      <div className="bg-surface-raised border border-line rounded-[var(--radius-row)] overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => onToggleCard('status')}
          className="w-full p-3.5 flex items-center justify-between text-right cursor-pointer hover:bg-surface-card/60 transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <Clock className="w-5 h-5 text-info shrink-0" />
            <span className="font-black text-sm text-text-primary">
              حسب حالة الصلاة هذا الشهر
            </span>
          </div>
          <ChevronDown className={`w-4 h-4 text-text-muted transition-transform shrink-0 ${expandedCard === 'status' ? 'rotate-180' : ''}`} />
        </button>

        <AnimatePresence>
          {expandedCard === 'status' && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="px-4 pb-4 border-t border-line pt-3 space-y-2 text-xs"
            >
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 bg-accent/10 rounded-[var(--radius-row)] border border-accent/25 flex justify-between items-center">
                  <span className="text-accent-text font-bold">في وقتها (حاضر):</span>
                  <span className="font-black text-accent-text font-mono text-sm">{toArabicNumbers(monthStats.inTimeCount)}</span>
                </div>
                <div className="p-2.5 bg-gold/10 rounded-[var(--radius-row)] border border-gold/25 flex justify-between items-center">
                  <span className="text-gold-text font-bold">قضاء / متأخر:</span>
                  <span className="font-black text-gold-text font-mono text-sm">{toArabicNumbers(monthStats.qadaCount)}</span>
                </div>
                <div className="p-2.5 bg-info/10 rounded-[var(--radius-row)] border border-info/25 flex justify-between items-center">
                  <span className="text-info font-bold">عذر شرعي:</span>
                  <span className="font-black text-info font-mono text-sm">{toArabicNumbers(monthStats.excusedCount)}</span>
                </div>
                <div className="p-2.5 bg-danger/10 rounded-[var(--radius-row)] border border-danger/25 flex justify-between items-center">
                  <span className="text-danger font-bold">فائتة:</span>
                  <span className="font-black text-danger font-mono text-sm">{toArabicNumbers(monthStats.missedCount)}</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default HeatmapSummaryCards;
