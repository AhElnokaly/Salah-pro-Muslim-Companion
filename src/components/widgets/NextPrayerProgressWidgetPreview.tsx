/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Pin } from 'lucide-react';
import type { PrayerTimes } from '../../types';
import type { NativeWidgetKind } from '../../services/athanAlarmPlugin';
import { computeNextPrayerInterval, type NextPrayerIntervalState } from './nextPrayerProgressLogic';

export { computeNextPrayerInterval, type NextPrayerIntervalState };

export interface NextPrayerProgressWidgetPreviewProps {
  internalTime: Date;
  prayerTimes: PrayerTimes | Record<string, string>;
  onRequestPinWidget: (widgetKind: NativeWidgetKind) => void;
  isLightMode: boolean;
  labelHeadingClass: string;
}

const NIGHT_TOKENS: Record<string, string> = {
  fajr: '#60A5FA',
  sunrise: '#F0C674',
  dhuhr: '#F59E0B',
  asr: '#10B981',
  maghrib: '#F87171',
  isha: '#A78BFA',
};

const DAY_TOKENS: Record<string, string> = {
  fajr: '#2563EB',
  sunrise: '#92400E',
  dhuhr: '#D97706',
  asr: '#059669',
  maghrib: '#DC2626',
  isha: '#7C3AED',
};

function blendHex(fromHex: string, toHex: string, ratio: number): string {
  const t = Math.min(1, Math.max(0, ratio));
  const f = fromHex.replace('#', '');
  const to = toHex.replace('#', '');
  const r = Math.round(parseInt(f.slice(0, 2), 16) * (1 - t) + parseInt(to.slice(0, 2), 16) * t);
  const g = Math.round(parseInt(f.slice(2, 4), 16) * (1 - t) + parseInt(to.slice(2, 4), 16) * t);
  const b = Math.round(parseInt(f.slice(4, 6), 16) * (1 - t) + parseInt(to.slice(4, 6), 16) * t);
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

/**
 * Isolated Web preview mirroring the native Android Next Prayer Full-Surface Progress Widget
 * (NextPrayerProgressWidgetProvider / NextPrayerProgressWidgetRenderer / next_prayer_progress_widget_layout.xml).
 */
export const NextPrayerProgressWidgetPreview: React.FC<NextPrayerProgressWidgetPreviewProps> = ({
  internalTime,
  prayerTimes,
  onRequestPinWidget,
  isLightMode,
  labelHeadingClass,
}) => {
  const state = computeNextPrayerInterval(internalTime, prayerTimes);
  const paletteTokens = isLightMode ? DAY_TOKENS : NIGHT_TOKENS;
  const baseSurface = isLightMode ? '#FAF7F0' : '#0A1417';

  const rawCurrent = paletteTokens[state.currentKey] || paletteTokens.isha;
  const rawNext = paletteTokens[state.nextKey] || paletteTokens.fajr;

  const unfilledColor = blendHex(rawCurrent, baseSurface, isLightMode ? 0.74 : 0.72);
  const filledColor = blendHex(rawNext, baseSurface, isLightMode ? 0.56 : 0.52);

  const primaryInk = isLightMode ? '#1E293B' : '#F2F7F6';
  const secondaryInk = isLightMode ? 'rgba(30,41,59,0.84)' : 'rgba(242,247,246,0.85)';
  const borderColor = isLightMode ? 'rgba(15,23,42,0.14)' : 'rgba(255,255,255,0.16)';

  const pct = Math.min(100, Math.max(0, state.progress * 100));
  const featherStart = Math.max(0, pct - 3.5);
  const featherEnd = Math.min(100, pct + 3.5);

  const backgroundStyle =
    pct <= 0.1
      ? unfilledColor
      : pct >= 99.9
        ? filledColor
        : `linear-gradient(to left, ${filledColor} 0%, ${filledColor} ${featherStart.toFixed(1)}%, ${unfilledColor} ${featherEnd.toFixed(1)}%, ${unfilledColor} 100%)`;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 px-1">
        <span className={`text-xs font-extrabold truncate ${labelHeadingClass}`}>
          شريط الصلاة المتدرّج بالكامل (٤×١)
        </span>
        <button
          type="button"
          onClick={() => onRequestPinWidget('next_prayer_progress')}
          className="min-h-7 px-2.5 py-0.5 rounded-lg bg-accent text-white text-xs font-bold cursor-pointer flex items-center gap-1 shrink-0"
        >
          <Pin className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>تثبيت</span>
        </button>
      </div>

      <div
        dir="rtl"
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${state.currentLabel} إلى ${state.nextLabel}`}
        className="w-full min-h-[60px] rounded-[20px] px-5 py-2 border relative overflow-hidden select-none flex items-center justify-between gap-3 transition-all duration-700"
        style={{
          background: backgroundStyle,
          borderColor,
          boxShadow: isLightMode
            ? 'inset 0 1px 0 rgba(255,255,255,0.45)'
            : 'inset 0 1px 0 rgba(255,255,255,0.12)',
        }}
      >
        {/* Subtle luminous crest line at RTL progress boundary */}
        {pct > 0.5 && pct < 99.5 && (
          <div
            aria-hidden="true"
            className="absolute top-0 bottom-0 w-[1.5px] pointer-events-none transition-all duration-700"
            style={{
              right: `${pct}%`,
              backgroundColor: rawNext,
              opacity: isLightMode ? 0.36 : 0.5,
            }}
          />
        )}

        {/* Right (start in RTL): Current prayer/event */}
        <span
          className="text-[14px] font-extrabold truncate flex-1 text-right relative z-10"
          style={{ color: primaryInk }}
        >
          {state.currentLabel}
        </span>

        {/* Center: Mode label + timer */}
        <div className="flex flex-col items-center justify-center shrink-0 relative z-10 px-2">
          {state.hasValidSchedule && state.modeLabel && (
            <span className="text-[12px] font-bold leading-tight" style={{ color: secondaryInk }}>
              {state.modeLabel}
            </span>
          )}
          <span
            dir="ltr"
            className="text-[16px] font-black tabular-nums leading-tight"
            style={{ color: primaryInk }}
          >
            {state.formattedTime}
          </span>
        </div>

        {/* Left (end in RTL): Next prayer/event */}
        <span
          className="text-[14px] font-extrabold truncate flex-1 text-left relative z-10"
          style={{ color: primaryInk }}
        >
          {state.nextLabel}
        </span>
      </div>
    </div>
  );
};

export default NextPrayerProgressWidgetPreview;
