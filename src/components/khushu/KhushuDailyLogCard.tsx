/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Flame, Star, CheckCircle2 } from 'lucide-react';
import { toArabicNumbers } from '../../utils/hijri';

interface KhushuDailyLogCardProps {
  qiyamDaysCount: number;
  qiyamRakahs: number;
  setQiyamRakahs: (r: number) => void;
  witrRakahs: number;
  setWitrRakahs: (r: number) => void;
  khushuRating: number;
  setKhushuRating: (rating: number) => void;
  surahsRead: string;
  setSurahsRead: (surahs: string) => void;
  personalNotes: string;
  setPersonalNotes: (notes: string) => void;
  onSaveQiyam: (qiyam: number, witr: number) => void;
}

export const KhushuDailyLogCard: React.FC<KhushuDailyLogCardProps> = ({
  qiyamDaysCount,
  qiyamRakahs,
  setQiyamRakahs,
  witrRakahs,
  setWitrRakahs,
  khushuRating,
  setKhushuRating,
  surahsRead,
  setSurahsRead,
  personalNotes,
  setPersonalNotes,
  onSaveQiyam,
}) => {
  return (
    <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-[var(--radius-row)] bg-gold/10 text-gold-text border border-gold/25 flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-black text-text-primary">
              تسجيل صلاة القيام والتهجد لليوم
            </h3>
            <p className="text-[11px] text-text-muted font-semibold">
              وثق ركعاتك، مستوى الخشوع، والآيات التي تلوتها في خلوة الليل
            </p>
          </div>
        </div>

        <span className="text-xs text-gold-text font-black tabular-nums whitespace-nowrap shrink-0">
          {toArabicNumbers(qiyamDaysCount)} ليلة في الشهر
        </span>
      </div>

      {/* Qiyam & Witr Rakahs Counter Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-2.5">
          <div className="flex justify-between items-center">
            <span className="text-xs font-black text-text-primary">
              عدد ركعات القيام والتهجد
            </span>
            <span className="text-xs font-black text-info tabular-nums">
              {toArabicNumbers(qiyamRakahs)} ركعة
            </span>
          </div>

          <div className="grid grid-cols-5 gap-1.5 pt-1">
            {[2, 4, 6, 8, 10].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setQiyamRakahs(r)}
                className={`min-h-10 py-1.5 text-xs font-black rounded-[var(--radius-row)] border transition-colors cursor-pointer tabular-nums ${
                  qiyamRakahs === r
                    ? 'bg-info text-white border-info'
                    : 'bg-surface-card text-text-secondary border-line hover:text-text-primary'
                }`}
              >
                {toArabicNumbers(r)}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-2.5">
          <div className="flex justify-between items-center">
            <span className="text-xs font-black text-text-primary">صلاة الشفع والوتر</span>
            <span className="text-xs font-black text-gold-text tabular-nums">
              {toArabicNumbers(witrRakahs)} ركعات
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 pt-1">
            {[1, 3, 5].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setWitrRakahs(r)}
                className={`min-h-10 py-1.5 text-xs font-black rounded-[var(--radius-row)] border transition-colors cursor-pointer tabular-nums ${
                  witrRakahs === r
                    ? 'bg-gold text-white border-gold'
                    : 'bg-surface-card text-text-secondary border-line hover:text-text-primary'
                }`}
              >
                {toArabicNumbers(r)} {r === 1 ? 'وتر' : 'ركعات'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Khushu Rating Stars Selector */}
      <div className="p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-xs font-black text-text-primary flex items-center gap-1.5">
            <Star className="w-4 h-4 text-gold fill-gold shrink-0" />
            <span>تقييم الخشوع وحضور القلب في الصلاة</span>
          </span>
          <span className="text-xs font-extrabold text-gold-text tabular-nums">
            {toArabicNumbers(khushuRating)} / ٥
          </span>
        </div>

        <div className="flex items-center justify-center gap-2 py-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setKhushuRating(star)}
              aria-label={`تقييم مستوى الخشوع ${star} من 5 نجوم`}
              className="min-h-11 min-w-11 p-2 rounded-[var(--radius-row)] hover:bg-surface-card transition-transform hover:scale-110 cursor-pointer flex items-center justify-center"
              title={`مستوى خشوع ${toArabicNumbers(star)}`}
            >
              <Star
                className={`w-6 h-6 ${
                  star <= khushuRating ? 'fill-gold text-gold' : 'text-text-muted'
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Surahs & Notes Input */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-[11px] text-text-secondary font-black block">
            السور والآيات التي تلوتها
          </label>
          <input
            type="text"
            value={surahsRead}
            onChange={(e) => setSurahsRead(e.target.value)}
            placeholder="مثال: سورة البقرة، يٰس، الملك..."
            className="w-full min-h-11 bg-surface-raised border border-line rounded-[var(--radius-row)] py-2 px-3 text-xs font-bold text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] text-text-secondary font-black block">
            خواطر ومناجاة خلوة الليل
          </label>
          <input
            type="text"
            value={personalNotes}
            onChange={(e) => setPersonalNotes(e.target.value)}
            placeholder="دعوات خاصة، استغفار، شكر..."
            className="w-full min-h-11 bg-surface-raised border border-line rounded-[var(--radius-row)] py-2 px-3 text-xs font-bold text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
      </div>

      {/* Save Button */}
      <button
        type="button"
        onClick={() => onSaveQiyam(qiyamRakahs, witrRakahs)}
        className="w-full min-h-11 py-3 px-4 bg-accent hover:bg-accent/90 text-white font-black text-xs rounded-[var(--radius-row)] transition-colors cursor-pointer flex items-center justify-center gap-2"
      >
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>حفظ سجل القيام والخشوع لليوم</span>
      </button>
    </div>
  );
};
