import React from 'react';
import { Check, Moon } from 'lucide-react';

interface FastingTrackerBarProps {
  isFasted: boolean;
  onToggleFasting: () => void;
}

export const FastingTrackerBar: React.FC<FastingTrackerBarProps> = ({
  isFasted,
  onToggleFasting
}) => {
  return (
    <div 
      id="fasting-tracker-container" 
      className="bg-surface-card rounded-card p-4 border border-line flex flex-col sm:flex-row items-center justify-between gap-3 transition-colors duration-300" 
      dir="rtl"
    >
      <div className="flex items-center gap-3 text-right">
        <div className="w-10 h-10 bg-accent/15 text-accent rounded-row flex items-center justify-center shrink-0">
          <Moon className="w-5 h-5 shrink-0" aria-hidden="true" />
        </div>
        <div className="space-y-0.5 text-right">
          <h3 className="text-sm font-semibold text-text-primary text-right">
            تتبع الصيام اليومي والسنن
          </h3>
          <p className="text-xs text-text-secondary font-medium text-right">
            {isFasted ? 'تم تسجيل صيامك اليوم، تقبل الله منكم صالح الأعمال' : 'لم تسجل صياماً لليوم بعد (رمضان، الإثنين والخميس، الأيام البيض، إلخ).'}
          </p>
        </div>
      </div>
      
      <button
        type="button"
        onClick={onToggleFasting}
        className={`min-h-11 py-2 px-5 rounded-row font-semibold text-xs transition-colors shrink-0 cursor-pointer flex items-center gap-1.5 ${
          isFasted 
            ? 'bg-accent hover:brightness-95 text-surface-page'
            : 'bg-surface-raised hover:border-accent/50 border border-line text-text-primary'
        }`}
      >
        {isFasted && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
        <span>{isFasted ? 'صائم بفضل الله' : 'تسجيل صيام اليوم'}</span>
      </button>
    </div>
  );
};
