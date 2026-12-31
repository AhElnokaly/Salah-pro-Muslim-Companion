/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Clock, Minus, Plus } from 'lucide-react';
import { AppSettings, PrayerLog, PrayerName, PrayerStatus } from '../../types';
import { getArabicPrayerName } from '../../utils/prayerCalc';
import { toArabicNumbers } from '../../utils/hijri';

export interface DailyPrayerCardProps {
  prayer: PrayerName;
  targetTimestamp: number;
  log?: PrayerLog;
  timeStr: string;
  settings: AppSettings;
  handleLogPrayerStatus: (prayer: PrayerName, status: PrayerStatus) => void;
  handleUpdateSunnah: (prayer: PrayerName, type: 'before' | 'after', amount: number) => void;
  getStatusBtnClass: (prayer: PrayerName, status: PrayerStatus) => string;
}

export const DailyPrayerCard: React.FC<DailyPrayerCardProps> = ({
  prayer,
  targetTimestamp,
  log = { status: 'not_yet' as PrayerStatus, sunnahBefore: 0, sunnahAfter: 0 },
  timeStr,
  settings,
  handleLogPrayerStatus,
  handleUpdateSunnah,
  getStatusBtnClass,
}) => {
  const isFajr = prayer === 'Fajr';
  const hasSunnahBefore = isFajr || prayer === 'Dhuhr';
  const hasSunnahAfter = prayer === 'Dhuhr' || prayer === 'Maghrib' || prayer === 'Isha';
  const sunnahBeforeMax = prayer === 'Dhuhr' ? 4 : 2;
  const sunnahAfterMax = 2;

  const currentSunnahBefore = Math.min(log.sunnahBefore || 0, sunnahBeforeMax);
  const currentSunnahAfter = Math.min(log.sunnahAfter || 0, sunnahAfterMax);

  return (
    <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line transition-colors duration-300 shadow-xs space-y-4">
      <div className="flex justify-between items-center gap-2">
        <h4 className="text-sm font-black text-text-primary">
          صلاة {getArabicPrayerName(prayer, targetTimestamp)}
        </h4>
        <div className="flex items-center gap-1.5 text-[11px] font-mono text-text-muted font-bold bg-surface-raised border border-line py-1 px-2.5 rounded-[var(--radius-row)] shrink-0">
          <Clock className="w-3.5 h-3.5 text-text-muted shrink-0" />
          <span>{toArabicNumbers(timeStr)}</span>
        </div>
      </div>

      {/* Fard Status */}
      <div className="space-y-2">
        <span className="text-[11px] text-text-muted font-extrabold block">حالة الفريضة:</span>
        <div className={`grid ${settings.gender === 'female' ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'} gap-1.5 sm:gap-2`}>
          <button
            type="button"
            onClick={() => handleLogPrayerStatus(prayer, 'A')}
            className={`py-2 px-1.5 sm:px-2 min-h-[40px] text-center text-[10px] sm:text-[11px] leading-tight font-black rounded-[var(--radius-row)] border cursor-pointer transition-all ${getStatusBtnClass(prayer, 'A')}`}
          >
            {settings.gender === 'female' ? 'حاضر' : 'صليتها في الجامع'}
          </button>
          <button
            type="button"
            onClick={() => handleLogPrayerStatus(prayer, 'B')}
            className={`py-2 px-1.5 sm:px-2 min-h-[40px] text-center text-[10px] sm:text-[11px] leading-tight font-black rounded-[var(--radius-row)] border cursor-pointer transition-all ${getStatusBtnClass(prayer, 'B')}`}
          >
            {settings.gender === 'female' ? 'صليتها متأخر' : 'صليتها لوحدي'}
          </button>
          <button
            type="button"
            onClick={() => handleLogPrayerStatus(prayer, 'D')}
            className={`py-2 px-1.5 sm:px-2 min-h-[40px] text-center text-[10px] sm:text-[11px] leading-tight font-black rounded-[var(--radius-row)] border cursor-pointer transition-all ${getStatusBtnClass(prayer, 'D')}`}
          >
            {settings.gender === 'female' ? 'قضاء' : 'فاتتني'}
          </button>
          {settings.gender === 'female' && (
            <button
              type="button"
              onClick={() => handleLogPrayerStatus(prayer, 'E')}
              className={`py-2 px-1.5 sm:px-2 min-h-[40px] text-center text-[10px] sm:text-[11px] leading-tight font-black rounded-[var(--radius-row)] border cursor-pointer transition-all ${getStatusBtnClass(prayer, 'E')}`}
            >
              عذر شرعي
            </button>
          )}
        </div>
      </div>

      {/* Sunnah Rowatib */}
      {(hasSunnahBefore || hasSunnahAfter) && (
        <div className="pt-3 border-t border-line space-y-2.5">
          <span className="text-[11px] text-text-muted font-extrabold block">
            {isFajr ? 'السنن التابعة:' : 'السنن والرواتب التابعة:'}
          </span>
          
          <div className="flex flex-col gap-2">
            {/* Sunnah Before */}
            {hasSunnahBefore && (
              <div className="flex justify-between items-center bg-surface-raised p-2.5 rounded-[var(--radius-row)] border border-line gap-2">
                <span className="text-xs font-bold text-text-secondary">
                  {isFajr ? 'سنة قبلية (ركعتان)' : 'سنة قبلية (٤ ركعات)'}
                </span>
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleUpdateSunnah(prayer, 'before', -2)}
                    disabled={currentSunnahBefore <= 0}
                    aria-label="إنقاص السنة القبلية ركعتين"
                    className="w-8 h-8 bg-surface-card hover:bg-surface-page rounded-lg border border-line cursor-pointer disabled:opacity-40 flex items-center justify-center transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5 text-text-secondary" />
                  </button>
                  <span className="text-xs font-extrabold text-text-primary font-mono min-w-12 text-center whitespace-nowrap">
                    {toArabicNumbers(currentSunnahBefore)} / {toArabicNumbers(sunnahBeforeMax)} ركعات
                  </span>
                  <button
                    type="button"
                    onClick={() => handleUpdateSunnah(prayer, 'before', 2)}
                    disabled={currentSunnahBefore >= sunnahBeforeMax}
                    aria-label="إضافة ركعتين للسنة القبلية"
                    className="w-8 h-8 bg-accent hover:opacity-90 text-white rounded-lg cursor-pointer disabled:opacity-40 flex items-center justify-center transition-opacity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Sunnah After */}
            {hasSunnahAfter && (
              <div className="flex justify-between items-center bg-surface-raised p-2.5 rounded-[var(--radius-row)] border border-line gap-2">
                <span className="text-xs font-bold text-text-secondary">سنة بعدية</span>
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleUpdateSunnah(prayer, 'after', -2)}
                    disabled={currentSunnahAfter <= 0}
                    aria-label="إنقاص السنة البعدية ركعتين"
                    className="w-8 h-8 bg-surface-card hover:bg-surface-page rounded-lg border border-line cursor-pointer disabled:opacity-40 flex items-center justify-center transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5 text-text-secondary" />
                  </button>
                  <span className="text-xs font-extrabold text-text-primary font-mono min-w-12 text-center whitespace-nowrap">
                    {toArabicNumbers(currentSunnahAfter)} ركعات
                  </span>
                  <button
                    type="button"
                    onClick={() => handleUpdateSunnah(prayer, 'after', 2)}
                    disabled={currentSunnahAfter >= sunnahAfterMax}
                    aria-label="إضافة ركعتين للسنة البعدية"
                    className="w-8 h-8 bg-accent hover:opacity-90 text-white rounded-lg cursor-pointer disabled:opacity-40 flex items-center justify-center transition-opacity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DailyPrayerCard;
