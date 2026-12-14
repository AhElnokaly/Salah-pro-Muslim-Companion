/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X } from 'lucide-react';
import { TourStep } from '../../data/featureTourData';
import { toArabicNumbers } from '../../utils/hijri';

interface TourHeaderBannerProps {
  currentStep: TourStep;
  currentStepIndex: number;
  totalSteps: number;
  onClose: () => void;
}

export const TourHeaderBanner: React.FC<TourHeaderBannerProps> = ({
  currentStep,
  currentStepIndex,
  totalSteps,
  onClose,
}) => {
  const Icon = currentStep.icon;

  return (
    <div
      className={`p-4 sm:p-5 bg-gradient-to-r ${currentStep.color.gradient} text-white relative flex items-center justify-between shrink-0`}
    >
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 bg-white/15 backdrop-blur-md rounded-[var(--radius-row)] border border-white/20 flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-white" aria-hidden="true" />
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] bg-white/20 font-black px-2 py-0.5 rounded-md border border-white/20 tabular-nums">
              خطوة {toArabicNumbers(currentStepIndex + 1)} من {toArabicNumbers(totalSteps)}
            </span>
            <span className="text-[11px] bg-gold text-zinc-950 font-black px-2 py-0.5 rounded-md">
              {currentStep.badge}
            </span>
          </div>
          <h2 className="text-base sm:text-lg font-black text-white mt-1 leading-tight">
            {currentStep.title}
          </h2>
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="w-11 h-11 bg-black/25 hover:bg-black/40 text-white rounded-[var(--radius-row)] transition-colors cursor-pointer flex items-center justify-center shrink-0"
        title="إغلاق الجولة"
        aria-label="إغلاق جولة استكشاف مميزات التطبيق"
      >
        <X className="w-5 h-5" aria-hidden="true" />
      </button>
    </div>
  );
};

export default TourHeaderBanner;
