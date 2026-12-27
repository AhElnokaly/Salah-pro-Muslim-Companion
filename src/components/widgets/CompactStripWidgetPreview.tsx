/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Check, Moon, Pin, RotateCw, Sun, Sunrise, Sunset } from 'lucide-react';
import { toArabicNumbers } from '../../utils/hijri';
import { formatCountUpLabel, getPrayerWindowTimingInfo } from '../../utils/prayerWindowTiming';
import type { PrayerName, PrayerTimes } from '../../types';
import type { NativeWidgetKind } from '../../services/athanAlarmPlugin';
import {
  computeNextPrayerInterval,
  getSkyPaletteForPeriod,
} from './nextPrayerProgressLogic';
import { computeRamadanProgressOverride } from './smartWidgetLogic';

export interface CompactStripWidgetPreviewProps {
  internalTime: Date;
  prayerTimes: PrayerTimes | Record<string, string>;
  nextPrayer: string;
  currentObligatoryPrayer: string;
  currentObligatoryArabic: string;
  nextPrayerArabic: string;
  nextPrayerTime: string;
  chronometerText: string;
  remainingFormatted: string;
  progressPct: number;
  isCurrentPrayed: boolean;
  isKhushuActive: boolean;
  showLiveChronometer: boolean;
  showProgressBar: boolean;
  showKhushuBtn: boolean;
  activeIqama: { prayerKey: string; remainingMinutes: number } | null;
  getArabicName: (p: string) => string;
  onToggleMarkPrayed: (prayerKey?: string) => void;
  onToggleKhushu: () => void;
  onRequestPinWidget: (widgetKind: NativeWidgetKind) => void;
  isLightMode: boolean;
  labelHeadingClass: string;
}

/**
 * Isolated Web preview mirroring the native Android Slim Strip (4x1) widget
 * (StripWidgetProvider / StripWidgetRenderer / salah_strip_widget_layout.xml).
 *
 * Uses the shared 5-stop Sky's Palette (Dawn to Dawn) so the Strip, Progress Bar,
 * and Compact Countdown harmonize across the home screen instead of plain flat boxes.
 */
