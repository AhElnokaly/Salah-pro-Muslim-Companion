/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Target, X, Sliders } from 'lucide-react';
import { QuranKhatma } from '../../types';
import { toArabicNumbers, formatArabicDayCount } from '../../utils/hijri';

export interface AnnualGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentHijriYear: number;
  goalInput: number;
  setGoalInput: (val: number) => void;
  onSaveGoal: (e: React.FormEvent) => void;
}

export function AnnualGoalModal({
  isOpen,
  onClose,
  currentHijriYear,
  goalInput,
  setGoalInput,
  onSaveGoal,
}: AnnualGoalModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <form
        onSubmit={onSaveGoal}
        className="bg-surface-card border border-line rounded-[var(--radius-card)] w-full max-w-sm p-5 space-y-4 shadow-xl"
      >
        <div className="flex items-center justify-between pb-2 border-b border-line">
          <h3 className="font-bold text-base text-text-primary flex items-center gap-2">
            <Target className="w-5 h-5 text-gold-text" />
            <span>تحديد الهدف السنوي للختمات</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة تحديد الهدف السنوي"
            className="p-1 rounded-full text-text-muted hover:text-text-primary cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-text-secondary">
            كم ختمة تنوي إتمامها في سنة {toArabicNumbers(currentHijriYear)}هـ؟
          </label>
          <input
            type="number"
            min="1"
            max="100"
            value={goalInput}
            onChange={(e) => setGoalInput(Number(e.target.value))}
            className="w-full px-3 py-2.5 rounded-[var(--radius-row)] bg-surface-raised border border-line text-sm font-bold text-text-primary text-center focus:outline-none focus:border-accent"
          />
        </div>

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 bg-surface-raised hover:bg-surface-page text-text-secondary border border-line font-bold rounded-[var(--radius-row)] text-xs cursor-pointer transition-colors"
          >
            إلغاء
          </button>
          <button
            type="submit"
            className="flex-1 py-2.5 bg-accent hover:bg-accent/90 text-white font-bold rounded-[var(--radius-row)] text-xs cursor-pointer shadow-sm transition-colors"
          >
            حفظ الهدف
          </button>
        </div>
      </form>
    </div>
  );
}

export interface CreateKhatmaModalProps {
  isOpen: boolean;
  onClose: () => void;
  khatmaName: string;
  setKhatmaName: (val: string) => void;
  durationDays: number;
  setDurationDays: (val: number) => void;
  onCreateKhatma: (e: React.FormEvent) => void;
}

export function CreateKhatmaModal({
  isOpen,
  onClose,
  khatmaName,
  setKhatmaName,
  durationDays,
  setDurationDays,
  onCreateKhatma,
}: CreateKhatmaModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <form
        onSubmit={onCreateKhatma}
        className="bg-surface-card border border-line rounded-[var(--radius-card)] w-full max-w-md p-5 space-y-4 shadow-xl"
      >
        <div className="flex items-center justify-between pb-2 border-b border-line">
          <h3 className="font-bold text-base text-text-primary">
            تخطيط وبدء ختمة جديدة
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة بدء ختمة جديدة"
            className="p-1 text-text-muted hover:text-text-primary cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-text-secondary mb-1">اسم الختمة:</label>
            <input
              type="text"
              required
              value={khatmaName}
              onChange={(e) => setKhatmaName(e.target.value)}
              className="w-full p-2.5 bg-surface-raised border border-line rounded-[var(--radius-row)] font-bold text-text-primary focus:outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="block font-semibold text-text-secondary mb-1">المدة المقترحة (يوم):</label>
            <input
              type="number"
              required
              min={1}
              max={365}
              value={isNaN(durationDays) ? '' : durationDays}
              onChange={(e) => setDurationDays(parseInt(e.target.value))}
              className="w-full p-2.5 bg-surface-raised border border-line rounded-[var(--radius-row)] font-bold text-text-primary focus:outline-none focus:border-accent"
            />
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 bg-surface-raised hover:bg-surface-page text-text-secondary border border-line font-bold rounded-[var(--radius-row)] text-xs cursor-pointer transition-colors"
          >
            إلغاء
          </button>
          <button
            type="submit"
            className="flex-1 py-2.5 bg-accent hover:bg-accent/90 text-white font-bold rounded-[var(--radius-row)] text-xs cursor-pointer shadow-sm transition-colors"
          >
            بدء الختمة المباركة
          </button>
        </div>
      </form>
    </div>
  );
}

export interface UpdatePageModalProps {
  isOpen: boolean;
  onClose: () => void;
  newPageVal: number;
  setNewPageVal: (val: number) => void;
  onUpdatePage: (e: React.FormEvent) => void;
}

