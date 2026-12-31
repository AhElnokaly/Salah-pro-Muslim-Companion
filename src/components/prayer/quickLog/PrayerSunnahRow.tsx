import React from 'react';
import { toArabicNumbers } from '../../../utils/hijri';

interface PrayerSunnahRowProps {
  label: string;
  prayerDisplayName: string;
  type: 'before' | 'after';
  currentRakahs: number;
  maxRakahs: number;
  onUpdateRakahs: (type: 'before' | 'after', delta: number) => void;
  onToggleComplete: (type: 'before' | 'after', targetAmount: number) => void;
}

export const PrayerSunnahRow: React.FC<PrayerSunnahRowProps> = ({
  label,
  prayerDisplayName,
  type,
  currentRakahs,
  maxRakahs,
  onUpdateRakahs,
  onToggleComplete,
}) => {
  const isComplete = currentRakahs >= maxRakahs;
  const isZero = currentRakahs <= 0;

  return (
    <div className="flex items-center justify-between p-3 bg-gold/8 border border-gold/20 rounded-[var(--radius-row)] transition-colors">
      <div>
        <span className="text-xs font-bold text-text-primary block">
          {label} ({toArabicNumbers(maxRakahs)} ركعات)
        </span>
        <p className="text-[11px] text-gold-text font-semibold mt-0.5 tabular-nums">
          {isComplete
            ? `اكتملت ${label}`
            : currentRakahs > 0
              ? `تمت صلاة ${toArabicNumbers(currentRakahs)} ركعات`
              : 'لم تصلَّ بعد'}
        </p>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={isZero}
          onClick={() => onUpdateRakahs(type, -2)}
          className={`w-8 h-8 bg-surface-card border border-line text-text-secondary rounded-lg flex items-center justify-center font-black text-sm transition-colors ${
            isZero
              ? 'opacity-35 cursor-not-allowed'
              : 'cursor-pointer hover:text-text-primary'
          }`}
          aria-label={`إنقاص ركعتين من ${label} لصلاة ${prayerDisplayName}`}
        >
          -
        </button>

        <span
          className="w-8 text-center font-black text-text-primary text-xs font-mono tabular-nums"
          aria-label={`عدد الركعات المسجلة: ${currentRakahs}`}
        >
          {toArabicNumbers(currentRakahs)}
        </span>

        <button
          type="button"
          disabled={isComplete}
          onClick={() => {
            if (!isComplete) {
              const delta = Math.min(2, maxRakahs - currentRakahs);
              if (delta > 0) onUpdateRakahs(type, delta);
            }
          }}
          className={`w-8 h-8 bg-surface-card border border-line text-text-secondary rounded-lg flex items-center justify-center font-black text-sm transition-colors ${
            isComplete
              ? 'opacity-35 cursor-not-allowed'
              : 'cursor-pointer hover:text-text-primary'
          }`}
          aria-label={`زيادة ركعتين في ${label} لصلاة ${prayerDisplayName}`}
        >
          +
        </button>

        <button
          type="button"
          onClick={() => onToggleComplete(type, isComplete ? 0 : maxRakahs)}
          className={`min-h-8 px-2.5 py-1 text-[11px] font-black rounded-lg cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
            isComplete
              ? 'bg-accent/20 text-accent-text'
              : 'bg-gold/15 hover:bg-gold/25 text-gold-text'
          }`}
          aria-label={isComplete ? `تراجع عن تسجيل ${label}` : `تسجيل ${label} كاملة`}
        >
          {isComplete ? 'تراجع' : 'كاملة'}
        </button>
      </div>
    </div>
  );
};
