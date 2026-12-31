/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useRef, useState } from 'react';
import { Share2, Check, Bell, X, Sparkles } from 'lucide-react';
import { toPng } from 'html-to-image';
import { toArabicNumbers } from '../../utils/hijri';
import { formatDateKey } from '../../utils/prayerDayBoundary';
import { safeGetItem, safeSetItem } from '../../utils/storage';
import type { PrayerKey } from '../../utils/adhkarCalc';

export interface DhikrGrowthAndShareCardProps {
  dhikrLogs: Record<string, Record<string, number>>;
  completedStationsCount: number;
  totalStations?: number;
  activePrayerKey: PrayerKey;
  hasStartedEveningToday: boolean;
  onStartEveningAdhkar: () => void;
}

const EVENING_REMINDER_DISMISSED_KEY = 'hemmaty_evening_dhikr_reminder_dismissed_date';

function getGrowthStage(completed: number): { label: string; stage: 0 | 1 | 2 | 3 } {
  if (completed >= 6) return { label: 'غرسة مثمرة مزدهرة', stage: 3 };
  if (completed >= 3) return { label: 'غرسة نامية بأغصانها', stage: 2 };
  if (completed >= 1) return { label: 'بذرة طيبة بدأت تنبت', stage: 1 };
  return { label: 'اغرس أول ذكر اليوم', stage: 0 };
}

