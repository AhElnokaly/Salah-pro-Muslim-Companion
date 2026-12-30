/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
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
  Undo2,
  Calendar,
  Flame,
  TrendingDown,
} from 'lucide-react';
import { QuranKhatma, QuranSession } from '../../types';
import { toArabicNumbers, formatArabicDayCount } from '../../utils/hijri';
import { formatDateKey } from '../../utils/prayerDayBoundary';
import { safeUUID } from '../../utils/uuid';
import { addQuranPages, deleteQuranSession } from '../../domain/worshipLogging';
import { AdaptiveKhatmaCalculator } from '../../domain/quran/AdaptiveKhatmaCalculator';
import {
  calculateQuranStreak,
  calculateRecentReadingPace,
  calculateSmartDailyRedistribution,
  computeTodayReadingRange,
  estimateKhatmaCompletionDate,
  formatPagesArabic,
  getQuranPagePosition,
} from '../../domain/quran/quranProgressHelpers';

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
  const [lastQuickAdd, setLastQuickAdd] = useState<{ sessionId: string; pages: number } | null>(null);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    };
  }, []);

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

  const todayStr = formatDateKey(now);
  const pagePosition = getQuranPagePosition(activeKhatma.currentPage, activeKhatma.totalPages);
  const todayReadingRange = computeTodayReadingRange(quranSessions, activeKhatma, todayStr);
  const readTodayCount = todayReadingRange?.pagesReadToday ?? 0;

  // Determine current prayer slot (1..5) based on clock hour as calm fallback
  const hourNow = new Date().getHours();
  const currentPrayerSlotIndex =
    hourNow >= 19 ? 5 : hourNow >= 17 ? 4 : hourNow >= 15 ? 3 : hourNow >= 12 ? 2 : 1;

  const redistribution = calculateSmartDailyRedistribution({
    dailyTarget: suggestedPages,
    readToday: readTodayCount,
    currentPrayerSlotIndex,
    remainingDays: daysRemaining,
    remainingTotalPages: remainingPages,
  });

  const recentPace = calculateRecentReadingPace(
    quranSessions,
    new Date(),
    7,
    suggestedPages,
    remainingPages
  );

  const effectiveEstimatePace =
    recentPace.activeDays >= 3 && recentPace.averagePerDay >= 1
      ? recentPace.averagePerDay
      : suggestedPages;
  const estimatedCompletion = estimateKhatmaCompletionDate(
    remainingPages,
    effectiveEstimatePace,
    new Date()
  );

  const quranStreak = calculateQuranStreak(quranSessions, new Date());

  const handleQuickAdd = (pagesToAdd: number) => {
    const todayKey = formatDateKey(new Date());
    const sessionId = safeUUID();
    const res = addQuranPages(
      { quranSessions, khatmat: [activeKhatma] },
      todayKey,
      {
        sessionId,
        pages: pagesToAdd,
        khatmaId: activeKhatma.id,
        syncActiveKhatma: true,
        todayStr: todayKey,
      }
    );
    if (!res.ok) return;

    setQuranSessions(res.state.quranSessions);
    const updatedK = res.state.khatmat?.[0];
    if (updatedK) {
      setKhatmat(prev => prev.map(k => (k.id === activeKhatma.id ? updatedK : k)));
    }

    setLastQuickAdd({ sessionId, pages: pagesToAdd });
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    undoTimerRef.current = setTimeout(() => {
      setLastQuickAdd(null);
    }, 8000);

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

  const handleUndoLastAdd = () => {
    if (!lastQuickAdd) return;
    const res = deleteQuranSession({ quranSessions, khatmat: [activeKhatma] }, lastQuickAdd.sessionId);
    if (res.ok) {
      setQuranSessions(res.state.quranSessions);
      const revertedK = res.state.khatmat?.[0];
      if (revertedK) {
        setKhatmat(prev => prev.map(k => (k.id === activeKhatma.id ? revertedK : k)));
      }
    }
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    setLastQuickAdd(null);
  };

  const formatPagesLabel = (count: number) => formatPagesArabic(count);

  return (
    <div className="bg-surface-card rounded-[var(--radius-card)] p-5 sm:p-6 border border-line space-y-5 shadow-sm">
      <div className="flex justify-between items-start gap-3">
        <div className="space-y-1 text-right min-w-0">
          <h3 className="text-lg sm:text-xl font-extrabold text-text-primary truncate">
            {activeKhatma.name}
          </h3>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
            <span>
              مدة الختمة:{' '}
              <span className="font-bold text-text-secondary">
                {formatArabicDayCount(activeKhatma.durationDays)}
              </span>
            </span>
            {quranStreak.currentStreak > 0 && (
              <span
                data-testid="khatma-quran-streak"
                className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400"
              >
                <Flame className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{quranStreak.label}</span>
              </span>
            )}
          </div>
        </div>
        <div className="p-3 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 rounded-[var(--radius-row)] shrink-0">
          <BookOpen className="w-6 h-6" />
        </div>
      </div>

      {/* Visual Progress Bar + Surah / Juz / Today Range */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-xs sm:text-sm gap-2 flex-wrap">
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
        <div className="flex items-center justify-between gap-2 text-xs flex-wrap">
          <span className="font-bold text-text-primary tabular-nums" data-testid="khatma-surah-juz">
            {pagePosition.detailLabel}
          </span>
          {todayReadingRange && (
            <span className="font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
              {todayReadingRange.label}
            </span>
          )}
        </div>
        {estimatedCompletion && (
          <div
            data-testid="khatma-estimated-completion"
            className="flex items-center gap-1.5 text-[11px] font-semibold text-text-secondary pt-0.5"
          >
            <Calendar className="w-3.5 h-3.5 text-gold-text shrink-0" aria-hidden="true" />
            <span>{estimatedCompletion.summaryText}</span>
          </div>
        )}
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

        {/* #10: Smart Redistribution for remaining prayers today */}
        {redistribution && (
          <div
            data-testid="khatma-redistribution-banner"
            className="p-3 bg-sky-500/[0.08] border border-sky-500/25 rounded-[var(--radius-row)] text-xs text-text-primary space-y-2"
          >
            <p className="leading-relaxed font-medium text-text-secondary">{redistribution.message}</p>
            <button
              type="button"
              onClick={() => {
                setKhatmat(prev =>
                  prev.map(k =>
                    k.id === activeKhatma.id
                      ? { ...k, durationDays: k.durationDays + redistribution.softDaysAdded }
                      : k
                  )
                );
                setShowCatchUpSuccessToast(true);
              }}
              className="py-1.5 px-3 bg-surface-card hover:bg-surface-page border border-sky-500/30 text-sky-700 dark:text-sky-300 font-bold rounded-[var(--radius-row)] text-[11px] cursor-pointer transition-colors"
            >
              ترحيل الفائض (+يوم واحد مريح)
            </button>
          </div>
        )}

        {/* #11: Real 7-Day Reading Pace vs Daily Target */}
        {recentPace.isSignificantlyBelowGoal && recentPace.comfortableDurationDays && (
          <div
            data-testid="khatma-pace-comparison"
            className="p-3 bg-surface-raised border border-line rounded-[var(--radius-row)] text-xs space-y-2"
          >
            <div className="flex items-start gap-2">
              <TrendingDown className="w-4 h-4 text-amber-600 dark:text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-text-secondary leading-relaxed">
                متوسط قراءتك الفعلي آخر ٧ أيام:{' '}
                <span className="font-bold text-text-primary tabular-nums">
                  {formatPagesLabel(Math.round(recentPace.activeDays >= 3 ? recentPace.averagePerDay : recentPace.averagePerActiveDay))} / يوم
                </span>{' '}
                مقابل هدفك الحالي ({formatPagesLabel(suggestedPages)} / يوم).
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const newDuration = diffDays + (recentPace.comfortableDurationDays ?? 1);
                setKhatmat(prev =>
                  prev.map(k => (k.id === activeKhatma.id ? { ...k, durationDays: newDuration } : k))
                );
                setShowCatchUpSuccessToast(true);
              }}
              className="w-full py-2 px-3 bg-emerald-500/12 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-bold rounded-[var(--radius-row)] text-[11px] cursor-pointer transition-colors"
            >
              ضبط مدة الختمة على معدلي المريح ({formatArabicDayCount(diffDays + recentPace.comfortableDurationDays)})
            </button>
          </div>
        )}

        {/* Quick Add Buttons + #2 Quick Undo */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-text-secondary block">تسجيل إنجاز سريع:</span>
            {lastQuickAdd && (
              <button
                type="button"
                data-testid="khatma-undo-btn"
                onClick={handleUndoLastAdd}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[var(--radius-row)] bg-danger/10 hover:bg-danger/20 border border-danger/30 text-danger text-[11px] font-bold cursor-pointer transition-colors"
              >
                <Undo2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>تراجع (+{toArabicNumbers(lastQuickAdd.pages)})</span>
              </button>
            )}
          </div>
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
