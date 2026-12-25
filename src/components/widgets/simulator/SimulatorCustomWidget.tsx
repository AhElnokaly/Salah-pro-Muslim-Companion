/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { toArabicNumbers } from '../../../utils/hijri';
import { getMoonPhaseInfo } from '../../../utils/moonPhase';
import type { AppSettings, PrayerTimes } from '../../../types';
import { BellOff, Bell, Compass, Moon, Clock, CircleDot, RotateCcw, Check } from 'lucide-react';
import type { WidgetTheme } from '../WidgetControls';
import { FourStageWidgetProgressBar } from '../FourStageWidgetProgressBar';
import { isPrayerTimeArrived } from '../widgetContentHelpers';

export interface SimulatorCustomWidgetProps {
  themeClass: string;
  widgetTheme?: WidgetTheme;
  cardSize?: 'compact' | 'medium' | 'large';
  showDate: boolean;
  dayNameArabic: string;
  currentDayDigit: number;
  currentMonthName: string;
  currentYear: number;
  showMoonPhase: boolean;
  clockStyle: 'none' | 'digital' | 'analog';
  internalTime: Date;
  hrDeg: number;
  minDeg: number;
  secDeg: number;
  prayerDisplay: 'none' | 'next_only' | 'all_prayers';
  nextPrayer: string;
  currentPrayer: string;
  prayerTimes: PrayerTimes | Record<string, string>;
  showProgressBar: boolean;
  timeRemainingStr: string;
  getFormattedTimeRemaining: (tStr: string) => string;
  getChronometerClock?: (tStr: string) => string;
  getPrayerProgressPercent: () => number;
  getArabicName: (p: string) => string;
  showKhushuBtn?: boolean;
  showMarkPrayedBtn?: boolean;
  showLiveChronometer?: boolean;
  prayedTodayMap?: Record<string, boolean>;
  currentObligatoryPrayer?: string;
  onToggleMarkPrayed?: (prayerKey?: string) => void;
  currentDhikrText?: string;
  onCycleDhikr?: () => void;
  showDhikr: boolean;
  showAyah: boolean;
  showQibla: boolean;
  settings: AppSettings;
  showSubhaBtn: boolean;
  subhaCount: number;
  setSubhaCount: React.Dispatch<React.SetStateAction<number>>;
}

