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
  getSkyPaletteForPeriod,
  PROGRESS_PERIOD_DAY_COLORS,
  PROGRESS_PERIOD_NIGHT_COLORS,
  SKY_PERIOD_PALETTES,
  type NextPrayerIntervalState,
  type ProgressPeriodColors,
} from './nextPrayerProgressLogic';
import { computeRamadanProgressOverride } from './smartWidgetLogic';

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
  SKY_PERIOD_PALETTES,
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
 *
 * Uses the exact 5-stop Sky's Palette (Dawn to Dawn) flowing seamlessly across the translucent mosque photo,
 * adaptive high-contrast ink (dark on bright skies, crisp white on dusk/night skies), glowing crest dot,
 * and bold comfortably readable typography.
 */
export const NextPrayerProgressWidgetPreview: React.FC<NextPrayerProgressWidgetPreviewProps> = ({
  internalTime,
  prayerTimes,
  onRequestPinWidget,
  labelHeadingClass,
  hijriOffset = 0,
}) => {
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const ramadanState = computeRamadanProgressOverride(internalTime, prayerTimes, hijriOffset);
  const state = ramadanState || computeNextPrayerInterval(internalTime, prayerTimes);
  const sky = getSkyPaletteForPeriod(state.currentKey);
  const periodPhoto = photoForPeriod(state.currentKey);
  const showPhoto = !failedSrcs[periodPhoto];

  const primaryInk = sky.ink;
  const secondaryInk = sky.mutedInk;
  const textShadow = sky.isBrightSky
    ? '0 1px 2px rgba(255,255,255,0.45)'
    : '0 1px 3px rgba(0,0,0,0.48)';

  const pct = Math.min(100, Math.max(0, state.progress * 100));
  const [s0, s1, s2, s3, s4] = sky.stops;
  const skyGradient = `linear-gradient(to left, ${s0} 0%, ${s1} 25%, ${s2} 50%, ${s3} 75%, ${s4} 100%)`;
  const skyOverlayGradient = `linear-gradient(to left, ${s0}C9 0%, ${s1}B8 25%, ${s2}B3 50%, ${s3}BD 75%, ${s4}C9 100%)`;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 px-1">
        <span className={`text-xs font-extrabold truncate ${labelHeadingClass}`}>
          شريط السماء المتدرّج (٤×١)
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
        className="w-full min-h-[68px] rounded-[22px] px-5 py-2.5 border relative overflow-hidden select-none flex items-center justify-between gap-3 transition-all duration-700 shrink-0 shadow-[0_10px_24px_-12px_rgba(0,0,0,0.42)]"
        style={{
          background: skyGradient,
          borderColor: sky.border,
        }}
      >
        {/* Full-bleed period-matched photograph clearly visible beneath the 5-stop sky wash */}
        {showPhoto && (
          <img
            src={periodPhoto}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setFailedSrcs((prev) => ({ ...prev, [periodPhoto]: true }))}
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none transition-opacity duration-700"
            style={{ opacity: 0.90 }}
          />
        )}

        {/* Continuous 5-stop Sky's Palette wash (RTL right -> left) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none transition-all duration-700"
          style={{
            background: showPhoto ? skyOverlayGradient : skyGradient,
          }}
        />

        {/* Subtle elapsed vs remaining tonal separation so progress remains immediately legible */}
        {pct > 0.5 && pct < 99.5 && (
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 pointer-events-none transition-all duration-700"
            style={{
              width: `${100 - pct}%`,
              background: sky.isBrightSky
                ? 'linear-gradient(to left, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.16) 100%)'
                : 'linear-gradient(to left, rgba(4,8,20,0.34) 0%, rgba(4,8,20,0.20) 100%)',
            }}
          />
        )}

        {/* Gentle contrast veil strictly behind the center text */}
        {showPhoto && (
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background: sky.isBrightSky
                ? 'linear-gradient(to bottom, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.18) 50%, rgba(255,255,255,0.06) 100%)'
                : 'linear-gradient(to bottom, rgba(0,0,0,0.10) 0%, rgba(0,0,0,0.22) 50%, rgba(0,0,0,0.10) 100%)',
            }}
          />
        )}

        {/* Crisp luminous divider line + glowing sun/moon crest knob at RTL progress boundary */}
        {pct > 0.5 && pct < 99.5 && (
          <>
            <div
              aria-hidden="true"
              className="absolute top-0 bottom-0 w-[2px] pointer-events-none transition-all duration-700"
              style={{
                right: `${pct}%`,
                backgroundColor: sky.crest,
                opacity: 0.85,
              }}
            />
            <span
              aria-hidden="true"
              className="absolute bottom-[5px] w-[11px] h-[11px] rounded-full pointer-events-none transition-all duration-700 translate-x-1/2"
              style={{
                right: `${pct}%`,
                backgroundColor: sky.crest,
                boxShadow: `0 0 0 3px ${sky.crest}44, 0 0 10px ${sky.crest}E6`,
              }}
            />
          </>
        )}

        {/* Right (start in RTL): Current prayer/event — bold 16px */}
        <span
          className="text-[16px] font-black truncate flex-1 text-right relative z-10 tracking-tight"
          style={{ color: primaryInk, textShadow }}
        >
          {state.currentLabel}
        </span>

        {/* Center: Mode label (bold 12.5px) + timer (bold 20px) */}
        <div className="flex flex-col items-center justify-center shrink-0 relative z-10 px-2">
          {state.hasValidSchedule && state.modeLabel && (
            <span
              className="text-[12.5px] font-extrabold leading-tight"
              style={{ color: secondaryInk, textShadow }}
            >
              {state.modeLabel}
            </span>
          )}
          <span
            dir="ltr"
            className="text-[20px] font-black tabular-nums leading-tight"
            style={{ color: primaryInk, textShadow }}
          >
            {state.formattedTime}
          </span>
        </div>

        {/* Left (end in RTL): Next prayer/event — bold 16px */}
        <span
          className="text-[16px] font-black truncate flex-1 text-left relative z-10 tracking-tight"
          style={{ color: primaryInk, textShadow }}
        >
          {state.nextLabel}
        </span>
      </div>
    </div>
  );
};

export default NextPrayerProgressWidgetPreview;
