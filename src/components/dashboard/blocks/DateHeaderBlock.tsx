import React from 'react';
import { Calendar, Pencil } from 'lucide-react';
import { CardBlockSize, CardBlockAccent } from '../../../types';

interface DateHeaderBlockProps {
  size?: CardBlockSize;
  accent?: CardBlockAccent;
  hijri: { day: number; month: number; year: number; fullString: string };
  gregorianClean: string;
  dayNameArabic: string;
  setActiveTab?: (tab: string) => void;
  onOpenHijriAdjust?: () => void;
  getMoonPhaseInfo: (day: number) => { name: string; icon: string; illumination: number };
  toArabicNumbers: (str: string | number) => string;
}

const DateHeaderBlock: React.FC<DateHeaderBlockProps> = React.memo(({
  size = 'normal',
  hijri,
  gregorianClean,
  dayNameArabic,
  setActiveTab,
  onOpenHijriAdjust,
  getMoonPhaseInfo,
  toArabicNumbers
}) => {
  const moonInfo = getMoonPhaseInfo(hijri.day);

  const sizeClasses = {
    compact: 'text-xs px-2 py-0.5',
    normal: 'text-xs px-2.5 py-1',
    large: 'text-xs sm:text-sm px-3 py-1'
  }[size];

  return (
    <div className="flex flex-col items-center justify-center text-center gap-1 z-10 w-full">
      <div className={`flex items-center justify-center gap-1.5 sm:gap-2 bg-black/25 rounded-full border border-white/10 text-white max-w-full whitespace-nowrap ${sizeClasses}`}>
        {/* Clickable Hijri Date */}
        <button
          id="date-header-hijri-quick-adjust-btn"
          type="button"
          onClick={() => {
            if (onOpenHijriAdjust) {
              onOpenHijriAdjust();
            } else {
              window.dispatchEvent(new CustomEvent('open-hijri-adjust'));
            }
          }}
          className="relative flex items-center gap-1 font-semibold text-white hover:text-white/90 transition-colors cursor-pointer shrink-0 group"
          title="اضغط لضبط وتعديل التاريخ الهجري فوراً"
          aria-label={`ضبط التاريخ الهجري: ${hijri.fullString}`}
        >
          <span
            aria-hidden="true"
            data-touch-target="true"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 min-h-11 min-w-11 w-full"
          />
          <Calendar className="w-3 h-3 text-white dark:text-gold shrink-0" aria-hidden="true" />
          <span className="leading-none">{hijri.fullString}</span>
          <span className="inline-flex items-center gap-0.5 text-xs font-medium text-white/85 group-hover:text-white transition-colors leading-none ps-0.5">
            <span>ضبط</span>
            <Pencil className="w-3 h-3 text-white dark:text-gold shrink-0" aria-hidden="true" />
          </span>
        </button>

        <span className="h-3 w-px bg-white/20 shrink-0" aria-hidden="true" />

        {/* Clickable Sleek Moon Phase Circle */}
        <button
          type="button"
          onClick={() => setActiveTab && setActiveTab('moon')}
          className="relative w-6 h-6 rounded-full bg-black/25 hover:bg-black/40 border border-white/15 flex items-center justify-center text-xs active:scale-95 transition-colors cursor-pointer shrink-0"
          title={`طور القمر اليوم: ${moonInfo.name} (${toArabicNumbers(moonInfo.illumination)}% إضاءة) - اضغط لعرض صفحة أطوار القمر`}
          aria-label={`طور القمر اليوم: ${moonInfo.name} - فتح صفحة أطوار القمر`}
        >
          <span
            aria-hidden="true"
            data-touch-target="true"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 min-h-11 min-w-11"
          />
          <span className="leading-none">{moonInfo.icon}</span>
        </button>

        <span className="h-3 w-px bg-white/20 shrink-0" aria-hidden="true" />

        {/* Clickable Gregorian Date & Day Name */}
        <button
          type="button"
          onClick={() => setActiveTab && setActiveTab('calendar')}
          className="relative flex items-center gap-1.5 font-medium text-white/95 hover:text-white transition-colors cursor-pointer shrink-0"
          title="اضغط لعرض التقويم الكامل"
          aria-label={`اليوم والتاريخ الميلادي: ${dayNameArabic} ${gregorianClean} - فتح التقويم`}
        >
          <span
            aria-hidden="true"
            data-touch-target="true"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 min-h-11 min-w-11 w-full"
          />
          <span className="font-semibold text-white dark:text-gold leading-none">{dayNameArabic}</span>
          <span className="leading-none">{gregorianClean}</span>
        </button>
      </div>
    </div>
  );
});

export default DateHeaderBlock;
