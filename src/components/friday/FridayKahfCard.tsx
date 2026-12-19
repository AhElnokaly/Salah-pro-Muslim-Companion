/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen, CheckCircle2, ChevronLeft } from 'lucide-react';

interface FridayKahfCardProps {
  isKahfRead: boolean;
  onToggleKahf: () => void;
  onNavigateTab?: (tab: string) => void;
}

export function FridayKahfCard({
  isKahfRead,
  onToggleKahf,
  onNavigateTab,
}: FridayKahfCardProps) {
  return (
    <div
      className="p-4 rounded-[var(--radius-row)] bg-accent/10 border border-accent/30 text-text-primary flex flex-wrap items-center justify-between gap-3"
      dir="rtl"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-accent/15 border border-accent/25 text-accent-text flex items-center justify-center shrink-0">
          <BookOpen className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="text-sm font-extrabold text-text-primary">سورة الكهف المباركة</h4>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-gold/15 text-gold-text border border-gold/30 whitespace-nowrap shrink-0">
              نور ما بين الجمعتين
            </span>
          </div>
          <p className="text-xs text-text-secondary mt-1">
            {isKahfRead ? 'تمت قراءتها اليوم بحمد الله' : 'احرص على تلاوتها أو الاستماع إليها اليوم'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onToggleKahf}
          className={`min-h-10 py-2 px-3.5 rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
            isKahfRead
              ? 'bg-accent text-white'
              : 'bg-surface-card hover:bg-surface-raised text-text-primary border border-line'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{isKahfRead ? 'تمت القراءة' : 'تعليمها كمقروءة'}</span>
        </button>

        {onNavigateTab && (
          <button
            type="button"
            onClick={() => onNavigateTab('quran')}
            className="min-h-10 py-2 px-3.5 bg-surface-card hover:bg-surface-raised text-text-primary border border-line font-bold text-xs rounded-[var(--radius-row)] transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>فتح المصحف</span>
            <ChevronLeft className="w-4 h-4 shrink-0" />
          </button>
        )}
      </div>
    </div>
  );
}