export function UpdatePageModal({
  isOpen,
  onClose,
  newPageVal,
  setNewPageVal,
  onUpdatePage,
}: UpdatePageModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <form
        onSubmit={onUpdatePage}
        className="bg-surface-card border border-line rounded-[var(--radius-card)] w-full max-w-sm p-5 space-y-4 shadow-xl"
      >
        <h3 className="font-bold text-base text-text-primary text-center">
          تحديث الصفحة الحالية
        </h3>

        <div className="text-center space-y-2">
          <label className="text-xs font-semibold text-text-secondary block">
            أدخل رقم الصفحة الأخيرة التي قرأتها (من ١ إلى ٦٠٤):
          </label>
          <input
            type="number"
            required
            min={0}
            max={604}
            value={isNaN(newPageVal) ? '' : newPageVal}
            onChange={(e) => setNewPageVal(parseInt(e.target.value))}
            className="w-24 text-center mx-auto p-2.5 bg-surface-raised border border-accent/50 rounded-[var(--radius-row)] text-xl font-extrabold text-text-primary focus:outline-none focus:border-accent"
          />
        </div>

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 bg-surface-raised hover:bg-surface-page text-text-secondary border border-line font-bold rounded-[var(--radius-row)] text-xs cursor-pointer transition-colors"
          >
            إلغاء
          </button>
          <button
            type="submit"
            className="flex-1 py-2.5 bg-accent hover:bg-accent/90 text-white font-bold rounded-[var(--radius-row)] text-xs cursor-pointer shadow-sm transition-colors"
          >
            حفظ الورد
          </button>
        </div>
      </form>
    </div>
  );
}

export interface CatchUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeKhatma?: QuranKhatma;
  onApplyExtendDays: (addDays: number) => void;
}

export function CatchUpModal({
  isOpen,
  onClose,
  activeKhatma,
  onApplyExtendDays,
}: CatchUpModalProps) {
  if (!isOpen || !activeKhatma) return null;

  const start = new Date(activeKhatma.startDate);
  const now = new Date();
  start.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  const daysRemaining = Math.max(1, activeKhatma.durationDays - diffDays);
  const remainingPages = Math.max(0, activeKhatma.totalPages - activeKhatma.currentPage);
  const originalDailyGoal = Math.max(1, Math.ceil(activeKhatma.totalPages / activeKhatma.durationDays));
  const neededDaysForOriginalTarget = Math.ceil(remainingPages / originalDailyGoal);
  const extraDaysNeededForOriginal = Math.max(1, neededDaysForOriginalTarget - daysRemaining);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-surface-card border border-line rounded-[var(--radius-card)] w-full max-w-md p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between pb-2 border-b border-line">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-accent-text" />
            <h3 className="font-bold text-base text-text-primary">
              تعديل الجدول والورد المرن
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة تعديل الجدول والورد"
            className="p-1 text-text-muted hover:text-text-primary cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <div className="p-3.5 bg-surface-raised rounded-[var(--radius-row)] space-y-2.5 border border-accent/25">
            <span className="font-bold text-text-primary block">
              العودة للهدف المريح الأصلي ({toArabicNumbers(originalDailyGoal)} صفحة/يوم)
            </span>
            <p className="text-text-secondary">
              إضافة +{formatArabicDayCount(extraDaysNeededForOriginal)} لجدول الختمة للعودة إلى معدل مريح.
            </p>
            <button
              type="button"
              onClick={() => onApplyExtendDays(extraDaysNeededForOriginal)}
              className="w-full py-2.5 bg-accent hover:bg-accent/90 text-white font-bold rounded-[var(--radius-row)] cursor-pointer transition-colors"
            >
              تطبيق التمديد المريح
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 bg-surface-raised hover:bg-surface-page text-text-secondary border border-line font-bold rounded-[var(--radius-row)] text-xs cursor-pointer transition-colors"
        >
          إغلاق
        </button>
      </div>
    </div>
  );
}

export interface AttributionChoiceModalProps {
  pendingChoice: {
    khatma: QuranKhatma;
    years: number[];
  } | null;
  onChooseYear: (chosenYear: number) => void;
}

export function AttributionChoiceModal({
  pendingChoice,
  onChooseYear,
}: AttributionChoiceModalProps) {
  if (!pendingChoice) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-surface-card border border-line rounded-[var(--radius-card)] w-full max-w-sm p-5 space-y-4 shadow-xl text-center">
        <h3 className="font-bold text-base text-text-primary">
          نسب السنة الهجرية للختمة
        </h3>
        <p className="text-xs text-text-secondary">
          تم إنجاز جهد هذه الختمة مناصفة بين سنتين هجريتين. على أي سنة تفضل احتسابها؟
        </p>
        <div className="grid grid-cols-2 gap-2 pt-2">
          {pendingChoice.years.map(yr => (
            <button
              key={yr}
              type="button"
              onClick={() => onChooseYear(yr)}
              className="py-2.5 bg-accent hover:bg-accent/90 text-white font-bold rounded-[var(--radius-row)] text-xs cursor-pointer shadow-sm transition-colors"
            >
              سنة {toArabicNumbers(yr)}هـ
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
