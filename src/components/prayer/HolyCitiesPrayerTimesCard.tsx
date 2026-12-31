/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Compass, MapPin } from 'lucide-react';
import { PrayerName } from '../../types';
import { calculatePrayerTimes, getArabicPrayerName } from '../../utils/prayerCalc';
import { toArabicNumbers } from '../../utils/hijri';
import { getExactCountdown } from './prayerUtils';

export interface HolyCitiesPrayerTimesCardProps {
  activeTargetDate: Date;
  currentTime: Date;
  calcMethod: string;
  madhab: 'standard' | 'hanafi';
}

const HOLY_CITIES = [
  { id: 'makkah', arabicName: 'مكة المكرمة', country: 'السعودية', lat: 21.4225, lng: 39.8262, desc: 'المسجد الحرام، كعبة المسلمين' },
  { id: 'medina', arabicName: 'المدينة المنورة', country: 'السعودية', lat: 24.4673, lng: 39.6112, desc: 'المسجد النبوي الشريف' },
  { id: 'quds', arabicName: 'القدس الشريف', country: 'فلسطين', lat: 31.7683, lng: 35.2137, desc: 'المسجد الأقصى المبارك' },
  { id: 'cairo', arabicName: 'القاهرة', country: 'مصر', lat: 30.0444, lng: 31.2357, desc: 'جامع الأزهر الشريف' },
];

export const HolyCitiesPrayerTimesCard: React.FC<HolyCitiesPrayerTimesCardProps> = ({
  activeTargetDate,
  currentTime,
  calcMethod,
  madhab,
}) => {
  return (
    <div className="bg-surface-card rounded-[var(--radius-card)] border border-line shadow-xs p-4 transition-all duration-300 space-y-3.5">
      <div className="flex items-center gap-2.5 border-b border-line pb-3">
        <div className="w-9 h-9 rounded-[var(--radius-row)] bg-accent/15 text-accent-text flex items-center justify-center shrink-0">
          <Compass className="w-4.5 h-4.5" />
        </div>
        <div className="text-right">
          <h4 className="text-sm font-black text-text-primary">مواقيت الحرمين الشريفين والمسجد الأقصى</h4>
          <p className="text-[11px] text-text-muted font-extrabold">مواقيت الصلاة والعد التنازلي المباشر لأقدس بقاع الأرض</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {HOLY_CITIES.map((city) => {
          const cityTimes = calculatePrayerTimes(
            activeTargetDate,
            city.lat,
            city.lng,
            3, // UTC+3 as default approximation for these holy areas
            calcMethod,
            madhab,
            {}
          );
          const countdownInfo = getExactCountdown(cityTimes, currentTime);

          return (
            <div key={city.id} className="bg-surface-raised rounded-[var(--radius-row)] p-3 border border-line space-y-2.5 text-right">
              <div className="flex justify-between items-start gap-2">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <MapPin className="w-3.5 h-3.5 text-accent-text shrink-0" />
                    <span className="text-xs font-black text-text-primary">{city.arabicName}</span>
                    <span className="text-[11px] bg-accent/15 text-accent-text py-0.5 px-1.5 rounded-md font-bold whitespace-nowrap">{city.country}</span>
                  </div>
                  <p className="text-[11px] text-text-muted font-medium leading-snug">{city.desc}</p>
                </div>
                <div className="text-start leading-tight shrink-0">
                  <span className="text-[11px] text-text-muted font-bold block">القادم: {countdownInfo.arabicNextName}</span>
                  <span className="text-[11px] font-black text-accent-text font-mono tracking-wider">+ {toArabicNumbers(countdownInfo.countdownStr)}</span>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-1 pt-2 border-t border-line text-center">
                {[
                  { key: 'Fajr', label: 'الفجر' },
                  { key: 'Dhuhr', label: getArabicPrayerName('Dhuhr', currentTime) },
                  { key: 'Asr', label: 'العصر' },
                  { key: 'Maghrib', label: 'المغرب' },
                  { key: 'Isha', label: 'العشاء' }
                ].map((p) => (
                  <div key={p.key} className="bg-surface-card rounded-lg py-1 border border-line">
                    <span className="text-[11px] text-text-muted block font-bold">{p.label}</span>
                    <span className="text-[11px] text-text-primary font-mono font-black">{toArabicNumbers(cityTimes[p.key as PrayerName] || '')}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HolyCitiesPrayerTimesCard;
