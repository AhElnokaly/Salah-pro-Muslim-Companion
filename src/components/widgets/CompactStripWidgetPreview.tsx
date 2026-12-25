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

const DAY_PALETTE = {
  surfaceBg: '#EFF6F3',
  surfaceBorder: '#C5DBD3',
  primaryText: '#0B2C29',
  secondaryText: '#355854',
  accentBg: '#0B6E5C',
  accentGlow: '#28B591',
  onAccentFg: '#FFFFFF',
  accentText: '#0B6E5C',
  goldColor: '#B45309',
  activeCellBg: '#DDF0E8',
  doneSoftBg: '#E1F3EC',
  doneText: '#07594A',
  secondaryBtnBg: '#E7EFEA',
  secondaryBtnBorder: '#C5DBD3',
  secondaryBtnText: '#0F2A28',
  controlBtnBg: 'rgba(255, 255, 255, 0.78)',
  controlBtnBorder: 'rgba(11, 110, 92, 0.25)',
  headerIconTint: '#0B6E5C',
  track: '#D0E3DC',
} as const;

const NIGHT_PALETTE = {
  surfaceBg: '#052024',
  surfaceBorder: '#234B50',
  primaryText: '#FFFFFF',
  secondaryText: '#B8D2D0',
  accentBg: '#18C794',
  accentGlow: '#7AF2C9',
  onAccentFg: '#04211B',
  accentText: '#2AE3AA',
  goldColor: '#F0C674',
  activeCellBg: '#0E393E',
  doneSoftBg: '#0B3A35',
  doneText: '#7AF2C9',
  secondaryBtnBg: '#102F34',
  secondaryBtnBorder: '#234B50',
  secondaryBtnText: '#E8F3F1',
  controlBtnBg: '#102F34',
  controlBtnBorder: '#234B50',
  headerIconTint: '#E6F2F0',
  track: '#163A3F',
} as const;

/**
 * Isolated Web preview mirroring the native Android Slim Strip (4x1) widget
 * (StripWidgetProvider / StripWidgetRenderer / salah_strip_widget_layout.xml).
 *
 * Parity guarantees:
 * - Minimum visible font size of 12px.
 * - Explicit Day/Night flat surface palette matching MainWidgetPalette (WCAG >= 4.5:1).
 * - Count-up (+MM:SS) switching during early obligatory prayer window (cap 60m, Sunrise excluded).
 * - Unified 4-stage Hero Card progress bar.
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
  isLightMode,
  labelHeadingClass,
}) => {
  const p = isLightMode ? DAY_PALETTE : NIGHT_PALETTE;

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
      className: 'w-[18px] h-[18px] shrink-0',
      style: { color: p.accentText },
      strokeWidth: 1.9,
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
        className="w-full rounded-[22px] px-3 py-2 border select-none flex flex-col gap-1.5 transition-colors"
        style={{ backgroundColor: p.surfaceBg, borderColor: p.surfaceBorder }}
      >
        <div className="flex items-center gap-2 min-h-[42px]">
          {renderIcon()}

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="text-[13px] font-extrabold truncate leading-tight"
                style={{ color: p.primaryText }}
              >
                {titleText}
              </span>
              <span
                className="text-[12px] font-bold truncate shrink-0 leading-tight"
                style={{ color: isCountUp ? p.secondaryText : p.goldColor }}
              >
                {metaTimeText}
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              {!isCountUp && showLiveChronometer && !activeIqama && (
                <span className="text-[12px] font-bold" style={{ color: p.secondaryText }}>
                  متبقي:
                </span>
              )}
              <span
                dir={!isCountUp && showLiveChronometer && !activeIqama ? 'ltr' : 'rtl'}
                className="text-[13px] font-extrabold tabular-nums leading-tight truncate"
                style={{ color: isCountUp ? p.accentText : p.primaryText }}
              >
                {timerText}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleMarkPrayed(currentObligatoryPrayer)}
            aria-label={isCurrentPrayed ? `تمت صلاة ${currentObligatoryArabic}` : `توثيق صلاة ${currentObligatoryArabic}`}
            className="h-8 px-3 rounded-[10px] border text-[12px] font-extrabold flex items-center gap-1 shrink-0 cursor-pointer transition-opacity hover:opacity-90"
            style={{
              backgroundColor: isCurrentPrayed ? p.doneSoftBg : p.accentBg,
              borderColor: isCurrentPrayed ? p.surfaceBorder : p.accentBg,
              color: isCurrentPrayed ? p.doneText : p.onAccentFg,
            }}
          >
            {isCurrentPrayed && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
            <span>{isCurrentPrayed ? 'تم' : 'توثيق'}</span>
          </button>

          {showKhushuBtn && (
            <button
              type="button"
              onClick={onToggleKhushu}
              className="h-8 px-2.5 rounded-[10px] border text-[12px] font-bold shrink-0 cursor-pointer transition-opacity hover:opacity-90"
              style={{
                backgroundColor: isKhushuActive ? p.activeCellBg : p.secondaryBtnBg,
                borderColor: isKhushuActive ? p.accentText : p.secondaryBtnBorder,
                color: isKhushuActive ? p.accentText : p.secondaryBtnText,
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
            className="w-7 h-7 rounded-full border flex items-center justify-center shrink-0 cursor-pointer transition-opacity hover:opacity-85"
            style={{
              backgroundColor: p.controlBtnBg,
              borderColor: p.controlBtnBorder,
              color: p.headerIconTint,
            }}
          >
            <RotateCw id="strip-preview-refresh-icon" className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {showProgressBar && (() => {
          const clamped = Math.min(100, Math.max(0, progressPct));
          return (
            <div
              className="relative h-[3px] w-full rounded-full overflow-visible mt-0.5"
              style={{ backgroundColor: p.track }}
              role="progressbar"
              aria-valuenow={Math.round(clamped)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="absolute top-0 bottom-0 right-0 rounded-full transition-all duration-700"
                style={{
                  width: `${clamped}%`,
                  background: `linear-gradient(to left, ${p.accentBg}, ${p.accentGlow})`,
                }}
              />
              {clamped > 2 && clamped < 98 && (
                <span
                  aria-hidden="true"
                  className="absolute top-1/2 -translate-y-1/2 translate-x-1/2 w-[8px] h-[8px] rounded-full transition-all duration-700 pointer-events-none"
                  style={{
                    right: `${clamped}%`,
                    backgroundColor: p.accentGlow,
                    boxShadow: `0 0 0 2.5px ${p.accentBg}44, 0 0 8px ${p.accentGlow}`,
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
