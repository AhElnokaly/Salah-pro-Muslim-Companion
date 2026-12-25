/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Trophy, Check, Droplets, Sparkles, BookOpen, Footprints, HandHeart } from 'lucide-react';
import { toArabicNumbers } from '../../utils/hijri';

interface FridaySunnahChecklistProps {
  checklist: Record<string, boolean>;
  onToggleCheck: (key: string) => void;
  currentStyle?: 'glass-dark' | 'faith-bright';
}

const SUNNAH_ITEMS = [
  { key: 'ghusl', label: 'الاغتسال والتطهر السني', desc: 'غسل الجمعة سنة مؤكدة', Icon: Droplets },
  { key: 'perfume', label: 'التطيب ولبس أحسن الثياب', desc: 'لشهود صلاة الجماعة والجمعة', Icon: Sparkles },
  { key: 'kahf', label: 'قراءة سورة الكهف المباركة', desc: 'نور ما بين الجمعتين', Icon: BookOpen },
  { key: 'early', label: 'التبكير لصلاة الجمعة', desc: 'أجر عظيم وفضل جزيل', Icon: Footprints },
  { key: 'dua', label: 'تحري ساعة الاستجابة', desc: 'آخر ساعة قبل المغرب', Icon: HandHeart },
];

export function FridaySunnahChecklist({
  checklist,
  onToggleCheck,
}: FridaySunnahChecklistProps) {
  const totalItems = SUNNAH_ITEMS.length;
  const completedCount = Object.values(checklist).filter(Boolean).length;
  const completionPercentage = Math.round((completedCount / totalItems) * 100);

  return (
    <div className="space-y-3" dir="rtl">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-text-primary flex items-center gap-1.5">
          <Trophy className="w-4 h-4 text-accent-text shrink-0" />
          <span>
            جدول سنن وآداب يوم الجمعة ({toArabicNumbers(completedCount)} / {toArabicNumbers(totalItems)})
          </span>
        </span>

        <span className="text-xs tabular-nums font-extrabold text-accent-text shrink-0">
          ٪{toArabicNumbers(completionPercentage)}
        </span>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 bg-surface-raised border border-line/60 rounded-full overflow-hidden">
        <div
          className="h-full bg-accent transition-all duration-500 rounded-full"
          style={{ width: `${completionPercentage}%` }}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
        {SUNNAH_ITEMS.map(({ key, label, desc, Icon }) => {
          const isChecked = !!checklist[key];
          return (
            <button
              key={key}
              type="button"
              onClick={() => onToggleCheck(key)}
              className={`min-h-11 p-3 rounded-[var(--radius-row)] border flex items-center gap-3 text-right transition-colors cursor-pointer ${
                isChecked
                  ? 'bg-accent/10 border-accent/35 text-text-primary'
                  : 'bg-surface-raised/60 border-line text-text-primary hover:bg-surface-raised'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                  isChecked
                    ? 'bg-accent border-accent text-white'
                    : 'bg-surface-card border-line text-transparent'
                }`}
              >
                {isChecked && <Check className="w-3.5 h-3.5" />}
              </div>
              <div className="w-8 h-8 rounded-lg bg-surface-card border border-line flex items-center justify-center shrink-0 text-text-secondary">
                <Icon className={`w-4 h-4 ${isChecked ? 'text-accent-text' : 'text-text-muted'}`} />
              </div>
              <div className="min-w-0 flex-1">
                <span className={`text-xs font-bold block leading-snug ${isChecked ? 'text-accent-text' : 'text-text-primary'}`}>
                  {label}
                </span>
                <span className="text-[11px] text-text-muted font-medium block mt-0.5">
                  {desc}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
