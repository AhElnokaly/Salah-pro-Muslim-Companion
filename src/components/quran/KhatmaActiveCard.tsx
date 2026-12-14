/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Book,
  Plus,
  PlusCircle,
  BookOpen,
  Award,
  RotateCcw,
  Sparkles,
  Sliders,
  Heart,
  CheckCircle2,
  X,
} from 'lucide-react';
import { QuranKhatma, QuranSession } from '../../types';
import { toArabicNumbers, formatArabicDayCount } from '../../utils/hijri';
import { formatDateKey } from '../../utils/prayerDayBoundary';
import { addQuranPages } from '../../domain/worshipLogging';
import { AdaptiveKhatmaCalculator } from '../../domain/quran/AdaptiveKhatmaCalculator';

interface KhatmaActiveCardProps {
  activeKhatma?: QuranKhatma;
  setKhatmat: React.Dispatch<React.SetStateAction<QuranKhatma[]>>;
  quranSessions: QuranSession[];
  setQuranSessions: React.Dispatch<React.SetStateAction<QuranSession[]>>;
  onOpenAddKhatma: () => void;
  onOpenUpdatePage: (khatmaId: string, currentPage: number) => void;
  onOpenCatchUpModal: () => void;
  showCatchUpSuccessToast: boolean;
  setShowCatchUpSuccessToast: (show: boolean) => void;
  setPendingUserChoiceKhatma: (choice: { khatma: QuranKhatma; years: number[] } | null) => void;
  setCelebrationKhatma: (khatma: QuranKhatma | null) => void;
}

