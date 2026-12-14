/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { X, Zap, BookOpen, Sparkles, Plus, Check, RotateCcw } from 'lucide-react';
import { PrayerStatus } from '../../types';
import { toArabicNumbers } from '../../utils/hijri';
import { MosqueIcon } from './MosqueIcon';

export interface FabQuickActionSheetProps {
  isOpen: boolean;
  onClose: () => void;
  activePrayerArabic: string;
  isPrayerLogged: boolean;
  loggedPrayerStatus?: PrayerStatus;
  gender?: 'male' | 'female';
  adhkarText: string;
  adhkarSubLabel?: string;
  isAdhkarAllDone?: boolean;
  quranSubLabel?: string;
  todayTasbeehCount?: number;
  onQuickLogPrayer: (status?: 'A' | 'B') => void;
  onQuickLogAdhkar: () => void;
  onQuickLogQuran: () => void;
  onQuickTasbeeh: () => void;
  onUndoTasbeeh?: () => void;
}

export const FabQuickActionSheet: React.FC<FabQuickActionSheetProps> = ({
  isOpen,
  onClose,
  activePrayerArabic,
  isPrayerLogged,
  loggedPrayerStatus = 'not_yet',
  gender = 'male',
  adhkarText,
  adhkarSubLabel = 'الانتقال الفوري لقائمة الأذكار',
  isAdhkarAllDone = false,
  quranSubLabel = 'إضافة صفحة لقراءة اليوم',
  todayTasbeehCount = 0,
  onQuickLogPrayer,
  onQuickLogAdhkar,
  onQuickLogQuran,
  onQuickTasbeeh,
  onUndoTasbeeh,
}) => {
  if (!isOpen) return null;

  const optionALabel = gender === 'female' ? 'في وقتها' : 'في الجامع';
  const optionBLabel = gender === 'female' ? 'متأخرة' : 'لوحدي';

  return (
    <motion.div
      initial={{ opacity: 0, y: 100 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 100 }}
      transition={{ type: 'spring', damping: 25, stiffness: 350 }}
      className="fixed bottom-24 start-4 end-4 md:start-auto md:end-auto md:w-96 max-h-[calc(100dvh-8.5rem)] overflow-y-auto overscroll-contain touch-pan-y bg-surface-card border border-line rounded-[var(--radius-card)] p-5 shadow-2xl z-50 space-y-4"
      dir="rtl"
    >
      <div className="flex items-center justify-between pb-3 border-b border-line gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 rounded-[var(--radius-row)] flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5 fill-current" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-black text-text-primary truncate">لوحة الإنجاز السريع الفوري</h3>
            <p className="text-[11px] text-text-secondary font-semibold truncate">سجّل عبادتك الآن دون مغادرة الصفحة</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق لوحة الإنجاز السريع"
          className="min-w-10 min-h-10 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-muted hover:text-text-primary cursor-pointer flex items-center justify-center shrink-0 transition-colors"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-2.5">
        {/* Flexible Current Prayer Logger */}
        <div
          className={`p-3 rounded-[var(--radius-row)] border space-y-2.5 transition-colors ${
            isPrayerLogged
              ? 'bg-emerald-500/10 border-emerald-500/35'
              : 'bg-amber-500/10 border-amber-500/30'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-[var(--radius-row)] flex items-center justify-center shrink-0 transition-colors ${
                  isPrayerLogged ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-zinc-950'
                }`}
              >
                <MosqueIcon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-black text-text-primary truncate">
                  صلاة {activePrayerArabic}
                </div>
                <div
                  className={`text-[10px] font-bold truncate ${
                    isPrayerLogged ? 'text-emerald-700 dark:text-emerald-300' : 'text-text-secondary'
                  }`}
                >
                  {loggedPrayerStatus === 'A'
                    ? `تم التسجيل (${optionALabel})`
                    : loggedPrayerStatus === 'B'
                    ? `تم التسجيل (${optionBLabel})`
                    : 'اختر حالة الأداء مباشرة'}
                </div>
              </div>
            </div>
            {isPrayerLogged && (
              <span className="px-2 py-0.5 rounded-md bg-emerald-500 text-white text-[10px] font-black inline-flex items-center gap-1 shrink-0">
                <Check className="w-3 h-3" aria-hidden="true" />
                <span>تمت</span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onQuickLogPrayer('A')}
              className={`min-h-11 py-2 px-3 rounded-[var(--radius-row)] text-xs font-black border transition-all cursor-pointer ${
                loggedPrayerStatus === 'A'
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-surface-card hover:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35'
              }`}
            >
              {optionALabel}
            </button>
            <button
              type="button"
              onClick={() => onQuickLogPrayer('B')}
              className={`min-h-11 py-2 px-3 rounded-[var(--radius-row)] text-xs font-black border transition-all cursor-pointer ${
                loggedPrayerStatus === 'B'
                  ? 'bg-amber-500 text-zinc-950 border-amber-500 shadow-sm'
                  : 'bg-surface-card hover:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35'
              }`}
            >
              {optionBLabel}
            </button>
          </div>
        </div>

        {/* Live Adhkar Due Station */}
        <button
          type="button"
          onClick={onQuickLogAdhkar}
          className={`w-full min-h-[56px] flex items-center justify-between p-3 rounded-[var(--radius-row)] border transition-all cursor-pointer text-start active:scale-[0.98] gap-2 ${
            isAdhkarAllDone
              ? 'bg-emerald-500/10 border-emerald-500/35 hover:bg-emerald-500/15'
              : 'bg-indigo-500/10 border-indigo-500/30 hover:bg-indigo-500/15'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-[var(--radius-row)] text-white flex items-center justify-center shrink-0 ${
                isAdhkarAllDone ? 'bg-emerald-500' : 'bg-indigo-600'
              }`}
            >
              <Sparkles className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black text-text-primary truncate">{adhkarText}</div>
              <div className="text-[10px] text-text-secondary font-bold truncate tabular-nums">
                {adhkarSubLabel}
              </div>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 text-white rounded-lg text-[10px] font-black shrink-0 whitespace-nowrap ${
              isAdhkarAllDone ? 'bg-emerald-600' : 'bg-indigo-600'
            }`}
          >
            انتقال
          </span>
        </button>

        {/* Live Quran Progress Quick Add */}
        <button
          type="button"
          onClick={onQuickLogQuran}
          className="w-full min-h-[56px] flex items-center justify-between p-3 rounded-[var(--radius-row)] bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/15 transition-all cursor-pointer text-start active:scale-[0.98] gap-2"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-[var(--radius-row)] bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black text-text-primary truncate">ورد القرآن اليومي (+١ ص)</div>
              <div className="text-[10px] text-emerald-700 dark:text-emerald-300 font-bold truncate tabular-nums">
                {quranSubLabel}
              </div>
            </div>
          </div>
          <span className="px-2.5 py-1 bg-emerald-600 text-white rounded-lg text-[10px] font-black shrink-0 whitespace-nowrap">
            +١ صفحة
          </span>
        </button>

        {/* Live Tasbeeh Counter + Undo */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onQuickTasbeeh}
            className="flex-1 min-h-[56px] flex items-center justify-between p-3 rounded-[var(--radius-row)] bg-amber-500/[0.08] border border-amber-500/25 hover:bg-amber-500/15 transition-all cursor-pointer text-start active:scale-[0.98] gap-2"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-[var(--radius-row)] bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 flex items-center justify-center shrink-0">
                <Plus className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-black text-text-primary truncate">تسبيح واستغفار سريع</div>
                <div className="text-[10px] text-amber-700 dark:text-amber-300 font-bold truncate tabular-nums">
                  مجموع اليوم: {toArabicNumbers(todayTasbeehCount)} تسبيحة
                </div>
              </div>
            </div>
            <span className="px-2.5 py-1 bg-amber-500 text-zinc-950 rounded-lg text-[10px] font-black shrink-0 whitespace-nowrap tabular-nums">
              +١٠ تسبيح
            </span>
          </button>

          {todayTasbeehCount >= 10 && onUndoTasbeeh && (
            <button
              type="button"
              onClick={onUndoTasbeeh}
              aria-label="تراجع عن آخر ١٠ تسبيحات"
              className="min-h-[56px] px-3 rounded-[var(--radius-row)] bg-surface-raised hover:bg-danger/10 text-text-secondary hover:text-danger border border-line hover:border-danger/30 text-xs font-black cursor-pointer flex flex-col items-center justify-center gap-0.5 shrink-0 transition-colors tabular-nums"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>-١٠</span>
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default FabQuickActionSheet;
