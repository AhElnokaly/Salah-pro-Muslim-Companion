/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BookOpen, Sparkles, ChevronLeft } from 'lucide-react';
import { ActiveNudge, CustomDua } from '../../types';

export interface DashboardDailyShortcutsProps {
  toArabicNumbers: (n: number | string) => string;
  customDuas: CustomDua[];
  activeNudge: ActiveNudge | null;
  handleExecuteNudgeAction: () => void;
}

export const DashboardDailyShortcuts: React.FC<DashboardDailyShortcutsProps> = ({
  toArabicNumbers,
  customDuas,
  activeNudge,
  handleExecuteNudgeAction,
}) => {
  const homeDuas = customDuas.filter((d) => d.showOnHome);
  const hasDuas = homeDuas.length > 0;
  const hasNudge = Boolean(activeNudge);

  const isActionableNudge = Boolean(
    activeNudge?.actionKey &&
      activeNudge.actionKey !== 'general' &&
      activeNudge.actionKey !== 'encourage'
  );
  const [mode, setMode] = useState<'dua' | 'nudge'>(
    isActionableNudge ? 'nudge' : hasDuas ? 'dua' : 'nudge'
  );
  const [duaIdx, setDuaIdx] = useState(0);

  if (!hasDuas && !hasNudge) return null;

  const effectiveMode =
    mode === 'dua' && !hasDuas ? 'nudge' : mode === 'nudge' && !hasNudge ? 'dua' : mode;
  const activeIdx = homeDuas.length > 0 ? duaIdx % homeDuas.length : 0;
  const activeDua = homeDuas[activeIdx];

  return (
    <div
      dir="rtl"
      className={`border rounded-card p-4 space-y-3 shadow-sm transition-colors ${
        effectiveMode === 'dua'
          ? 'bg-gradient-to-br from-amber-500/[0.06] via-surface-card to-surface-card border-amber-500/25'
          : 'bg-gradient-to-br from-emerald-500/[0.06] via-surface-card to-surface-card border-emerald-500/25'
      }`}
    >
      {/* Header / Compact Mode Switcher when both are active */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {effectiveMode === 'dua' ? (
            <>
              <span className="w-7 h-7 rounded-lg bg-gold/15 text-gold flex items-center justify-center shrink-0">
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <h3 className="text-xs font-bold text-text-primary truncate">أدعيتك المخصصة اليومية</h3>
            </>
          ) : (
            <>
              <span className="w-7 h-7 rounded-lg bg-accent/15 text-accent flex items-center justify-center shrink-0">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <h3 className="text-xs font-bold text-text-primary truncate">توجيه مبارك من هِمَّتِي</h3>
            </>
          )}
        </div>

        {hasDuas && hasNudge ? (
          <div className="flex items-center gap-1 bg-surface-raised p-0.5 rounded-xl border border-line shrink-0">
            <button
              type="button"
              onClick={() => setMode('dua')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                effectiveMode === 'dua'
                  ? 'bg-surface-card text-gold-text border border-line'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              الأدعية ({toArabicNumbers(homeDuas.length)})
            </button>
            <button
              type="button"
              onClick={() => setMode('nudge')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                effectiveMode === 'nudge'
                  ? 'bg-surface-card text-accent-text border border-line'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              توجيه
            </button>
          </div>
        ) : hasDuas ? (
          <span className="text-[11px] bg-surface-raised text-gold-text border border-line px-2.5 py-0.5 rounded-full font-semibold shrink-0">
            {toArabicNumbers(homeDuas.length)} {homeDuas.length === 1 ? 'دعاء' : 'أدعية'}
          </span>
        ) : null}
      </div>

      {/* Body */}
      {effectiveMode === 'dua' && activeDua ? (
        <div className="space-y-3">
          <p className="text-sm font-medium leading-relaxed text-right text-text-secondary whitespace-pre-line font-sans">
            {activeDua.text}
          </p>

          {homeDuas.length > 1 && (
            <div className="flex justify-between items-center pt-2 border-t border-line">
              <div className="flex gap-1.5">
                {homeDuas.map((_, idx) => (
                  <div
                    key={idx}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === activeIdx ? 'w-4 bg-gold' : 'w-1.5 bg-line'
                    }`}
                  />
                ))}
              </div>
              <div className="flex gap-1.5" dir="ltr">
                <button
                  type="button"
                  onClick={() => setDuaIdx((prev) => (prev - 1 + homeDuas.length) % homeDuas.length)}
                  aria-label="عرض الدعاء السابق"
                  className="min-w-8 min-h-8 rounded-lg bg-surface-raised hover:bg-line/60 text-text-secondary hover:text-text-primary flex items-center justify-center border border-line transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4 rotate-180" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setDuaIdx((prev) => (prev + 1) % homeDuas.length)}
                  aria-label="عرض الدعاء التالي"
                  className="min-w-8 min-h-8 rounded-lg bg-surface-raised hover:bg-line/60 text-text-secondary hover:text-text-primary flex items-center justify-center border border-line transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : activeNudge ? (
        <div className="space-y-2.5">
          <p className="text-xs sm:text-sm text-text-secondary leading-relaxed font-medium text-right">
            {activeNudge.message}
          </p>
          {activeNudge.actionKey && activeNudge.actionKey !== 'general' && activeNudge.actionKey !== 'encourage' && (
            <button
              type="button"
              onClick={handleExecuteNudgeAction}
              className="min-h-10 py-2 px-4 bg-accent hover:bg-accent/90 text-white font-bold rounded-[var(--radius-row)] text-xs transition-colors cursor-pointer"
            >
              {activeNudge.actionKey === 'setup_fajr_alarm'
                ? 'ضبط منبه الفجر'
                : activeNudge.actionKey === 'log_yesterday'
                ? 'سجّلها الآن'
                : activeNudge.actionKey.startsWith('enable_alarm_')
                ? 'تفعيل تنبيهات الأذان'
                : 'موافق'}
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
};
