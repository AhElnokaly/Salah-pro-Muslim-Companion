/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { RotateCcw } from 'lucide-react';
import { toArabicNumbers, formatArabicDayCount } from '../../../utils/hijri';
import { JuzProgress } from '../../../types';

interface SpacedReviewAlertProps {
  topSuggestion?: { juz: JuzProgress; daysSince: number; priority: number };
  onLogReview: (juzNumber: number) => void;
}

export const SpacedReviewAlert: React.FC<SpacedReviewAlertProps> = ({
  topSuggestion,
  onLogReview,
}) => {
  if (!topSuggestion) return null;

  return (
    <div
      role="region"
      aria-label="تنبيه المراجعة الذكية المتباعدة"
      className="p-3.5 bg-gold/10 border border-gold/30 rounded-[var(--radius-row)] text-text-primary flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-8 h-8 rounded-[var(--radius-row)] bg-gold/15 text-gold-text flex items-center justify-center shrink-0">
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="text-xs font-medium truncate">
          <span className="font-bold text-gold-text">اقتراح المراجعة: </span>
          الجزء {toArabicNumbers(topSuggestion.juz.juzNumber)} (منذ{' '}
          {formatArabicDayCount(topSuggestion.daysSince)} دون مراجعة)
        </div>
      </div>

      <button
        type="button"
        onClick={() => onLogReview(topSuggestion.juz.juzNumber)}
        className="px-3 py-1.5 bg-gold/20 hover:bg-gold/30 text-gold-text border border-gold/40 text-xs font-bold rounded-[var(--radius-row)] transition-all shrink-0 cursor-pointer whitespace-nowrap"
        aria-label={`تسجيل مراجعة سريعة للجزء ${toArabicNumbers(topSuggestion.juz.juzNumber)}`}
      >
        سجّل مراجعة سريعة
      </button>
    </div>
  );
};

export default SpacedReviewAlert;
