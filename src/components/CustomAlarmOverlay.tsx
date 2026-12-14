import React from 'react';
import { Bell, Clock } from 'lucide-react';
import { toArabicNumbers } from '../utils/hijri';
import type { AlarmConfig } from '../types';

interface CustomAlarmOverlayProps {
  activeRingingAlarm: AlarmConfig | null;
  onSnooze: () => void;
  onStop: () => void;
}

export const CustomAlarmOverlay: React.FC<CustomAlarmOverlayProps> = ({
  activeRingingAlarm,
  onSnooze,
  onStop,
}) => {
  if (!activeRingingAlarm) return null;

  return (
    <div
      className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
      dir="rtl"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="تنبيه المنبه المخصص"
        className="bg-surface-card border border-line w-full max-w-sm rounded-[var(--radius-card)] p-6 text-center space-y-5 shadow-2xl relative overflow-hidden"
      >
        <div className="mx-auto w-16 h-16 rounded-[var(--radius-card)] bg-accent/15 flex items-center justify-center text-accent-text border border-accent/25">
          <Bell className="w-8 h-8" aria-hidden="true" />
        </div>

        <div className="space-y-1.5">
          <h3 className="text-base font-black text-text-primary">{activeRingingAlarm.title}</h3>
          <p className="text-xs text-accent-text font-black flex items-center justify-center gap-1.5 tabular-nums">
            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              {activeRingingAlarm.time
                ? `الوقت: ${toArabicNumbers(activeRingingAlarm.time)}`
                : 'حان الموعد المبارك الآن'}
            </span>
          </p>
        </div>

        <p className="text-xs text-text-muted font-semibold leading-relaxed">
          تذكير مبارك من تطبيق هِمَّتِي للقيام بالعبادة المخصصة والتقرب إلى الله سبحانه وتعالى.
        </p>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onSnooze}
            className="flex-1 min-h-11 py-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised text-text-secondary hover:text-text-primary text-xs font-black cursor-pointer transition-colors"
          >
            تأجيل ٥ دقائق
          </button>
          <button
            type="button"
            onClick={onStop}
            className="flex-1 min-h-11 py-2.5 rounded-[var(--radius-row)] bg-accent hover:opacity-90 text-white text-xs font-black cursor-pointer transition-opacity"
          >
            إيقاف الرنين
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomAlarmOverlay;
