import React from 'react';
import { Clock } from 'lucide-react';
import { CardBlockSize, CardBlockAccent, PrayerName, PrayerTimes } from '../../../types';

interface NextPrayerBlockProps {
  size?: CardBlockSize;
  accent?: CardBlockAccent;
  next: PrayerName;
  now: Date;
  times: PrayerTimes;
  getArabicPrayerName: (prayer: PrayerName, date?: Date) => string;
  toArabicNumbers: (str: string | number) => string;
  timeRemainingStr: string;
}

const NextPrayerBlock: React.FC<NextPrayerBlockProps> = ({
  size = 'normal',
  next,
  now,
  times,
  getArabicPrayerName,
  toArabicNumbers,
  timeRemainingStr
}) => {
  const paddingClasses = {
    compact: 'p-1.5 gap-0.5',
    normal: 'p-2 gap-1',
    large: 'p-2.5 gap-1.5'
  }[size];

  const arabicNextName = getArabicPrayerName(next, now);
  const arabicTime = toArabicNumbers(times[next]);
  const arabicRemaining = toArabicNumbers(timeRemainingStr);

  return (
    <div 
      role="timer"
      aria-live="polite"
      aria-label={`الصلاة القادمة: صلاة ${arabicNextName} عند الساعة ${arabicTime}، الوقت المتبقي ${arabicRemaining}`}
      className={`bg-black/35 border border-white/15 rounded-2xl ${paddingClasses} flex flex-col items-center md:items-start w-full hover:border-white/25 transition-colors duration-300 my-1`}
    >
      <div className="flex items-center gap-1.5 justify-center md:justify-start w-full leading-tight">
        <span className="w-2 h-2 rounded-full bg-worship-prayer shrink-0" aria-hidden="true" />
        <span className="text-white/90 text-sm font-semibold">الصلاة القادمة</span>
        <span className="text-white text-sm font-bold">
          {arabicNextName}
        </span>
        <span className="text-sm text-white/90 font-mono">({arabicTime})</span>
      </div>
      
      <div className="text-sm font-bold text-white leading-tight flex items-center gap-1.5 border-t border-white/15 pt-1 w-full justify-center md:justify-start">
        <Clock className="w-4 h-4 text-white/90 shrink-0" aria-hidden="true" />
        <span>متبقي {arabicRemaining}</span>
      </div>
    </div>
  );
};

export default NextPrayerBlock;
