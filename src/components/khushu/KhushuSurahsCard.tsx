/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen, Plus } from 'lucide-react';
import { toArabicNumbers } from '../../utils/hijri';
import { QIYAM_RECOMMENDED_SURAHS } from './khushuConstants';

interface KhushuSurahsCardProps {
  onAddSurahToReading: (surahName: string) => void;
}

export const KhushuSurahsCard: React.FC<KhushuSurahsCardProps> = ({
  onAddSurahToReading,
}) => {
  return (
    <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
      <div className="flex items-center gap-2.5 border-b border-line pb-3">
        <div className="w-9 h-9 rounded-[var(--radius-row)] bg-info/10 border border-info/25 flex items-center justify-center shrink-0">
          <BookOpen className="w-4 h-4 text-info" />
        </div>
        <div>
          <h3 className="text-sm font-black text-text-primary">
            سور وآيات كريمة لقيام الليل وتلاوة المحراب
          </h3>
          <p className="text-[11px] text-text-muted font-medium">
            مقترحات للسور المباركة التي يورث تدبرها الخشوع والطمأنينة في القيام
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {QIYAM_RECOMMENDED_SURAHS.map((surah) => (
          <div
            key={surah.id}
            className="p-4 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-2.5 flex flex-col justify-between"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-text-primary">
                  {surah.name}
                </span>
                <span className="text-[11px] font-black tabular-nums text-info whitespace-nowrap shrink-0">
                  {toArabicNumbers(surah.verses)} آية
                </span>
              </div>
              <p className="text-[11px] text-text-secondary font-medium leading-relaxed">
                {surah.virtue}
              </p>
            </div>

            <div className="pt-2.5 border-t border-line flex items-center justify-between gap-2">
              <span className="text-[11px] text-text-muted font-medium truncate">
                {surah.recommendation}
              </span>
              <button
                type="button"
                onClick={() => onAddSurahToReading(surah.name)}
                className="min-h-9 px-3 bg-accent hover:opacity-95 text-text-on-accent rounded-[var(--radius-row)] text-[11px] font-black cursor-pointer transition-opacity shrink-0 whitespace-nowrap flex items-center gap-1 active:scale-[0.98]"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" />
                <span>إضافة للتلاوة</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
