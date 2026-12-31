/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sparkles, Moon } from 'lucide-react';
import { HijriDateInfo, toArabicNumbers } from '../../utils/hijri';
import { getMoonPhaseInfo } from '../../utils/moonPhases';

interface FastingMoonSynergyProps {
  hijriToday: HijriDateInfo;
  onNavigateTab?: (tab: string) => void;
}

export default function FastingMoonSynergy({
  hijriToday,
  onNavigateTab
}: FastingMoonSynergyProps) {
  const moonInfo = getMoonPhaseInfo(hijriToday.day);
  const isWhiteDay = hijriToday.day === 13 || hijriToday.day === 14 || hijriToday.day === 15;
  const cleanNote = moonInfo.fastingNote.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim();

  return (
    <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div className="flex items-center gap-3.5 w-full md:w-auto">
        <div className="w-11 h-11 rounded-[var(--radius-row)] bg-gold/15 text-gold-text border border-gold/25 flex items-center justify-center shrink-0">
          <Moon className="w-5 h-5" />
        </div>
        <div className="space-y-0.5 text-right min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-black text-text-primary">
              طور القمر اليوم: {moonInfo.name}
            </h3>
            {isWhiteDay && (
              <span className="text-[11px] font-black text-gold-text whitespace-nowrap">
                · صيام الأيام البيض
              </span>
            )}
          </div>
          <p className="text-xs text-text-secondary font-medium leading-relaxed">
            {cleanNote}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-line pt-3 md:pt-0 shrink-0">
        <span className="text-xs font-extrabold text-text-muted font-mono tabular-nums whitespace-nowrap">
          إضاءة {toArabicNumbers(moonInfo.illumination)}%
        </span>
        {onNavigateTab && (
          <button
            type="button"
            onClick={() => onNavigateTab('moon')}
            className="bg-surface-raised hover:bg-surface-page border border-line text-accent-text text-xs font-bold px-3 py-2 min-h-[38px] rounded-[var(--radius-row)] transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>أطوار ومنازل القمر</span>
          </button>
        )}
      </div>
    </div>
  );
}
