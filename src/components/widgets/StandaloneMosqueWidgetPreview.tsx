/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  Image as ImageIcon,
  ImageOff,
  MapPin,
  Moon,
  Pin,
  RefreshCw,
  RotateCcw,
  Settings,
  Sun,
  Sunrise,
} from 'lucide-react';
import { toArabicNumbers } from '../../utils/hijri';
import type { PrayerName, PrayerTimes } from '../../types';
import { isPrayerTimeArrived } from './widgetContentHelpers';
import {
  applyPeriodTintToPalette,
  getHemmatyLookPalette,
  resolveWidgetBackdropScene,
  WIDGET_SCENE_OPTIONS,
  type WidgetBackdropSceneId,
} from './hemmatyLookPalette';

export interface StandaloneMosqueWidgetPreviewProps {
  variant: 'look_a' | 'look_b';
  title: string;
  subtitle?: string;
  internalTime: Date;
  prayerTimes: PrayerTimes | Record<string, string>;
  nextPrayer: string;
  nextPrayerArabic: string;
  nextPrayerTime: string;
  heroKicker: string;
  heroTitle: string;
  countdownLabel: string;
  progressPct: number;
  isFriday: boolean;
  isWhiteDays: boolean;
  showDate: boolean;
  cityLabel: string;
  hijriDateShort: string;
  hijriOffset?: number;
  prayedTodayMap: Record<string, boolean>;
  currentObligatoryPrayer: string;
  currentObligatoryArabic: string;
  isCurrentPrayed: boolean;
  subhaCount: number;
  tasbeehTarget: number;
  isDay: boolean;
  onToggleDay?: (isDay: boolean) => void;
  showPhoto: boolean;
  onTogglePhoto: (show: boolean) => void;
  sceneId: WidgetBackdropSceneId;
  onSelectScene: (scene: WidgetBackdropSceneId) => void;
  onTogglePrayer: (prayerKey: PrayerName) => void;
  onTasbihTap?: () => void;
  onResetTasbih?: () => void;
  onOpenSettings?: () => void;
  onPin: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  isLightWallpaper?: boolean;
  labelHeadingClass: string;
  labelSubClass: string;
  highlightedPrayerKey: string;
  metaTimeText: string;
  warningText?: string | null;
  dailyPrayedCount?: number;
  isPreAthanSoon?: boolean;
  smartHint?: string | null;
  themePreference?: 'auto' | 'period' | 'day' | 'night';
  onSelectThemePreference?: (pref: 'auto' | 'period' | 'day' | 'night') => void;
  periodColorsOverride?: { elapsed: string; remaining: string; crest: string } | null;
  smartActionLabel?: string;
  smartActionHint?: string;
  onSmartAction?: () => void;
  prayerStreakDays?: number;
  suggestedCityName?: string | null;
  onAcceptCityChange?: () => void;
}

function formatClockArabic(date: Date): { clock: string; suffix: string } {
  const h24 = date.getHours();
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const mins = String(date.getMinutes()).padStart(2, '0');
  return {
    clock: `${toArabicNumbers(h12)}:${toArabicNumbers(mins)}`,
    suffix: h24 >= 12 ? 'م' : 'ص',
  };
}

/**
 * 1:1 faithful React replica of Android's native `salah_widget_look_a_layout.xml` (4×3)
 * and standalone `salah_widget_look_b_layout.xml` (4×2) with emerald/mint Day/Night palette,
 * glowing seam with luminous tip dot, optional photo-free mode, and occasion scene switcher.
 */
