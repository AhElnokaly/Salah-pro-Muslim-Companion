/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Star, Copy, Sparkles, Check } from 'lucide-react';
import { DhikrItem } from '../../utils/adhkarData';
import { toArabicNumbers } from '../../utils/hijri';

export interface DhikrListItemProps {
  item: DhikrItem;
  idx: number;
  currentCount: number;
  targetCount: number;
  isCompleted: boolean;
  isFavorited: boolean;
  fontSize: 'md' | 'lg' | 'xl';
  isCopied: boolean;
  onToggleFavorite: (e: React.MouseEvent) => void;
  onCopyText: () => void;
  onIncrement: () => void;
  onMarkDone: () => void;
}

export const DhikrListItem: React.FC<DhikrListItemProps> = ({
  item,
  idx,
  currentCount,
  targetCount,
  isCompleted,
  isFavorited,
  fontSize,
  isCopied,
  onToggleFavorite,
  onCopyText,
  onIncrement,
  onMarkDone,
}) => {
  return (
    <div
      className={`p-4 sm:p-5 rounded-[var(--radius-card)] border transition-colors space-y-3.5 text-right ${
        isCompleted
          ? 'bg-accent/10 border-accent/30'
          : isFavorited
          ? 'bg-gold/10 border-gold/40'
          : 'bg-surface-card border-line'
      }`}
    >
      {/* Title bar */}
      <div className="flex justify-between items-center border-b border-line pb-2.5 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onToggleFavorite}
            aria-label={
              isFavorited
                ? `إزالة ${item.title || `الذكر رقم ${toArabicNumbers(idx + 1)}`} من المفضلة`
                : `إضافة ${item.title || `الذكر رقم ${toArabicNumbers(idx + 1)}`} إلى المفضلة`
            }
            className={`min-h-10 min-w-10 p-2 rounded-[var(--radius-row)] border transition-colors cursor-pointer flex items-center justify-center shrink-0 ${
              isFavorited
                ? 'bg-gold/15 text-gold-text border-gold/40'
                : 'bg-surface-raised text-text-muted hover:text-gold-text border-line'
            }`}
            title={isFavorited ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
          >
            <Star className={`w-4 h-4 ${isFavorited ? 'fill-gold text-gold' : ''}`} />
          </button>

          <span className="w-7 h-7 rounded-full bg-info/10 text-info font-bold text-xs flex items-center justify-center shrink-0 tabular-nums">
            {toArabicNumbers(idx + 1)}
          </span>
          <span className="font-extrabold text-sm text-text-primary truncate">
            {item.title || `الذكر ${toArabicNumbers(idx + 1)}`}
          </span>
        </div>

        <span
          className={`text-xs font-black tabular-nums whitespace-nowrap shrink-0 ${
            isCompleted ? 'text-accent-text' : 'text-text-secondary'
          }`}
        >
          {toArabicNumbers(currentCount)} / {toArabicNumbers(targetCount)}
        </span>
      </div>

      {/* Timing note */}
      {(item.timingNote || item.description) && (
        <span className="text-xs font-bold text-gold-text block">
          {item.timingNote || item.description}
        </span>
      )}

      {/* Arabic text */}
      <p
        className={`font-bold text-text-primary leading-relaxed py-1 ${
          fontSize === 'md' ? 'text-base' : fontSize === 'lg' ? 'text-lg md:text-xl' : 'text-xl md:text-2xl'
        }`}
      >
        {item.text}
      </p>

      {/* Virtue */}
      {item.reward && (
        <div className="p-3 bg-surface-raised border border-line rounded-[var(--radius-row)] text-xs text-text-secondary flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-gold-text shrink-0 mt-0.5" />
          <span>
            <strong className="text-text-primary">الفضل:</strong> {item.reward}
          </span>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onIncrement}
            className="min-h-10 py-2 px-4 bg-info hover:bg-info/90 text-white font-bold rounded-[var(--radius-row)] text-xs transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
          >
            <span>تسبيح (+{toArabicNumbers(1)})</span>
          </button>

          <button
            type="button"
            onClick={onCopyText}
            className="min-h-10 py-2 px-3 bg-surface-raised hover:bg-surface-page border border-line text-text-secondary hover:text-text-primary rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
            title="نسخ الذكر"
          >
            {isCopied ? (
              <>
                <Check className="w-3.5 h-3.5 text-accent-text shrink-0" />
                <span className="text-accent-text font-bold">تم النسخ</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 shrink-0" />
                <span>نسخ</span>
              </>
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={onMarkDone}
          className={`min-h-10 py-2 px-4 rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 border whitespace-nowrap ${
            isCompleted
              ? 'bg-accent text-white border-accent'
              : 'bg-surface-raised text-text-secondary hover:text-text-primary border-line hover:bg-surface-page'
          }`}
        >
          <Check className="w-4 h-4 shrink-0" />
          <span>{isCompleted ? 'مقروء ومكتمل' : 'تعليم كـ مقروء'}</span>
        </button>
      </div>
    </div>
  );
};

export default DhikrListItem;
