/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { toArabicNumbers } from '../../../utils/hijri';
import { 
  DAYS_RTL_LABELS, 
  ARABIC_MONTH_NAMES, 
  type HeatmapCellData 
} from './heatmapUtils';

export interface HeatmapGridProps {
  cells: HeatmapCellData[];
  paddingCount: number;
  month: number;
  onSelectDay: (dateStr: string) => void;
}

export const HeatmapGrid: React.FC<HeatmapGridProps> = ({
  cells,
  paddingCount,
  month,
  onSelectDay,
}) => {
  return (
    <div className="space-y-2.5">
      {/* Days Header Row (RTL) */}
      <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-black text-text-muted py-1">
        {DAYS_RTL_LABELS.map((dayLabel, idx) => (
          <div key={idx} className="py-0.5">
            {dayLabel}
          </div>
        ))}
      </div>

      {/* Heatmap Cells */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {/* Offset Padding Cells */}
        {Array.from({ length: paddingCount }).map((_, idx) => (
          <div key={`pad-${idx}`} className="aspect-square rounded-[var(--radius-row)] bg-transparent" />
        ))}

        {/* Month Day Cells */}
        {cells.map((cell) => {
          let bgClass = 'bg-surface-raised text-text-muted';
          if (cell.intensity === 1) bgClass = 'bg-emerald-500/15 text-accent-text';
          else if (cell.intensity === 2) bgClass = 'bg-emerald-500/30 text-accent-text font-bold';
          else if (cell.intensity === 3) bgClass = 'bg-emerald-500/55 text-white font-bold';
          else if (cell.intensity === 4) bgClass = 'bg-emerald-500/80 text-white font-black';
          else if (cell.intensity === 5) bgClass = 'bg-accent text-white font-black shadow-xs';

          const borderClass = cell.isToday
            ? 'ring-2 ring-gold shadow-sm font-black z-10 border-transparent'
            : 'border border-line';

          return (
            <motion.button
              key={cell.dateStr}
              whileTap={{ scale: 0.92 }}
              onClick={() => onSelectDay(cell.dateStr)}
              title={`${toArabicNumbers(cell.dayNumber)} ${ARABIC_MONTH_NAMES[month]}: ${toArabicNumbers(Math.round(cell.completionRatio * 5))}/5 صلوات`}
              aria-label={`${toArabicNumbers(cell.dayNumber)} ${ARABIC_MONTH_NAMES[month]}، إنجاز ${toArabicNumbers(Math.round(cell.completionRatio * 5))} من 5 صلوات`}
              className={`aspect-square rounded-[var(--radius-row)] flex flex-col items-center justify-center text-xs transition-all cursor-pointer relative overflow-hidden ${bgClass} ${borderClass}`}
            >
              <span>{toArabicNumbers(cell.dayNumber)}</span>
            </motion.button>
          );
        })}
      </div>

      {/* Legend below grid */}
      <div className="flex items-center justify-between text-[11px] text-text-muted pt-2 px-1">
        <span className="font-bold">أقل</span>
        <div className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-surface-raised border border-line" title="صفر صلوات" />
          <span className="w-3.5 h-3.5 rounded bg-emerald-500/15 border border-line" title="صلاة واحدة" />
          <span className="w-3.5 h-3.5 rounded bg-emerald-500/30 border border-line" title="صلاتان" />
          <span className="w-3.5 h-3.5 rounded bg-emerald-500/55 border border-line" title="3 صلوات" />
          <span className="w-3.5 h-3.5 rounded bg-emerald-500/80 border border-line" title="4 صلوات" />
          <span className="w-3.5 h-3.5 rounded bg-accent" title="5 صلوات كاملة" />
        </div>
        <span className="font-bold">أكثر</span>
      </div>
    </div>
  );
};

export default HeatmapGrid;
