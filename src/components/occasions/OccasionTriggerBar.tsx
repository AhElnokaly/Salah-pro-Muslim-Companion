/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  ChevronLeft,
  Clock,
  Flame,
  Moon,
  Sparkles,
  Sun,
  Utensils,
} from 'lucide-react';
import { ActiveOccasion, OccasionId } from './occasionEngine';

interface OccasionTriggerBarProps {
  primary: ActiveOccasion;
  secondaryCount: number;
  secondaryLabel?: string;
  onOpen: () => void;
}

function resolveOccasionIcon(id: OccasionId, isUrgent?: boolean) {
  if (isUrgent && (id === 'friday' || id === 'arafah' || id === 'ashura' || id === 'white_days' || id === 'mon_thu')) {
    return Clock;
  }
  switch (id) {
    case 'eid_fitr':
    case 'eid_adha':
    case 'tashreeq':
      return Sparkles;
    case 'ramadan':
      return Moon;
    case 'arafah':
    case 'dhul_hijjah':
      return Sun;
    case 'ashura':
    case 'white_days':
    case 'shawwal_six':
    case 'mon_thu':
      return Utensils;
    case 'friday':
    default:
      return Flame;
  }
}

export function OccasionTriggerBar({
  primary,
  secondaryCount,
  secondaryLabel,
  onOpen,
}: OccasionTriggerBarProps) {
  const Icon = resolveOccasionIcon(primary.id, primary.isUrgent);

  const toneBarClass =
    primary.tone === 'gold'
      ? 'bg-gold/10 border-gold/45 hover:bg-gold/15'
      : primary.tone === 'info'
        ? 'bg-info/10 border-info/35 hover:bg-info/15'
        : 'bg-surface-card border-accent/30 hover:border-accent/55 hover:bg-surface-raised/60';

  const toneIconClass =
    primary.tone === 'gold'
      ? 'bg-gold/20 text-gold-text border border-gold/30'
      : primary.tone === 'info'
        ? 'bg-info/15 text-info border border-info/30'
        : 'bg-accent/12 text-accent-text border border-accent/25';

  const toneTitleClass =
    primary.tone === 'gold'
      ? 'text-gold-text'
      : primary.tone === 'info'
        ? 'text-info'
        : 'text-text-primary';

  const toneSummaryClass =
    primary.tone === 'gold'
      ? 'text-gold-text'
      : primary.tone === 'info'
        ? 'text-text-secondary'
        : 'text-text-secondary';

  return (
    <button
      id="smart-occasion-trigger-bar"
      type="button"
      onClick={onOpen}
      dir="rtl"
      aria-haspopup="dialog"
      aria-label={`${primary.barTitle} — ${primary.barSummary}`}
      className={`w-full min-h-12 px-3.5 py-2.5 rounded-[var(--radius-card)] border flex items-center justify-between gap-2.5 text-right transition-colors cursor-pointer ${toneBarClass}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${toneIconClass}`}>
          <Icon className="w-4 h-4" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex items-center gap-1.5">
          <span className={`text-xs sm:text-sm font-extrabold leading-tight truncate ${toneTitleClass}`}>
            {primary.barTitle}
          </span>
          {secondaryCount > 0 && secondaryLabel && (
            <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-surface-card/80 border border-line text-text-secondary whitespace-nowrap shrink-0">
              + {secondaryLabel}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <span className={`text-[11px] font-bold tabular-nums whitespace-nowrap ${toneSummaryClass}`}>
          {primary.barSummary}
        </span>
        <ChevronLeft
          className={`w-4 h-4 shrink-0 ${
            primary.tone === 'gold' ? 'text-gold-text' : 'text-text-muted'
          }`}
          aria-hidden="true"
        />
      </div>
    </button>
  );
}
