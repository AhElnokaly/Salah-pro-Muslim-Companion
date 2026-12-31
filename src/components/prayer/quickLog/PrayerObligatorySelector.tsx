import React from 'react';
import { CheckCircle2, Clock3, RotateCcw, Flower2 } from 'lucide-react';
import { PrayerStatus } from '../../../types';

interface PrayerObligatorySelectorProps {
  status: PrayerStatus;
  gender?: 'male' | 'female';
  onSelectStatus: (status: PrayerStatus) => void;
}

export const PrayerObligatorySelector: React.FC<PrayerObligatorySelectorProps> = ({
  status,
  gender,
  onSelectStatus,
}) => {
  return (
    <div className="space-y-2.5">
      <span className="text-xs font-extrabold text-text-muted block">
        الفريضة المكتوبة
      </span>
      <div className={`grid ${gender === 'female' ? 'grid-cols-4 gap-1.5' : 'grid-cols-3 gap-2'}`}>
        {/* option A: In Time / Mosque */}
        <button
          type="button"
          onClick={() => onSelectStatus('A')}
          className={`min-h-14 p-2 sm:p-3 rounded-[var(--radius-row)] border text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
            status === 'A'
              ? 'bg-accent/12 border-accent text-accent-text font-black'
              : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
          }`}
          aria-label={gender === 'female' ? 'تسجيل الفريضة: حاضر في وقتها' : 'تسجيل الفريضة: صليتها في الجامع'}
          aria-pressed={status === 'A'}
        >
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span className="text-[10px] sm:text-[11px] leading-tight">
            {gender === 'female' ? 'حاضر' : 'صليتها في الجامع'}
          </span>
        </button>

        {/* option B: Late / Alone */}
        <button
          type="button"
          onClick={() => onSelectStatus('B')}
          className={`min-h-14 p-2 sm:p-3 rounded-[var(--radius-row)] border text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
            status === 'B'
              ? 'bg-gold/12 border-gold text-gold-text font-black'
              : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
          }`}
          aria-label={gender === 'female' ? 'تسجيل الفريضة: صليتها متأخر' : 'تسجيل الفريضة: صليتها لوحدي'}
          aria-pressed={status === 'B'}
        >
          <Clock3 className="w-5 h-5 shrink-0" />
          <span className="text-[10px] sm:text-[11px] leading-tight">
            {gender === 'female' ? 'صليتها متأخر' : 'صليتها لوحدي'}
          </span>
        </button>

        {/* option D: Missed/Qada */}
        <button
          type="button"
          onClick={() => onSelectStatus('D')}
          className={`min-h-14 p-2 sm:p-3 rounded-[var(--radius-row)] border text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
            status === 'D'
              ? 'bg-danger/12 border-danger text-danger font-black'
              : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
          }`}
          aria-label={gender === 'female' ? 'تسجيل الفريضة: قضاء في الذمة' : 'تسجيل الفريضة: فاتتني'}
          aria-pressed={status === 'D'}
        >
          <RotateCcw className="w-5 h-5 shrink-0" />
          <span className="text-[10px] sm:text-[11px] leading-tight">
            {gender === 'female' ? 'قضاء' : 'فاتتني'}
          </span>
        </button>

        {/* option E: Excused (Only visible if female) */}
        {gender === 'female' && (
          <button
            type="button"
            onClick={() => onSelectStatus('E')}
            className={`min-h-14 p-3 rounded-[var(--radius-row)] border text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
              status === 'E'
                ? 'bg-info/12 border-info text-info font-black'
                : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
            }`}
            aria-label="تسجيل الفريضة: عذر شرعي"
            aria-pressed={status === 'E'}
          >
            <Flower2 className="w-5 h-5 shrink-0" />
            <span className="text-[11px] leading-none whitespace-nowrap">عذر شرعي</span>
          </button>
        )}
      </div>
    </div>
  );
};
