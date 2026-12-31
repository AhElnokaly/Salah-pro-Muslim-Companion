/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Heart, RotateCcw, CheckCircle2, Circle, Lightbulb } from 'lucide-react';
import { toArabicNumbers } from '../../utils/hijri';
import { KHUSHU_STEPS, KhushuStepItem } from './khushuConstants';

interface KhushuGuidelinesCardProps {
  khushuResetMode: 'prayer' | 'daily';
  onModeChange: (mode: 'prayer' | 'daily') => void;
  completedKhushuSteps: Set<string>;
  onResetKhushuSteps: () => void;
  stepCategoryFilter: 'all' | 'preparation' | 'during' | 'post';
  setStepCategoryFilter: (filter: 'all' | 'preparation' | 'during' | 'post') => void;
  onToggleKhushuStep: (stepId: string) => void;
  selectedStepDetail: KhushuStepItem | null;
  setSelectedStepDetail: (step: KhushuStepItem | null) => void;
}

export const KhushuGuidelinesCard: React.FC<KhushuGuidelinesCardProps> = ({
  khushuResetMode,
  onModeChange,
  completedKhushuSteps,
  onResetKhushuSteps,
  stepCategoryFilter,
  setStepCategoryFilter,
  onToggleKhushuStep,
  selectedStepDetail,
  setSelectedStepDetail,
}) => {
  const filteredSteps = stepCategoryFilter === 'all'
    ? KHUSHU_STEPS
    : KHUSHU_STEPS.filter((s) => s.category === stepCategoryFilter);

  const categoryTabs: Array<{ id: 'all' | 'preparation' | 'during' | 'post'; label: string }> = [
    { id: 'all', label: `جميع الخطوات (${toArabicNumbers(KHUSHU_STEPS.length)})` },
    { id: 'preparation', label: 'قبل الصلاة (التهيئة)' },
    { id: 'during', label: 'أثناء الصلاة (الحضور)' },
    { id: 'post', label: 'بعد الصلاة (المناجاة)' },
  ];

  return (
    <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line pb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-[var(--radius-row)] bg-danger/10 border border-danger/25 flex items-center justify-center shrink-0">
            <Heart className="w-4 h-4 text-danger" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-black text-text-primary">
              دليل تحقيق الخشوع وحضور القلب في الصلاة
            </h3>
            <p className="text-[11px] text-text-muted font-medium">
              خطوات وأسباب الخشوع المأثورة عن السلف الصالح لتذوق حلاوة الصلاة
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Auto-reset Mode Selector */}
          <div className="flex items-center bg-surface-raised p-1 rounded-[var(--radius-row)] border border-line text-[11px]">
            <button
              type="button"
              onClick={() => onModeChange('prayer')}
              className={`min-h-8 px-2.5 rounded-lg font-bold transition-colors cursor-pointer whitespace-nowrap ${
                khushuResetMode === 'prayer'
                  ? 'bg-accent text-text-on-accent'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              تصفير كل صلاة
            </button>
            <button
              type="button"
              onClick={() => onModeChange('daily')}
              className={`min-h-8 px-2.5 rounded-lg font-bold transition-colors cursor-pointer whitespace-nowrap ${
                khushuResetMode === 'daily'
                  ? 'bg-accent text-text-on-accent'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              تصفير يومي
            </button>
          </div>

          {/* Steps Counter */}
          <span className="text-xs font-black tabular-nums text-accent-text whitespace-nowrap px-1">
            {toArabicNumbers(completedKhushuSteps.size)} / {toArabicNumbers(KHUSHU_STEPS.length)}
          </span>

          {/* Manual Reset button */}
          <button
            type="button"
            onClick={onResetKhushuSteps}
            title="تصفير القائمة الآن"
            className="min-h-9 px-3 bg-surface-raised hover:bg-danger/10 text-text-secondary hover:text-danger rounded-[var(--radius-row)] text-[11px] font-bold border border-line transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 active:scale-[0.98]"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>تصفير</span>
          </button>
        </div>
      </div>

      {/* Step Categories Filter Buttons */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-bold">
        {categoryTabs.map((tab) => {
          const active = stepCategoryFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStepCategoryFilter(tab.id)}
              className={`min-h-9 px-3 rounded-[var(--radius-row)] transition-colors cursor-pointer shrink-0 whitespace-nowrap border ${
                active
                  ? 'bg-accent text-text-on-accent border-accent'
                  : 'bg-surface-raised text-text-secondary border-line hover:text-text-primary'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Khushu Steps Checklist */}
      <div className="space-y-2.5">
        {filteredSteps.map((step) => {
          const isDone = completedKhushuSteps.has(step.id);
          const isExpanded = selectedStepDetail?.id === step.id;
          return (
            <div
              key={step.id}
              className={`p-3.5 rounded-[var(--radius-row)] border text-right transition-colors space-y-2.5 ${
                isDone
                  ? 'bg-accent/10 border-accent/30 text-text-primary'
                  : 'bg-surface-raised border-line text-text-secondary hover:border-accent/30'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onToggleKhushuStep(step.id)}
                  className="flex items-start gap-2.5 flex-1 cursor-pointer text-right min-h-10"
                >
                  <div className="mt-0.5 shrink-0">
                    {isDone ? (
                      <CheckCircle2 className="w-4 h-4 text-accent-text" />
                    ) : (
                      <Circle className="w-4 h-4 text-text-muted" />
                    )}
                  </div>

                  <div className="space-y-0.5 min-w-0">
                    <h4 className={`text-xs font-black ${isDone ? 'line-through opacity-75 text-accent-text' : 'text-text-primary'}`}>
                      {step.title}
                    </h4>
                    <p className="text-[11px] text-text-muted font-medium leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedStepDetail(isExpanded ? null : step)}
                  className="min-h-9 px-2.5 bg-surface-card border border-line text-accent-text hover:border-accent/40 rounded-[var(--radius-row)] text-[11px] font-bold shrink-0 whitespace-nowrap cursor-pointer flex items-center gap-1"
                >
                  <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                  <span>{isExpanded ? 'إخفاء الفائدة' : 'فائدة نبوية'}</span>
                </button>
              </div>

              {isExpanded && (
                <div className="p-3 bg-surface-card border border-line rounded-[var(--radius-row)] text-xs text-text-secondary font-medium leading-relaxed space-y-1">
                  <span className="font-black text-gold-text flex items-center gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                    <span>أصل السنة والدليل:</span>
                  </span>
                  <p>{step.tip}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
