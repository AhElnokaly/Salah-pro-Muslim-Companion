/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Play, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { TourStep } from '../../data/featureTourData';
import { toArabicNumbers } from '../../utils/hijri';

interface TourFooterControlsProps {
  steps: TourStep[];
  currentStepIndex: number;
  onSetStepIndex: (index: number) => void;
  onJumpToFeature: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export const TourFooterControls: React.FC<TourFooterControlsProps> = ({
  steps,
  currentStepIndex,
  onSetStepIndex,
  onJumpToFeature,
  onPrev,
  onNext,
}) => {
  const isLast = currentStepIndex === steps.length - 1;

  return (
    <div className="p-4 bg-surface-raised border-t border-line flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
      {/* Step Progress Dots */}
      <div
        role="tablist"
        aria-label="مؤشرات خطوات الجولة"
        className="flex items-center gap-1.5"
      >
        {steps.map((step, idx) => (
          <button
            key={idx}
            type="button"
            role="tab"
            aria-selected={idx === currentStepIndex}
            onClick={() => onSetStepIndex(idx)}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              idx === currentStepIndex
                ? 'w-6 bg-accent'
                : 'w-2 bg-line hover:bg-text-muted'
            }`}
            title={`الذهاب للخطوة ${toArabicNumbers(idx + 1)}`}
            aria-label={`الذهاب للخطوة ${toArabicNumbers(idx + 1)}: ${step.title}`}
          />
        ))}
      </div>

      {/* Buttons Row */}
      <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
        <button
          type="button"
          onClick={onJumpToFeature}
          className="min-h-11 py-2 px-3.5 bg-accent hover:opacity-90 text-white font-black text-xs rounded-[var(--radius-row)] transition-opacity flex items-center gap-1.5 cursor-pointer ms-auto sm:ms-0 whitespace-nowrap shrink-0"
        >
          <Play className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
          <span>جرب هذه الميزة الآن</span>
        </button>

        {currentStepIndex > 0 && (
          <button
            type="button"
            onClick={onPrev}
            className="min-h-11 py-2 px-3 bg-surface-card hover:bg-surface-page text-text-primary border border-line font-bold text-xs rounded-[var(--radius-row)] transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0"
            aria-label="الخطوة السابقة"
          >
            <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>السابق</span>
          </button>
        )}

        <button
          type="button"
          onClick={onNext}
          className="min-h-11 py-2 px-4 bg-text-primary hover:opacity-90 text-surface-page font-black text-xs rounded-[var(--radius-row)] transition-opacity cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0"
          aria-label={isLast ? 'إنهاء الجولة' : 'الخطوة التالية'}
        >
          <span>{isLast ? 'إنهاء الجولة' : 'التالي'}</span>
          {isLast ? (
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
};

export default TourFooterControls;
