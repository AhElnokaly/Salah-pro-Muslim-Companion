import React from 'react';
import { ClockFace } from '../../types';
import { toArabicNumbers } from '../../utils/hijri';
import { CardAnalogClock } from '../dashboard/CardAnalogClock';

interface PrayerAnalogClockProps {
  currentTime: Date;
  clockFace: ClockFace;
  setClockFace: (face: ClockFace) => void;
}

const PRAYER_CLOCK_FACES: Array<{ id: ClockFace; label: string }> = [
  { id: 'classic', label: 'كلاسيك' },
  { id: 'islamic', label: 'إسلامي' },
  { id: 'minimal', label: 'بسيط' },
  { id: 'salatuk', label: 'صلاتك' },
  { id: 'cyber', label: 'سايبر' },
];

export const PrayerAnalogClock: React.FC<PrayerAnalogClockProps> = ({
  currentTime,
  clockFace,
  setClockFace,
}) => {
  const dayNameArabic = currentTime.toLocaleDateString('ar-EG', { weekday: 'long' });
  const normalizedFace: ClockFace = clockFace === 'hybrid' ? 'salatuk' : clockFace;

  return (
    <div className="flex flex-col items-center space-y-3 w-full">
      {/* Shared SSOT Horological Analog Clock */}
      <div className="relative py-1 flex justify-center">
        <CardAnalogClock
          clockFace={normalizedFace}
          now={currentTime}
          dayNameArabic={dayNameArabic}
          toArabicNumbers={toArabicNumbers}
          sizeClass="w-32 h-32 sm:w-36 sm:h-36"
        />
      </div>

      {/* Unified 5-Face Selector */}
      <div className="space-y-1.5 w-full">
        <span className="text-[11px] text-text-muted font-black text-right block">
          شكل وجه الساعة:
        </span>
        <div className="grid grid-cols-5 gap-1 w-full">
          {PRAYER_CLOCK_FACES.map((face) => {
            const isActive = normalizedFace === face.id;
            return (
              <button
                key={face.id}
                type="button"
                onClick={() => setClockFace(face.id)}
                className={`py-1.5 px-1 min-h-9 text-[11px] font-black rounded-lg transition-all border cursor-pointer text-center truncate ${
                  isActive
                    ? 'bg-accent border-accent text-white shadow-xs'
                    : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
                }`}
              >
                {face.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
