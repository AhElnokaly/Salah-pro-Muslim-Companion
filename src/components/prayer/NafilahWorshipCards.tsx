/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sun, Moon, Sparkles, AlertTriangle, Minus, Plus } from 'lucide-react';
import { PrayerLog } from '../../types';
import { toArabicNumbers } from '../../utils/hijri';
import type { ProhibitedPrayerWindow } from '../../utils/prohibitedPrayerWindows';

export interface NafilahWorshipCardsProps {
  type: 'duha' | 'qiyam' | 'witr';
  dayLogs: Record<string, PrayerLog>;
  handleUpdateNafilah: (prayerKey: 'Duha' | 'Qiyam' | 'Witr', rakahs: number) => void;
  setShowDuhaModal?: (show: boolean) => void;
  activeProhibitedWindow?: ProhibitedPrayerWindow | null;
  onNavigateTab?: (tab: string, subTab?: string) => void;
}

export const NafilahWorshipCards: React.FC<NafilahWorshipCardsProps> = ({
  type,
  dayLogs,
  handleUpdateNafilah,
  setShowDuhaModal,
  activeProhibitedWindow,
  onNavigateTab,
}) => {
  if (type === 'duha') {
    const duhaLog = dayLogs['Duha'] || { status: 'not_yet', extraRakahs: 0 };
    const currentDuhaRakahs = duhaLog.status === 'A' ? (duhaLog.extraRakahs || 0) : 0;
    const isDuhaProhibited = Boolean(activeProhibitedWindow);

    return (
      <div
        className={`bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 shadow-xs space-y-4 border transition-colors ${
          isDuhaProhibited ? 'border-danger/45' : 'border-gold/30'
        }`}
      >
        <div className="flex justify-between items-center gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-9 h-9 rounded-[var(--radius-row)] flex items-center justify-center shrink-0 ${
                isDuhaProhibited ? 'bg-danger/15 text-danger' : 'bg-gold/15 text-gold-text'
              }`}
            >
              <Sun className="w-4.5 h-4.5" />
            </div>
            <div className="text-right min-w-0">
              <h4 className={`text-sm font-black ${isDuhaProhibited ? 'text-danger' : 'text-gold-text'}`}>
                صلاة الضحى (سنة مؤكدة)
              </h4>
              <span className="text-[10px] text-text-muted font-bold block">
                {currentDuhaRakahs > 0
                  ? `تمت صلاة ${toArabicNumbers(currentDuhaRakahs)} ركعات الحمد لله`
                  : 'صلاة الأوابين - من ركعتين إلى ثمان ركعات'}
              </span>
            </div>
          </div>

          {/* Direct Custom Increment/Decrement */}
          <div className="flex items-center gap-1.5 bg-surface-raised p-1 rounded-[var(--radius-row)] border border-line shrink-0" dir="ltr">
            <button
              type="button"
              onClick={() => handleUpdateNafilah('Duha', Math.max(0, currentDuhaRakahs - 2))}
              disabled={isDuhaProhibited || currentDuhaRakahs <= 0}
              aria-label="إنقاص ركعتين من الضحى"
              className="w-7 h-7 rounded-lg text-xs font-black bg-surface-card hover:bg-surface-page border border-line flex items-center justify-center disabled:opacity-40 cursor-pointer text-text-primary transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className={`text-xs font-mono font-black min-w-[30px] text-center ${isDuhaProhibited ? 'text-danger' : 'text-gold-text'}`}>
              {toArabicNumbers(currentDuhaRakahs)}
            </span>
            <button
              type="button"
              onClick={() => handleUpdateNafilah('Duha', currentDuhaRakahs === 0 ? 2 : Math.min(12, currentDuhaRakahs + 2))}
              disabled={isDuhaProhibited || currentDuhaRakahs >= 12}
              aria-label="إضافة ركعتين لصلاة الضحى"
              className="w-7 h-7 rounded-lg text-xs font-black bg-surface-card hover:bg-surface-page border border-line flex items-center justify-center disabled:opacity-40 cursor-pointer text-text-primary transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Sharia Notice when inside a prohibited prayer window */}
        {activeProhibitedWindow && (
          <div className="p-2.5 bg-danger/10 border border-danger/30 rounded-[var(--radius-row)] flex items-center justify-between gap-2 text-[11px] font-bold text-danger">
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span className="truncate">
                تتوقف صلاة الضحى حتى يزول النهي — {activeProhibitedWindow.title}
              </span>
            </div>
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab('adhkar')}
                className="px-2.5 py-1 bg-danger/15 hover:bg-danger/25 rounded-lg text-[10px] font-black whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                الأذكار
              </button>
            )}
          </div>
        )}

        {/* Predefined Quick Selectors */}
        <div className="grid grid-cols-4 gap-1.5">
          {[2, 4, 6, 8].map((r) => (
            <button
              key={r}
              type="button"
              disabled={isDuhaProhibited}
              onClick={() => handleUpdateNafilah('Duha', currentDuhaRakahs === r ? 0 : r)}
              className={`py-2 min-h-[38px] text-[11px] font-black rounded-[var(--radius-row)] border transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap ${
                currentDuhaRakahs === r
                  ? 'bg-gold text-surface-page border-gold shadow-xs'
                  : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
              }`}
            >
              {toArabicNumbers(r)} {r === 2 ? 'ركعتان' : 'ركعات'}
            </button>
          ))}
        </div>

        {setShowDuhaModal && (
          <button
            type="button"
            disabled={isDuhaProhibited}
            onClick={() => setShowDuhaModal(true)}
            className="w-full py-2.5 px-3 min-h-[40px] bg-gold/10 hover:bg-gold/20 text-gold-text border border-gold/25 rounded-[var(--radius-row)] text-xs font-black cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>
              {isDuhaProhibited ? 'تسجيل صلاة الضحى متوقف في وقت النهي' : 'فتح نافذة تسجيل صلاة الضحى بالتفصيل'}
            </span>
          </button>
        )}
      </div>
    );
  }

  if (type === 'qiyam') {
    const qiyamLog = dayLogs['Qiyam'] || { status: 'not_yet', extraRakahs: 0 };
    const currentQiyamRakahs = qiyamLog.status === 'A' ? (qiyamLog.extraRakahs || 0) : 0;

    return (
      <div className="bg-surface-card border border-info/30 rounded-[var(--radius-card)] p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex justify-between items-center gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-[var(--radius-row)] bg-info/15 text-info flex items-center justify-center shrink-0">
              <Moon className="w-4.5 h-4.5" />
            </div>
            <div className="text-right min-w-0">
              <h4 className="text-sm font-black text-info">
                صلاة قيام الليل والتهجد
              </h4>
              <span className="text-[10px] text-text-muted font-bold block">
                {currentQiyamRakahs > 0
                  ? `تم تسجيل صلاة قيام الليل ${toArabicNumbers(currentQiyamRakahs)} ركعة`
                  : 'صلاة الليل والتهجد - مثنى مثنى'}
              </span>
            </div>
          </div>

          {/* Direct Custom Increment/Decrement */}
          <div className="flex items-center gap-1.5 bg-surface-raised p-1 rounded-[var(--radius-row)] border border-line shrink-0" dir="ltr">
            <button
              type="button"
              onClick={() => handleUpdateNafilah('Qiyam', Math.max(0, currentQiyamRakahs - 2))}
              disabled={currentQiyamRakahs <= 0}
              aria-label="إنقاص ركعتين من قيام الليل"
              className="w-7 h-7 rounded-lg text-xs font-black bg-surface-card hover:bg-surface-page border border-line flex items-center justify-center disabled:opacity-40 cursor-pointer text-text-primary transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-mono font-black text-info min-w-[30px] text-center">
              {toArabicNumbers(currentQiyamRakahs)}
            </span>
            <button
              type="button"
              onClick={() => handleUpdateNafilah('Qiyam', currentQiyamRakahs === 0 ? 2 : Math.min(40, currentQiyamRakahs + 2))}
              disabled={currentQiyamRakahs >= 40}
              aria-label="إضافة ركعتين لقيام الليل"
              className="w-7 h-7 rounded-lg text-xs font-black bg-surface-card hover:bg-surface-page border border-line flex items-center justify-center disabled:opacity-40 cursor-pointer text-text-primary transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Predefined Quick Selectors */}
        <div className="grid grid-cols-4 gap-1.5">
          {[2, 4, 8, 10].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => handleUpdateNafilah('Qiyam', currentQiyamRakahs === r ? 0 : r)}
              className={`py-2 min-h-[38px] text-[11px] font-black rounded-[var(--radius-row)] border transition-all cursor-pointer whitespace-nowrap ${
                currentQiyamRakahs === r
                  ? 'bg-info text-surface-page border-info shadow-xs'
                  : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
              }`}
            >
              {toArabicNumbers(r)} {r === 2 ? 'ركعتان' : 'ركعات'}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (type === 'witr') {
    const witrLog = dayLogs['Witr'] || { status: 'not_yet', extraRakahs: 0 };
    const currentWitrRakahs = witrLog.status === 'A' ? (witrLog.extraRakahs || 0) : 0;

    return (
      <div className="bg-surface-card border border-accent/30 rounded-[var(--radius-card)] p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex justify-between items-center gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-[var(--radius-row)] bg-accent/15 text-accent-text flex items-center justify-center shrink-0">
              <Sparkles className="w-4.5 h-4.5" />
            </div>
            <div className="text-right min-w-0">
              <h4 className="text-sm font-black text-accent-text">
                صلاة الشفع والوتر
              </h4>
              <span className="text-[10px] text-text-muted font-bold block">
                {currentWitrRakahs > 0
                  ? `تم تسجيل الوتر ${toArabicNumbers(currentWitrRakahs)} ركعة الحمد لله`
                  : 'خاتمة صلاة الليل والتهجد - ركعات وترية'}
              </span>
            </div>
          </div>

          {/* Direct Custom Increment/Decrement */}
          <div className="flex items-center gap-1.5 bg-surface-raised p-1 rounded-[var(--radius-row)] border border-line shrink-0" dir="ltr">
            <button
              type="button"
              onClick={() => handleUpdateNafilah('Witr', currentWitrRakahs <= 1 ? 0 : currentWitrRakahs - 2)}
              disabled={currentWitrRakahs <= 0}
              aria-label="إنقاص ركعتين من الوتر"
              className="w-7 h-7 rounded-lg text-xs font-black bg-surface-card hover:bg-surface-page border border-line flex items-center justify-center disabled:opacity-40 cursor-pointer text-text-primary transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-mono font-black text-accent-text min-w-[30px] text-center">
              {toArabicNumbers(currentWitrRakahs)}
            </span>
            <button
              type="button"
              onClick={() => handleUpdateNafilah('Witr', currentWitrRakahs === 0 ? 1 : Math.min(15, currentWitrRakahs + 2))}
              disabled={currentWitrRakahs >= 15}
              aria-label="إضافة ركعتين لصلاة الوتر"
              className="w-7 h-7 rounded-lg text-xs font-black bg-surface-card hover:bg-surface-page border border-line flex items-center justify-center disabled:opacity-40 cursor-pointer text-text-primary transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Predefined Quick Selectors */}
        <div className="grid grid-cols-4 gap-1.5">
          {[1, 3, 5, 7].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => handleUpdateNafilah('Witr', currentWitrRakahs === r ? 0 : r)}
              className={`py-2 min-h-[38px] text-[11px] font-black rounded-[var(--radius-row)] border transition-all cursor-pointer whitespace-nowrap ${
                currentWitrRakahs === r
                  ? 'bg-accent text-white border-accent shadow-xs'
                  : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
              }`}
            >
              {toArabicNumbers(r)} {r === 1 ? 'ركعة' : 'ركعات'}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return null;
};

export default NafilahWorshipCards;