export const CompactStripWidgetPreview: React.FC<CompactStripWidgetPreviewProps> = ({
  internalTime,
  prayerTimes,
  nextPrayer,
  currentObligatoryPrayer,
  currentObligatoryArabic,
  nextPrayerArabic,
  nextPrayerTime,
  chronometerText,
  remainingFormatted,
  progressPct,
  isCurrentPrayed,
  isKhushuActive,
  showLiveChronometer,
  showProgressBar,
  showKhushuBtn,
  activeIqama,
  getArabicName,
  onToggleMarkPrayed,
  onToggleKhushu,
  onRequestPinWidget,
  labelHeadingClass,
}) => {
  const ramadanState = computeRamadanProgressOverride(internalTime, prayerTimes);
  const intervalState = ramadanState || computeNextPrayerInterval(internalTime, prayerTimes);
  const sky = getSkyPaletteForPeriod(intervalState.currentKey);
  const [s0, s1, s2, s3, s4] = sky.stops;
  const skyGradient = `linear-gradient(to left, ${s0} 0%, ${s1} 25%, ${s2} 50%, ${s3} 75%, ${s4} 100%)`;
  const textShadow = sky.isBrightSky
    ? '0 1px 1px rgba(255,255,255,0.45)'
    : '0 1px 2px rgba(0,0,0,0.40)';
  const trackBg = sky.isBrightSky ? 'rgba(15,34,51,0.18)' : 'rgba(255,255,255,0.22)';
  const doneBg = sky.isBrightSky ? 'rgba(15,34,51,0.12)' : 'rgba(255,255,255,0.18)';
  const primaryBtnBg = sky.isBrightSky ? '#0B4F7A' : sky.crest;
  const primaryBtnText = sky.isBrightSky ? '#FFFFFF' : '#0B1123';

  const prevPrayerKey = (() => {
    const order: PrayerName[] = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    const idx = order.indexOf(nextPrayer as PrayerName);
    if (idx === -1) return undefined;
    return order[(idx + order.length - 1) % order.length];
  })();

  const windowTiming = getPrayerWindowTimingInfo(
    internalTime,
    prayerTimes as PrayerTimes,
    prevPrayerKey,
    nextPrayer as PrayerName
  );
  const isCountUp = !activeIqama && windowTiming.isCountUp && !!prevPrayerKey && prevPrayerKey !== 'Sunrise';
  const currentLabel = isCountUp && prevPrayerKey ? getArabicName(prevPrayerKey) : '';
  const heroPrayerKey = isCountUp && prevPrayerKey ? prevPrayerKey : (nextPrayer as PrayerName);

  const titleText = activeIqama
    ? `إقامة ${getArabicName(activeIqama.prayerKey)}`
    : isCountUp
      ? currentLabel
      : nextPrayerArabic;

  const metaTimeText = activeIqama
    ? `متبقي ${toArabicNumbers(activeIqama.remainingMinutes)} د`
    : isCountUp
      ? `${nextPrayerArabic} ${nextPrayerTime}`
      : nextPrayerTime;

  const timerText = activeIqama
    ? `${toArabicNumbers(activeIqama.remainingMinutes)} د`
    : isCountUp
      ? formatCountUpLabel(windowTiming.elapsedMins, toArabicNumbers)
      : showLiveChronometer
        ? chronometerText
        : remainingFormatted;

  const renderIcon = () => {
    const props = {
      className: 'w-[19px] h-[19px] shrink-0',
      style: { color: sky.accent },
      strokeWidth: 2.1,
      'aria-hidden': true as const,
    };
    if (heroPrayerKey === 'Sunrise') return <Sunrise {...props} />;
    if (heroPrayerKey === 'Dhuhr' || heroPrayerKey === 'Asr') return <Sun {...props} />;
    if (heroPrayerKey === 'Maghrib') return <Sunset {...props} />;
    return <Moon {...props} />;
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 px-1">
        <span className={`text-xs font-extrabold truncate ${labelHeadingClass}`}>
          ٥. الشريط الموجز (٤×١)
        </span>
        <button
          type="button"
          onClick={() => onRequestPinWidget('strip')}
          className="min-h-7 px-2.5 py-0.5 rounded-lg bg-accent text-white text-xs font-bold cursor-pointer flex items-center gap-1 shrink-0"
        >
          <Pin className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>تثبيت</span>
        </button>
      </div>

      <div
        dir="rtl"
        className="w-full rounded-[22px] px-3.5 py-2.5 border select-none flex flex-col gap-1.5 transition-all duration-700 shadow-[0_10px_22px_-12px_rgba(0,0,0,0.40)]"
        style={{ background: skyGradient, borderColor: sky.border }}
      >
        <div className="flex items-center gap-2.5 min-h-[42px]">
          {renderIcon()}

          <button
            type="button"
            onClick={() => {
              if (isCurrentPrayed) onToggleMarkPrayed(currentObligatoryPrayer);
            }}
            disabled={!isCurrentPrayed}
            title={isCurrentPrayed ? `تمت صلاة ${currentObligatoryArabic} — اضغط للتراجع` : undefined}
            className={`flex-1 min-w-0 text-right bg-transparent border-0 p-0 ${
              isCurrentPrayed ? 'cursor-pointer hover:opacity-85' : 'cursor-default'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="text-[14px] font-black truncate leading-tight inline-flex items-center gap-1.5"
                style={{ color: sky.ink, textShadow }}
              >
                <span className="truncate">{titleText}</span>
                {isCurrentPrayed && (
                  <span
                    className="w-4 h-4 rounded-full inline-flex items-center justify-center shrink-0"
                    style={{ backgroundColor: primaryBtnBg, color: primaryBtnText }}
                    aria-label={`تمت صلاة ${currentObligatoryArabic}`}
                  >
                    <Check className="w-2.5 h-2.5 stroke-[3]" aria-hidden="true" />
                  </span>
                )}
              </span>
              <span
                className="text-[12px] font-extrabold truncate shrink-0 leading-tight"
                style={{ color: sky.accent, textShadow }}
              >
                {metaTimeText}
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              {!isCountUp && showLiveChronometer && !activeIqama && (
                <span className="text-[12px] font-bold" style={{ color: sky.mutedInk, textShadow }}>
                  متبقي:
                </span>
              )}
              <span
                dir={!isCountUp && showLiveChronometer && !activeIqama ? 'ltr' : 'rtl'}
                className="text-[14px] font-black tabular-nums leading-tight truncate"
                style={{ color: sky.ink, textShadow }}
              >
                {timerText}
              </span>
            </div>
          </button>

          {!isCurrentPrayed && (
            <button
              type="button"
              onClick={() => onToggleMarkPrayed(currentObligatoryPrayer)}
              aria-label={`توثيق صلاة ${currentObligatoryArabic}`}
              className="h-8 px-3.5 rounded-[10px] text-[12px] font-extrabold flex items-center gap-1 shrink-0 cursor-pointer transition-opacity hover:opacity-90 shadow-[0_3px_10px_-3px_rgba(0,0,0,0.28)]"
              style={{
                backgroundColor: primaryBtnBg,
                color: primaryBtnText,
              }}
            >
              <span>توثيق</span>
            </button>
          )}

          {showKhushuBtn && (
            <button
              type="button"
              onClick={onToggleKhushu}
              className="h-8 px-3 rounded-[10px] text-[12px] font-bold shrink-0 cursor-pointer transition-opacity hover:opacity-90"
              style={{
                backgroundColor: isKhushuActive ? doneBg : sky.controlBg,
                color: isKhushuActive ? sky.accent : sky.ink,
              }}
            >
              {isKhushuActive ? 'نشط' : 'خشوع'}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              const btn = document.getElementById('strip-preview-refresh-icon');
              if (btn) {
                btn.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], {
                  duration: 420,
                  easing: 'ease-out',
                });
              }
            }}
            aria-label="تحديث الشريط الموجز"
            className="w-8 h-8 flex items-center justify-center shrink-0 cursor-pointer transition-opacity hover:opacity-75 bg-transparent"
            style={{ color: sky.ink }}
          >
            <RotateCw id="strip-preview-refresh-icon" className="w-4 h-4 opacity-85" aria-hidden="true" />
          </button>
        </div>

        {showProgressBar && (() => {
          const clamped = Math.min(100, Math.max(0, progressPct));
          return (
            <div
              className="relative h-[4px] w-full rounded-full overflow-visible mt-0.5"
              style={{ backgroundColor: trackBg }}
              role="progressbar"
              aria-valuenow={Math.round(clamped)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="absolute top-0 bottom-0 right-0 rounded-full transition-all duration-700"
                style={{
                  width: `${clamped}%`,
                  background: `linear-gradient(to left, ${sky.accent}, ${sky.crest})`,
                }}
              />
              {clamped > 2 && clamped < 98 && (
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 -translate-y-1/2 translate-x-1/2 w-[9px] h-[9px] rounded-full transition-all duration-700 pointer-events-none"
                  style={{
                    right: `${clamped}%`,
                    backgroundColor: sky.crest,
                    boxShadow: `0 0 0 2.5px ${sky.accent}55, 0 0 8px ${sky.crest}`,
                  }}
                />
              )}
            </div>
          );
        })()}
      </div>
    </div>
  );
};

export default CompactStripWidgetPreview;
