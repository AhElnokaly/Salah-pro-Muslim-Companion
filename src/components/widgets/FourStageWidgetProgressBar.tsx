/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export interface FourStageWidgetProgressBarProps {
  progressPct: number;
  compact?: boolean;
  slim?: boolean;
}

const STAGES = [
  { start: 0, end: 25, bg: 'bg-emerald-500', border: 'border-emerald-500' },
  { start: 25, end: 50, bg: 'bg-sky-400', border: 'border-sky-400' },
  { start: 50, end: 75, bg: 'bg-amber-400', border: 'border-amber-400' },
  { start: 75, end: 100, bg: 'bg-rose-400', border: 'border-rose-400' },
] as const;

/**
 * Mirrors the 4-stage color-coded quarter progress track with milestone dots
 * used on the Home Screen ProgressBarBlock.
 */
export const FourStageWidgetProgressBar: React.FC<FourStageWidgetProgressBarProps> = ({
  progressPct,
  compact = false,
  slim = false,
}) => {
  const clamped = Math.min(100, Math.max(0, progressPct));

  if (slim) {
    return (
      <div className="grid grid-cols-4 gap-1 items-center w-full" dir="rtl" aria-hidden="true">
        {STAGES.map((stage) => {
          const localPct = Math.min(100, Math.max(0, ((clamped - stage.start) / 25) * 100));
          return (
            <div
              key={stage.start}
              className="h-[2.5px] w-full bg-white/15 rounded-full overflow-hidden"
            >
              <div
                className={`h-full rounded-full transition-all duration-700 ${stage.bg}`}
                style={{ width: `${localPct}%` }}
              />
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={`grid grid-cols-4 items-center ${compact ? 'gap-1' : 'gap-1.5'} w-full`}
      dir="rtl"
      aria-hidden="true"
    >
      {STAGES.map((stage, idx) => {
        const localPct = Math.min(100, Math.max(0, ((clamped - stage.start) / 25) * 100));
        const isPassed = clamped >= stage.end;
        const isActive = (clamped >= stage.start && clamped < stage.end) || (idx === 3 && clamped >= 100);

        return (
          <div key={stage.start} className="flex items-center gap-1">
            <div
              className={`${compact ? 'h-1' : 'h-1.5'} flex-1 bg-white/15 rounded-full overflow-hidden`}
            >
              <div
                className={`h-full rounded-full transition-all duration-700 ${stage.bg}`}
                style={{ width: `${localPct}%` }}
              />
            </div>
            <span
              className={`rounded-full shrink-0 transition-all ${
                isPassed
                  ? `${compact ? 'w-1.5 h-1.5' : 'w-2 h-2'} ${stage.bg}`
                  : isActive
                  ? `${compact ? 'w-2 h-2' : 'w-2.5 h-2.5'} bg-white border-2 ${stage.border}`
                  : `${compact ? 'w-1.5 h-1.5' : 'w-2 h-2'} bg-white/25`
              }`}
            />
          </div>
        );
      })}
    </div>
  );
};

export default FourStageWidgetProgressBar;
