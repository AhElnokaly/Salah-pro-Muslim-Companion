import React from 'react';
import { BookOpenCheck, Zap, Sparkles } from 'lucide-react';
import { PrayerName } from '../../../types';
import { toArabicNumbers } from '../../../utils/hijri';

interface PrayerContextualGatewaysProps {
  selectedPrayerToLog: PrayerName;
  prayerDisplayName: string;
  isLoggedDone: boolean;
  qadaCount: number;
  onNavigateToAdhkar: () => void;
  onResolveQuickQada: () => void;
}

export const PrayerContextualGateways: React.FC<PrayerContextualGatewaysProps> = ({
  selectedPrayerToLog,
  prayerDisplayName,
  isLoggedDone,
  qadaCount,
  onNavigateToAdhkar,
  onResolveQuickQada,
}) => {
  if (!isLoggedDone && qadaCount === 0) return null;

  const getAdhkarTitle = () => {
    if (selectedPrayerToLog === 'Fajr') return 'أذكار الصباح وأذكار الصلاة';
    if (selectedPrayerToLog === 'Asr' || selectedPrayerToLog === 'Maghrib') return 'أذكار المساء وأذكار الصلاة';
    return 'أذكار ما بعد الصلاة';
  };

  return (
    <div className="space-y-2 pt-2 border-t border-line">
      {/* 1. Contextual Adhkar Gateway Prompt */}
      {isLoggedDone && (
        <div className="p-3 bg-accent/10 border border-accent/25 rounded-[var(--radius-row)] flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <div className="p-2 rounded-lg bg-accent/15 text-accent-text shrink-0">
              <BookOpenCheck className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="font-extrabold text-text-primary block truncate">
                {getAdhkarTitle()}
              </span>
              <span className="text-[11px] text-accent-text font-semibold block">
                هل أتممت أذكارك المباركة؟
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onNavigateToAdhkar}
            className="min-h-9 px-3 py-1.5 bg-accent hover:bg-accent/90 text-white font-extrabold rounded-[var(--radius-row)] text-[11px] cursor-pointer transition-colors shrink-0 flex items-center gap-1 whitespace-nowrap"
            aria-label={`الانتقال إلى ${getAdhkarTitle()}`}
          >
            <span>اذهب للأذكار</span>
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>
      )}

      {/* 2. Fast Qada Offset Gateway */}
      {qadaCount > 0 && (
        <div className="p-3 bg-gold/10 border border-gold/25 rounded-[var(--radius-row)] flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <div className="p-2 rounded-lg bg-gold/15 text-gold-text shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="font-extrabold text-text-primary block truncate tabular-nums">
                لديك {toArabicNumbers(qadaCount)} صلاة {prayerDisplayName} فائتة
              </span>
              <span className="text-[11px] text-gold-text font-semibold block">
                هل قضيت صلاة سابقة مع هذه الفريضة؟
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onResolveQuickQada}
            className="min-h-9 px-3 py-1.5 bg-gold hover:bg-gold/90 text-white font-extrabold rounded-[var(--radius-row)] text-[11px] cursor-pointer transition-colors shrink-0 whitespace-nowrap tabular-nums"
            aria-label={`تسجيل قضاء صلاة واحدة من صلوات ${prayerDisplayName} الفائتة`}
          >
            سجل قضاء (-١)
          </button>
        </div>
      )}
    </div>
  );
};
