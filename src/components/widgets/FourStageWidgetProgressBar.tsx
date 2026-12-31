/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export interface FourStageWidgetProgressBarProps {
  progressPct: number;
  compact?: boolean;
  slim?: boolean;
  /** Uses exact Hemmaty light tokens (#F3EEE3 / #E2D8C3 / #059669 / #2563EB / #D97706 / #DC2626) when true. */
  isLight?: boolean;
}

const DARK_STAGES = [
  { start: 0, end: 25, color: '#10B981', trackBg: '#1D2427', borderColor: '#252E32', pendingDot: '#252E32' },
  { start: 25, end: 50, color: '#60A5FA', trackBg: '#1D2427', borderColor: '#252E32', pendingDot: '#252E32' },
  { start: 50, end: 75, color: '#F59E0B', trackBg: '#1D2427', borderColor: '#252E32', pendingDot: '#252E32' },
  { start: 75, end: 100, color: '#F87171', trackBg: '#1D2427', borderColor: '#252E32', pendingDot: '#252E32' },
] as const;

const LIGHT_STAGES = [
  { start: 0, end: 25, color: '#059669', trackBg: '#F3EEE3', borderColor: '#E2D8C3', pendingDot: '#E2D8C3' },
  { start: 25, end: 50, color: '#2563EB', trackBg: '#F3EEE3', borderColor: '#E2D8C3', pendingDot: '#E2D8C3' },
  { start: 50, end: 75, color: '#D97706', trackBg: '#F3EEE3', borderColor: '#E2D8C3', pendingDot: '#E2D8C3' },
  { start: 75, end: 100, color: '#DC2626', trackBg: '#F3EEE3', borderColor: '#E2D8C3', pendingDot: '#E2D8C3' },
] as const;

/**
 * Mirrors the exact 4-stage color-coded quarter progress track with milestone dots
 * used on the Home Screen ProgressBarBlock and Android WidgetSurfaceRenderer.
 */
export const FourStageWidgetProgressBar: React.FC<FourStageWidgetProgressBarProps> = ({
  progressPct,
  compact = false,
  slim = false,
  isLight = false,
}) => {
  const clamped = Math.min(100, Math.max(0, progressPct));
  const stages = isLight ? LIGHT_STAGES : DARK_STAGES;

  if (slim) {
    return (
      <div className="grid grid-cols-4 gap-1 items-center w-full" dir="rtl" aria-hidden="true">
        {stages.map((stage) => {
          const localPct = Math.min(100, Math.max(0, ((clamped - stage.start) / 25) * 100));
          return (
            <div
              key={stage.start}
              className="h-[2.5px] w-full rounded-full overflow-hidden border"
              style={{ backgroundColor: stage.trackBg, borderColor: stage.borderColor }}
            >
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${localPct}%`, backgroundColor: stage.color }}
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
      {stages.map((stage, idx) => {
        const localPct = Math.min(100, Math.max(0, ((clamped - stage.start) / 25) * 100));
        const isPassed = clamped >= stage.end;
        const isActive = (clamped >= stage.start && clamped < stage.end) || (idx === 3 && clamped >= 100);

        return (
          <div key={stage.start} className="flex items-center gap-1">
            <div
              className={`${compact ? 'h-1.5' : 'h-2'} flex-1 rounded-full overflow-hidden border`}
              style={{ backgroundColor: stage.trackBg, borderColor: stage.borderColor }}
            >
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${localPct}%`, backgroundColor: stage.color }}
              />
            </div>
            <span
              className={`rounded-full shrink-0 transition-all ${
                isPassed
                  ? compact
                    ? 'w-1.5 h-1.5'
                    : 'w-2 h-2'
                  : isActive
                  ? compact
                    ? 'w-2.5 h-2.5'
                    : 'w-3 h-3'
                  : compact
                  ? 'w-1.5 h-1.5'
                  : 'w-2 h-2'
              }`}
              style={
                isPassed
                  ? { backgroundColor: stage.color }
                  : isActive
                  ? {
                      backgroundColor: '#FFFFFF',
                      borderWidth: 2,
                      borderStyle: 'solid',
                      borderColor: stage.color,
                      boxShadow: `0 0 0 2px ${stage.color}33`,
                    }
                  : { backgroundColor: stage.pendingDot }
              }
            />
          </div>
        );
      })}
    </div>
  );
};

export default FourStageWidgetProgressBar;
