/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Image as ImageIcon,
  ImageOff,
  MapPin,
  Moon,
  Pin,
  RotateCw,
  Calendar,
  LayoutGrid,
} from 'lucide-react';
import { toArabicNumbers } from '../../utils/hijri';
import type { PrayerTimes } from '../../types';
import {
  syncPrayerHubPremiumPrefs,
  type NativeWidgetKind,
} from '../../services/athanAlarmPlugin';
import { isPrayerTimeArrived } from './widgetContentHelpers';

type PhpTheme = 'auto' | 'navy' | 'emerald' | 'onyx';
type PhpPreviewSize = 'compact' | 'standard' | 'expanded';

interface PhpLocalPrefs {
  theme: PhpTheme;
  showMosqueImage: boolean;
  showHijriDate: boolean;
  showPrayerTimeline: boolean;
  showMoonPhase: boolean;
}

const PHP_STORAGE_KEY = 'hemmaty_prayer_hub_premium_preview_prefs';

const DEFAULT_PHP_PREFS: PhpLocalPrefs = {
  theme: 'auto',
  showMosqueImage: true,
  showHijriDate: true,
  showPrayerTimeline: true,
  showMoonPhase: true,
};

const PHP_TIMELINE_KEYS = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const;

const PHP_THEME_OPTIONS: Array<{ id: PhpTheme; label: string; dot: string }> = [
  { id: 'auto', label: 'تلقائي', dot: 'bg-gradient-to-tr from-[#0d5944] via-[#EABF55] to-[#272b5e] border-[#EABF55]' },
  { id: 'navy', label: 'كحلي', dot: 'bg-[#071827] border-[#EABF55]' },
  { id: 'emerald', label: 'زمردي', dot: 'bg-[#063B35] border-[#10B981]' },
  { id: 'onyx', label: 'داكن', dot: 'bg-[#0B1218] border-[#B8C5C9]' },
];

function resolvePhpVisualTheme(
  theme: PhpTheme,
  date: Date
): {
  label: string;
  bgStyle: string;
  fadeFrom: string;
  fadeVia: string;
  glowStyle: string;
  borderClass: string;
} {
  if (theme === 'emerald') {
    return {
      label: 'زمردي',
      bgStyle: 'linear-gradient(135deg, #0d584f 0%, #063b35 55%, #042220 100%)',
      fadeFrom: 'rgba(6, 59, 53, 0.96)',
      fadeVia: 'rgba(6, 59, 53, 0.42)',
      glowStyle: 'radial-gradient(circle at 22% 32%, rgba(52, 211, 153, 0.24), transparent 62%)',
      borderClass: 'border-[#34D399]/40',
    };
  }
  if (theme === 'onyx') {
    return {
      label: 'داكن',
      bgStyle: 'linear-gradient(135deg, #1c2833 0%, #0d151d 55%, #070b10 100%)',
      fadeFrom: 'rgba(13, 21, 29, 0.96)',
      fadeVia: 'rgba(13, 21, 29, 0.42)',
      glowStyle: 'radial-gradient(circle at 22% 32%, rgba(184, 197, 201, 0.16), transparent 62%)',
      borderClass: 'border-[#B8C5C9]/30',
    };
  }
  if (theme === 'navy') {
    return {
      label: 'كحلي',
      bgStyle: 'linear-gradient(135deg, #102c44 0%, #081c2e 55%, #061420 100%)',
      fadeFrom: 'rgba(8, 28, 46, 0.96)',
      fadeVia: 'rgba(8, 28, 46, 0.42)',
      glowStyle: 'radial-gradient(circle at 22% 32%, rgba(234, 191, 85, 0.22), transparent 62%)',
      borderClass: 'border-[#EABF55]/38',
    };
  }
  const h = date.getHours();
  const isFriday = date.getDay() === 5;
  if (isFriday && h >= 6 && h <= 17) {
    return {
      label: 'تلقائي · الجمعة',
      bgStyle: 'linear-gradient(135deg, #0d5944 0%, #0a3f38 55%, #062221 100%)',
      fadeFrom: 'rgba(10, 63, 56, 0.96)',
      fadeVia: 'rgba(10, 63, 56, 0.40)',
      glowStyle: 'radial-gradient(circle at 20% 30%, rgba(234, 191, 85, 0.28), transparent 64%)',
      borderClass: 'border-[#EABF55]/45',
    };
  }
  if (h >= 4 && h <= 6) {
    return {
      label: 'تلقائي · الفجر',
      bgStyle: 'linear-gradient(135deg, #26285a 0%, #13193b 55%, #291a30 100%)',
      fadeFrom: 'rgba(19, 25, 59, 0.96)',
      fadeVia: 'rgba(19, 25, 59, 0.42)',
      glowStyle: 'radial-gradient(circle at 22% 34%, rgba(244, 180, 118, 0.24), transparent 64%)',
      borderClass: 'border-[#EABF55]/40',
    };
  }
  if (h >= 7 && h <= 15) {
    return {
      label: 'تلقائي · النهار',
      bgStyle: 'linear-gradient(135deg, #175c6e 0%, #0e3b4a 55%, #082433 100%)',
      fadeFrom: 'rgba(14, 59, 74, 0.96)',
      fadeVia: 'rgba(14, 59, 74, 0.40)',
      glowStyle: 'radial-gradient(circle at 22% 32%, rgba(125, 211, 252, 0.22), transparent 64%)',
      borderClass: 'border-[#7DD3FC]/35',
    };
  }
  if (h >= 16 && h <= 18) {
    return {
      label: 'تلقائي · الغروب',
      bgStyle: 'linear-gradient(135deg, #4b2814 0%, #281822 55%, #0c172b 100%)',
      fadeFrom: 'rgba(40, 24, 34, 0.96)',
      fadeVia: 'rgba(40, 24, 34, 0.40)',
      glowStyle: 'radial-gradient(circle at 20% 34%, rgba(245, 179, 66, 0.34), transparent 64%)',
      borderClass: 'border-[#EABF55]/50',
    };
  }
  return {
    label: 'تلقائي · الليل',
    bgStyle: 'linear-gradient(135deg, #102c44 0%, #081c2e 55%, #061420 100%)',
    fadeFrom: 'rgba(8, 28, 46, 0.96)',
    fadeVia: 'rgba(8, 28, 46, 0.42)',
    glowStyle: 'radial-gradient(circle at 20% 32%, rgba(234, 191, 85, 0.24), transparent 64%)',
    borderClass: 'border-[#EABF55]/38',
  };
}

