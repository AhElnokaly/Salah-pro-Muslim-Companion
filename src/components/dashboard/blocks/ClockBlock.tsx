import React from 'react';
import { Clock, Moon, VolumeX } from 'lucide-react';
import { CardBlockSize, CardBlockAccent } from '../../../types';

export interface ClockBlockKhushuStatus {
  isActive: boolean;
  remainingTimeText: string;
  isInIqamaWindow: boolean;
  onOpenSheet: () => void;
}

interface ClockBlockProps {
  size?: CardBlockSize;
  accent?: CardBlockAccent;
  showAnalogClock: boolean;
  setShowAnalogClock: (show: boolean) => void;
  renderCardAnalogClock: () => React.ReactNode;
  now: Date;
  toArabicNumbers: (str: string | number) => string;
  clockFace: 'classic' | 'islamic' | 'minimal' | 'cyber' | 'salatuk';
  setClockFace: (face: 'classic' | 'islamic' | 'minimal' | 'cyber' | 'salatuk') => void;
  khushuStatus?: ClockBlockKhushuStatus;
}

const ClockBlock: React.FC<ClockBlockProps> = React.memo(({
  size = 'large',
  showAnalogClock,
  setShowAnalogClock,
  renderCardAnalogClock,
  now,
  toArabicNumbers,
  clockFace,
  setClockFace,
  khushuStatus,
}) => {
  let hrs = now.getHours();
  const mins = now.getMinutes().toString().padStart(2, '0');
  hrs = hrs % 12 || 12;
  const periodStr = now.getHours() >= 12 ? 'م' : 'ص';

  const digitalTextSize = {
    compact: 'text-4xl sm:text-5xl',
    normal: 'text-5xl sm:text-6xl',
    large: 'text-5xl sm:text-6xl'
  }[size];

  const renderKhushuButton = () => {
    if (!khushuStatus) return null;
    const { isActive, remainingTimeText, isInIqamaWindow, onOpenSheet } = khushuStatus;
    return (
      <button
        type="button"
        onClick={onOpenSheet}
        className={`absolute start-1 top-1/2 -translate-y-1/2 px-2 py-1 rounded-full border text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer shrink-0 ${
          isActive
            ? 'bg-black/35 hover:bg-black/45 border-accent/50 text-white'
            : isInIqamaWindow
            ? 'bg-black/35 hover:bg-black/45 border-gold/50 text-gold'
            : 'bg-black/25 hover:bg-black/35 border-white/10 text-white/90 hover:text-white'
        }`}
        title={isActive ? 'وضع الخشوع نشط — عرض التفاصيل أو الاستعادة' : 'تفعيل وإعدادات وضع الخشوع'}
        aria-label={isActive ? `وضع الخشوع نشط، المتبقي ${remainingTimeText}` : 'وضع الخشوع وكتم الهاتف أثناء الصلاة'}
      >
        <span
          aria-hidden="true"
          data-touch-target="true"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 min-h-11 min-w-11 w-full"
        />
        {isActive ? (
          <>
            <VolumeX className="w-3 h-3 text-accent shrink-0" aria-hidden="true" />
            <span className="tabular-nums leading-none">{remainingTimeText}</span>
          </>
        ) : (
          <>
            <Moon className="w-3 h-3 text-gold shrink-0" aria-hidden="true" />
            <span className="leading-none">{isInIqamaWindow ? 'كتم' : 'خشوع'}</span>
          </>
        )}
      </button>
    );
  };

  return (
    <div className="flex flex-col items-center justify-center text-center w-full h-32 sm:h-36 my-0">
      {showAnalogClock ? (
        <div className="flex flex-col items-center justify-center w-full h-full gap-1">
          <div className="relative h-24 w-full flex items-center justify-center">
            {renderKhushuButton()}
            <div className="scale-75 origin-center shrink-0">
              {renderCardAnalogClock()}
            </div>
            <button
              type="button"
              onClick={() => setShowAnalogClock(false)}
              className="absolute end-1 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/25 hover:bg-black/35 border border-white/10 text-white/90 hover:text-white transition-colors cursor-pointer shrink-0"
              title="التبديل إلى عرض الساعة الرقمية"
              aria-label="التبديل إلى عرض الساعة الرقمية"
            >
              <span
                aria-hidden="true"
                data-touch-target="true"
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 min-h-11 min-w-11"
              />
              <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center justify-center gap-1 z-10 w-full">
            <div className="flex items-center justify-center gap-0.5 bg-black/25 p-0.5 rounded-xl border border-white/10">
              {(['classic', 'islamic', 'minimal', 'cyber', 'salatuk'] as const).map(face => (
                <button
                  key={face}
                  type="button"
                  onClick={() => setClockFace(face)}
                  className={`relative px-1.5 py-0.5 rounded-lg text-xs whitespace-nowrap cursor-pointer transition-colors leading-tight ${
                    clockFace === face
                      ? 'bg-gold text-text-primary dark:text-surface-page font-semibold'
                      : 'text-white/90 hover:text-white hover:bg-black/35 font-medium'
                  }`}
                  aria-label={`تغيير نمط الساعة إلى ${face === 'classic' ? 'كلاسيك' : face === 'islamic' ? 'إسلامي' : face === 'minimal' ? 'بسيط' : face === 'cyber' ? 'سايبر' : 'صلاتك'}`}
                >
                  <span
                    aria-hidden="true"
                    data-touch-target="true"
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 min-h-11 min-w-11 w-full"
                  />
                  <span>{face === 'classic' ? 'كلاسيك' : face === 'islamic' ? 'إسلامي' : face === 'minimal' ? 'بسيط' : face === 'cyber' ? 'سايبر' : 'صلاتك'}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Digital Current Time Clock centered symmetrically above the mosque dome */
        <div className="relative w-full h-full flex items-center justify-center">
          {renderKhushuButton()}
          <div className="inline-flex items-baseline justify-center gap-1.5 px-4 py-1.5 rounded-2xl bg-black/20 border border-white/10 select-all">
            <span className={`${digitalTextSize} font-medium font-sans tracking-normal text-amber-50 dark:text-amber-100 drop-shadow-sm tabular-nums leading-none`}>
              {`${toArabicNumbers(hrs.toString())}:${toArabicNumbers(mins)}`}
            </span>
            <span className="text-sm font-semibold text-amber-100/90 dark:text-gold leading-none">
              {periodStr}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowAnalogClock(true)}
            className="absolute end-1 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/25 hover:bg-black/35 border border-white/10 text-white/90 hover:text-white transition-colors cursor-pointer shrink-0"
            title="التبديل إلى عرض ساعة العقارب"
            aria-label="التبديل إلى عرض ساعة العقارب"
          >
            <span
              aria-hidden="true"
              data-touch-target="true"
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 min-h-11 min-w-11"
            />
            <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
});

export default ClockBlock;
