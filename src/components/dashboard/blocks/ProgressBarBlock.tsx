import React from 'react';
import { CardBlockSize, CardBlockAccent, PrayerName, DashboardTab } from '../../../types';

interface ProgressBarBlockProps {
  size?: CardBlockSize;
  accent?: CardBlockAccent;
  current: PrayerName;
  next: PrayerName;
  now: Date;
  getArabicPrayerName: (prayer: PrayerName, date?: Date) => string;
  toArabicNumbers: (str: string | number) => string;
  getPrayerProgressPercentage: () => number;
  setActiveTab?: (tab: DashboardTab | string) => void;
  onNavigateTab?: (tab: string, subTab?: string) => void;
}

const PROGRESS_STAGES = [
  { start: 0, end: 25, fillClass: 'bg-accent', borderClass: 'border-accent', label: 'أول الوقت' },
  { start: 25, end: 50, fillClass: 'bg-info', borderClass: 'border-info', label: 'الربع الثاني' },
  { start: 50, end: 75, fillClass: 'bg-gold', borderClass: 'border-gold', label: 'الربع الثالث' },
  { start: 75, end: 100, fillClass: 'bg-danger', borderClass: 'border-danger', label: 'نهاية الوقت' },
] as const;

const ProgressBarBlock: React.FC<ProgressBarBlockProps> = ({
  current,
  next,
  now,
  getArabicPrayerName,
  getPrayerProgressPercentage,
  setActiveTab,
  onNavigateTab
}) => {
  const progressPct = Math.min(100, Math.max(0, getPrayerProgressPercentage()));

  const handleClick = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    window.dispatchEvent(new CustomEvent('navigate-salah-subtab', { detail: 'worship' }));
    if (onNavigateTab) {
      onNavigateTab('salah', 'worship');
    } else if (setActiveTab) {
      setActiveTab('salah');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick(e);
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      aria-label="الانتقال إلى سجل العبادات والفوائت"
      title="اضغط للانتقال إلى سجل العبادات والفوائت"
      className="relative w-full space-y-1.5 my-0.5 cursor-pointer group hover:opacity-95 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
    >
      <span
        aria-hidden="true"
        data-touch-target="true"
        className="absolute inset-x-0 top-1/2 -translate-y-1/2 min-h-11"
      />
      <div className="flex justify-between items-center gap-1 text-xs leading-tight font-medium px-0.5">
        <div className="flex items-center gap-1 shrink-0">
          <span className="text-white/90">الحالية:</span>
          <span className="text-white dark:text-accent font-semibold">{getArabicPrayerName(current, now)}</span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <span className="text-white/90">التالية:</span>
          <span className="text-white dark:text-gold font-semibold">{getArabicPrayerName(next, now)}</span>
        </div>
      </div>

      {/* 4-stage color-coded quarter progress track with milestone dots */}
      <div className="grid grid-cols-4 gap-1.5 items-center w-full" aria-hidden="true">
        {PROGRESS_STAGES.map((stage, index) => {
          const localPct = Math.min(100, Math.max(0, ((progressPct - stage.start) / 25) * 100));
          const isPassed = progressPct >= stage.end;
          const isActive =
            (progressPct >= stage.start && progressPct < stage.end) ||
            (index === 3 && progressPct >= 100);

          return (
            <div key={stage.start} className="flex items-center gap-1">
              <div className="flex-1 h-2 bg-black/30 rounded-full overflow-hidden border border-white/15">
                <div
                  className={`h-full ${stage.fillClass} rounded-full transition-all duration-1000 ease-out`}
                  style={{ width: `${localPct}%` }}
                />
              </div>
              <span
                className={`rounded-full shrink-0 transition-colors ${
                  isPassed
                    ? `w-2 h-2 ${stage.fillClass} border border-white/60`
                    : isActive
                    ? `w-3 h-3 bg-white border-2 ${stage.borderClass}`
                    : 'w-2 h-2 bg-black/40 border border-white/25'
                }`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProgressBarBlock;
