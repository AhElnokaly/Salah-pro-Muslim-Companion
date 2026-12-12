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

const ProgressBarBlock: React.FC<ProgressBarBlockProps> = ({
  current,
  next,
  now,
  getArabicPrayerName,
  toArabicNumbers,
  getPrayerProgressPercentage,
  setActiveTab,
  onNavigateTab
}) => {
  const progressPct = getPrayerProgressPercentage();

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.dispatchEvent(new CustomEvent('navigate-salah-subtab', { detail: 'worship' }));
    if (onNavigateTab) {
      onNavigateTab('salah', 'worship');
    } else if (setActiveTab) {
      setActiveTab('salah');
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="الانتقال إلى سجل العبادات والفوائت"
      className="relative w-full text-start space-y-1 my-1 cursor-pointer group hover:opacity-95 transition-opacity"
      title="اضغط للانتقال إلى سجل العبادات والفوائت"
    >
      <span
        aria-hidden="true"
        data-touch-target="true"
        className="absolute inset-x-0 top-1/2 -translate-y-1/2 min-h-11"
      />
      <div className="flex justify-between items-center gap-1 text-sm leading-none text-white/90 font-semibold bg-black/35 rounded-xl px-2 py-0.5 overflow-x-auto whitespace-nowrap no-scrollbar">
        <div className="flex items-center gap-1 shrink-0">
          <span className="text-white/90">الحالية:</span>
          <span className="text-white font-bold">{getArabicPrayerName(current, now)}</span>
        </div>
        <span className="text-white font-bold bg-black/35 border border-white/15 px-1.5 py-0.5 rounded-md text-sm leading-none transition-colors flex items-center gap-1 shrink-0">
          <span>{toArabicNumbers(Math.round(progressPct))}%</span>
          <span>سجل العبادات والفوائت ←</span>
        </span>
        <div className="flex items-center gap-1 shrink-0">
          <span className="text-white/90">التالية:</span>
          <span className="text-white font-bold">{getArabicPrayerName(next, now)}</span>
        </div>
      </div>
      <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden relative border border-white/15 transition-colors">
        <div 
          className="h-full bg-accent rounded-full transition-all duration-1000 ease-out"
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </button>
  );
};

export default ProgressBarBlock;
