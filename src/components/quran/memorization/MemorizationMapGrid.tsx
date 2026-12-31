/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen } from 'lucide-react';
import ExpandableCard from '../ExpandableCard';
import { JuzProgress } from '../../../types';
import { toArabicNumbers } from '../../../utils/hijri';

interface MemorizationMapGridProps {
  juzProgressList: JuzProgress[];
  memorizedJuzCount: number;
  onSelectJuz: (juz: JuzProgress) => void;
}

export const MemorizationMapGrid: React.FC<MemorizationMapGridProps> = ({
  juzProgressList,
  memorizedJuzCount,
  onSelectJuz,
}) => {
  return (
    <ExpandableCard
      defaultExpanded={true}
      title={
        <div className="flex items-center justify-between gap-2 w-full">
          <span>خريطة الحفظ</span>
          <span className="text-xs font-bold text-accent-text shrink-0">
            {toArabicNumbers(memorizedJuzCount)} / ٣٠ جزء
          </span>
        </div>
      }
      subtitle="تابع حفظ الأجزاء وتواريخ المراجعة"
      icon={<BookOpen className="w-5 h-5" aria-hidden="true" />}
    >
      <div className="space-y-3 pt-2">
        {/* Legend */}
        <div className="flex items-center justify-center gap-4 text-[11px] text-text-muted">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-accent inline-block" aria-hidden="true" />
            <span>محفوظ ومُراجَع</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-gold inline-block" aria-hidden="true" />
            <span>محتاج مراجعة</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-surface-raised border border-line inline-block" aria-hidden="true" />
            <span>غير محفوظ</span>
          </span>
        </div>

        {/* 30 Juz Grid */}
        <div
          role="grid"
          aria-label="خريطة حفظ أجزاء القرآن الكريم الثلاثين"
          className="grid grid-cols-6 sm:grid-cols-10 gap-2"
        >
          {Array.from({ length: 30 }, (_, i) => i + 1).map((num) => {
            const jp = juzProgressList.find((j) => j.juzNumber === num);
            const isMemorized = jp?.status === 'memorized';

            const today = new Date();
            const lastReview = jp?.lastReviewedDate
              ? new Date(jp.lastReviewedDate)
              : jp?.memorizedDate
              ? new Date(jp.memorizedDate)
              : null;
            const daysSince = lastReview
              ? Math.floor((today.getTime() - lastReview.getTime()) / (1000 * 3600 * 24))
              : 999;
            const needsReview = isMemorized && daysSince >= 30;

            let bgClass =
              'bg-surface-raised text-text-secondary border-line hover:bg-surface-page';
            if (isMemorized) {
              if (needsReview) {
                bgClass = 'bg-gold/20 text-gold-text border-gold/50 shadow-xs';
              } else {
                bgClass = 'bg-accent text-white border-accent shadow-xs';
              }
            }

            return (
              <button
                key={num}
                type="button"
                onClick={() => onSelectJuz(jp || { juzNumber: num, status: 'not_started' })}
                aria-label={`الجزء ${toArabicNumbers(num)}: ${
                  isMemorized
                    ? needsReview
                      ? 'محفوظ ويحتاج مراجعة'
                      : 'محفوظ ومتقن'
                    : 'لم يبدأ بعد'
                }`}
                className={`h-11 rounded-[var(--radius-row)] flex flex-col items-center justify-center transition-all cursor-pointer border text-xs font-bold hover:scale-[1.03] active:scale-95 ${bgClass}`}
              >
                <span>جـ {toArabicNumbers(num)}</span>
              </button>
            );
          })}
        </div>
      </div>
    </ExpandableCard>
  );
};

export default MemorizationMapGrid;
