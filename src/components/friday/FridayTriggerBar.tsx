/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ChevronLeft, Clock, Sparkles } from 'lucide-react';
import { toArabicNumbers } from '../../utils/hijri';

interface FridayTriggerBarProps {
  completedCount: number;
  totalCount: number;
  salawatCount: number;
  isHourOfAcceptanceTime: boolean;
  minutesUntilMaghrib: number | null;
  isThursdayNight: boolean;
  onOpen: () => void;
}

export function FridayTriggerBar({
  completedCount,
  totalCount,
  salawatCount,
  isHourOfAcceptanceTime,
  minutesUntilMaghrib,
  isThursdayNight,
  onOpen,
}: FridayTriggerBarProps) {
  const title = isHourOfAcceptanceTime
    ? 'ساعة الاستجابة الآن'
    : isThursdayNight
      ? 'سنن ليلة الجمعة'
      : 'سنن الجمعة المباركة';

  const summaryParts: string[] = [];
  if (isHourOfAcceptanceTime && minutesUntilMaghrib !== null) {
    summaryParts.push(`باقي ${toArabicNumbers(minutesUntilMaghrib)} د للمغرب`);
  } else {
    summaryParts.push(`${toArabicNumbers(completedCount)}/${toArabicNumbers(totalCount)} سنن`);
  }
  summaryParts.push(`${toArabicNumbers(salawatCount)} صلاة`);
  const summaryText = summaryParts.join(' • ');

  return (
    <button
      id="friday-trigger-bar"
      type="button"
      onClick={onOpen}
      dir="rtl"
      aria-haspopup="dialog"
      aria-label={`${title} — ${summaryText}`}
      className={`w-full min-h-12 px-3.5 py-2.5 rounded-[var(--radius-card)] border flex items-center justify-between gap-2.5 text-right transition-colors cursor-pointer ${
        isHourOfAcceptanceTime
          ? 'bg-gold/10 border-gold/45 hover:bg-gold/15'
          : 'bg-surface-card border-accent/30 hover:border-accent/55 hover:bg-surface-raised/60'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
            isHourOfAcceptanceTime
              ? 'bg-gold/20 text-gold-text border border-gold/30'
              : 'bg-accent/12 text-accent-text border border-accent/25'
          }`}
        >
          {isHourOfAcceptanceTime ? (
            <Clock className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Sparkles className="w-4 h-4" aria-hidden="true" />
          )}
        </div>

        <div className="min-w-0 flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <span
            className={`text-xs sm:text-sm font-extrabold leading-tight truncate ${
              isHourOfAcceptanceTime ? 'text-gold-text' : 'text-text-primary'
            }`}
          >
            {title}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <span
          className={`text-[11px] font-bold tabular-nums whitespace-nowrap ${
            isHourOfAcceptanceTime ? 'text-gold-text' : 'text-text-secondary'
          }`}
        >
          {summaryText}
        </span>
        <ChevronLeft
          className={`w-4 h-4 shrink-0 ${
            isHourOfAcceptanceTime ? 'text-gold-text' : 'text-text-muted'
          }`}
          aria-hidden="true"
        />
      </div>
    </button>
  );
}
