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
    compact: 'text-sm px-2.5 py-1',
    normal: 'text-sm px-3 sm:px-4 py-1.5',
    large: 'text-sm sm:text-base px-4 sm:px-5 py-2'
  }[size];

  return (
    <div className="flex flex-col items-center justify-center text-center gap-2 z-10 w-full border-b border-white/15 pb-2.5">
      <div className={`flex items-center justify-center gap-2 sm:gap-3 bg-black/35 rounded-full border border-white/15 text-white max-w-full overflow-x-auto whitespace-nowrap no-scrollbar ${sizeClasses}`}>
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
          className="relative flex items-center gap-1.5 font-bold text-white hover:text-white/90 transition-colors cursor-pointer shrink-0 group"
          title="اضغط لضبط وتعديل التاريخ الهجري فوراً"
          aria-label={`التاريخ الهجري: ${hijri.fullString} - اضغط لضبط التاريخ الهجري`}
        >
          <span
            aria-hidden="true"
            data-touch-target="true"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 min-h-11 min-w-11 w-full"
          />
          <Calendar className="w-4 h-4 text-white/90 shrink-0 transition-transform" aria-hidden="true" />
          <span className="leading-none">{hijri.fullString}</span>
          <span className="text-sm px-1.5 py-0.5 rounded-md bg-black/35 text-white/90 group-hover:text-white transition-colors font-medium inline-flex items-center gap-1 leading-none">
            <span>ضبط</span>
            <Pencil className="w-3 h-3 shrink-0" aria-hidden="true" />
          </span>
        </button>

        {/* Clickable Sleek Moon Phase Circle */}
        <button
          type="button"
          onClick={() => setActiveTab && setActiveTab('moon')}
          className="relative w-6 h-6 rounded-full bg-black/35 hover:bg-black/50 border border-white/20 flex items-center justify-center text-sm active:scale-95 transition-colors cursor-pointer shrink-0 group"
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

        {/* Clickable Gregorian Date & Day Name */}
        <button
          type="button"
          onClick={() => setActiveTab && setActiveTab('calendar')}
          className="relative flex items-center gap-1.5 font-semibold text-white/90 hover:text-white transition-colors cursor-pointer shrink-0"
          title="اضغط لعرض التقويم الكامل"
          aria-label={`اليوم والتاريخ الميلادي: ${dayNameArabic} ${gregorianClean} - فتح التقويم`}
        >
          <span
            aria-hidden="true"
            data-touch-target="true"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 min-h-11 min-w-11 w-full"
          />
          <span className="font-bold text-white leading-none">{dayNameArabic}</span>
          <span className="text-white/60 font-normal" aria-hidden="true">•</span>
          <span className="leading-none">{gregorianClean}</span>
        </button>
      </div>
    </div>
  );
});

export default DateHeaderBlock;