const PHP_SIZE_OPTIONS: Array<{ id: PhpPreviewSize; label: string }> = [
  { id: 'compact', label: 'مدمج ٢×٢' },
  { id: 'standard', label: 'قياسي ٤×٢' },
  { id: 'expanded', label: 'موسّع ٤×٣' },
];

function stripMeridiem(raw: string): string {
  return raw.replace(/\s*[صم]\s*$/u, '').replace(/\s*(AM|PM)\s*$/i, '').trim();
}

export interface PrayerHubPremiumPreviewProps {
  prayerTimes: PrayerTimes | Record<string, string>;
  internalTime: Date;
  nextPrayer: string;
  currentObligatoryPrayer: string;
  timeRemainingStr: string;
  chronometerText: string;
  remainingFormatted: string;
  progressPct: number;
  getArabicName: (p: string) => string;
  hijriDateText: string;
  cityLabel: string;
  backdropImageSrc: string;
  prayedTodayMap: Record<string, boolean>;
  dailyPrayedCount: number;
  onTogglePrayer: (prayerKey: string) => void;
  onRequestPinWidget: (kind: NativeWidgetKind) => void;
  isLightWallpaper?: boolean;
}

export const PrayerHubPremiumPreview: React.FC<PrayerHubPremiumPreviewProps> = ({
  prayerTimes,
  internalTime,
  nextPrayer,
  currentObligatoryPrayer,
  chronometerText,
  remainingFormatted,
  progressPct,
  getArabicName,
  hijriDateText,
  cityLabel,
  backdropImageSrc,
  prayedTodayMap,
  dailyPrayedCount,
  onTogglePrayer,
  onRequestPinWidget,
  isLightWallpaper = false,
}) => {
  const [prefs, setPrefs] = useState<PhpLocalPrefs>(() => {
    try {
      const raw = typeof window !== 'undefined' ? window.localStorage.getItem(PHP_STORAGE_KEY) : null;
      return raw ? { ...DEFAULT_PHP_PREFS, ...(JSON.parse(raw) as Partial<PhpLocalPrefs>) } : DEFAULT_PHP_PREFS;
    } catch {
      return DEFAULT_PHP_PREFS;
    }
  });
  const [previewSize, setPreviewSize] = useState<PhpPreviewSize>('expanded');
  const [imgFailed, setImgFailed] = useState(false);
  const [spinning, setSpinning] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [backdropImageSrc]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PHP_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage errors
    }
    syncPrayerHubPremiumPrefs(prefs).catch(() => {});
  }, [prefs]);

  const themeVisual = resolvePhpVisualTheme(prefs.theme, internalTime);
  const nextPrayerName = nextPrayer === 'Sunrise' ? 'الشروق' : `صلاة ${getArabicName(nextPrayer)}`;
  const nextPrayerTime = toArabicNumbers((prayerTimes as Record<string, string>)[nextPrayer] || '٥:٠١ م');
  const currentObligatoryArabic = getArabicName(currentObligatoryPrayer);
  const isCurrentPrayed = prayedTodayMap[currentObligatoryPrayer] === true;
  const isCurrentArrived = isPrayerTimeArrived(currentObligatoryPrayer, prayerTimes, internalTime);
  const dailyCountText = `${toArabicNumbers(dailyPrayedCount)} / ٥`;
  const dailyLabel = dailyPrayedCount >= 5 ? 'اكتملت صلوات اليوم' : 'الصلوات المكتملة اليوم';
  const clampedPct = Math.min(100, Math.max(0, Math.round(progressPct)));

  const headingCls = isLightWallpaper ? 'text-slate-900' : 'text-[#F8FAFC]';
  const subCls = isLightWallpaper ? 'text-slate-600' : 'text-[#B8C5C9]';
  const controlBtnBase = isLightWallpaper
    ? 'border-slate-900/15 bg-slate-900/5 text-slate-800 hover:bg-slate-900/10'
    : 'border-white/15 bg-white/8 text-[#B8C5C9] hover:text-[#F8FAFC] hover:bg-white/12';

  const triggerSpin = () => {
    setSpinning(true);
    window.setTimeout(() => setSpinning(false), 550);
  };

  const renderPrimaryButton = (compactLabel: boolean) => {
    if (isCurrentPrayed) {
      return (
        <button
          type="button"
          onClick={() => onTogglePrayer(currentObligatoryPrayer)}
          className={`${
            compactLabel ? 'min-h-9 px-3.5 text-xs' : 'min-h-[46px] min-w-[136px] px-4 text-sm'
          } rounded-[14px] bg-gradient-to-b from-[#0D594E] to-[#063530] border border-[#10B981]/65 border-b-[3px] border-b-[#031F1B] shadow-[inset_0_1px_0_rgba(110,231,183,0.3)] text-[#6EE7B7] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-all active:translate-y-[1px]`}
        >
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{compactLabel ? 'تمت' : `تم توثيق ${currentObligatoryArabic}`}</span>
        </button>
      );
    }
    if (isCurrentArrived) {
      return (
        <button
          type="button"
          onClick={() => onTogglePrayer(currentObligatoryPrayer)}
          className={`${
            compactLabel ? 'min-h-9 px-3.5 text-xs' : 'min-h-[46px] min-w-[136px] px-4 text-sm'
          } rounded-[14px] bg-gradient-to-b from-[#34D399] via-[#10B981] to-[#0A9968] border-t border-[#A7F3D0]/70 border-b-[3px] border-b-[#05543B] shadow-[0_8px_16px_-6px_rgba(16,185,129,0.55),inset_0_1px_0_rgba(255,255,255,0.45)] text-[#071827] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-all active:translate-y-[1px]`}
        >
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{compactLabel ? 'تمت الصلاة' : `تمت الصلاة · ${currentObligatoryArabic}`}</span>
        </button>
      );
    }
    return (
      <span
        className={`${
          compactLabel ? 'min-h-9 px-3 text-xs' : 'min-h-[46px] min-w-[136px] px-4 text-xs'
        } rounded-[14px] bg-black/22 shadow-[inset_0_2px_4px_rgba(0,0,0,0.35)] border border-white/12 text-[#B8C5C9] font-bold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0`}
      >
        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{compactLabel ? 'المواقيت' : 'لم يدخل وقت الصلاة بعد'}</span>
      </span>
    );
  };

  // Arched mihrab-inspired feathered image panel matching Kotlin createFeatheredMosqueBitmap
  const renderMosquePanel = (sizeClass: string) => (
    <div
      style={{
        borderTopLeftRadius: '52% 40%',
        borderTopRightRadius: '52% 40%',
        borderBottomLeftRadius: '14px',
        borderBottomRightRadius: '14px',
      }}
      className={`relative overflow-hidden shrink-0 ${sizeClass}`}
    >
      {prefs.showMosqueImage && !imgFailed ? (
        <>
          <img
            src={backdropImageSrc}
            alt="صورة المسجد"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-center"
            referrerPolicy="no-referrer"
          />
          {/* Horizontal inner dissolve merging arch organically into card surface */}
          <div
            style={{
              background: `linear-gradient(to left, ${themeVisual.fadeFrom} 0%, ${themeVisual.fadeVia} 34%, transparent 72%)`,
            }}
            className="absolute inset-0 pointer-events-none"
          />
          <div
            style={{
              background: `linear-gradient(to top, ${themeVisual.fadeFrom} 0%, transparent 40%)`,
            }}
            className="absolute inset-0 pointer-events-none"
          />
          {/* Delicate warm golden arch rim light */}
          <div
            style={{
              borderTopLeftRadius: '52% 40%',
              borderTopRightRadius: '52% 40%',
              borderBottomLeftRadius: '14px',
              borderBottomRightRadius: '14px',
            }}
            className="absolute inset-0 border-t border-l border-[#FDE68A]/50 pointer-events-none"
          />
        </>
      ) : (
        <div className="w-full h-full bg-gradient-to-b from-[#063B35]/80 to-[#0A2233]/80 border border-[#EABF55]/25 flex items-center justify-center text-[#EABF55]/85">
          <Moon className="w-8 h-8" aria-hidden="true" />
        </div>
      )}
    </div>
  );

  const timelineKeys = previewSize === 'expanded' ? PHP_TIMELINE_KEYS : PHP_TIMELINE_KEYS.filter((k) => k !== 'Sunrise');

  return (
    <div className={`space-y-3 pt-4 border-t ${isLightWallpaper ? 'border-slate-900/10' : 'border-white/10'}`}>
      {/* Section Header + Independent Install Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
        <div className="text-right min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-sm font-black ${headingCls}`}>
              جديد · مركز الصلاة (طراز المحراب · {themeVisual.label})
            </span>
          </div>
          <p className={`text-[11px] font-medium mt-0.5 leading-snug ${subCls}`}>
            ويدجيت أندرويد مستقل بدمج ناعم على شكل محراب إسلامي وتدرّج لوني يتغيّر مع وقت اليوم
          </p>
        </div>
        <button
          type="button"
          onClick={() => onRequestPinWidget('prayer_hub_premium')}
          className="min-h-9 px-3.5 py-1.5 rounded-xl bg-[#10B981] hover:bg-[#0ea572] text-[#071827] font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Pin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>تثبيت مركز الصلاة</span>
        </button>
      </div>

      {/* Isolated Preferences Strip */}
      <div className="flex items-center gap-1.5 flex-wrap px-1">
        {PHP_SIZE_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setPreviewSize(opt.id)}
            className={`min-h-7 px-2.5 py-1 rounded-lg border text-[10.5px] font-bold cursor-pointer whitespace-nowrap transition-colors ${
              previewSize === opt.id
                ? isLightWallpaper
                  ? 'bg-amber-500/20 border-amber-700/50 text-amber-950'
                  : 'bg-[#EABF55]/20 border-[#EABF55]/70 text-[#EABF55]'
                : controlBtnBase
            }`}
          >
            {opt.label}
          </button>
        ))}

        <span className={`w-px h-4 mx-0.5 hidden sm:inline-block ${isLightWallpaper ? 'bg-slate-900/15' : 'bg-white/15'}`} />

        {PHP_THEME_OPTIONS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setPrefs((p) => ({ ...p, theme: t.id }))}
            className={`min-h-7 px-2 py-1 rounded-lg border text-[10.5px] font-bold cursor-pointer flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              prefs.theme === t.id
                ? isLightWallpaper
                  ? 'bg-emerald-600/15 border-emerald-700/50 text-emerald-950'
                  : 'bg-[#10B981]/18 border-[#10B981]/65 text-[#6EE7B7]'
                : controlBtnBase
            }`}
          >
            <span className={`w-2.5 h-2.5 rounded-full border shrink-0 ${t.dot}`} />
            <span>{t.label}</span>
          </button>
        ))}

        <button
          type="button"
          onClick={() => setPrefs((p) => ({ ...p, showMosqueImage: !p.showMosqueImage }))}
          className={`min-h-7 px-2 py-1 rounded-lg border text-[10.5px] font-bold cursor-pointer flex items-center gap-1 whitespace-nowrap ${
            prefs.showMosqueImage
              ? isLightWallpaper
                ? 'bg-emerald-600/15 border-emerald-700/50 text-emerald-950'
                : 'bg-[#10B981]/15 border-[#10B981]/50 text-[#6EE7B7]'
              : controlBtnBase
          }`}
        >
          {prefs.showMosqueImage ? (
            <ImageIcon className="w-3 h-3 shrink-0" aria-hidden="true" />
          ) : (
            <ImageOff className="w-3 h-3 shrink-0" aria-hidden="true" />
          )}
          <span>صورة المسجد</span>
        </button>

        <button
          type="button"
          onClick={() => setPrefs((p) => ({ ...p, showHijriDate: !p.showHijriDate }))}
          className={`min-h-7 px-2 py-1 rounded-lg border text-[10.5px] font-bold cursor-pointer flex items-center gap-1 whitespace-nowrap ${
            prefs.showHijriDate
              ? isLightWallpaper
                ? 'bg-emerald-600/15 border-emerald-700/50 text-emerald-950'
                : 'bg-[#10B981]/15 border-[#10B981]/50 text-[#6EE7B7]'
              : controlBtnBase
          }`}
        >
          <Calendar className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>التاريخ</span>
        </button>

        <button
          type="button"
          onClick={() => setPrefs((p) => ({ ...p, showPrayerTimeline: !p.showPrayerTimeline }))}
          className={`min-h-7 px-2 py-1 rounded-lg border text-[10.5px] font-bold cursor-pointer flex items-center gap-1 whitespace-nowrap ${
            prefs.showPrayerTimeline
              ? isLightWallpaper
                ? 'bg-emerald-600/15 border-emerald-700/50 text-emerald-950'
                : 'bg-[#10B981]/15 border-[#10B981]/50 text-[#6EE7B7]'
              : controlBtnBase
          }`}
        >
          <LayoutGrid className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>الخط الزمني</span>
        </button>
      </div>

      {/* Faithful Native Preview */}
      {previewSize === 'compact' ? (
        <div
          dir="rtl"
          style={{ background: themeVisual.bgStyle }}
          className={`relative overflow-hidden w-[186px] aspect-square mx-auto rounded-[22px] border border-b-[3px] border-b-black/65 p-3 flex flex-col justify-between shadow-[0_18px_30px_-14px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.22)] select-none ${themeVisual.borderClass} text-[#F8FAFC]`}
        >
          <div style={{ background: themeVisual.glowStyle }} className="absolute inset-0 pointer-events-none" />
          <div className="relative z-10 flex items-center justify-between gap-1.5">
            <span className="text-[15px] font-black truncate">{nextPrayerName}</span>
            <span className="text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-[10px] bg-[#10B981]/18 border border-[#10B981]/40 text-[#6EE7B7] shrink-0">
              {dailyCountText}
            </span>
          </div>

          <div className="relative z-10 text-center my-auto">
            <span dir="ltr" className="text-[26px] font-black tabular-nums leading-none text-[#EABF55] block">
              {chronometerText}
            </span>
            <span className="text-[11px] text-[#B8C5C9] font-medium block mt-1">
              متبقي للأذان
            </span>
          </div>

          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="text-[11.5px] font-bold tabular-nums px-2 py-0.5 rounded-[10px] bg-[#EABF55]/18 border border-[#EABF55]/40 text-[#EABF55] shrink-0">
              {nextPrayerTime}
            </span>
            <span
              className={`text-[11px] font-bold truncate ${
                isCurrentPrayed ? 'text-[#6EE7B7]' : isCurrentArrived ? 'text-[#EABF55]' : 'text-[#B8C5C9]'
              }`}
            >
              {isCurrentPrayed ? `✓ تمت ${currentObligatoryArabic}` : isCurrentArrived ? 'لم تُصلَّ بعد' : 'القادمة'}
            </span>
          </div>
        </div>
      ) : (
        <div
          dir="rtl"
          style={{ background: themeVisual.bgStyle }}
          className={`relative overflow-hidden w-full max-w-[540px] mx-auto rounded-[22px] border border-b-[3px] border-b-black/65 shadow-[0_20px_38px_-14px_rgba(0,0,0,0.82),inset_0_1px_0_rgba(255,255,255,0.22)] select-none ${
            previewSize === 'expanded' ? 'p-3.5 sm:p-4 space-y-3' : 'p-3 space-y-2.5'
          } ${themeVisual.borderClass} text-[#F8FAFC]`}
        >
          <div style={{ background: themeVisual.glowStyle }} className="absolute inset-0 pointer-events-none" />
          <div className="relative z-10 space-y-2.5">
          {/* A. Header */}
          {(prefs.showHijriDate || cityLabel) && (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                {prefs.showHijriDate && prefs.showMoonPhase && (
                  <Moon className="w-3.5 h-3.5 text-[#EABF55] shrink-0" aria-hidden="true" />
                )}
                {prefs.showHijriDate && (
                  <span className="text-[11.5px] font-bold text-[#B8C5C9] truncate tabular-nums">
                    {hijriDateText}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="flex items-center gap-1 text-[11.5px] font-bold text-[#F8FAFC] max-w-[120px] truncate">
                  <MapPin className="w-3 h-3 text-[#EABF55] shrink-0" aria-hidden="true" />
                  <span className="truncate">{cityLabel}</span>
                </span>
                <button
                  type="button"
                  onClick={triggerSpin}
                  aria-label="تحديث مركز الصلاة"
                  className="w-6 h-6 rounded-lg bg-white/[0.06] hover:bg-white/12 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <RotateCw
                    className={`w-3 h-3 text-[#B8C5C9] transition-transform duration-500 ${
                      spinning ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
            </div>
          )}

          {/* B & C. Hero + Dedicated Mosque Image Panel */}
          {previewSize === 'expanded' ? (
            <div className="flex items-stretch gap-3 min-h-[126px]">
              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <h5 className="text-[20px] font-black text-[#F8FAFC] leading-tight truncate">
                    {nextPrayerName}
                  </h5>
                  <span className="inline-block text-[13.5px] font-bold tabular-nums px-2.5 py-0.5 rounded-[10px] bg-[#EABF55]/18 border border-[#EABF55]/45 text-[#EABF55]">
                    {nextPrayerTime}
                  </span>
                </div>

                <div className="mt-2">
                  <span
                    dir="ltr"
                    className="text-[30px] sm:text-[32px] font-black tabular-nums leading-none text-[#EABF55] block"
                  >
                    {chronometerText}
                  </span>
                  <span className="text-[11px] font-medium text-[#B8C5C9] block mt-1">
                    متبقي للأذان · {remainingFormatted}
                  </span>
                </div>

                <div className="h-[5px] mt-2 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-l from-[#10B981] to-[#EABF55]"
                    style={{ width: `${clampedPct}%` }}
                  />
                </div>
              </div>

              {renderMosquePanel('w-[28%] min-w-[88px] max-w-[140px]')}
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex-1 min-w-0 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h5 className="text-[18px] font-black text-[#F8FAFC] leading-tight truncate">
                    {nextPrayerName}
                  </h5>
                  <span className="text-[13px] font-bold tabular-nums text-[#EABF55] block mt-0.5">
                    {nextPrayerTime}
                  </span>
                </div>
                <div className="text-left shrink-0">
                  <span dir="ltr" className="text-[24px] font-black tabular-nums leading-none text-[#EABF55] block">
                    {chronometerText}
                  </span>
                  <span className="text-[10.5px] text-[#B8C5C9] block mt-0.5">متبقي للأذان</span>
                </div>
              </div>
              {renderMosquePanel('w-[76px] h-[52px] hidden sm:block')}
            </div>
          )}

          {previewSize === 'standard' && (
            <div className="h-1 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-l from-[#10B981] to-[#EABF55]"
                style={{ width: `${clampedPct}%` }}
              />
            </div>
          )}

          {/* D. Prayer Timeline */}
          {prefs.showPrayerTimeline && (
            <div className={`grid gap-0.5 sm:gap-1 text-center ${previewSize === 'expanded' ? 'grid-cols-6' : 'grid-cols-5'}`}>
              {timelineKeys.map((pKey) => {
                const isSunrise = pKey === 'Sunrise';
                const isUpcoming = pKey === nextPrayer;
                const isPrayed = !isSunrise && prayedTodayMap[pKey] === true;
                const isArrived = !isSunrise && isPrayerTimeArrived(pKey, prayerTimes, internalTime);
                const isCurrentDue = !isSunrise && pKey === currentObligatoryPrayer && isArrived && !isPrayed;
                const label = isSunrise ? 'الشروق' : getArabicName(pKey);
                const time = toArabicNumbers(
                  stripMeridiem((prayerTimes as Record<string, string>)[pKey] || '٠٠:٠٠')
                );
                const stateSymbol = isSunrise
                  ? 'شروق'
                  : isPrayed
                  ? '✓'
                  : isUpcoming
                  ? 'قادم'
                  : isCurrentDue
                  ? '•'
                  : isArrived
                  ? '—'
                  : '◷';

                const cardCls = isSunrise
                  ? 'bg-gradient-to-b from-[#EABF55]/12 to-[#EABF55]/[0.03] border-[#EABF55]/25 text-[#9BAAB0] cursor-default'
                  : isPrayed
                  ? 'bg-gradient-to-b from-[#34D399]/28 to-[#0C6D50]/20 border-[#34D399]/60 border-b-2 border-b-[#033626] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] text-[#6EE7B7] cursor-pointer'
                  : isUpcoming || isCurrentDue
                  ? 'bg-gradient-to-b from-[#EABF55]/34 via-[#EABF55]/18 to-[#B8841E]/18 border-[#EABF55]/85 border-b-2 border-b-[#4A3206] shadow-[0_5px_12px_-4px_rgba(234,191,85,0.45),inset_0_1px_0_rgba(255,247,214,0.4)] text-[#FDE68A] cursor-pointer -translate-y-[1px]'
                  : isArrived
                  ? 'bg-gradient-to-b from-white/10 to-white/[0.03] border-dashed border-[#B8C5C9]/45 text-[#B8C5C9] cursor-pointer'
                  : 'bg-black/22 shadow-[inset_0_2px_4px_rgba(0,0,0,0.32)] border-white/10 text-[#7D8E95] cursor-not-allowed';

                return (
                  <button
                    key={pKey}
                    type="button"
                    disabled={isSunrise}
                    aria-disabled={(!isSunrise && !isArrived && !isPrayed) || undefined}
                    onClick={() => !isSunrise && onTogglePrayer(pKey)}
                    className={`py-1.5 px-0.5 rounded-[12px] border flex flex-col items-center justify-center gap-0.5 min-w-0 overflow-hidden transition-all ${cardCls}`}
                  >
                    <span className="text-[8.5px] sm:text-[9.5px] font-bold leading-none whitespace-nowrap">{stateSymbol}</span>
                    <span className={`font-extrabold leading-tight whitespace-nowrap ${isSunrise ? 'text-[9px] sm:text-[10px]' : 'text-[9.5px] sm:text-[11px]'}`}>
                      {label}
                    </span>
                    <span className={`tabular-nums font-bold leading-tight whitespace-nowrap ${isSunrise ? 'text-[9px] sm:text-[10px] text-[#B8C5C9]' : 'text-[9.5px] sm:text-[10.5px] text-[#F8FAFC]'}`}>
                      {time}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* E & F. Daily Progress + Primary Action */}
          <div className="flex items-center justify-between gap-3 pt-0.5">
            {previewSize === 'expanded' ? (
              <div className="min-w-0">
                <span className="text-[16px] font-black tabular-nums text-[#F8FAFC] block leading-tight">
                  {dailyCountText}
                </span>
                <span className="text-[11px] font-medium text-[#B8C5C9] block truncate mt-0.5">
                  {dailyLabel}
                </span>
              </div>
            ) : (
              <span className="text-[12px] font-bold tabular-nums px-2.5 py-1 rounded-[10px] bg-[#10B981]/18 border border-[#10B981]/45 text-[#6EE7B7] shrink-0">
                {dailyCountText}
              </span>
            )}
            {renderPrimaryButton(previewSize === 'standard')}
          </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PrayerHubPremiumPreview;