export default function KhatmaActiveCard({
  activeKhatma,
  setKhatmat,
  quranSessions,
  setQuranSessions,
  onOpenAddKhatma,
  onOpenUpdatePage,
  onOpenCatchUpModal,
  showCatchUpSuccessToast,
  setShowCatchUpSuccessToast,
  setPendingUserChoiceKhatma,
  setCelebrationKhatma,
}: KhatmaActiveCardProps) {
  const [showArchiveConfirm, setShowArchiveConfirm] = useState(false);

  if (!activeKhatma) {
    return (
      <div className="bg-surface-card rounded-[var(--radius-card)] p-8 border border-line text-center space-y-4 shadow-sm">
        <div className="inline-flex p-4 bg-accent/15 text-accent-text rounded-full">
          <Book className="w-10 h-10" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-bold text-text-primary">لا توجد ختمة نشطة حالياً</h3>
          <p className="text-xs text-text-muted">
            ابدأ ختمتك المباركة لتقسيم ورد التلاوة ومتابعته بسهولة.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAddKhatma}
          className="py-3 px-5 bg-accent hover:bg-accent/90 text-white font-bold rounded-[var(--radius-row)] text-xs transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>بدء ختمة جديدة</span>
        </button>
      </div>
    );
  }

  const start = new Date(activeKhatma.startDate);
  const now = new Date();
  start.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  const diffTime = now.getTime() - start.getTime();
  const diffDays = Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));

  const adaptivePlan = AdaptiveKhatmaCalculator.calculatePlan({
    totalPages: activeKhatma.totalPages,
    startPage: 1,
    currentPage: activeKhatma.currentPage,
    targetDays: activeKhatma.durationDays,
    daysPassed: diffDays,
  });

  const daysRemaining = adaptivePlan.remainingDays;
  const remainingPages = adaptivePlan.remainingPages;
  const suggestedPages = adaptivePlan.recommendedPagesPerDay;
  const originalDailyGoal = Math.max(1, Math.ceil(activeKhatma.totalPages / activeKhatma.durationDays));
  const perPrayerPages = Math.max(1, Math.ceil(suggestedPages / 5));
  const isAccumulated =
    suggestedPages >= originalDailyGoal + 3 ||
    (suggestedPages > originalDailyGoal * 1.25 && suggestedPages > 8);

  const neededDaysFromToday = Math.ceil(remainingPages / originalDailyGoal);
  const extraDaysNeeded = Math.max(1, neededDaysFromToday - daysRemaining);

  const handleQuickAdd = (pagesToAdd: number) => {
    const todayStr = formatDateKey(new Date());
    const res = addQuranPages(
      { quranSessions, khatmat: [activeKhatma] },
      todayStr,
      {
        pages: pagesToAdd,
        khatmaId: activeKhatma.id,
        syncActiveKhatma: true,
        todayStr,
      }
    );
    if (!res.ok) return;

    setQuranSessions(res.state.quranSessions);
    const updatedK = res.state.khatmat?.[0];
    if (updatedK) {
      setKhatmat(prev => prev.map(k => (k.id === activeKhatma.id ? updatedK : k)));
    }

    if (res.khatmaCompletion) {
      const { khatma: completedK, attribution } = res.khatmaCompletion;
      if (attribution.needsUserChoice && attribution.pageShares) {
        setPendingUserChoiceKhatma({
          khatma: completedK,
          years: attribution.pageShares.map(p => p.year),
        });
      }
      setCelebrationKhatma(completedK);
    }
  };

  const formatPagesLabel = (count: number) =>
    `${toArabicNumbers(count)} ${count >= 3 && count <= 10 ? 'صفحات' : 'صفحة'}`;

  return (
    <div className="bg-surface-card rounded-[var(--radius-card)] p-5 sm:p-6 border border-line space-y-5 shadow-sm">
      <div className="flex justify-between items-start gap-3">
        <div className="space-y-1 text-right min-w-0">
          <h3 className="text-lg sm:text-xl font-extrabold text-text-primary truncate">
            {activeKhatma.name}
          </h3>
          <p className="text-xs text-text-muted">
            مدة الختمة:{' '}
            <span className="font-bold text-text-secondary">
              {formatArabicDayCount(activeKhatma.durationDays)}
            </span>
          </p>
        </div>
        <div className="p-3 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 rounded-[var(--radius-row)] shrink-0">
          <BookOpen className="w-6 h-6" />
        </div>
      </div>

      {/* Visual Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-xs sm:text-sm gap-2">
          <span className="font-bold text-emerald-700 dark:text-emerald-400">
            نسبة الإنجاز: {toArabicNumbers(Math.round((activeKhatma.currentPage / activeKhatma.totalPages) * 100))}%
          </span>
          <span className="text-text-secondary font-semibold tabular-nums">
            الصفحة {toArabicNumbers(activeKhatma.currentPage)} من {toArabicNumbers(activeKhatma.totalPages)}
          </span>
        </div>
        <div className="w-full bg-surface-raised h-3 rounded-full overflow-hidden border border-line">
          <div
            className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500"
            style={{ width: `${(activeKhatma.currentPage / activeKhatma.totalPages) * 100}%` }}
          />
        </div>
      </div>

      {/* Daily Target Calculation & Smart Catch-up */}
      <div className="space-y-4">
        {/* Success Toast */}
        {showCatchUpSuccessToast && (
          <div className="p-3 bg-emerald-500/12 border border-emerald-500/30 rounded-[var(--radius-row)] text-xs text-text-primary flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>تم تحديث الجدول بنجاح والعودة للمعدل اليومي المريح</span>
            </div>
            <button
              type="button"
              onClick={() => setShowCatchUpSuccessToast(false)}
              aria-label="إغلاق إشعار تحديث الجدول"
              className="text-text-muted hover:text-text-primary p-1 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Target Banner */}
        {isAccumulated ? (
          <div className="p-4 bg-amber-500/[0.07] rounded-[var(--radius-row)] border border-amber-500/30 text-text-primary space-y-3 text-center">
            <div className="flex items-center justify-center gap-2">
              <Heart className="w-4 h-4 text-amber-600 dark:text-amber-300 shrink-0" />
              <h3 className="font-bold text-sm text-text-primary">مساعد الورد المرن</h3>
            </div>

            <p className="text-xs text-text-secondary font-medium">
              وردك اليومي أصبح ({formatPagesLabel(suggestedPages)} / يوم). يمكنك تمديد الجدول بسهولة دون أي ضغط.
            </p>

            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setKhatmat(prev =>
                    prev.map(k =>
                      k.id === activeKhatma.id ? { ...k, durationDays: k.durationDays + extraDaysNeeded } : k
                    )
                  );
                  setShowCatchUpSuccessToast(true);
                }}
                className="flex-1 py-2.5 px-3 bg-surface-card hover:bg-surface-page text-emerald-700 dark:text-emerald-300 border border-emerald-500/35 rounded-[var(--radius-row)] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300 shrink-0" />
                <span>
                  تمديد (+{formatArabicDayCount(extraDaysNeeded)}) للعودة لـ {toArabicNumbers(originalDailyGoal)} ص/يوم
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenCatchUpModal}
                className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-[var(--radius-row)] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Sliders className="w-3.5 h-3.5 shrink-0" />
                <span>تعديل الخطة</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="p-3.5 bg-amber-500/[0.07] rounded-[var(--radius-row)] border border-amber-500/30 text-xs space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="font-semibold text-text-primary">
                المعدل اليومي:{' '}
                <span className="font-bold text-amber-700 dark:text-amber-300">{formatPagesLabel(suggestedPages)}</span>{' '}
                <span className="text-text-muted">(متبقي {formatArabicDayCount(daysRemaining)})</span>
              </span>
              <button
                type="button"
                onClick={onOpenCatchUpModal}
                className="whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5 shrink-0" />
                <span>تعديل الجدول</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-700 dark:text-amber-300">
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>ورد الصلاة: {formatPagesLabel(perPrayerPages)}</span>
            </div>
          </div>
        )}

        {/* Quick Add Buttons */}
        <div className="space-y-1.5">
          <span className="text-xs font-bold text-text-secondary block">تسجيل إنجاز سريع:</span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => handleQuickAdd(1)}
              className="py-2.5 px-2 bg-surface-raised hover:bg-surface-page text-text-primary rounded-[var(--radius-row)] text-xs font-bold border border-line cursor-pointer flex items-center justify-center gap-1 transition-colors"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>صفحة (+{toArabicNumbers(1)})</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickAdd(perPrayerPages)}
              className="py-2.5 px-2 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 rounded-[var(--radius-row)] text-xs font-bold border border-emerald-500/35 cursor-pointer flex items-center justify-center gap-1 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>ورد صلاة (+{toArabicNumbers(perPrayerPages)})</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickAdd(10)}
              className="py-2.5 px-2 bg-sky-500/12 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 rounded-[var(--radius-row)] text-xs font-bold border border-sky-500/30 cursor-pointer flex items-center justify-center gap-1 transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5 shrink-0" />
              <span>نصف جزء (+{toArabicNumbers(10)})</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickAdd(20)}
              className="py-2.5 px-2 bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 rounded-[var(--radius-row)] text-xs font-bold border border-amber-500/35 cursor-pointer flex items-center justify-center gap-1 transition-colors"
            >
              <Award className="w-3.5 h-3.5 shrink-0" />
              <span>جزء (+{toArabicNumbers(20)})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Update Current Page & In-App Archive Confirmation */}
      {showArchiveConfirm ? (
        <div className="p-3.5 bg-danger/10 border border-danger/25 rounded-[var(--radius-row)] space-y-2.5">
          <p className="text-xs font-bold text-text-primary">
            هل تريد أرشفة هذه الختمة وإضافتها للسجل لبدء ختمة جديدة؟
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setKhatmat(prev =>
                  prev.map(k => (k.id === activeKhatma.id ? { ...k, status: 'completed' as const } : k))
                );
                setShowArchiveConfirm(false);
              }}
              className="flex-1 py-2 px-3 bg-danger hover:bg-danger/90 text-white font-bold rounded-[var(--radius-row)] text-xs cursor-pointer transition-colors"
            >
              تأكيد الأرشفة
            </button>
            <button
              type="button"
              onClick={() => setShowArchiveConfirm(false)}
              className="py-2 px-3 bg-surface-raised hover:bg-surface-page text-text-secondary border border-line font-bold rounded-[var(--radius-row)] text-xs cursor-pointer transition-colors"
            >
              إلغاء
            </button>
          </div>
        </div>
      ) : (
        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={() => onOpenUpdatePage(activeKhatma.id, activeKhatma.currentPage)}
            className="flex-1 py-3 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-[var(--radius-row)] text-xs sm:text-sm transition-all cursor-pointer shadow-sm text-center"
          >
            تحديث الصفحة الحالية
          </button>
          <button
            type="button"
            onClick={() => setShowArchiveConfirm(true)}
            aria-label="أرشفة الختمة الحالية"
            className="py-3 px-4 bg-danger/10 hover:bg-danger/20 text-danger font-bold rounded-[var(--radius-row)] text-xs cursor-pointer border border-danger/25 transition-colors shrink-0"
            title="أرشفة الختمة"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
