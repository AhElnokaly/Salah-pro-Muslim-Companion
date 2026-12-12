import React from 'react';
import { Clock } from 'lucide-react';
import { CardBlockSize, CardBlockAccent, PrayerName, PrayerTimes } from '../../../types';
import { formatCountUpLabel, getPrayerWindowTimingInfo } from '../../../utils/prayerWindowTiming';

interface NextPrayerBlockProps {
  size?: CardBlockSize;
  accent?: CardBlockAccent;
  current?: PrayerName;
  next: PrayerName;
  now: Date;
  times: PrayerTimes;
  getArabicPrayerName: (prayer: PrayerName, date?: Date) => string;
  toArabicNumbers: (str: string | number) => string;
  timeRemainingStr: string;
}

const NextPrayerBlock: React.FC<NextPrayerBlockProps> = ({
  size = 'normal',
  current,
  next,
  now,
  times,
  getArabicPrayerName,
  toArabicNumbers,
  timeRemainingStr
}) => {
  const paddingClasses = {
    compact: 'px-2.5 py-1.5',
    normal: 'px-3 py-2',
    large: 'px-3.5 py-2.5'
  }[size];

  const arabicNextName = getArabicPrayerName(next, now);
  const arabicTime = toArabicNumbers(times[next]);
  const arabicRemaining = toArabicNumbers(timeRemainingStr);

  const timingInfo = getPrayerWindowTimingInfo(now, times, current, next);
  const timerText = timingInfo.isCountUp
    ? formatCountUpLabel(timingInfo.elapsedMins, toArabicNumbers)
    : arabicRemaining;

  return (
    <div 
      role="timer"
      aria-live="polite"
      aria-label={
        timingInfo.isCountUp
          ? `${timerText}، الصلاة القادمة: صلاة ${arabicNextName} عند الساعة ${arabicTime}`
          : `الصلاة القادمة: صلاة ${arabicNextName} عند الساعة ${arabicTime}، الوقت المتبقي ${arabicRemaining}`
      }
      className={`bg-black/20 border border-white/10 rounded-2xl ${paddingClasses} flex items-center justify-between gap-2 w-full hover:border-white/20 transition-colors duration-300 my-0.5`}
    >
      <div className="flex items-center gap-1.5 min-w-0 leading-tight">
        <span className="w-2 h-2 rounded-full bg-worship-prayer shrink-0" aria-hidden="true" />
        <span className="text-white/85 text-xs font-medium shrink-0">القادمة:</span>
        <span className="text-white dark:text-gold text-xs sm:text-sm font-semibold truncate">
          {arabicNextName}
        </span>
        <span className="text-xs text-white/80 font-normal tabular-nums shrink-0">({arabicTime})</span>
      </div>
      
      <div
        className={`text-xs sm:text-sm font-semibold leading-tight flex items-center gap-1 shrink-0 tabular-nums ${
          timingInfo.isCountUp ? 'text-white dark:text-accent' : 'text-white'
        }`}
      >
        <Clock
          className={`w-3 h-3 shrink-0 ${
            timingInfo.isCountUp ? 'text-white dark:text-accent' : 'text-white dark:text-gold'
          }`}
          aria-hidden="true"
        />
        <span>{timerText}</span>
      </div>
    </div>
  );
};

export default NextPrayerBlock;
