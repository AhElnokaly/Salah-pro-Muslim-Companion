/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Pin } from 'lucide-react';
import type { PrayerTimes } from '../../types';
import type { NativeWidgetKind } from '../../services/athanAlarmPlugin';
import widgetMosqueSceneImg from '../../assets/images/widget_mosque_scene_1798176410520.jpg';
import ramadanNightImg from '../../assets/images/widget_ramadan_night_1797681499814.jpg';
import courtyardWarmImg from '../../assets/images/widget_courtyard_warm_1797681499573.jpg';
import {
  computeNextPrayerInterval,
  PROGRESS_PERIOD_DAY_COLORS,
  PROGRESS_PERIOD_NIGHT_COLORS,
  type NextPrayerIntervalState,
  type ProgressPeriodColors,
} from './nextPrayerProgressLogic';
import { computeRamadanProgressOverride } from './smartWidgetLogic';

const RAMADAN_PERIOD_COLORS: Record<'ramadan_fast' | 'ramadan_night', ProgressPeriodColors> = {
  ramadan_fast: { elapsed: '#065F46', remaining: '#022C22', ink: '#FFFFFF', crest: '#FCD34D' },
  ramadan_night: { elapsed: '#4338CA', remaining: '#1E1B4B', ink: '#FFFFFF', crest: '#FDE68A' },
};

function photoForPeriod(key: string): string {
  switch (key) {
    case 'fajr':
      return widgetMosqueSceneImg;
    case 'sunrise':
    case 'dhuhr':
      return '/images/mosque_light.jpg';
    case 'asr':
    case 'maghrib':
      return courtyardWarmImg;
    case 'isha':
      return '/images/mosque_dark.jpg';
    case 'midnight':
    case 'ramadan_fast':
    case 'ramadan_night':
      return ramadanNightImg;
    default:
      return widgetMosqueSceneImg;
  }
}

export {
  computeNextPrayerInterval,
  PROGRESS_PERIOD_DAY_COLORS,
  PROGRESS_PERIOD_NIGHT_COLORS,
  type NextPrayerIntervalState,
  type ProgressPeriodColors,
};

export interface NextPrayerProgressWidgetPreviewProps {
  internalTime: Date;
  prayerTimes: PrayerTimes | Record<string, string>;
  onRequestPinWidget: (widgetKind: NativeWidgetKind) => void;
  isLightMode: boolean;
  labelHeadingClass: string;
  hijriOffset?: number;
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
  hijriOffset = 0,
}) => {
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const ramadanState = computeRamadanProgressOverride(internalTime, prayerTimes, hijriOffset);
  const state = ramadanState || computeNextPrayerInterval(internalTime, prayerTimes);
  const paletteMap = isLightMode ? PROGRESS_PERIOD_DAY_COLORS : PROGRESS_PERIOD_NIGHT_COLORS;
  const period =
    RAMADAN_PERIOD_COLORS[state.currentKey as 'ramadan_fast' | 'ramadan_night'] ||
    paletteMap[state.currentKey] ||
    paletteMap.isha;
  const periodPhoto = photoForPeriod(state.currentKey);
  const showPhoto = !failedSrcs[periodPhoto];

  const unfilledColor = period.remaining;
  const filledColor = period.elapsed;
  const primaryInk = period.ink;
  const secondaryInk = period.ink;
  const borderColor = isLightMode ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.20)';

  const pct = Math.min(100, Math.max(0, state.progress * 100));
  const featherStart = Math.max(0, pct - 2.0);
  const featherEnd = Math.min(100, pct + 2.0);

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
        className="w-full min-h-[60px] rounded-[20px] px-5 py-2 border relative overflow-hidden select-none flex items-center justify-between gap-3 transition-all duration-700 shrink-0"
        style={{
          backgroundColor: unfilledColor,
          borderColor,
        }}
      >
        {/* Full-bleed period-matched photograph clearly visible across BOTH elapsed & remaining sides */}
        {showPhoto && (
          <img
            src={periodPhoto}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setFailedSrcs((prev) => ({ ...prev, [periodPhoto]: true }))}
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none transition-opacity duration-700"
            style={{ opacity: 0.94 }}
          />
        )}

        {/* Balanced translucent RTL period wash keeping arches visible AND white text crisp */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none transition-all duration-700"
          style={{
            background: showPhoto
              ? pct <= 0.1
                ? `${unfilledColor}A6`
                : pct >= 99.9
                  ? `${filledColor}85`
                  : `linear-gradient(to left, ${filledColor}85 0%, ${filledColor}85 ${featherStart.toFixed(1)}%, ${unfilledColor}A6 ${featherEnd.toFixed(1)}%, ${unfilledColor}A6 100%)`
              : backgroundStyle,
          }}
        />
        {showPhoto && (
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'linear-gradient(to bottom, rgba(0,0,0,0.14) 0%, rgba(0,0,0,0.28) 50%, rgba(0,0,0,0.14) 100%)',
            }}
          />
        )}
        {/* Crisp luminous divider line + glowing crest dot at RTL progress boundary */}
        {pct > 0.5 && pct < 99.5 && (
          <>
            <div
              aria-hidden="true"
              className="absolute top-0 bottom-0 w-[1.5px] pointer-events-none transition-all duration-700"
              style={{
                right: `${pct}%`,
                backgroundColor: period.crest,
                opacity: 0.72,
              }}
            />
            <span
              aria-hidden="true"
              className="absolute bottom-[5px] w-[10px] h-[10px] rounded-full pointer-events-none transition-all duration-700 translate-x-1/2"
              style={{
                right: `${pct}%`,
                backgroundColor: period.crest,
                boxShadow: `0 0 0 3px ${period.crest}3B, 0 0 8px ${period.crest}CC`,
              }}
            />
          </>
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
