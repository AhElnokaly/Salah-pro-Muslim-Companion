import React, { useState } from 'react';
import { BookOpen, ChevronLeft } from 'lucide-react';
import { CustomDua } from '../../types';

interface CustomDuasHomeWidgetProps {
  customDuas: CustomDua[];
  toArabicNumbers: (n: number | string) => string;
}

export const CustomDuasHomeWidget: React.FC<CustomDuasHomeWidgetProps> = ({
  customDuas,
  toArabicNumbers,
}) => {
  const [homeDuaIdx, setHomeDuaIdx] = useState(0);

  const homeDuas = customDuas.filter(d => d.showOnHome);
  if (homeDuas.length === 0) return null;

  // Ensure index is valid in case list shrunk
  const activeIdx = homeDuaIdx >= homeDuas.length ? 0 : homeDuaIdx;
  const activeDua = homeDuas[activeIdx];
  if (!activeDua) return null;

  return (
    <div
      dir="rtl"
      className="bg-surface-card text-text-primary rounded-card p-4 sm:p-5 border border-line space-y-3.5 shadow-sm transition-colors duration-300"
    >
      <div className="flex justify-between items-center">
        <h3 className="text-xs font-bold flex items-center gap-2 text-text-primary">
          <span className="w-7 h-7 rounded-lg bg-gold/15 text-gold flex items-center justify-center shrink-0">
            <BookOpen className="w-3.5 h-3.5" />
          </span>
          <span>أدعيتك المخصصة اليومية</span>
        </h3>
        <span className="text-[11px] bg-surface-raised text-gold-text border border-line px-2.5 py-0.5 rounded-full font-semibold">
          {toArabicNumbers(homeDuas.length)} {homeDuas.length === 1 ? 'دعاء' : 'أدعية'}
        </span>
      </div>

      {/* Content card */}
      <div className="space-y-3.5">
        <p className="text-sm font-medium leading-relaxed text-right text-text-secondary whitespace-pre-line font-sans">
          {activeDua.text}
        </p>

        {homeDuas.length > 1 && (
          <div className="flex justify-between items-center pt-2.5 border-t border-line">
            {/* Indicators */}
            <div className="flex gap-1.5">
              {homeDuas.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === activeIdx ? 'w-4 bg-gold' : 'w-1.5 bg-line'
                  }`}
                />
              ))}
            </div>

            {/* Navigation Arrow buttons */}
            <div className="flex gap-1.5" dir="ltr">
              <button
                type="button"
                onClick={() => setHomeDuaIdx(prev => (prev - 1 + homeDuas.length) % homeDuas.length)}
                aria-label="عرض الدعاء السابق"
                className="min-w-8 min-h-8 rounded-lg bg-surface-raised hover:bg-line/60 text-text-secondary hover:text-text-primary flex items-center justify-center border border-line transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => setHomeDuaIdx(prev => (prev + 1) % homeDuas.length)}
                aria-label="عرض الدعاء التالي"
                className="min-w-8 min-h-8 rounded-lg bg-surface-raised hover:bg-line/60 text-text-secondary hover:text-text-primary flex items-center justify-center border border-line transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
