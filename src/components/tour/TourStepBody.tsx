/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Zap, CheckCircle2, Lightbulb } from 'lucide-react';
import { TourStep } from '../../data/featureTourData';

interface TourStepBodyProps {
  currentStep: TourStep;
}

export const TourStepBody: React.FC<TourStepBodyProps> = ({ currentStep }) => {
  return (
    <div className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1 text-right">
      {/* Category & Subtitle */}
      <div className="flex flex-col gap-1 border-b border-line pb-3 text-right">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold text-text-muted">
            الفئة:
          </span>
          <span className="text-[11px] font-black px-2 py-0.5 rounded-md bg-surface-raised border border-line text-text-primary">
            {currentStep.category}
          </span>
        </div>
        <p className="text-xs sm:text-sm font-black text-accent-text mt-0.5">
          {currentStep.subtitle}
        </p>
      </div>

      {/* Main Description */}
      <p className="text-xs sm:text-sm text-text-secondary leading-relaxed font-semibold text-right">
        {currentStep.description}
      </p>

      {/* Bullet Highlights */}
      <div
        className={`p-4 rounded-[var(--radius-card)] ${currentStep.color.bg} border ${currentStep.color.border} space-y-2.5 text-right`}
      >
        <h4 className={`text-xs font-black ${currentStep.color.text} flex items-center gap-2 justify-start`}>
          <Zap className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>أبرز المميزات والوظائف المتاحة:</span>
        </h4>
        <ul className="space-y-2">
          {currentStep.highlights.map((item, idx) => (
            <li
              key={idx}
              className="text-xs font-bold text-text-primary flex items-start gap-2.5 leading-relaxed text-right"
            >
              <CheckCircle2
                className={`w-4 h-4 ${currentStep.color.text} shrink-0 mt-0.5`}
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Pro Tip Box */}
      <div className="p-3 bg-surface-raised rounded-[var(--radius-row)] border border-line text-xs text-text-secondary flex items-start gap-2.5 font-semibold text-right">
        <Lightbulb className="w-4 h-4 text-gold-text shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong className="text-text-primary">نصيحة استكشاف:</strong> {currentStep.tips}
        </p>
      </div>
    </div>
  );
};

export default TourStepBody;
