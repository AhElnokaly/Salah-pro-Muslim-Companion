/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { HeartHandshake, RotateCcw } from 'lucide-react';
import { toArabicNumbers } from '../../utils/hijri';

interface FridaySalawatCounterProps {
  salawatCount: number;
  salawatGoal: number;
  setSalawatGoal: (goal: number) => void;
  onIncrementSalawat: () => void;
  onResetSalawat: () => void;
  encouragementText: string;
  currentStyle?: 'glass-dark' | 'faith-bright';
}

export function FridaySalawatCounter({
  salawatCount,
  salawatGoal,
  setSalawatGoal,
  onIncrementSalawat,
  onResetSalawat,
  encouragementText,
}: FridaySalawatCounterProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const handleConfirmReset = () => {
    onResetSalawat();
    setConfirmReset(false);
  };

  return (
    <div className="p-5 rounded-[var(--radius-card)] border border-line bg-surface-raised/70 text-center relative overflow-hidden">
      <div className="flex flex-col items-center justify-center space-y-3">
        <div className="flex items-center justify-between gap-2 w-full border-b border-line pb-2.5 flex-wrap">
          <span className="text-xs text-text-secondary font-bold">
            عداد الصلاة على النبي ﷺ
          </span>

          {/* Goal selector */}
          <div className="flex items-center gap-1">
            {[100, 300, 500, 1000].map((goal) => (
              <button
                key={goal}
                type="button"
                onClick={() => setSalawatGoal(goal)}
                className={`min-h-8 px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  salawatGoal === goal
                    ? 'bg-accent text-white'
                    : 'bg-surface-card border border-line text-text-secondary hover:text-text-primary'
                }`}
              >
                {toArabicNumbers(goal)}
              </button>
            ))}
          </div>
        </div>

        <div className="text-4xl sm:text-5xl font-black text-gold-text tabular-nums py-1">
          {toArabicNumbers(salawatCount)}
        </div>

        <p className="text-xs text-accent-text font-bold leading-relaxed">
          {encouragementText}
        </p>

        {/* Goal progress bar */}
        <div className="w-full h-2 bg-surface-card border border-line/60 rounded-full overflow-hidden">
          <div
            className="h-full bg-gold transition-all duration-300 rounded-full"
            style={{ width: `${Math.min(100, (salawatCount / salawatGoal) * 100)}%` }}
          />
        </div>

        {confirmReset ? (
          <div className="w-full flex items-center justify-between gap-2 p-2.5 rounded-[var(--radius-row)] bg-danger/10 border border-danger/30">
            <span className="text-xs font-bold text-text-primary">تصفير عداد الصلاة على النبي؟</span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleConfirmReset}
                className="min-h-9 px-3 rounded-lg bg-danger text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
              >
                تأكيد التصفير
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-9 px-3 rounded-lg bg-surface-card border border-line text-text-secondary text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
              >
                إلغاء
              </button>
            </div>
          </div>
        ) : (
          <div className="flex gap-2.5 w-full pt-1.5">
            <button
              type="button"
              onClick={onIncrementSalawat}
              className="flex-1 min-h-11 py-3 px-4 bg-accent hover:opacity-95 text-white font-extrabold text-sm rounded-[var(--radius-row)] transition-transform active:scale-[0.98] text-center cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <HeartHandshake className="w-4 h-4 shrink-0" />
              <span>صلّ على محمد ﷺ (+١)</span>
            </button>

            {salawatCount > 0 && (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                aria-label="تصفير العداد"
                title="تصفير العداد"
                className="min-h-11 px-3.5 rounded-[var(--radius-row)] border border-line bg-surface-card text-danger hover:bg-danger/10 transition-colors cursor-pointer flex items-center justify-center shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
