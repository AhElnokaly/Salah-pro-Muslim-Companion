import React from 'react';
import { Sparkles, MoonStar, Star } from 'lucide-react';
import { PrayerName } from '../../../types';
import { toArabicNumbers } from '../../../utils/hijri';

interface PrayerNightPrayersSectionProps {
  currentWitrRakahs: number;
  currentQiyamRakahs: number;
  onUpdateNafilah: (nafilahName: PrayerName, rakahs: number) => void;
  onExpandNightPrayers: () => void;
}

export const PrayerNightPrayersSection: React.FC<PrayerNightPrayersSectionProps> = ({
  currentWitrRakahs,
  currentQiyamRakahs,
  onUpdateNafilah,
  onExpandNightPrayers,
}) => {
  return (
    <div className="space-y-2.5 pt-2 border-t border-line">
      <div className="flex items-center justify-between">
        <span className="text-xs font-extrabold text-text-muted">
          الصلوات الليلية المصاحبة
        </span>
        <button
          type="button"
          onClick={onExpandNightPrayers}
          className="text-xs font-bold text-gold-text hover:underline flex items-center gap-1 cursor-pointer"
          aria-label="توسيع نافذة صلوات الليل والوتر والتهجد"
        >
          <span>توسيع نافذة صلاة الليل</span>
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
        </button>
      </div>

      <div className="space-y-2">
        {/* Quick Witr Row */}
        <div className="flex items-center justify-between p-2.5 bg-gold/8 border border-gold/20 rounded-[var(--radius-row)] gap-2">
          <div>
            <span className="text-xs font-bold text-text-primary flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-gold-text shrink-0" />
              <span>الشفع والوتر</span>
            </span>
            <p className="text-[11px] text-gold-text font-semibold mt-0.5 tabular-nums">
              {currentWitrRakahs > 0 ? `تمت صلاة ${toArabicNumbers(currentWitrRakahs)} ركعة` : '١ أو ٣ ركعات'}
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {[1, 3].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onUpdateNafilah('Witr', currentWitrRakahs === r ? 0 : r)}
                aria-label={`تسجيل صلاة الوتر ${r} ${r === 1 ? 'ركعة' : 'ركعات'}`}
                aria-pressed={currentWitrRakahs === r}
                className={`min-h-8 px-2.5 py-1 text-[11px] font-black rounded-lg border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  currentWitrRakahs === r
                    ? 'bg-gold text-white border-gold'
                    : 'bg-surface-card border-line text-text-secondary hover:text-text-primary'
                }`}
              >
                {toArabicNumbers(r)} {r === 1 ? 'ركعة' : 'ركعات'}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Qiyam Row */}
        <div className="flex items-center justify-between p-2.5 bg-info/8 border border-info/20 rounded-[var(--radius-row)] gap-2">
          <div>
            <span className="text-xs font-bold text-text-primary flex items-center gap-1.5">
              <MoonStar className="w-3.5 h-3.5 text-info shrink-0" />
              <span>قيام الليل والتهجد</span>
            </span>
            <p className="text-[11px] text-info font-semibold mt-0.5 tabular-nums">
              {currentQiyamRakahs > 0 ? `تمت صلاة ${toArabicNumbers(currentQiyamRakahs)} ركعة` : '٢، ٤، ٨ ركعات'}
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {[2, 4, 8].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onUpdateNafilah('Qiyam', currentQiyamRakahs === r ? 0 : r)}
                aria-label={`تسجيل قيام الليل ${r} ركعات`}
                aria-pressed={currentQiyamRakahs === r}
                className={`min-h-8 px-2 py-1 text-[11px] font-black rounded-lg border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  currentQiyamRakahs === r
                    ? 'bg-accent text-white border-accent'
                    : 'bg-surface-card border-line text-text-secondary hover:text-text-primary'
                }`}
              >
                {toArabicNumbers(r)} ركعات
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
