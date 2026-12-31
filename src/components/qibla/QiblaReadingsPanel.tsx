/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Loader2, Navigation, Sparkles, HelpCircle } from 'lucide-react';
import { AppSettings } from '../../types';
import { toArabicNumbers } from '../../utils/hijri';

export interface QiblaReadingsPanelProps {
  currentHeading: number;
  qiblaAngle: number;
  angleDiff?: number;
  settings: AppSettings;
  setSettings?: React.Dispatch<React.SetStateAction<AppSettings>>;
  isSyncingLoc: boolean;
  locFeedback: string;
  isAligned: boolean;
  deviceHeading: number | null;
  onSyncLocation: () => void;
  onShowBraveHelp: () => void;
}

export const QiblaReadingsPanel: React.FC<QiblaReadingsPanelProps> = ({
  currentHeading,
  qiblaAngle,
  angleDiff = 0,
  settings,
  setSettings,
  isSyncingLoc,
  locFeedback,
  isAligned,
  deviceHeading,
  onSyncLocation,
  onShowBraveHelp,
}) => {
  const roundedHeading = Math.round(currentHeading);
  const roundedDiff = Math.round(Math.abs(angleDiff));
  const turnDirection = angleDiff > 0 ? 'اليمين' : 'اليسار';

  return (
    <div className="flex flex-col items-center justify-center space-y-2 relative z-10">
      <div className="sr-only" aria-live="polite" role="status">
        {isAligned
          ? 'أنت الآن باتجاه القبلة الشريفة تماماً نحو الكعبة المشرفة.'
          : `الاتجاه الحالي ${roundedHeading} درجة. للوصول للقبلة، أدر الهاتف بمقدار ${roundedDiff} درجة نحو ${turnDirection}.`}
      </div>

      {/* Real-time Dynamic Heading */}
      <div
        className={`text-5xl sm:text-6xl font-sans font-black tracking-tight tabular-nums select-all transition-colors ${
          isAligned ? 'text-emerald-300 drop-shadow-[0_0_14px_rgba(52,211,153,0.45)]' : 'text-white'
        }`}
        aria-label={`الاتجاه الحالي للبوصلة ${roundedHeading} درجة`}
      >
        {toArabicNumbers(roundedHeading)}°
      </div>

      {/* Descriptive Direction details */}
      <div className="space-y-1.5 flex flex-col items-center">
        <p className="text-slate-300 text-xs font-semibold">
          الاتجاه التقريبي للقبلة في
        </p>
        <div className="flex items-center gap-2">
          <p
            className="text-white text-base sm:text-lg font-black tabular-nums"
            aria-label={`مدينة ${settings.cityName} زاوية القبلة ${toArabicNumbers(Math.round(qiblaAngle))} درجة`}
          >
            {settings.cityName} {toArabicNumbers(Math.round(qiblaAngle))}°
          </p>
          {setSettings && (
            <button
              type="button"
              disabled={isSyncingLoc}
              onClick={onSyncLocation}
              className="min-w-9 min-h-9 bg-white/10 hover:bg-white/15 text-emerald-300 rounded-[var(--radius-row)] transition-colors cursor-pointer border border-white/15 flex items-center justify-center"
              title="مزامنة الموقع الحالي عبر GPS"
              aria-label="مزامنة الموقع الجغرافي الحالي عبر GPS"
            >
              {isSyncingLoc ? (
                <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
              ) : (
                <Navigation className="w-4 h-4 text-emerald-300" />
              )}
            </button>
          )}
        </div>

        {locFeedback && (
          <p
            role="status"
            aria-live="polite"
            className="text-[11px] font-bold text-emerald-300 max-w-xs"
          >
            {locFeedback}
          </p>
        )}

        {isAligned && (
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            role="status"
            aria-live="assertive"
            className="text-emerald-300 text-xs font-black flex items-center justify-center gap-1.5 mt-1 bg-emerald-500/20 px-3.5 py-1.5 rounded-[var(--radius-row)] border border-emerald-400/50 shadow-[0_0_18px_rgba(16,185,129,0.3)]"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>أنت الآن باتجاه القبلة الشريفة</span>
          </motion.div>
        )}
      </div>

      {deviceHeading === null && (
        <button
          type="button"
          onClick={onShowBraveHelp}
          aria-label="عرض إرشادات تفعيل مستشعرات البوصلة في المتصفح"
          className="min-h-9 text-[11px] font-bold text-sky-300 hover:underline cursor-pointer flex items-center justify-center gap-1.5 mx-auto mt-1 bg-white/10 px-3 py-1.5 rounded-[var(--radius-row)] border border-white/15"
        >
          <HelpCircle className="w-3.5 h-3.5 shrink-0" />
          <span>مشكلة في تفعيل المستشعر؟ اضغط هنا</span>
        </button>
      )}
    </div>
  );
};

export default QiblaReadingsPanel;
