import React from 'react';
import { Plane } from 'lucide-react';
import { PrayerName } from '../types';
import { getArabicPrayerName } from '../utils/prayerCalc';

interface FuturePrayerWarningModalProps {
  prayerName: PrayerName;
  onClose: () => void;
  onProceedTravel: (prayerName: PrayerName) => void;
  now: Date;
}

export const FuturePrayerWarningModal: React.FC<FuturePrayerWarningModalProps> = ({
  prayerName,
  onClose,
  onProceedTravel,
  now,
}) => {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50" dir="rtl">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="تنبيه وقت الصلاة المستقبلي"
        className="bg-surface-card w-full max-w-sm rounded-[var(--radius-card)] p-6 border border-line shadow-2xl text-center space-y-4"
      >
        <div className="w-14 h-14 bg-gold/15 text-gold-text border border-gold/25 rounded-2xl flex items-center justify-center mx-auto">
          <Plane className="w-7 h-7" />
        </div>
        <div className="space-y-1.5">
          <h3 className="text-base font-black text-text-primary">
            لم يحن وقت صلاة {getArabicPrayerName(prayerName, now)} بعد
          </h3>
          <p className="text-xs text-text-secondary leading-relaxed font-semibold">
            مواقيت الصلاة محددة شرعاً بمواعيد فلكية دقيقة لموقعك الحالي. لا يصح شرعاً أداء الصلاة أو تسجيلها قبل دخول وقتها إلا في حالات السفر (الجمع والقصر).
          </p>
        </div>

        <div className="flex flex-col gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-11 py-2.5 bg-surface-raised hover:bg-line/40 border border-line text-text-primary font-black rounded-[var(--radius-row)] text-xs transition-colors cursor-pointer"
          >
            حسناً، سأسجلها في وقتها
          </button>
          <button
            type="button"
            onClick={() => onProceedTravel(prayerName)}
            className="w-full min-h-11 py-2.5 bg-accent/12 hover:bg-accent/20 text-accent-text font-bold rounded-[var(--radius-row)] text-xs transition-colors cursor-pointer border border-accent/25"
          >
            أنا في سفر (رخصة الجمع والقصر)
          </button>
        </div>
      </div>
    </div>
  );
};
