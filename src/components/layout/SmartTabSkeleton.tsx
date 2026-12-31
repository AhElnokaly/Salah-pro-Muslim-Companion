import React, { useEffect, useState } from 'react';
import { Home, RefreshCw, Sparkles } from 'lucide-react';
import { TabId } from '../../types';
import { formatDateKey } from '../../utils/prayerDayBoundary';
import { toArabicNumbers } from '../../utils/hijri';
import { safeGetItem, safeSetItem } from '../../utils/storage';

const TASBEEH_STORAGE_KEY = 'mc_quick_tasbeeh_today';
const TASBEEH_DATE_STORAGE_KEY = 'mc_quick_tasbeeh_date';

const LOADING_ADHKAR = [
  'سبحان الله وبحمده، سبحان الله العظيم',
  'أستغفر الله العظيم وأتوب إليه',
  'لا إله إلا الله وحده لا شريك له',
  'اللهم صلِّ وسلِّم على نبينا محمد',
];

function readTodayTasbeeh(): number {
  const todayStr = formatDateKey(new Date());
  const savedDate = safeGetItem(TASBEEH_DATE_STORAGE_KEY);
  if (savedDate && savedDate !== todayStr) {
    safeSetItem(TASBEEH_DATE_STORAGE_KEY, todayStr);
    safeSetItem(TASBEEH_STORAGE_KEY, '0');
    return 0;
  }
  const parsed = parseInt(safeGetItem(TASBEEH_STORAGE_KEY) || '0', 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export interface SmartTabSkeletonProps {
  activeTab?: TabId;
  onGoHome?: () => void;
}

export const SmartTabSkeleton: React.FC<SmartTabSkeletonProps> = ({
  activeTab,
  onGoHome,
}) => {
  const [stage, setStage] = useState<'skeleton' | 'dhikr' | 'slow'>('skeleton');
  const [dhikrIndex, setDhikrIndex] = useState(() => Math.floor(Math.random() * LOADING_ADHKAR.length));
  const [tasbeehCount, setTasbeehCount] = useState<number>(() => readTodayTasbeeh());

  useEffect(() => {
    const dhikrTimer = window.setTimeout(() => {
      setStage((prev) => (prev === 'skeleton' ? 'dhikr' : prev));
    }, 650);

    const slowTimer = window.setTimeout(() => {
      setStage('slow');
    }, 6000);

    return () => {
      window.clearTimeout(dhikrTimer);
      window.clearTimeout(slowTimer);
    };
  }, []);

  useEffect(() => {
    if (stage === 'skeleton') return;
    const rotateTimer = window.setInterval(() => {
      setDhikrIndex((prev) => (prev + 1) % LOADING_ADHKAR.length);
    }, 4200);
    return () => window.clearInterval(rotateTimer);
  }, [stage]);

  const handleTapTasbeeh = () => {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(12);
      } catch {
        // Ignore haptic restriction
      }
    }
    const todayStr = formatDateKey(new Date());
    const nextCount = tasbeehCount + 1;
    setTasbeehCount(nextCount);
    safeSetItem(TASBEEH_DATE_STORAGE_KEY, todayStr);
    safeSetItem(TASBEEH_STORAGE_KEY, String(nextCount));
  };

  const renderSkeletonGeometry = () => {
    if (activeTab === 'qibla') {
      return (
        <div className="rounded-[var(--radius-card)] bg-surface-card border border-line p-5 space-y-5">
          <div className="flex items-center justify-between">
            <div className="space-y-2 flex-1">
              <div className="h-4 w-32 rounded bg-surface-raised hemmaty-skeleton-pulse" />
              <div className="h-3 w-48 rounded bg-surface-raised/80 hemmaty-skeleton-pulse" />
            </div>
            <div className="w-10 h-10 rounded-[var(--radius-row)] bg-surface-raised hemmaty-skeleton-pulse shrink-0" />
          </div>
          <div className="flex justify-center py-3">
            <div className="w-52 h-52 rounded-full border-4 border-line bg-surface-raised/70 hemmaty-skeleton-pulse flex items-center justify-center">
              <div className="w-28 h-28 rounded-full bg-surface-card/80 border border-line" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="h-14 rounded-[var(--radius-row)] bg-surface-raised hemmaty-skeleton-pulse" />
            <div className="h-14 rounded-[var(--radius-row)] bg-surface-raised hemmaty-skeleton-pulse" />
          </div>
        </div>
      );
    }

    if (activeTab === 'calendar' || activeTab === 'moon') {
      return (
        <div className="space-y-3.5">
          <div className="rounded-[var(--radius-card)] bg-surface-card border border-line p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="h-8 w-8 rounded-[var(--radius-row)] bg-surface-raised hemmaty-skeleton-pulse shrink-0" />
              <div className="h-4 w-36 rounded bg-surface-raised hemmaty-skeleton-pulse" />
              <div className="h-8 w-8 rounded-[var(--radius-row)] bg-surface-raised hemmaty-skeleton-pulse shrink-0" />
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: 7 }).map((_, idx) => (
                <div
                  key={`head-${idx}`}
                  className="h-4 rounded bg-surface-raised/70 hemmaty-skeleton-pulse"
                />
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: 28 }).map((_, idx) => (
                <div
                  key={`cell-${idx}`}
                  className="h-10 rounded-[var(--radius-row)] bg-surface-raised hemmaty-skeleton-pulse"
                />
              ))}
            </div>
          </div>
          <div className="rounded-[var(--radius-card)] bg-surface-card border border-line p-4 space-y-2.5">
            <div className="h-3.5 w-1/3 rounded bg-surface-raised hemmaty-skeleton-pulse" />
            <div className="h-12 rounded-[var(--radius-row)] bg-surface-raised hemmaty-skeleton-pulse" />
          </div>
        </div>
      );
    }

    if (activeTab === 'salah') {
      return (
        <div className="space-y-3.5">
          <div className="rounded-[var(--radius-card)] bg-surface-card border border-line p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="h-4 w-32 rounded bg-surface-raised hemmaty-skeleton-pulse" />
              <div className="h-7 w-20 rounded-full bg-surface-raised hemmaty-skeleton-pulse" />
            </div>
            <div className="h-16 rounded-[var(--radius-row)] bg-surface-raised hemmaty-skeleton-pulse" />
          </div>
          <div className="rounded-[var(--radius-card)] bg-surface-card border border-line p-4 space-y-2.5">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={`prayer-${idx}`}
                className="h-14 rounded-[var(--radius-row)] bg-surface-raised hemmaty-skeleton-pulse flex items-center justify-between px-3"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-surface-card/70 shrink-0" />
                  <div className="h-3.5 w-20 rounded bg-surface-card/70" />
                </div>
                <div className="h-7 w-16 rounded-full bg-surface-card/70" />
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (
      activeTab === 'settings' ||
      activeTab === 'analytics' ||
      activeTab === 'widgets' ||
      activeTab === 'diagnostics'
    ) {
      return (
        <div className="space-y-3.5">
          <div className="grid grid-cols-3 gap-2 rounded-[var(--radius-card)] bg-surface-card border border-line p-2">
            <div className="h-9 rounded-[var(--radius-row)] bg-surface-raised hemmaty-skeleton-pulse" />
            <div className="h-9 rounded-[var(--radius-row)] bg-surface-raised/80 hemmaty-skeleton-pulse" />
            <div className="h-9 rounded-[var(--radius-row)] bg-surface-raised/80 hemmaty-skeleton-pulse" />
          </div>
          <div className="rounded-[var(--radius-card)] bg-surface-card border border-line p-4 space-y-3">
            <div className="h-4 w-36 rounded bg-surface-raised hemmaty-skeleton-pulse" />
            <div className="h-12 rounded-[var(--radius-row)] bg-surface-raised hemmaty-skeleton-pulse" />
            <div className="h-12 rounded-[var(--radius-row)] bg-surface-raised hemmaty-skeleton-pulse" />
          </div>
          <div className="rounded-[var(--radius-card)] bg-surface-card border border-line p-4 space-y-2.5">
            <div className="h-4 w-28 rounded bg-surface-raised hemmaty-skeleton-pulse" />
            <div className="h-14 rounded-[var(--radius-row)] bg-surface-raised hemmaty-skeleton-pulse" />
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-3.5">
        <div className="rounded-[var(--radius-card)] bg-surface-card border border-line p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[var(--radius-row)] bg-surface-raised hemmaty-skeleton-pulse shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-2/5 rounded bg-surface-raised hemmaty-skeleton-pulse" />
              <div className="h-2.5 w-3/5 rounded bg-surface-raised/80 hemmaty-skeleton-pulse" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <div className="h-14 rounded-[var(--radius-row)] bg-surface-raised hemmaty-skeleton-pulse" />
            <div className="h-14 rounded-[var(--radius-row)] bg-surface-raised hemmaty-skeleton-pulse" />
          </div>
        </div>
        <div className="rounded-[var(--radius-card)] bg-surface-card border border-line p-4 space-y-2.5">
          <div className="h-3.5 w-1/3 rounded bg-surface-raised hemmaty-skeleton-pulse" />
          <div className="h-12 rounded-[var(--radius-row)] bg-surface-raised hemmaty-skeleton-pulse" />
          <div className="h-12 rounded-[var(--radius-row)] bg-surface-raised/80 hemmaty-skeleton-pulse" />
        </div>
      </div>
    );
  };

  return (
    <div
      className="space-y-3.5 pt-1 pb-10 hemmaty-page-enter-up"
      dir="rtl"
      aria-busy="true"
      aria-label="جاري تحميل الصفحة"
    >
      {/* Top indeterminate progress sweep */}
      <div className="h-1 w-full rounded-full bg-surface-raised overflow-hidden">
        <div className="h-full w-1/2 rounded-full bg-accent/70 hemmaty-top-sweep" />
      </div>

      {/* Interactive Dhikr Companion Bar (appears smoothly after ~650ms so fast loads stay ultra-clean) */}
      {stage !== 'skeleton' && (
        <div className="rounded-[var(--radius-card)] bg-surface-card border border-accent/25 p-3.5 shadow-sm hemmaty-page-enter-up">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-accent">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>اغتنم لحظة الانتظار بالذكر</span>
              </div>
              <p className="text-sm font-bold text-text-primary leading-snug">
                {LOADING_ADHKAR[dhikrIndex]}
              </p>
              <p className="text-[11px] text-text-secondary font-medium">
                تسبيح اليوم المسجل:{' '}
                <span className="font-bold text-accent">{toArabicNumbers(tasbeehCount)}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={handleTapTasbeeh}
              className="shrink-0 min-h-11 px-3.5 py-2 rounded-[var(--radius-row)] bg-accent text-white text-xs font-extrabold shadow-sm active:scale-95 transition-transform cursor-pointer"
            >
              +١ تسبيحة
            </button>
          </div>

          {stage === 'slow' && (
            <div className="mt-3 pt-3 border-t border-line flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-text-secondary">
                يبدو أن الاتصال أبطأ من المعتاد
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="inline-flex items-center gap-1.5 min-h-9 px-3 rounded-lg bg-surface-raised border border-line text-text-primary text-xs font-bold hover:border-accent/40 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>إعادة المحاولة</span>
                </button>
                {onGoHome && activeTab !== 'home' && (
                  <button
                    type="button"
                    onClick={onGoHome}
                    className="inline-flex items-center gap-1.5 min-h-9 px-3 rounded-lg bg-accent-muted text-accent text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <Home className="w-3.5 h-3.5" />
                    <span>العودة للرئيسية</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Context-aware layout skeleton */}
      {renderSkeletonGeometry()}
    </div>
  );
};

export default SmartTabSkeleton;
