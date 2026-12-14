/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Plus, Minus, Calendar, RotateCcw } from 'lucide-react';
import { AppSettings, DashboardTab } from '../types';
import {
  HIJRI_OFFSET_MIN,
  HIJRI_OFFSET_MAX,
  clampHijriOffset,
  getHijriDate,
  toArabicNumbers,
} from '../utils/hijri';

interface QuickHijriAdjustModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  now?: Date;
  setActiveTab?: (tab: DashboardTab) => void;
}

export const QuickHijriAdjustModal: React.FC<QuickHijriAdjustModalProps> = ({
  isOpen,
  onClose,
  settings,
  setSettings,
  now = new Date(),
  setActiveTab,
}) => {
  if (!isOpen) return null;

  const currentOffset = clampHijriOffset(settings.hijriOffset ?? 0);
  const baseHijri = getHijriDate(now, 0);
  const adjustedHijri = getHijriDate(now, currentOffset);

  const formatDayPadded = (d: number) => String(d).padStart(2, '0');

  const handleAdjust = (delta: number) => {
    const newOffset = clampHijriOffset(currentOffset + delta);
    setSettings((prev) => ({
      ...prev,
      hijriOffset: newOffset,
    }));
  };

  const handleReset = () => {
    setSettings((prev) => ({
      ...prev,
      hijriOffset: 0,
    }));
  };

  return (
    <AnimatePresence>
      <div
        id="quick-hijri-adjust-modal-overlay"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="hijri-adjust-title"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 14 }}
          transition={{ type: 'spring', damping: 25, stiffness: 320 }}
          className="relative w-full max-w-sm sm:max-w-md bg-surface-card border border-line text-text-primary rounded-[var(--radius-card)] p-6 shadow-2xl overflow-hidden select-none"
          dir="rtl"
        >
          {/* Close Button */}
          <button
            id="close-hijri-adjust-btn"
            type="button"
            onClick={onClose}
            className="absolute top-4 left-4 w-9 h-9 rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-page border border-line text-text-secondary hover:text-text-primary flex items-center justify-center transition-colors cursor-pointer z-10"
            aria-label="إغلاق نافذة تعديل التاريخ الهجري"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>

          {/* Modal Header */}
          <div className="text-center pt-1 pb-4 space-y-1.5">
            <h2 id="hijri-adjust-title" className="text-lg sm:text-xl font-black text-text-primary">
              اضبط التاريخ الهجري
            </h2>
            <p className="text-xs sm:text-sm text-text-muted font-semibold tabular-nums">
              الحساب القياسي: {toArabicNumbers(formatDayPadded(baseHijri.day))} {baseHijri.monthName}{' '}
              {toArabicNumbers(baseHijri.year)} هـ
            </p>
          </div>

          {/* Central Adjustment Control */}
          <div className="my-5 py-4 px-3 bg-surface-raised rounded-[var(--radius-card)] border border-line flex items-center justify-between gap-3">
            {/* Minus Button */}
            <button
              id="hijri-adjust-minus-btn"
              type="button"
              onClick={() => handleAdjust(-1)}
              disabled={currentOffset <= HIJRI_OFFSET_MIN}
              className={`w-12 h-12 rounded-[var(--radius-row)] flex items-center justify-center transition-colors shrink-0 border ${
                currentOffset <= HIJRI_OFFSET_MIN
                  ? 'bg-surface-card text-text-muted/40 border-line cursor-not-allowed'
                  : 'bg-surface-card hover:bg-accent/15 text-text-primary hover:text-accent-text border-line cursor-pointer active:scale-95'
              }`}
              title="تأخير يوم واحد"
              aria-label="تأخير يوم واحد"
            >
              <Minus className="w-5 h-5" aria-hidden="true" />
            </button>

            {/* Date Display */}
            <div className="flex-1 text-center space-y-1.5">
              <div className="flex items-baseline justify-center gap-2 flex-wrap tabular-nums">
                <span className="text-3xl sm:text-4xl font-black text-gold-text">
                  {toArabicNumbers(formatDayPadded(adjustedHijri.day))}
                </span>
                <span className="text-base sm:text-lg font-bold text-text-primary">
                  {adjustedHijri.monthName}
                </span>
                <span className="text-sm sm:text-base font-bold text-text-secondary">
                  {toArabicNumbers(adjustedHijri.year)}
                </span>
              </div>

              <div>
                {currentOffset === 0 ? (
                  <span className="inline-block text-[11px] font-bold text-text-secondary bg-surface-card px-2.5 py-0.5 rounded-md border border-line tabular-nums">
                    مطابق للحساب الفلكي (٠)
                  </span>
                ) : currentOffset > 0 ? (
                  <span className="inline-block text-[11px] font-bold text-accent-text bg-accent/12 px-2.5 py-0.5 rounded-md border border-accent/30 tabular-nums">
                    +{toArabicNumbers(currentOffset)} يوم (تقديم)
                  </span>
                ) : (
                  <span className="inline-block text-[11px] font-bold text-danger bg-danger/12 px-2.5 py-0.5 rounded-md border border-danger/30 tabular-nums">
                    {toArabicNumbers(currentOffset)} يوم (تأخير)
                  </span>
                )}
              </div>
            </div>

            {/* Plus Button */}
            <button
              id="hijri-adjust-plus-btn"
              type="button"
              onClick={() => handleAdjust(1)}
              disabled={currentOffset >= HIJRI_OFFSET_MAX}
              className={`w-12 h-12 rounded-[var(--radius-row)] flex items-center justify-center transition-colors shrink-0 border ${
                currentOffset >= HIJRI_OFFSET_MAX
                  ? 'bg-surface-card text-text-muted/40 border-line cursor-not-allowed'
                  : 'bg-surface-card hover:bg-accent/15 text-text-primary hover:text-accent-text border-line cursor-pointer active:scale-95'
              }`}
              title="تقديم يوم واحد"
              aria-label="تقديم يوم واحد"
            >
              <Plus className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-between gap-2 pt-1">
            {currentOffset !== 0 ? (
              <button
                id="hijri-reset-btn"
                type="button"
                onClick={handleReset}
                className="min-h-11 flex items-center gap-1.5 text-xs text-text-secondary hover:text-text-primary px-3 py-1.5 rounded-[var(--radius-row)] bg-surface-raised border border-line transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>إعادة للأصل</span>
              </button>
            ) : (
              <span className="text-[11px] text-text-muted font-medium">يُحفظ التعديل تلقائياً</span>
            )}

            {setActiveTab && (
              <button
                id="open-full-calendar-btn"
                type="button"
                onClick={() => {
                  onClose();
                  setActiveTab('calendar');
                }}
                className="min-h-11 flex items-center gap-1.5 text-xs text-gold-text font-black px-3.5 py-1.5 rounded-[var(--radius-row)] bg-gold/12 hover:bg-gold/20 border border-gold/30 transition-colors cursor-pointer mr-auto whitespace-nowrap"
              >
                <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>التقويم الكامل</span>
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default QuickHijriAdjustModal;
