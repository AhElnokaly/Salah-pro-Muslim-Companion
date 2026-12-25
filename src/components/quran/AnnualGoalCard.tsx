/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Target } from 'lucide-react';
import ExpandableCard from './ExpandableCard';
import { toArabicNumbers } from '../../utils/hijri';

interface AnnualGoalCardProps {
  currentHijriYear: number;
  annualGoal: number;
  currentYearKhatmatCount: number;
  previousHijriYears: number[];
  khatmatByHijriYear: Record<number, number>;
  onOpenGoalModal: () => void;
}

export default function AnnualGoalCard({
  currentHijriYear,
  annualGoal,
  currentYearKhatmatCount,
  previousHijriYears,
  khatmatByHijriYear,
  onOpenGoalModal,
}: AnnualGoalCardProps) {
  return (
    <ExpandableCard
      defaultExpanded={false}
      title={
        <div className="flex items-center justify-between gap-2 w-full">
          <span className="truncate">ختمات {toArabicNumbers(currentHijriYear)}هـ</span>
          <span className="text-xs font-extrabold text-gold-text shrink-0">
            {annualGoal > 0
              ? `${toArabicNumbers(currentYearKhatmatCount)} / ${toArabicNumbers(annualGoal)}`
              : `${toArabicNumbers(currentYearKhatmatCount)} ختمة`}
          </span>
        </div>
      }
      subtitle={
        annualGoal > 0
          ? `الهدف السنوي: ${toArabicNumbers(annualGoal)} ختمة`
          : 'حدد هدفك السنوي للختمات'
      }
      icon={<Target className="w-5 h-5 text-gold-text" />}
      headerAction={
        <button
          type="button"
          onClick={onOpenGoalModal}
          className="text-xs font-bold text-accent-text hover:underline px-2 py-1 cursor-pointer whitespace-nowrap"
        >
          {annualGoal > 0 ? 'تعديل الهدف' : 'حدد هدفك'}
        </button>
      }
    >
      <div className="space-y-3 pt-2 text-xs text-text-secondary">
        {annualGoal > 0 && (
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs font-semibold">
              <span>نسبة إنجاز هدف سنة {toArabicNumbers(currentHijriYear)}هـ:</span>
              <span className="font-bold text-gold-text">
                {toArabicNumbers(Math.min(100, Math.round((currentYearKhatmatCount / annualGoal) * 100)))}%
              </span>
            </div>
            <div className="w-full bg-surface-raised h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-gold h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (currentYearKhatmatCount / annualGoal) * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Collapsible History for Past Hijri Years */}
        {previousHijriYears.length > 0 && (
          <div className="pt-2 border-t border-line">
            <div className="font-bold text-text-primary mb-1.5">
              سجل ختمات السنوات السابقة:
            </div>
            <div className="flex flex-wrap gap-2">
              {previousHijriYears.map(yr => (
                <span
                  key={yr}
                  className="px-2.5 py-1 bg-surface-raised text-text-secondary rounded-[var(--radius-row)] text-xs font-semibold border border-line"
                >
                  {toArabicNumbers(yr)}هـ: {toArabicNumbers(khatmatByHijriYear[yr])}{' '}
                  {khatmatByHijriYear[yr] === 1 ? 'ختمة' : 'ختمات'}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </ExpandableCard>
  );
}
