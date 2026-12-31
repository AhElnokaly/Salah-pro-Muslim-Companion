/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sparkles, CheckCircle2, Circle } from 'lucide-react';
import { toArabicNumbers } from '../../../utils/hijri';

interface DailyQuickMemorizationCardProps {
  hasMemorizedToday: boolean;
  hasReviewedToday: boolean;
  onToggleDailyMemorize: () => void;
  onToggleDailyReview: () => void;
}

export const DailyQuickMemorizationCard: React.FC<DailyQuickMemorizationCardProps> = ({
  hasMemorizedToday,
  hasReviewedToday,
  onToggleDailyMemorize,
  onToggleDailyReview,
}) => {
  const today = new Date();
  const dateStr = `${toArabicNumbers(today.getDate())} ${today.toLocaleDateString('ar-EG', { month: 'short' })}`;

  return (
    <div className="p-4 sm:p-5 bg-surface-card rounded-[var(--radius-card)] shadow-sm border border-line space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-[var(--radius-row)] bg-accent/15 text-gold-text flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
          </div>
          <h3 className="font-bold text-sm sm:text-base text-text-primary truncate">
            إنجاز الحفظ والمراجعة اليومي
          </h3>
        </div>
        <span className="text-xs text-text-muted font-medium shrink-0">{dateStr}</span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onToggleDailyMemorize}
          className={`p-3 rounded-[var(--radius-row)] flex items-center justify-between gap-2 transition-all cursor-pointer border ${
            hasMemorizedToday
              ? 'bg-accent/15 border-accent/40 text-text-primary shadow-xs'
              : 'bg-surface-raised border-line text-text-secondary hover:bg-surface-page'
          }`}
          aria-label={hasMemorizedToday ? 'إلغاء حفظ اليوم' : 'تسجيل حفظ اليوم'}
        >
          <span className="text-xs font-bold">حفظت جديد اليوم؟</span>
          {hasMemorizedToday ? (
            <CheckCircle2 className="w-5 h-5 text-accent-text shrink-0" aria-hidden="true" />
          ) : (
            <Circle className="w-5 h-5 text-text-muted shrink-0" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={onToggleDailyReview}
          className={`p-3 rounded-[var(--radius-row)] flex items-center justify-between gap-2 transition-all cursor-pointer border ${
            hasReviewedToday
              ? 'bg-info/15 border-info/40 text-text-primary shadow-xs'
              : 'bg-surface-raised border-line text-text-secondary hover:bg-surface-page'
          }`}
          aria-label={hasReviewedToday ? 'إلغاء مراجعة اليوم' : 'تسجيل مراجعة اليوم'}
        >
          <span className="text-xs font-bold">راجعت اليوم؟</span>
          {hasReviewedToday ? (
            <CheckCircle2 className="w-5 h-5 text-info shrink-0" aria-hidden="true" />
          ) : (
            <Circle className="w-5 h-5 text-text-muted shrink-0" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
};

export default DailyQuickMemorizationCard;