export const SimulatorCustomWidget: React.FC<SimulatorCustomWidgetProps> = ({
  themeClass,
  widgetTheme = 'dark-blue',
  cardSize = 'medium',
  showDate,
  dayNameArabic,
  currentDayDigit,
  currentMonthName,
  currentYear,
  showMoonPhase,
  clockStyle,
  internalTime,
  hrDeg,
  minDeg,
  secDeg,
  prayerDisplay,
  nextPrayer,
  currentPrayer,
  prayerTimes,
  showProgressBar,
  timeRemainingStr,
  getFormattedTimeRemaining,
  getChronometerClock,
  getPrayerProgressPercent,
  getArabicName,
  showKhushuBtn = true,
  showMarkPrayedBtn = true,
  showLiveChronometer = true,
  prayedTodayMap = {},
  currentObligatoryPrayer = 'Dhuhr',
  onToggleMarkPrayed,
  currentDhikrText = '«سُبْحَانَ اللَّهِ وَبِحَمْدِهِ ، سُبْحَانَ اللَّهِ الْعَظِيمِ»',
  onCycleDhikr,
  showDhikr,
  showAyah,
  showQibla,
  settings,
  showSubhaBtn,
  subhaCount,
  setSubhaCount,
}) => {
  const [isSimulatedKhushu, setIsSimulatedKhushu] = useState(false);

  const isCompact = cardSize === 'compact';
  const isLarge = cardSize === 'large';
  const isMaterialYou = widgetTheme === 'material_you';
  const isCurrentPrayed = prayedTodayMap[currentObligatoryPrayer] === true;
  const obligatoryLabel = getArabicName(currentObligatoryPrayer);

  return (
    <div
      className={`w-full rounded-[22px] p-3 flex flex-col justify-between transition-all duration-300 border text-right select-none relative overflow-hidden shadow-xl ${
        isCompact ? 'min-h-[140px] space-y-1.5' : isLarge ? 'min-h-[260px] space-y-2.5' : 'min-h-[185px] space-y-2'
      } ${themeClass}`}
      dir="rtl"
    >
      {/* Real Mosque Backdrop adhering to AGENTS.md (hidden on Material You so system colors shine) */}
      {!isMaterialYou && (
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden shrink-0 z-0">
          <img
            src="/images/mosque_dark.jpg"
            alt="خلفية المسجد"
            className="w-full h-full object-cover object-center"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-[#070E20]/75" />
        </div>
      )}

      {/* Subtle ambient glow */}
      <div className="absolute -top-10 -end-10 w-24 h-24 bg-amber-400/10 rounded-full blur-xl pointer-events-none z-0" />

      {/* Content wrapper */}
      <div className="relative z-10 flex flex-col justify-between h-full w-full space-y-2">
        {/* HEADER */}
        {showDate && (
          <div className="flex justify-between items-center border-b border-white/10 pb-1.5 text-[8.5px] font-bold">
            <span className="text-white/95 flex items-center gap-1 truncate">
              <span>{dayNameArabic}</span>
              <span>•</span>
              <span className="text-amber-300 tabular-nums font-black">
                {toArabicNumbers(currentDayDigit)} {currentMonthName} {toArabicNumbers(currentYear)} هـ
              </span>
            </span>
            {showMoonPhase && (
              <span className="text-amber-300 bg-amber-400/15 px-1.5 py-0.5 rounded-full text-[7.5px] flex items-center gap-1 font-bold shrink-0 border border-amber-400/20">
                <Moon className="w-2.5 h-2.5 shrink-0" />
                <span>{getMoonPhaseInfo(currentDayDigit).name}</span>
              </span>
            )}
          </div>
        )}

        {/* CLOCK SECTION */}
        {clockStyle === 'digital' && (
          <div className="text-center py-1 bg-black/25 rounded-xl border border-white/5">
            <span className="text-[17px] font-black tabular-nums tracking-widest text-white leading-none block">
              {toArabicNumbers(
                internalTime.toLocaleTimeString('ar-EG', {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: isCompact ? undefined : '2-digit',
                })
              )}
            </span>
            {!isCompact && (
              <span className="text-[6.5px] font-bold text-amber-300/80 block mt-0.5">التوقيت المحلي</span>
            )}
          </div>
        )}

        {clockStyle === 'analog' && (
          <div className="flex items-center justify-center gap-2.5 py-1">
            <div className="w-[48px] h-[48px] rounded-full bg-black/40 border border-white/20 relative flex items-center justify-center shrink-0 shadow-inner">
              <span className="absolute top-0.5 text-[5.5px] font-black text-amber-400">١٢</span>
              <span className="absolute end-1 text-[5.5px] font-black text-white/40">٣</span>
              <span className="absolute bottom-0.5 text-[5.5px] font-black text-white/40">٦</span>
              <span className="absolute start-1 text-[5.5px] font-black text-white/40">٩</span>

              <div
                className="absolute bg-gradient-to-t from-amber-400 to-amber-200 rounded-full"
                style={{
                  width: '2px',
                  height: '13px',
                  left: '50%',
                  bottom: '50%',
                  transformOrigin: 'bottom center',
                  transform: `translateX(-50%) rotate(${hrDeg}deg)`,
                }}
              />
              <div
                className="absolute bg-white rounded-full"
                style={{
                  width: '1.5px',
                  height: '17px',
                  left: '50%',
                  bottom: '50%',
                  transformOrigin: 'bottom center',
                  transform: `translateX(-50%) rotate(${minDeg}deg)`,
                }}
              />
              <div
                className="absolute bg-red-400 rounded-full"
                style={{
                  width: '1px',
                  height: '19px',
                  left: '50%',
                  bottom: '50%',
                  transformOrigin: 'bottom center',
                  transform: `translateX(-50%) rotate(${secDeg}deg)`,
                }}
              />
              <div className="w-1.5 h-1.5 rounded-full bg-red-500 border border-white z-10" />
            </div>
            <div className="text-right">
              <span className="text-[7px] font-bold text-amber-300/90 block">الساعة</span>
              <span className="text-[10.5px] tabular-nums font-black text-white">
                {toArabicNumbers(
                  internalTime.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
                )}
              </span>
            </div>
          </div>
        )}

        {/* PRAYER DISPLAY */}
        {prayerDisplay !== 'none' && (
          <div className="bg-black/30 p-2 rounded-xl border border-white/10 space-y-1.5">
            <div className="flex justify-between items-center text-[9px] gap-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-black text-white truncate">
                  الصلاة القادمة: صلاة {getArabicName(nextPrayer)}
                </span>
              </div>
              <span className="text-[8.5px] tabular-nums font-black text-amber-300 bg-amber-400/15 px-1.5 py-0.5 rounded-md border border-amber-400/25 shrink-0">
                {toArabicNumbers((prayerTimes as Record<string, string>)[nextPrayer] || '')}
              </span>
            </div>

            {showProgressBar && (
              <div className="space-y-1 pt-1 border-t border-white/5">
                <div className="flex justify-between items-center text-[7.5px] font-bold gap-1">
                  <span className="text-amber-200/90 flex items-center gap-1 min-w-0">
                    <Clock className="w-2.5 h-2.5 shrink-0" />
                    <span className="truncate">
                      متبقي: {getFormattedTimeRemaining(timeRemainingStr)}
                    </span>
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    {showLiveChronometer && getChronometerClock && (
                      <span
                        dir="ltr"
                        className="tabular-nums font-mono font-black text-[7.5px] text-emerald-300 bg-emerald-500/15 px-1 py-0.5 rounded border border-emerald-400/25"
                      >
                        {toArabicNumbers(getChronometerClock(timeRemainingStr))}
                      </span>
                    )}
                    <span className="text-white/60 tabular-nums text-[7px]">
                      ({toArabicNumbers(getPrayerProgressPercent())}٪)
                    </span>
                  </div>
                </div>
                <FourStageWidgetProgressBar progressPct={getPrayerProgressPercent()} compact />
              </div>
            )}
          </div>
        )}

        {/* ALL PRAYERS ROW */}
        {(prayerDisplay === 'all_prayers' || (!isCompact && prayerDisplay !== 'none')) && (
          <div className="grid grid-cols-6 gap-1 text-center bg-black/30 rounded-xl p-1 border border-white/10">
            {(['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const).map((pName) => {
              const isCurrent = currentPrayer === pName;
              const isNext = nextPrayer === pName;
              const isPrayed = pName !== 'Sunrise' && prayedTodayMap[pName] === true;
              const isArrived = pName !== 'Sunrise' && isPrayerTimeArrived(pName, prayerTimes, internalTime);
              const isFutureUnprayed = pName !== 'Sunrise' && !isArrived && !isPrayed;
              const prayerTime = (prayerTimes as Record<string, string>)[pName] || '٠٠:٠٠';
              const label = pName === 'Sunrise' ? 'الشروق' : getArabicName(pName);
              return (
                <button
                  key={pName}
                  type="button"
                  onClick={() => pName !== 'Sunrise' && onToggleMarkPrayed?.(pName)}
                  disabled={pName === 'Sunrise' || !onToggleMarkPrayed}
                  aria-disabled={isFutureUnprayed || undefined}
                  title={
                    pName === 'Sunrise'
                      ? undefined
                      : isFutureUnprayed
                      ? `لم يدخل وقت صلاة ${label} بعد`
                      : undefined
                  }
                  className={`py-1 px-0.5 rounded-lg transition-colors cursor-pointer disabled:cursor-default ${
                    isNext
                      ? 'bg-amber-400 text-zinc-950 font-black'
                      : isPrayed
                      ? 'bg-emerald-500/25 text-emerald-200 font-bold border border-emerald-400/40'
                      : isCurrent
                      ? 'bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/35'
                      : isFutureUnprayed
                      ? 'text-white/45 border border-dashed border-white/10 cursor-not-allowed'
                      : 'text-white/80 hover:bg-white/5'
                  }`}
                >
                  <span className={`text-[6px] block truncate ${pName === 'Sunrise' ? 'text-amber-300/90 font-bold' : 'font-bold'}`}>
                    {isPrayed ? `${label} ✓` : label}
                  </span>
                  <span className="text-[7px] block font-black tabular-nums mt-0.5 leading-none">
                    {toArabicNumbers(prayerTime)}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* SPIRITUAL CONTENT (Tappable to cycle Dhikr) */}
        {!isCompact && showDhikr && (
          <button
            type="button"
            onClick={() => onCycleDhikr?.()}
            className="text-center py-0.5 w-full cursor-pointer hover:opacity-90 transition-opacity"
            title="اضغط لتبديل الذكر"
          >
            <p className="text-[8.5px] font-black text-amber-100/95 font-serif leading-snug">
              {currentDhikrText}
            </p>
          </button>
        )}

        {isLarge && showAyah && (
          <div className="text-center py-1 bg-white/5 rounded-xl px-2 border border-white/5">
            <p className="text-[8px] font-bold text-emerald-200 font-serif leading-snug">
              «أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ» [الرعد: ٢٨]
            </p>
          </div>
        )}

        {/* QIBLA DIRECTION */}
        {showQibla && (
          <div className="flex justify-between items-center bg-black/25 px-2 py-1 rounded-xl text-[7.5px] border border-white/5">
            <span className="font-bold text-amber-300 flex items-center gap-1">
              <Compass className="w-2.5 h-2.5" />
              <span>القبلة: ١٣٦° جنوب شرق</span>
            </span>
            <span className="text-white/60 truncate">{settings.cityName || 'الإسكندرية'}</span>
          </div>
        )}

        {/* BOTTOM ACTION BAR */}
        {(showSubhaBtn || showMarkPrayedBtn || showKhushuBtn) && (
          <div className="flex items-center justify-between gap-1 pt-0.5">
            {showSubhaBtn && (
              <div className="flex items-center gap-1 flex-1 min-w-0">
                <button
                  type="button"
                  onClick={() => setSubhaCount((c) => c + 1)}
                  className="flex-1 bg-amber-400 hover:bg-amber-300 active:scale-95 text-zinc-950 font-black text-[8px] py-1 px-1.5 rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap truncate"
                >
                  <CircleDot className="w-2.5 h-2.5 shrink-0" />
                  <span>تسبيح ({toArabicNumbers(subhaCount)})</span>
                </button>
                {subhaCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setSubhaCount(0)}
                    aria-label="تصفير التسبيح"
                    className="bg-amber-400/20 hover:bg-amber-400/30 text-amber-300 font-black p-1 rounded-lg border border-amber-400/30 cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            )}

            {showMarkPrayedBtn && (
              <button
                type="button"
                onClick={() => onToggleMarkPrayed?.(currentObligatoryPrayer)}
                className={`py-1 px-1.5 rounded-lg text-[7.5px] font-black transition-all flex items-center justify-center gap-0.5 cursor-pointer shrink-0 border whitespace-nowrap ${
                  isCurrentPrayed
                    ? 'bg-emerald-400 text-zinc-950 border-emerald-300'
                    : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border-emerald-400/35'
                }`}
              >
                <Check className="w-2.5 h-2.5 shrink-0" />
                <span>{isCurrentPrayed ? `تم (${obligatoryLabel})` : `صليت ${obligatoryLabel}`}</span>
              </button>
            )}

            {showKhushuBtn && (
              <button
                type="button"
                onClick={() => setIsSimulatedKhushu(!isSimulatedKhushu)}
                className={`py-1 px-1.5 rounded-lg text-[7.5px] font-black transition-all flex items-center justify-center gap-0.5 cursor-pointer shrink-0 border whitespace-nowrap ${
                  isSimulatedKhushu
                    ? 'bg-emerald-500 text-zinc-950 border-emerald-400'
                    : 'bg-white/10 hover:bg-white/15 text-white/90 border-white/10'
                }`}
              >
                {isSimulatedKhushu ? <BellOff className="w-2.5 h-2.5 shrink-0" /> : <Bell className="w-2.5 h-2.5 shrink-0" />}
                <span>{isSimulatedKhushu ? 'الخشوع نشط' : 'الخشوع'}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SimulatorCustomWidget;
