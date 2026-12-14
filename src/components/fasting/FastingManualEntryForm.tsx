/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { PlusCircle, AlertTriangle, Info } from 'lucide-react';
import {
  getFastingDayClassification,
  getFastingCautionReason,
} from '../../utils/hijri';
import { getDateFromPrayerDay } from '../../utils/prayerDayBoundary';

interface FastingManualEntryFormProps {
  customDate: string;
  setCustomDate: (date: string) => void;
  todayStr: string;
  hijriOffset: number;
  fastType: 'Ramadan' | 'Sunnah' | 'Qada' | 'Kaffarah' | 'Nazar';
  setFastType: (type: 'Ramadan' | 'Sunnah' | 'Qada' | 'Kaffarah' | 'Nazar') => void;
  note: string;
  setNote: (note: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function FastingManualEntryForm({
  customDate,
  setCustomDate,
  todayStr,
  hijriOffset,
  fastType,
  setFastType,
  note,
  setNote,
  onSubmit
}: FastingManualEntryFormProps) {
  const selectedDateObj = customDate ? getDateFromPrayerDay(customDate) : null;
  const isForbiddenDate =
    selectedDateObj !== null &&
    getFastingDayClassification(selectedDateObj, hijriOffset) === 'forbidden';
  const cautionReason =
    selectedDateObj !== null && !isForbiddenDate
      ? getFastingCautionReason(selectedDateObj, hijriOffset)
      : null;

  return (
    <div className="bg-surface-card rounded-[var(--radius-card)] p-5 border border-line space-y-4 transition-colors duration-300 shadow-xs">
      <h3 className="text-base font-black text-text-primary flex items-center gap-2">
        <PlusCircle className="w-5 h-5 text-accent-text shrink-0" />
        <span>تسجيل يوم صيام سابق</span>
      </h3>

      <form onSubmit={onSubmit} className="space-y-3.5">
        <div>
          <label className="text-[11px] text-text-muted font-bold block mb-1.5">تاريخ الصيام:</label>
          <input 
            type="date"
            value={customDate}
            max={todayStr}
            onChange={(e) => setCustomDate(e.target.value)}
            className="w-full p-3 bg-surface-raised border border-line rounded-[var(--radius-row)] text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-accent"
            required
          />
        </div>

        {isForbiddenDate && (
          <div className="p-3 bg-danger/10 border border-danger/35 rounded-[var(--radius-row)] flex items-center gap-2 text-xs font-bold text-danger">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>التاريخ المختار يصادف يوم عيد أو تشريق لا يجوز صيامه شرعاً.</span>
          </div>
        )}

        {!isForbiddenDate && cautionReason && (
          <div className="p-3 bg-gold/10 border border-gold/30 rounded-[var(--radius-row)] flex items-center gap-2 text-xs font-bold text-gold-text">
            <Info className="w-4 h-4 shrink-0" />
            <span>
              {cautionReason === 'day_of_doubt'
                ? 'التاريخ المختار يوافق يوم الشك (٣٠ شعبان).'
                : 'التاريخ المختار يوم جمعة؛ تأكد من عدم إفراده بالتطوع.'}
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="text-[11px] text-text-muted font-bold block mb-1.5">نوع الصيام:</label>
            <select
              value={fastType}
              onChange={(e) => setFastType(e.target.value as 'Ramadan' | 'Sunnah' | 'Qada' | 'Kaffarah' | 'Nazar')}
              className="w-full p-3 bg-surface-raised border border-line rounded-[var(--radius-row)] text-xs text-text-primary focus:outline-none focus:ring-1 focus:ring-accent cursor-pointer"
            >
              <option value="Sunnah" className="bg-surface-card text-text-primary">سنة / تطوع</option>
              <option value="Qada" className="bg-surface-card text-text-primary">قضاء رمضان</option>
              <option value="Ramadan" className="bg-surface-card text-text-primary">رمضان الفريضة</option>
              <option value="Kaffarah" className="bg-surface-card text-text-primary">كفارة</option>
              <option value="Nazar" className="bg-surface-card text-text-primary">نذر</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] text-text-muted font-bold block mb-1.5">ملاحظة / سبب الصوم:</label>
            <input 
              type="text"
              placeholder="أيام البيض، كفارة يمين..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full p-3 bg-surface-raised border border-line rounded-[var(--radius-row)] text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isForbiddenDate}
          className="w-full py-3 min-h-[44px] bg-accent hover:opacity-90 disabled:opacity-45 disabled:cursor-not-allowed text-white rounded-[var(--radius-row)] text-xs sm:text-sm font-black shadow-xs cursor-pointer transition-all active:scale-98"
        >
          حفظ يوم الصيام في السجل المبارك
        </button>
      </form>
    </div>
  );
}
