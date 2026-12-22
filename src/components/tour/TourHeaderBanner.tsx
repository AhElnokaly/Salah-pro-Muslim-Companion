/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, LayoutGrid } from 'lucide-react';
import { TourStep } from '../../data/featureTourData';
import { toArabicNumbers } from '../../utils/hijri';

interface TourHeaderBannerProps {
  currentStep: TourStep;
  currentStepIndex: number;
  totalSteps: number;
  showOverview?: boolean;
  onToggleOverview?: () => void;
  onClose: () => void;
}

export const TourHeaderBanner: React.FC<TourHeaderBannerProps> = ({
  currentStep,
  currentStepIndex,
  totalSteps,
  showOverview = false,
  onToggleOverview,
  onClose,
}) => {
  const Icon = currentStep.icon;

  return (
    <div
      className={`p-4 sm:p-5 bg-gradient-to-r ${currentStep.color.gradient} text-white relative flex items-center justify-between gap-2 shrink-0`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-11 h-11 bg-white/15 backdrop-blur-md rounded-[var(--radius-row)] border border-white/20 flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-white" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] bg-white/20 font-black px-2 py-0.5 rounded-md border border-white/20 tabular-nums">
              {showOverview
                ? `فهرس المزايا (${toArabicNumbers(totalSteps)})`
                : `خطوة ${toArabicNumbers(currentStepIndex + 1)} من ${toArabicNumbers(totalSteps)}`}
            </span>
            {!showOverview && (
              <span className="text-[11px] bg-gold text-zinc-950 font-black px-2 py-0.5 rounded-md">
                {currentStep.badge}
              </span>
            )}
          </div>
          <h2 className="text-base sm:text-lg font-black text-white mt-1 leading-tight truncate">
            {showOverview ? 'نظرة سريعة على مزايا التطبيق' : currentStep.title}
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {onToggleOverview && (
          <button
            type="button"
            onClick={onToggleOverview}
            className={`min-h-10 px-2.5 rounded-[var(--radius-row)] transition-colors cursor-pointer flex items-center gap-1.5 text-[11px] font-black whitespace-nowrap ${
              showOverview
                ? 'bg-white text-zinc-950'
                : 'bg-black/25 hover:bg-black/40 text-white'
            }`}
            title={showOverview ? 'العودة للعرض المتسلسل' : 'عرض كل المزايا'}
            aria-label={showOverview ? 'العودة للعرض المتسلسل' : 'عرض كل المزايا'}
          >
            <LayoutGrid className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{showOverview ? 'الخطوات' : 'الكل'}</span>
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="w-10 h-10 bg-black/25 hover:bg-black/40 text-white rounded-[var(--radius-row)] transition-colors cursor-pointer flex items-center justify-center shrink-0"
          title="إغلاق الجولة"
          aria-label="إغلاق جولة استكشاف مميزات التطبيق"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default TourHeaderBanner;
