/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { MapPin, Landmark } from 'lucide-react';
import { toArabicNumbers } from '../../../utils/hijri';
import type { AppSettings, PrayerTimes } from '../../../types';

export interface SimulatorTimelineGridTealProps {
  widgetType: 'timeline' | 'grid' | 'teal';
  themeClass: string;
  currentDayDigit: number;
  currentMonthName: string;
  dayNameArabic: string;
  gregorianStr: string;
  timeRemainingStr: string;
  currentPrayer: string;
  nextPrayer: string;
  prayerTimes: PrayerTimes | Record<string, string>;
  settings: AppSettings;
  getArabicName: (p: string) => string;
}

export const SimulatorTimelineGridTeal: React.FC<SimulatorTimelineGridTealProps> = ({
  widgetType,
  themeClass,
  currentDayDigit,
  currentMonthName,
  dayNameArabic,
  gregorianStr,
  timeRemainingStr,
  currentPrayer,
  nextPrayer,
  prayerTimes,
  settings,
  getArabicName,
}) => {
  if (widgetType === 'timeline') {
    return (
      <div className={`w-full rounded-[18px] p-2.5 flex flex-col justify-between transition-all duration-500 border text-right select-none scale-100 ${themeClass}`}>
        <div className="flex justify-between items-start border-b border-white/10 pb-1.5">
          <div className="flex items-center gap-1">
            <div className="w-6 h-6 rounded-lg bg-amber-400 text-zinc-950 flex flex-col items-center justify-center font-sans scale-90">
              <span className="text-[10px] font-black leading-none">{toArabicNumbers(currentDayDigit)}</span>
              <span className="text-[6px] font-bold leading-none">{currentMonthName}</span>
            </div>
            <div className="text-right">
              <span className="text-[8px] font-black block text-white/90 leading-none">{dayNameArabic}</span>
              <span className="text-[6px] font-bold block text-white/50 mt-0.5">
                {toArabicNumbers(gregorianStr.split(' ').slice(0, 2).join(' '))}
              </span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[6px] font-bold block text-white/50">متبقي للأذان</span>
            <span className="text-[10px] font-extrabold block text-amber-400 tabular-nums leading-none mt-0.5" dir="ltr">
              -{toArabicNumbers(timeRemainingStr.split(':').slice(0, 2).join(':'))}
            </span>
          </div>
        </div>

        <div className="relative py-2.5 my-0.5 flex items-center justify-between">
          <div className="absolute inset-x-1.5 h-[1.5px] bg-white/20 top-1/2 -translate-y-1/2 z-0 rounded-full" />
          <div
            className="absolute end-1.5 h-[1.5px] bg-amber-400 top-1/2 -translate-y-1/2 z-0 rounded-full transition-all duration-1000"
            style={{
              left:
                currentPrayer === 'Fajr'
                  ? '80%'
                  : currentPrayer === 'Dhuhr'
                  ? '60%'
                  : currentPrayer === 'Asr'
                  ? '40%'
                  : currentPrayer === 'Maghrib'
                  ? '20%'
                  : '5%',
            }}
          />

          {(['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const).map((pName, idx) => {
            const isActive = currentPrayer === pName;
            const prayerTime = (prayerTimes as Record<string, string>)[pName] || '٠٠:٠٠';
            const isPast = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].indexOf(currentPrayer) >= idx;

            return (
              <div key={pName} className="flex flex-col items-center relative z-10 scale-90">
                <div
                  className={`w-2.5 h-2.5 rounded-full flex items-center justify-center transition-all ${
                    isActive
                      ? 'bg-amber-400 text-zinc-900 ring-2 ring-white scale-110'
                      : isPast
                      ? 'bg-amber-400/90'
                      : 'bg-[#1b2b3c] border border-white/10'
                  }`}
                />
                <span className={`text-[6.5px] font-bold mt-1 block ${isActive ? 'text-amber-400' : 'text-white/60'}`}>
                  {getArabicName(pName)}
                </span>
                <span className={`text-[7px] font-black tabular-nums mt-0.5 block ${isActive ? 'text-white' : 'text-white/40'}`}>
                  {toArabicNumbers(prayerTime)}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex justify-between items-center border-t border-white/5 pt-1.5 text-[7px] text-white/50 font-bold leading-none">
          <span className="flex items-center gap-0.5">
            <MapPin className="w-2 h-2 shrink-0" />
            <span>{settings.cityName || 'الإسكندرية'}</span>
          </span>
          <span className="flex items-center gap-0.5">
            الشروق {toArabicNumbers((prayerTimes as Record<string, string>).Sunrise || '٠٦:٠٨')} ص
          </span>
        </div>
      </div>
    );
  }

  if (widgetType === 'grid') {
    return (
      <div className={`w-full rounded-[18px] p-2 flex flex-col justify-between transition-all duration-500 border text-right select-none ${themeClass}`}>
        <div className="flex justify-between items-center border-b border-white/10 pb-1.5 text-[7.5px] font-black">
          <span className="text-white">
            {dayNameArabic} • {toArabicNumbers(currentDayDigit)} {currentMonthName}
          </span>
          <span className="text-amber-400 flex items-center gap-0.5">
            <MapPin className="w-2 h-2 shrink-0" />
            <span>{settings.cityName || 'الإسكندرية'}</span>
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1 py-1.5">
          {(['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const).map((pName) => {
            const isActive = currentPrayer === pName;
            const prayerTime = (prayerTimes as Record<string, string>)[pName] || '٠٠:٠٠';

            return (
              <div
                key={pName}
                className={`p-1 rounded-lg border flex flex-col items-center justify-center text-center transition-all scale-95 ${
                  isActive ? 'bg-[#15273b]/95 border-amber-400' : 'bg-white/[0.03] border-white/5'
                }`}
              >
                <span className={`text-[7px] font-black ${isActive ? 'text-amber-400' : 'text-white/70'}`}>
                  {getArabicName(pName)}
                </span>
                <span className={`text-[7px] font-black tabular-nums mt-0.5 ${isActive ? 'text-white' : 'text-white/40'}`}>
                  {toArabicNumbers(prayerTime)}
                </span>
              </div>
            );
          })}
        </div>

        <div className="text-center text-[6px] text-white/40 border-t border-white/5 pt-1 leading-none font-bold">
          مواقيت الصلاة • تطبيق هِمَّتِي
        </div>
      </div>
    );
  }

  return (
    <div className="w-full rounded-[18px] p-3 flex flex-col justify-between transition-all duration-500 bg-gradient-to-tr from-[#029587] via-[#05ab95] to-[#0ea185] text-white shadow-lg relative overflow-hidden select-none border border-teal-400/30 scale-100">
      <div className="absolute -start-2 -bottom-3 opacity-10 pointer-events-none">
        <Landmark className="w-10 h-10" />
      </div>

      <div className="flex justify-between items-center border-b border-white/15 pb-1 text-[7.5px] font-black">
        <span className="flex items-center gap-0.5">
          <MapPin className="w-2 h-2 shrink-0" />
          <span>{settings.cityName || 'الإسكندرية'}</span>
        </span>
        <span className="text-teal-100">
          {toArabicNumbers(currentDayDigit)} {currentMonthName}
        </span>
      </div>

      <div className="py-1.5 text-right space-y-0.5">
        <span className="text-[6px] font-bold text-teal-100/70 block leading-none">الصلاة القادمة</span>
        <h3 className="text-[10px] font-black text-white flex justify-between items-center leading-none">
          <span>صلاة {getArabicName(nextPrayer)}</span>
          <span className="text-[11px] font-black tabular-nums text-amber-300" dir="ltr">
            {toArabicNumbers(timeRemainingStr.split(':').slice(0, 2).join(':'))}
          </span>
        </h3>
      </div>

      <div className="grid grid-cols-5 gap-0.5 text-center bg-black/15 rounded-lg p-0.5 border border-white/5 scale-90">
        {(['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const).map((pName) => {
          const isActive = currentPrayer === pName;
          const prayerTime = (prayerTimes as Record<string, string>)[pName] || '٠٠:٠٠';
          return (
            <div key={pName} className={`p-0.5 rounded transition-all ${isActive ? 'bg-white/20 text-white font-extrabold' : ''}`}>
              <span className="text-[5.5px] block font-bold opacity-80 leading-none">{getArabicName(pName)}</span>
              <span className="text-[6.5px] block font-extrabold tabular-nums mt-0.5 leading-none">
                {toArabicNumbers(prayerTime)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SimulatorTimelineGridTeal;