export const DhikrGrowthAndShareCard: React.FC<DhikrGrowthAndShareCardProps> = ({
  dhikrLogs,
  completedStationsCount,
  totalStations = 7,
  activePrayerKey,
  hasStartedEveningToday,
  onStartEveningAdhkar,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [shareState, setShareState] = useState<'idle' | 'copied' | 'shared' | 'error'>('idle');
  const todayKey = formatDateKey(new Date());

  const [dismissedDate, setDismissedDate] = useState<string>(() =>
    safeGetItem(EVENING_REMINDER_DISMISSED_KEY) || ''
  );

  const isAfterAsrWindow =
    activePrayerKey === 'asr' || activePrayerKey === 'maghrib' || activePrayerKey === 'isha';
  const showEveningReminder =
    isAfterAsrWindow && !hasStartedEveningToday && dismissedDate !== todayKey;

  const weeklyStats = useMemo(() => {
    const now = new Date();
    let totalRecitations = 0;
    let activeDays = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = formatDateKey(d);
      const dayEntry = dhikrLogs[key];
      if (!dayEntry) continue;
      const daySum = Object.values(dayEntry).reduce<number>((acc, val) => acc + (Number(val) || 0), 0);
      if (daySum > 0) {
        activeDays += 1;
        totalRecitations += daySum;
      }
    }
    return { totalRecitations, activeDays };
  }, [dhikrLogs]);

  const growth = getGrowthStage(completedStationsCount);

  const handleDismissReminder = () => {
    setDismissedDate(todayKey);
    safeSetItem(EVENING_REMINDER_DISMISSED_KEY, todayKey);
  };

  const handleShareWeekly = async () => {
    const summaryText = `حصاد الذكر الأسبوعي في هِمَّتِي\nأذكار الأسبوع: ${toArabicNumbers(weeklyStats.totalRecitations)} ذكراً\nأيام المداومة: ${toArabicNumbers(weeklyStats.activeDays)} من ٧ أيام\nمحطات اليوم: ${toArabicNumbers(completedStationsCount)}/${toArabicNumbers(totalStations)}`;

    try {
      if (cardRef.current && typeof navigator !== 'undefined' && navigator.canShare) {
        const dataUrl = await toPng(cardRef.current, { pixelRatio: 2, cacheBust: true });
        const blob = await (await fetch(dataUrl)).blob();
        const file = new File([blob], 'hemmaty-weekly-dhikr.png', { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: 'حصاد الذكر الأسبوعي', text: summaryText });
          setShareState('shared');
          window.setTimeout(() => setShareState('idle'), 2400);
          return;
        }
      }
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: 'حصاد الذكر الأسبوعي', text: summaryText });
        setShareState('shared');
        window.setTimeout(() => setShareState('idle'), 2400);
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(summaryText);
        setShareState('copied');
        window.setTimeout(() => setShareState('idle'), 2400);
        return;
      }
    } catch {
      // ignore user cancel or share rejection; fallback to clipboard below
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
          await navigator.clipboard.writeText(summaryText);
          setShareState('copied');
          window.setTimeout(() => setShareState('idle'), 2400);
          return;
        }
      } catch {
        setShareState('error');
        window.setTimeout(() => setShareState('idle'), 2400);
      }
    }
  };

  return (
    <div className="space-y-2.5 text-right">
      {/* Gentle One-Time Evening Reminder */}
      {showEveningReminder && (
        <div className="p-3 rounded-[var(--radius-row)] bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onStartEveningAdhkar}
            className="flex-1 min-w-0 flex items-center gap-2 text-right cursor-pointer"
          >
            <Bell className="w-4 h-4 text-gold-text shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <div className="text-xs font-black text-text-primary truncate">
                تذكير لطيف بأذكار المساء
              </div>
              <div className="text-[11px] text-text-secondary truncate">
                دقائق هادئة تحفظ يومك وتُطمئن قلبك — اضغط للبدء
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={handleDismissReminder}
            aria-label="إخفاء التذكير اليوم"
            className="w-8 h-8 rounded-lg hover:bg-surface-raised text-text-muted hover:text-text-primary flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Calm Botanical Growth Indicator + Shareable Weekly Summary */}
      <div
        ref={cardRef}
        className="rounded-[var(--radius-card)] bg-surface-card border border-line p-3.5 flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3 min-w-0">
          {/* Inline SVG Botanical Growth Emblem ("غرسة الذكر") */}
          <div className="w-12 h-12 rounded-[var(--radius-row)] bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 48 48" className="w-9 h-9" aria-hidden="true">
              {/* Ground soil line */}
              <path d="M10 38 Q24 35 38 38" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="text-amber-700/60 dark:text-amber-400/50" fill="none" />
              {/* Seed (always visible) */}
              <ellipse cx="24" cy="36" rx="4.2" ry="2.6" className="fill-amber-600/80 dark:fill-amber-400/75" />
              {/* Stage 1+: Stem + First Sprout */}
              {growth.stage >= 1 && (
                <>
                  <path d="M24 35 Q24 28 24 22" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className="text-emerald-600 dark:text-emerald-400" fill="none" />
                  <path d="M24 27 Q17 26 15 21 Q21 21 24 27 Z" className="fill-emerald-500/85" />
                </>
              )}
              {/* Stage 2+: Second Leaf Branch */}
              {growth.stage >= 2 && (
                <>
                  <path d="M24 24 Q31 23 33 17 Q27 17 24 24 Z" className="fill-emerald-600 dark:fill-emerald-400" />
                  <path d="M24 22 Q24 16 24 12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="text-emerald-600 dark:text-emerald-400" fill="none" />
                </>
              )}
              {/* Stage 3: Full Blossom */}
              {growth.stage >= 3 && (
                <>
                  <circle cx="24" cy="11" r="4" className="fill-amber-300" />
                  <circle cx="20" cy="12" r="2.6" className="fill-amber-200/90" />
                  <circle cx="28" cy="12" r="2.6" className="fill-amber-200/90" />
                  <circle cx="24" cy="8.5" r="2.4" className="fill-amber-200/90" />
                  <circle cx="24" cy="11" r="1.8" className="fill-emerald-700" />
                </>
              )}
            </svg>
          </div>

          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-1.5 text-xs font-black text-text-primary">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span className="truncate">غرسة الذكر: {growth.label}</span>
            </div>
            <p className="text-[11px] font-bold text-text-secondary tabular-nums truncate">
              أسبوعك: {toArabicNumbers(weeklyStats.totalRecitations)} تسبيحة · {toArabicNumbers(weeklyStats.activeDays)}/٧ أيام
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleShareWeekly}
          className="min-h-9 px-3 rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-page border border-line text-xs font-bold text-text-primary flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors whitespace-nowrap"
          aria-label="مشاركة حصاد الذكر الأسبوعي"
        >
          {shareState === 'copied' || shareState === 'shared' ? (
            <>
              <Check className="w-3.5 h-3.5 text-accent-text shrink-0" aria-hidden="true" />
              <span>{shareState === 'shared' ? 'تمت المشاركة' : 'تم النسخ'}</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">مشاركة الحصاد</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default DhikrGrowthAndShareCard;
