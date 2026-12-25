/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Moon, SlidersHorizontal, Check, X } from 'lucide-react';
import { RamadanQadaTracker } from '../../types';
import { toArabicNumbers, HijriDateInfo } from '../../utils/hijri';

interface FastingHeroBannerProps {
  hijriToday: HijriDateInfo;
  totalFastedDays: number;
  sunnahFasted: number;
  qadaFasted: number;
  ramadanQada: RamadanQadaTracker;
  setRamadanQada: React.Dispatch<React.SetStateAction<RamadanQadaTracker>>;
}

export default function FastingHeroBanner({
  hijriToday,
  totalFastedDays,
  sunnahFasted,
  qadaFasted,
  ramadanQada,
  setRamadanQada
}: FastingHeroBannerProps) {
  const daysOwed = ramadanQada?.daysOwed ?? 0;
  const daysCompleted = ramadanQada?.daysCompleted ?? 0;
  const remainingOwed = Math.max(0, daysOwed - daysCompleted);
  const progressPercent = daysOwed > 0 ? Math.min(100, (daysCompleted / daysOwed) * 100) : 0;

  const [isEditingDaysOwed, setIsEditingDaysOwed] = useState(false);
  const [daysInput, setDaysInput] = useState(daysOwed.toString());

  const handleOpenEdit = () => {
    setDaysInput(daysOwed.toString());
    setIsEditingDaysOwed(true);
  };

  const handleSaveDaysOwed = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(daysInput, 10);
    if (!isNaN(parsed) && parsed >= 0 && parsed <= 365) {
      setRamadanQada(prev => ({ ...prev, daysOwed: parsed }));
      setIsEditingDaysOwed(false);
    }
  };

  return (
    <div className="bg-surface-card rounded-[var(--radius-card)] p-4 border border-line shadow-xs relative overflow-hidden">
      <div className="space-y-3.5">
        <div className="flex justify-between items-start gap-3">
          <div className="space-y-1 min-w-0">
            <span className="text-[11px] text-text-muted font-bold block">سجل الصيام المبارك</span>
            <h2 className="text-lg sm:text-xl font-black text-text-primary flex items-center gap-2">
              <div className="w-8 h-8 rounded-[var(--radius-row)] bg-gold/15 text-gold-text flex items-center justify-center shrink-0">
                <Moon className="w-4.5 h-4.5" />
              </div>
              <span>تتبع وقضاء الصيام</span>
            </h2>
          </div>
          <span className="text-xs font-bold text-text-muted whitespace-nowrap pt-1">
            {toArabicNumbers(hijriToday.day)} {hijriToday.monthName} {toArabicNumbers(hijriToday.year)} هـ
          </span>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
          <div className="bg-surface-raised rounded-[var(--radius-row)] p-2.5 border border-line">
            <span className="text-[11px] text-text-muted block font-semibold">إجمالي الأيام</span>
            <span className="text-lg font-black text-gold-text font-mono tabular-nums block mt-0.5">{toArabicNumbers(totalFastedDays)}</span>
          </div>
          <div className="bg-surface-raised rounded-[var(--radius-row)] p-2.5 border border-line">
            <span className="text-[11px] text-text-muted block font-semibold">صيام النوافل</span>
            <span className="text-lg font-black text-gold-text font-mono tabular-nums block mt-0.5">{toArabicNumbers(sunnahFasted)}</span>
          </div>
          <div className="bg-surface-raised rounded-[var(--radius-row)] p-2.5 border border-line">
            <span className="text-[11px] text-text-muted block font-semibold">القضاء المنجز</span>
            <span className="text-lg font-black text-accent-text font-mono tabular-nums block mt-0.5">{toArabicNumbers(qadaFasted)}</span>
          </div>
          <div className="bg-surface-raised rounded-[var(--radius-row)] p-2.5 border border-line">
            <span className="text-[11px] text-text-muted block font-semibold">المتبقي عليّ</span>
            <span className={`text-lg font-black font-mono tabular-nums block mt-0.5 ${remainingOwed > 0 ? 'text-danger' : 'text-accent-text'}`}>
              {toArabicNumbers(remainingOwed)}
            </span>
          </div>
        </div>

        {/* Ramadan Qada Progress Section */}
        <div className="bg-surface-raised rounded-[var(--radius-row)] p-3.5 border border-line space-y-2.5">
          <div className="flex justify-between items-center text-xs">
            <span className="font-extrabold text-text-secondary">تقدم قضاء أيام رمضان الفائتة:</span>
            <span className="font-mono tabular-nums font-black text-gold-text">
              {toArabicNumbers(daysCompleted)} / {toArabicNumbers(daysOwed)} أيام
            </span>
          </div>
          
          <div className="w-full bg-surface-page h-2 rounded-full overflow-hidden border border-line/50">
            <div 
              className="bg-gold h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {!isEditingDaysOwed ? (
            <div className="flex items-center gap-2 pt-0.5 justify-between">
              <span className="text-[11px] text-text-muted">تحتاج لتعديل الأيام المطلوبة منك؟</span>
              <button
                type="button"
                onClick={handleOpenEdit}
                className="min-h-9 px-2 text-xs text-gold-text hover:underline font-bold cursor-pointer flex items-center gap-1 whitespace-nowrap rounded-lg"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                <span>تعديل الأيام المطلوبة</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSaveDaysOwed} className="pt-1 flex items-center gap-2 flex-wrap">
              <label className="text-[11px] text-text-secondary font-bold shrink-0">الأيام المطلوبة:</label>
              <input
                type="number"
                min={0}
                max={365}
                value={daysInput}
                onChange={(e) => setDaysInput(e.target.value)}
                aria-label="عدد أيام القضاء المطلوبة"
                className="w-20 min-h-9 py-1.5 px-2.5 bg-surface-card border border-line rounded-lg text-xs font-mono font-black text-text-primary focus:outline-none focus:ring-1 focus:ring-gold"
              />
              <div className="flex items-center gap-1.5 ms-auto">
                <button
                  type="submit"
                  className="min-h-9 py-1.5 px-3 bg-accent hover:opacity-90 text-white rounded-lg text-xs font-black cursor-pointer flex items-center gap-1 whitespace-nowrap"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>حفظ</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingDaysOwed(false)}
                  className="min-h-9 py-1.5 px-2.5 bg-surface-card hover:bg-surface-page border border-line text-text-muted hover:text-text-primary rounded-lg text-xs font-bold cursor-pointer flex items-center gap-1 whitespace-nowrap"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>إلغاء</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
