/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { MapPin, Clock } from 'lucide-react';
import { ClockFace } from '../../types';
import { toArabicNumbers } from '../../utils/hijri';
import { PrayerAnalogClock } from './PrayerAnalogClock';

export interface PrayerCityCountdownCardProps {
  currentTime: Date;
  activeHijri: {
    day: number;
    month: number;
    year: number;
    monthName: string;
    fullString: string;
  };
  cityName?: string;
  clockFace: ClockFace;
  setClockFace: (face: ClockFace) => void;
  arabicNextName: string;
  countdownStr: string;
  nextPrayerTimeStr: string;
}

export const PrayerCityCountdownCard: React.FC<PrayerCityCountdownCardProps> = ({
  currentTime,
  activeHijri,
  cityName,
  clockFace,
  setClockFace,
  arabicNextName,
  countdownStr,
  nextPrayerTimeStr,
}) => {
  return (
    <div className="flex flex-col items-center bg-surface-card rounded-[var(--radius-card)] p-3.5 sm:p-4 border border-line transition-colors duration-300 shadow-xs space-y-3">
      {/* City & Date Info */}
      <div className="text-center space-y-1">
        <div className="flex items-center justify-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-accent-text shrink-0" />
          <span className="text-xs sm:text-sm font-black text-text-primary">
            {cityName || 'سان ستيفانو'}
          </span>
        </div>
        <p className="text-[11px] text-text-muted font-bold">
          {currentTime.toLocaleDateString('ar-EG', { weekday: 'long' })}، {toArabicNumbers(activeHijri.day)} {activeHijri.monthName} {toArabicNumbers(activeHijri.year)} هـ - {toArabicNumbers(currentTime.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }))}
        </p>
      </div>

      {/* Ticking Analog Clock & Face Picker */}
      <PrayerAnalogClock 
        currentTime={currentTime}
        clockFace={clockFace}
        setClockFace={setClockFace}
      />

      {/* Countdown Ticker Card */}
      <div className="w-full bg-surface-raised border border-line rounded-[var(--radius-row)] p-3 text-center space-y-1">
        <span className="text-[11px] text-text-muted font-black block">
          الوقت المتبقي لـ {arabicNextName}
        </span>
        <div className="flex items-center justify-center gap-1.5 text-base sm:text-lg font-black text-accent-text font-mono tracking-widest" dir="ltr">
          <Clock className="w-4 h-4 text-accent-text shrink-0" />
          <span>{toArabicNumbers(countdownStr)}</span>
        </div>
        <p className="text-[11px] text-text-secondary font-bold">
          الأذان القادم في تمام الساعة {toArabicNumbers(nextPrayerTimeStr)}
        </p>
      </div>
    </div>
  );
};

export default PrayerCityCountdownCard;
