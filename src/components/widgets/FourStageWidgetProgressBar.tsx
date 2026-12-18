/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

const PROGRESS_STAGES = [
  { start: 0, end: 25, fillClass: 'bg-accent', borderClass: 'border-accent' },
  { start: 25, end: 50, fillClass: 'bg-info', borderClass: 'border-info' },
  { start: 50, end: 75, fillClass: 'bg-gold', borderClass: 'border-gold' },
  { start: 75, end: 100, fillClass: 'bg-danger', borderClass: 'border-danger' },
] as const;

export interface FourStageWidgetProgressBarProps {
  progressPct: number;
  compact?: boolean;
}

export const FourStageWidgetProgressBar: React.FC<FourStageWidgetProgressBarProps> = ({
  progressPct,
  compact = false,
}) => {
  const clamped = Math.min(100, Math.max(0, progressPct));

  return (
    <div
      className={`grid grid-cols-4 items-center w-full ${compact ? 'gap-1' : 'gap-1.5'}`}
      aria-hidden="true"
    >
      {PROGRESS_STAGES.map((stage, index) => {
        const localPct = Math.min(100, Math.max(0, ((clamped - stage.start) / 25) * 100));
        const isPassed = clamped >= stage.end;
        const isActive =
          (clamped >= stage.start && clamped < stage.end) ||
          (index === 3 && clamped >= 100);

        const dotSizePassed = compact ? 'w-1.5 h-1.5' : 'w-2 h-2';
        const dotSizeActive = compact ? 'w-2.5 h-2.5' : 'w-3 h-3';

        return (
          <div key={stage.start} className="flex items-center gap-1">
            <div
              className={`flex-1 bg-black/35 rounded-full overflow-hidden border border-white/15 ${
                compact ? 'h-1.5' : 'h-2'
              }`}
            >
              <div
                className={`h-full ${stage.fillClass} rounded-full transition-all duration-700 ease-out`}
                style={{ width: `${localPct}%` }}
              />
            </div>
            <span
              className={`rounded-full shrink-0 transition-colors ${
                isPassed
                  ? `${dotSizePassed} ${stage.fillClass} border border-white/60`
                  : isActive
                  ? `${dotSizeActive} bg-white border-2 ${stage.borderClass}`
                  : `${dotSizePassed} bg-black/45 border border-white/25`
              }`}
            />
          </div>
        );
      })}
    </div>
  );
};

export default FourStageWidgetProgressBar;
