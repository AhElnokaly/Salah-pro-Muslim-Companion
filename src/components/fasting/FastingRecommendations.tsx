/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sparkles, Check } from 'lucide-react';
import { FastingLog, RamadanQadaTracker } from '../../types';
import { toArabicNumbers } from '../../utils/hijri';
import { formatDateKey } from '../../utils/prayerDayBoundary';
import { setFasting } from '../../domain/worshipLogging';
import type { AppModalVariant } from '../shared/AppModal';

export interface RecommendedFastItem {
  name: string;
  date: Date;
  type: string;
  desc: string;
}

interface FastingRecommendationsProps {
  recommendations: RecommendedFastItem[];
  fastingLogs: Record<string, FastingLog>;
  setFastingLogs: React.Dispatch<React.SetStateAction<Record<string, FastingLog>>>;
  ramadanQada: RamadanQadaTracker;
  setRamadanQada: React.Dispatch<React.SetStateAction<RamadanQadaTracker>>;
  hijriOffset: number;
  todayStr?: string;
  onNotify?: (message: string, variant: AppModalVariant) => void;
}

export default function FastingRecommendations({
  recommendations,
  fastingLogs,
  setFastingLogs,
  ramadanQada,
  setRamadanQada,
  hijriOffset,
  todayStr = formatDateKey(new Date()),
  onNotify,
}: FastingRecommendationsProps) {
  const handleToggleRecommended = (item: RecommendedFastItem) => {
    const dateKey = formatDateKey(item.date);
    const isLogged = Boolean(fastingLogs[dateKey]?.fasted);

    const res = setFasting(
      { fastingLogs, ramadanQada },
      dateKey,
      isLogged
        ? { fasted: false, todayStr }
        : {
            toggle: true,
            fastType: 'Sunnah',
            hijriOffset,
            todayStr,
          }
    );

    if (!res.ok) {
      onNotify?.(res.message, 'warning');
      return;
    }

    setFastingLogs(res.state.fastingLogs);
    setRamadanQada(res.state.ramadanQada);
  };

  return (
    <div className="bg-surface-card rounded-[var(--radius-card)] p-5 border border-line space-y-4 transition-colors duration-300 shadow-xs">
      <div className="space-y-1">
        <h3 className="text-base font-black text-text-primary flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-gold-text shrink-0" />
          <span>مواعيد الصيام المستحبة القادمة</span>
        </h3>
        <p className="text-xs text-text-muted">أيام يسن ويستحب صيامها وفقاً للتقويم الهجري والميلادي القادم:</p>
      </div>

      <div className="space-y-2.5">
        {recommendations.map((item, idx) => {
          const dateKey = formatDateKey(item.date);
          const isLogged = Boolean(fastingLogs[dateKey]?.fasted);
          const isFuture = dateKey > todayStr;

          return (
            <div 
              key={idx}
              className={`p-3.5 rounded-[var(--radius-row)] border transition-all flex justify-between items-center gap-3 ${
                isLogged 
                  ? 'bg-accent/10 border-accent/30' 
                  : 'bg-surface-raised border-line'
              }`}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-black text-text-primary">{item.name}</span>
                  <span className="text-[10px] text-accent-text font-bold shrink-0">
                    · مستحب
                  </span>
                </div>
                <p className="text-[11px] text-text-muted font-medium leading-relaxed">
                  {item.desc}
                </p>
                <p className="text-[10px] text-gold-text font-bold">
                  الموافق: {toArabicNumbers(item.date.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }))}
                </p>
              </div>

              {isFuture && !isLogged ? (
                <span className="px-3 py-1.5 rounded-[var(--radius-row)] bg-surface-card border border-line text-text-muted text-[11px] font-bold whitespace-nowrap shrink-0">
                  موعد قادم
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => handleToggleRecommended(item)}
                  className={`px-3 py-2 min-h-[38px] rounded-[var(--radius-row)] text-xs font-black transition-all cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0 ${
                    isLogged 
                      ? 'bg-accent text-white hover:opacity-90' 
                      : 'bg-surface-card text-accent-text border border-accent/30 hover:bg-accent/10'
                  }`}
                >
                  {isLogged ? (
                    <>
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>تم الصيام</span>
                    </>
                  ) : (
                    <span>سجل صيام اليوم</span>
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