export const StandaloneMosqueWidgetPreview: React.FC<StandaloneMosqueWidgetPreviewProps> = ({
  variant,
  title,
  subtitle,
  internalTime,
  prayerTimes,
  nextPrayerArabic,
  heroKicker,
  heroTitle,
  countdownLabel,
  progressPct,
  isFriday,
  isWhiteDays,
  showDate,
  cityLabel,
  hijriDateShort,
  hijriOffset = 0,
  prayedTodayMap,
  currentObligatoryPrayer,
  currentObligatoryArabic,
  isCurrentPrayed,
  subhaCount,
  tasbeehTarget,
  isDay,
  onToggleDay,
  showPhoto,
  onTogglePhoto,
  sceneId,
  onSelectScene,
  onTogglePrayer,
  onTasbihTap,
  onResetTasbih,
  onOpenSettings,
  onPin,
  onRefresh,
  isRefreshing = false,
  isLightWallpaper = false,
  labelHeadingClass,
  labelSubClass,
  highlightedPrayerKey,
  metaTimeText,
  warningText,
  dailyPrayedCount,
  isPreAthanSoon = false,
  smartHint,
  themePreference,
  onSelectThemePreference,
  periodColorsOverride,
  smartActionLabel,
  smartActionHint,
  onSmartAction,
  prayerStreakDays = 0,
  suggestedCityName,
  onAcceptCityChange,
}) => {
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const basePalette = getHemmatyLookPalette(isDay);
  const p =
    themePreference === 'period' && periodColorsOverride
      ? applyPeriodTintToPalette(basePalette, periodColorsOverride)
      : basePalette;
  const scene = resolveWidgetBackdropScene(sceneId, internalTime, !isDay, hijriOffset);
  const imgFailed = Boolean(failedSrcs[scene.src]);
  const isLookA = variant === 'look_a';
  const clampedPct = Math.min(100, Math.max(0, progressPct));
  const { clock, suffix } = formatClockArabic(internalTime);
  const dow = internalTime.getDay();
  const isMonFast = dow === 1;
  const isThuFast = dow === 4;
  const hasOccasionDot = isFriday || isWhiteDays || isMonFast || isThuFast;
  const occasionLabel = isFriday
    ? 'يوم الجمعة'
    : isWhiteDays
    ? 'الأيام البيض'
    : isMonFast
    ? 'صيام الإثنين'
    : 'صيام الخميس';
  const isAllPrayed = typeof dailyPrayedCount === 'number' && dailyPrayedCount >= 5;
  const seamStartColor = isPreAthanSoon || isAllPrayed ? p.goldText : p.accentFill;
  const seamGlowColor = isPreAthanSoon ? '#FFE6A3' : isAllPrayed ? '#FCE59B' : p.accentGlow;

  const schedule: Array<{ key: PrayerName; label: string }> = [
    { key: 'Fajr', label: 'الفجر' },
    { key: 'Sunrise', label: 'الشروق' },
    { key: 'Dhuhr', label: isFriday ? 'الجمعة' : 'الظهر' },
    { key: 'Asr', label: 'العصر' },
    { key: 'Maghrib', label: 'المغرب' },
    { key: 'Isha', label: 'العشاء' },
  ];

  const isMilestone = subhaCount > 0 && (subhaCount % 33 === 0 || subhaCount % 100 === 0);

  return (
    <div className="space-y-2.5 max-w-[540px] mx-auto w-full">
      {/* Header row with title + Day/Night + With Photo/No Photo + Pin */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
        <div className="text-right min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs sm:text-[13px] font-extrabold leading-snug ${labelHeadingClass}`}>
              {title}
            </span>
            <span className={`text-[10.5px] font-bold ${labelSubClass}`}>
              ·{' '}
              {themePreference === 'period'
                ? 'ألوان الأوقات'
                : themePreference === 'auto'
                ? `تلقائي (${isDay ? 'نهاري' : 'مسائي'})`
                : isDay
                ? 'نهاري'
                : 'مسائي'}{' '}
              · {showPhoto ? scene.label : 'بدون صورة'}
            </span>
          </div>
          {subtitle && (
            <span className={`text-[10.5px] font-medium block mt-0.5 leading-snug ${labelSubClass}`}>
              {subtitle}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0 self-start sm:self-auto flex-wrap">
          {(onSelectThemePreference || onToggleDay) && (
            <div
              role="group"
              aria-label="مظهر الويدجت"
              className={`flex items-center p-0.5 rounded-lg border ${
                isLightWallpaper ? 'bg-slate-900/5 border-slate-900/15' : 'bg-white/10 border-white/15'
              }`}
            >
              {onSelectThemePreference && (
                <>
                  <button
                    type="button"
                    onClick={() => onSelectThemePreference('auto')}
                    title="يتبدّل تلقائياً مع الشروق والمغرب"
                    className={`min-h-7 px-2 py-0.5 rounded-md text-[11px] font-bold cursor-pointer whitespace-nowrap transition-colors ${
                      themePreference === 'auto'
                        ? 'bg-amber-500 text-slate-950'
                        : isLightWallpaper
                        ? 'text-slate-700 hover:text-slate-900'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    تلقائي
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectThemePreference('period')}
                    title="يتلوّن تلقائياً بلون وقت الصلاة الحالي مثل شريط التقدم"
                    className={`min-h-7 px-2 py-0.5 rounded-md text-[11px] font-bold cursor-pointer whitespace-nowrap transition-colors ${
                      themePreference === 'period'
                        ? 'text-white'
                        : isLightWallpaper
                        ? 'text-slate-700 hover:text-slate-900'
                        : 'text-white/75 hover:text-white'
                    }`}
                    style={
                      themePreference === 'period' && periodColorsOverride
                        ? { backgroundColor: periodColorsOverride.elapsed }
                        : undefined
                    }
                  >
                    الأوقات
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => (onSelectThemePreference ? onSelectThemePreference('day') : onToggleDay?.(true))}
                className={`min-h-7 px-2.5 py-0.5 rounded-md text-[11px] font-bold cursor-pointer whitespace-nowrap transition-colors ${
                  (themePreference ? themePreference === 'day' : isDay)
                    ? 'bg-[#0B6E5C] text-white'
                    : isLightWallpaper
                    ? 'text-slate-700 hover:text-slate-900'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                نهاري
              </button>
              <button
                type="button"
                onClick={() => (onSelectThemePreference ? onSelectThemePreference('night') : onToggleDay?.(false))}
                className={`min-h-7 px-2.5 py-0.5 rounded-md text-[11px] font-bold cursor-pointer whitespace-nowrap transition-colors ${
                  (themePreference ? themePreference === 'night' : !isDay)
                    ? 'bg-[#18C794] text-[#04211B]'
                    : isLightWallpaper
                    ? 'text-slate-700 hover:text-slate-900'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                مسائي
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => onTogglePhoto(!showPhoto)}
            aria-pressed={!showPhoto}
            className={`min-h-8 px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer whitespace-nowrap flex items-center gap-1 transition-colors ${
              isLightWallpaper
                ? 'bg-slate-900/5 hover:bg-slate-900/10 border-slate-900/15 text-slate-800'
                : 'bg-white/10 hover:bg-white/18 border-white/15 text-white'
            }`}
          >
            {showPhoto ? (
              <>
                <ImageOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>بدون صورة</span>
              </>
            ) : (
              <>
                <ImageIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>مع صورة</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onPin}
            className="min-h-8 px-3 py-1 rounded-lg bg-accent text-white text-[11px] font-bold cursor-pointer whitespace-nowrap flex items-center gap-1 shrink-0"
          >
            <Pin className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>تثبيت</span>
          </button>
        </div>
      </div>

      {/* Occasion photo switcher strip (hidden gracefully when photo is off) */}
      {showPhoto && (
        <div
          className="flex items-center gap-1 overflow-x-auto no-scrollbar px-1"
          role="group"
          aria-label="اختيار صورة المناسبة"
        >
          {WIDGET_SCENE_OPTIONS.map((opt) => {
            const active = sceneId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelectScene(opt.id)}
                aria-pressed={active}
                className={`min-h-7 px-2.5 rounded-full text-[11px] font-bold whitespace-nowrap cursor-pointer border transition-colors shrink-0 ${
                  active
                    ? isDay
                      ? 'bg-[#0B6E5C] border-[#0B6E5C] text-white'
                      : 'bg-[#18C794] border-[#18C794] text-[#04211B]'
                    : isLightWallpaper
                    ? 'bg-slate-900/5 border-slate-900/12 text-slate-700 hover:bg-slate-900/10'
                    : 'bg-white/8 border-white/15 text-white/80 hover:bg-white/15'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Actual 1:1 Home-Screen Widget Card */}
      <div
        dir="rtl"
        className="w-full rounded-[26px] border overflow-hidden select-none shadow-[0_18px_40px_-16px_rgba(0,0,0,0.6)] transition-colors duration-200"
        style={{
          backgroundColor: p.panel,
          borderColor: p.panelBorder,
          color: p.primaryText,
        }}
      >
        {/* Top Scenic Hero / Tonal No-Photo Zone (identical proportions — zero jump!) */}
        <div
          className={`relative w-full overflow-hidden shrink-0 ${
            isLookA ? 'min-h-[218px] sm:min-h-[234px]' : 'min-h-[126px] sm:min-h-[138px]'
          } flex flex-col justify-between`}
          style={{
            background: `linear-gradient(155deg, ${p.noPhotoGradFrom} 0%, ${p.noPhotoGradVia} 54%, ${p.noPhotoGradTo} 100%)`,
          }}
        >
          {/* Full-bleed mosque backdrop image when enabled */}
          {showPhoto && !imgFailed && (
            <img
              src={scene.src}
              alt={scene.alt}
              onError={() => setFailedSrcs((prev) => ({ ...prev, [scene.src]: true }))}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover transition-all duration-300"
              style={{
                objectPosition: scene.objectPosition,
                filter: isDay ? 'brightness(1.06) saturate(0.88)' : 'brightness(0.88) saturate(0.95)',
              }}
            />
          )}

          {/* Readability scrims keeping text razor-sharp and mosque clear on the visual right */}
          {showPhoto && (
            <>
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{ background: p.scrimTop }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{ background: p.scrimBottom }}
              />
              {isDay && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{ backgroundColor: 'rgba(235, 246, 243, 0.36)' }}
                />
              )}
            </>
          )}

          {/* Subtle ornamental horizon glow when in No-Photo mode */}
          {!showPhoto && (
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background: isDay
                  ? 'radial-gradient(ellipse at 82% 45%, rgba(11,110,92,0.16) 0%, transparent 62%)'
                  : 'radial-gradient(ellipse at 82% 45%, rgba(24,199,148,0.18) 0%, transparent 60%)',
              }}
            />
          )}

          {/* Sky Header Row: Clock + Refresh + Settings (visual right in RTL) & Date + City (visual left) */}
          <div className="relative z-10 flex items-start justify-between gap-2 px-4 pt-3.5">
            {/* In RTL, first flex child sits on visual RIGHT: Clock + circular sky buttons */}
            <div className="flex items-center gap-1.5 shrink-0">
              <div
                className="flex items-baseline gap-1 font-extrabold tabular-nums leading-none"
                style={{ color: p.skyPrimaryText }}
              >
                <span className={isLookA ? 'text-[23px] sm:text-[26px]' : 'text-[20px] sm:text-[22px]'}>
                  {clock}
                </span>
                <span className={isLookA ? 'text-[14px]' : 'text-[12px]'}>{suffix}</span>
              </div>

              {onToggleDay && (
                <button
                  type="button"
                  onClick={() => onToggleDay(!isDay)}
                  aria-label={isDay ? 'التبديل للوضع المسائي' : 'التبديل للوضع النهاري'}
                  title={isDay ? 'التبديل للوضع المسائي' : 'التبديل للوضع النهاري'}
                  className="w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer transition-opacity hover:opacity-85 shrink-0 backdrop-blur-[2px]"
                  style={{
                    backgroundColor: p.skyCtrlBg,
                    borderColor: p.skyCtrlBorder,
                    color: isDay ? p.skyIconTint : p.goldText,
                  }}
                >
                  {isDay ? (
                    <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={onRefresh}
                aria-label="تحديث المواقيت"
                title="تحديث المواقيت"
                className="w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer transition-opacity hover:opacity-85 shrink-0 backdrop-blur-[2px]"
                style={{
                  backgroundColor: p.skyCtrlBg,
                  borderColor: p.skyCtrlBorder,
                  color: p.skyIconTint,
                }}
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 transition-transform duration-500 ${isRefreshing ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {onOpenSettings && (
                <button
                  type="button"
                  onClick={onOpenSettings}
                  aria-label="إعدادات الويدجت"
                  title="إعدادات الويدجت"
                  className="w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer transition-opacity hover:opacity-85 shrink-0 backdrop-blur-[2px]"
                  style={{
                    backgroundColor: p.skyCtrlBg,
                    borderColor: p.skyCtrlBorder,
                    color: p.skyIconTint,
                  }}
                >
                  <Settings className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* In RTL, second flex child sits on visual LEFT: Hijri Date + Occasion dot & City */}
            <div className="flex flex-col items-end gap-0.5 min-w-0 text-left">
              {showDate && (
                <div
                  className="flex items-center gap-1.5 text-[12px] font-bold leading-tight truncate max-w-full"
                  style={{ color: p.skySecondaryText }}
                >
                  {hasOccasionDot && (
                    <span
                      className="w-[7px] h-[7px] rounded-full shrink-0"
                      style={{ backgroundColor: p.goldText }}
                      title={occasionLabel}
                      aria-label={occasionLabel}
                    />
                  )}
                  <span className="truncate">{hijriDateShort}</span>
                  <Calendar className="w-3.5 h-3.5 shrink-0 opacity-90" aria-hidden="true" />
                </div>
              )}
              <div
                className="flex items-center gap-1 text-[11.5px] font-semibold leading-tight truncate max-w-full"
                style={{ color: p.skySecondaryText }}
              >
                <span className="truncate">{cityLabel}</span>
                <MapPin className="w-3 h-3 shrink-0 opacity-90" aria-hidden="true" />
              </div>
            </div>
          </div>

          {/* Hero Next Prayer Focus */}
          {isLookA ? (
            <div className="relative z-10 flex flex-col items-start text-right px-5 pt-3 pb-4 mt-auto max-w-[66%] sm:max-w-[62%]">
              <span
                className="text-[12.5px] font-bold leading-tight opacity-95"
                style={{ color: p.skySecondaryText }}
              >
                {heroKicker}
              </span>
              <span
                className="text-[28px] sm:text-[32px] font-black leading-tight mt-0.5 drop-shadow-[0_1px_6px_rgba(0,0,0,0.22)]"
                style={{ color: p.skyPrimaryText }}
              >
                {heroTitle}
              </span>
              <div
                className="mt-2.5 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border shadow-[0_6px_16px_-6px_rgba(0,0,0,0.35)]"
                style={{
                  backgroundColor: p.pillBg,
                  borderColor: p.pillBorder,
                  color: p.pillText,
                }}
              >
                <Clock className="w-3.5 h-3.5 shrink-0" style={{ color: p.pillIcon }} aria-hidden="true" />
                <span className="text-[13px] sm:text-[14px] font-extrabold tabular-nums whitespace-nowrap">
                  {countdownLabel}
                </span>
              </div>
              <div
                className="mt-1.5 flex items-center gap-1.5 text-[12px] font-bold tabular-nums flex-wrap"
                style={{ color: warningText ? p.warningText : suggestedCityName || smartHint ? p.goldText : p.skySecondaryText }}
              >
                <span style={{ color: p.skySecondaryText }}>{metaTimeText}</span>
                {warningText ? (
                  <span>· {warningText}</span>
                ) : suggestedCityName ? (
                  <button
                    type="button"
                    onClick={onAcceptCityChange}
                    className="underline decoration-dotted underline-offset-2 cursor-pointer hover:opacity-85"
                    style={{ color: p.goldText }}
                  >
                    · تغيّر موقعك إلى {suggestedCityName} · تحديث
                  </button>
                ) : smartHint ? (
                  <span>· {smartHint}</span>
                ) : null}
              </div>
            </div>
          ) : (
            /* Wide Design B (4×2): Compact open-sky hero leaving the right mosque clean */
            <div className="relative z-10 flex items-end justify-between gap-2 px-4 pb-3 pt-2 mt-auto">
              <div className="flex flex-col items-start min-w-0">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span
                    className="text-[20px] sm:text-[22px] font-black leading-none"
                    style={{ color: p.skyPrimaryText }}
                  >
                    {heroTitle}
                  </span>
                  <span
                    className="text-[11.5px] font-bold tabular-nums"
                    style={{ color: p.skySecondaryText }}
                  >
                    {metaTimeText}
                  </span>
                </div>
                <div
                  className="mt-1.5 inline-flex items-center gap-1 px-3 py-1 rounded-full border shadow-[0_4px_12px_-4px_rgba(0,0,0,0.32)]"
                  style={{
                    backgroundColor: p.pillBg,
                    borderColor: p.pillBorder,
                    color: p.pillText,
                  }}
                >
                  <Clock className="w-3 h-3 shrink-0" style={{ color: p.pillIcon }} aria-hidden="true" />
                  <span className="text-[12px] font-extrabold tabular-nums whitespace-nowrap">
                    {countdownLabel}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Glowing Emerald Progress Seam with Luminous Crest Dot (exact One UI signature) */}
        <div
          className="relative h-[3px] w-full"
          style={{ backgroundColor: p.track }}
          role="progressbar"
          aria-valuenow={Math.round(clampedPct)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`التقدم نحو ${nextPrayerArabic}`}
        >
          <div
            className="absolute top-0 bottom-0 right-0 transition-all duration-700"
            style={{
              width: `${clampedPct}%`,
              background: `linear-gradient(to left, ${seamStartColor}, ${seamGlowColor})`,
            }}
          />
          {clampedPct > 2 && clampedPct < 98 && (
            <span
              aria-hidden="true"
              className="absolute top-1/2 -translate-y-1/2 translate-x-1/2 w-[10px] h-[10px] rounded-full transition-all duration-700 pointer-events-none"
              style={{
                right: `${clampedPct}%`,
                backgroundColor: seamGlowColor,
                boxShadow: `0 0 0 3px ${seamStartColor}4D, 0 0 10px ${seamGlowColor}`,
              }}
            />
          )}
        </div>

        {/* Bottom Connected 6-Prayer Timeline */}
        <div
          className={`px-3 ${isLookA ? 'pt-2.5 pb-3' : 'pt-2.5 pb-3'}`}
          style={{ backgroundColor: p.panel }}
        >
          {isLookA && (
            <div className="flex items-center justify-between gap-2 mb-2 px-0.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className="text-[11px] font-extrabold truncate"
                  style={{ color: isAllPrayed ? p.goldText : p.secondaryText }}
                >
                  {isAllPrayed
                    ? 'ما شاء الله · أتممت ٥/٥'
                    : `تقدم اليوم · ${toArabicNumbers(dailyPrayedCount ?? 0)}/٥`}
                </span>
                {prayerStreakDays >= 1 && (
                  <span
                    title={`مستمر منذ ${toArabicNumbers(prayerStreakDays)} يوم على إتمام الصلوات الخمس`}
                    className="text-[10.5px] font-black tabular-nums shrink-0"
                    style={{ color: p.goldText }}
                  >
                    ✦ {toArabicNumbers(prayerStreakDays)}
                  </span>
                )}
              </div>

              {smartActionLabel && (
                <button
                  type="button"
                  onClick={onSmartAction}
                  title={smartActionHint || smartActionLabel}
                  className="min-h-[22px] px-2.5 rounded-full border text-[10px] font-bold cursor-pointer hover:opacity-85 transition-opacity whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: p.btnSecondaryBg,
                    borderColor: p.btnSecondaryBorder,
                    color: p.btnSecondaryText,
                  }}
                >
                  {smartActionLabel}
                </button>
              )}
            </div>
          )}
          <div className="relative flex items-start justify-between">
            {/* Horizontal hairline connecting all prayer circular badges */}
            <div
              aria-hidden="true"
              className="absolute top-[11px] right-[8%] left-[8%] h-[1px]"
              style={{ backgroundColor: p.divider }}
            />

            {schedule.map(({ key, label }) => {
              const isSunrise = key === 'Sunrise';
              const isActive = key === highlightedPrayerKey;
              const isPrayed = !isSunrise && prayedTodayMap[key] === true;
              const isArrived = !isSunrise && isPrayerTimeArrived(key, prayerTimes, internalTime);
              const rawTime = ((prayerTimes as Record<string, string>)[key] || '00:00')
                .replace(/\s*[صم]\s*$/g, '')
                .replace(/\s*(AM|PM)\s*$/gi, '')
                .trim();

              return (
                <button
                  key={key}
                  type="button"
                  disabled={isSunrise}
                  onClick={() => {
                    if (!isSunrise) onTogglePrayer(key);
                  }}
                  className={`relative z-10 flex-1 min-w-0 flex flex-col items-center gap-1 py-0.5 rounded-xl transition-colors ${
                    isSunrise ? 'cursor-default' : 'cursor-pointer hover:opacity-85'
                  }`}
                >
                  {/* Circular status badge */}
                  <span
                    className="w-[22px] h-[22px] rounded-full flex items-center justify-center border-[1.5px] transition-all shrink-0"
                    style={
                      isActive
                        ? {
                            backgroundColor: isDay ? p.accentFill : '#FFFFFF',
                            borderColor: p.accentGlow,
                            boxShadow: `0 0 0 3px ${p.accentFill}44`,
                          }
                        : isPrayed
                        ? {
                            backgroundColor: p.accentFill,
                            borderColor: p.accentGlow,
                            color: p.onAccentFg,
                          }
                        : isSunrise
                        ? {
                            backgroundColor: p.panelSoft,
                            borderColor: p.goldText,
                            color: p.goldText,
                          }
                        : isArrived
                        ? {
                            backgroundColor: p.badgeArrivedBg,
                            borderColor: p.badgeArrivedBorder,
                          }
                        : {
                            backgroundColor: p.panel,
                            borderColor: p.badgeFutureBorder,
                          }
                    }
                  >
                    {isPrayed && !isActive && <Check className="w-3 h-3 stroke-[2.8]" aria-hidden="true" />}
                    {isSunrise && !isActive && <Sunrise className="w-3 h-3" aria-hidden="true" />}
                  </span>

                  <span
                    className={`text-[11.5px] sm:text-[12px] leading-tight truncate max-w-full ${
                      isActive || isPrayed ? 'font-extrabold' : 'font-semibold'
                    }`}
                    style={{
                      color: isActive
                        ? p.activeCellTitle
                        : isPrayed
                        ? p.accentText
                        : isArrived
                        ? p.goldText
                        : p.secondaryText,
                    }}
                  >
                    {label}
                  </span>

                  <span
                    className={`text-[10.5px] sm:text-[11px] tabular-nums leading-none ${
                      isActive ? 'font-extrabold' : 'font-medium'
                    }`}
                    style={{
                      color: isActive ? p.accentText : p.mutedText,
                    }}
                  >
                    {toArabicNumbers(rawTime)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Look A Bottom Action Row (Mark Prayed | Tasbeeh | Reset) — omitted in Wide Look B */}
          {isLookA && (
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => onTogglePrayer(currentObligatoryPrayer as PrayerName)}
                className="flex-[1.2] min-w-0 h-[36px] px-3 rounded-full border text-[12px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: isCurrentPrayed ? p.btnDoneBg : p.btnPrimaryBg,
                  borderColor: isCurrentPrayed ? p.btnDoneBorder : p.btnPrimaryBorder,
                  color: isCurrentPrayed ? p.btnDoneText : p.btnPrimaryText,
                }}
              >
                {isCurrentPrayed && <Check className="w-3.5 h-3.5 shrink-0 stroke-[2.6]" aria-hidden="true" />}
                <span className="truncate">
                  {isCurrentPrayed ? `تم: ${currentObligatoryArabic}` : `توثيق ${currentObligatoryArabic}`}
                </span>
              </button>

              <button
                type="button"
                onClick={onTasbihTap}
                className="flex-1 min-w-0 h-[36px] px-3 rounded-full border text-[12px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors hover:opacity-90 whitespace-nowrap"
                style={{
                  backgroundColor: isMilestone ? p.activeCellBg : p.btnSecondaryBg,
                  borderColor: isMilestone ? p.activeCellBorder : p.btnSecondaryBorder,
                  color: isMilestone ? p.accentText : p.btnSecondaryText,
                }}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: p.accentText }}
                  aria-hidden="true"
                />
                <span className="tabular-nums truncate">
                  التسبيح {toArabicNumbers(subhaCount)}/{toArabicNumbers(tasbeehTarget)}
                </span>
              </button>

              {onResetTasbih && subhaCount > 0 && (
                <button
                  type="button"
                  onClick={onResetTasbih}
                  aria-label="إعادة تعيين التسبيح"
                  title="تصفير عداد التسبيح"
                  className="w-[36px] h-[36px] rounded-full border flex items-center justify-center shrink-0 cursor-pointer transition-opacity hover:opacity-85"
                  style={{
                    backgroundColor: p.btnSecondaryBg,
                    borderColor: p.btnSecondaryBorder,
                    color: p.btnSecondaryText,
                  }}
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StandaloneMosqueWidgetPreview;
