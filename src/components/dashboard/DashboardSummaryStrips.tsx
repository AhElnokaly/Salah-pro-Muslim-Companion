import React from 'react';
import { BookOpen, ChevronLeft, Flame, Moon } from 'lucide-react';
import { calculateStreaks } from '../PrayerHeatmapStats';
import { DailyPrayerLogs, DashboardTab, QuranKhatma } from '../../types';

interface DashboardSummaryStripsProps {
  quranSummaryVisible: boolean;
  khushuSummaryVisible: boolean;
  khatmat?: QuranKhatma[];
  prayerLogs: DailyPrayerLogs;
  setActiveTab?: (tab: DashboardTab) => void;
  toArabicNumbers: (n: number | string) => string;
}

export const DashboardSummaryStrips: React.FC<DashboardSummaryStripsProps> = ({
  quranSummaryVisible,
  khushuSummaryVisible,
  khatmat,
  prayerLogs,
  setActiveTab,
  toArabicNumbers
}) => {
  const streaks = calculateStreaks(prayerLogs);

  return (
    <>
      {/* 1-Line Quran Summary Strip */}
      {quranSummaryVisible && (
        <button
          type="button"
          onClick={() => setActiveTab && setActiveTab('quran')}
          className="w-full p-3.5 bg-surface-card hover:bg-surface-raised border border-line rounded-card flex items-center justify-between gap-2 text-xs font-semibold text-text-primary transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5 overflow-hidden text-ellipsis whitespace-nowrap">
            <span className="w-8 h-8 rounded-row bg-gold/15 text-gold flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            </span>
            <span className="text-xs font-semibold truncate">
              القرآن الكريم: {khatmat && khatmat.length > 0 ? 'الختمة الحالية قائمة • انقر للمتابعة والقراءة' : 'تابع وردك اليومي وتلاوة القرآن • انقر للبدء'}
            </span>
          </div>
          <span className="text-xs bg-surface-raised border border-line text-gold-text px-2.5 py-1 rounded-row font-semibold shrink-0 flex items-center gap-1">
            <span>متابعة</span>
            <ChevronLeft className="w-3 h-3 shrink-0" aria-hidden="true" />
          </span>
        </button>
      )}

      {/* 1-Line Khushu & Sunan Summary Strip */}
      {khushuSummaryVisible && (
        <button
          type="button"
          onClick={() => setActiveTab && setActiveTab('khushu')}
          className="w-full p-3.5 bg-surface-card hover:bg-surface-raised border border-line rounded-card flex items-center justify-between gap-2 text-xs font-semibold text-text-primary transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5 overflow-hidden text-ellipsis whitespace-nowrap">
            <span className="w-8 h-8 rounded-row bg-accent/15 text-accent flex items-center justify-center shrink-0">
              <Moon className="w-4 h-4 shrink-0" aria-hidden="true" />
            </span>
            <span className="text-xs font-semibold truncate">
              السنن وقيام الليل والخشوع: سجّل الضحى، الوتر، والقيام
            </span>
          </div>
          <span className="text-xs bg-surface-raised border border-line text-accent-text px-2.5 py-1 rounded-row font-semibold shrink-0 flex items-center gap-1">
            <span>سجّل الآن</span>
            <ChevronLeft className="w-3 h-3 shrink-0" aria-hidden="true" />
          </span>
        </button>
      )}

      {/* Streak Summary Line */}
      <div className="p-3.5 bg-surface-card rounded-card border border-line flex items-center justify-between gap-3 text-xs text-right" dir="rtl">
        <div className="flex items-center gap-2.5 text-right w-full">
          <span className="w-8 h-8 rounded-row bg-accent/15 text-accent flex items-center justify-center shrink-0">
            <Flame className="w-4 h-4 shrink-0" aria-hidden="true" />
          </span>
          <span className="font-semibold text-text-primary text-right leading-relaxed">
            سلسلتك المستمرة: <span className="font-mono text-accent-text font-semibold tabular-nums">{toArabicNumbers(streaks.current)}</span> يوماً متتالياً — واصل بثبات وزد من حسناتك
          </span>
        </div>
      </div>
    </>
  );
};
