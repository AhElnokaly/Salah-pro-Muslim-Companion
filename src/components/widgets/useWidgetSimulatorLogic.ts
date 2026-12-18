/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useAuthoritativeClock } from '../../hooks/useAuthoritativeClock';
import { toArabicNumbers } from '../../utils/hijri';
import { parseTimeToMinutes } from '../../utils/prayerCalc';
import { formatDateKey } from '../../utils/prayerDayBoundary';
import { AppSettings, DailyPrayerLogs, PrayerTimes } from '../../types';
import { updateNativeWidgetData } from '../../services/athanAlarmPlugin';
import { generateWidgetSvg } from './widgetSvgGenerator';
import { WidgetType, WidgetTheme } from './WidgetControls';

export const CURATED_ADHKAR = [
  '«سُبْحَانَ اللَّهِ وَبِحَمْدِهِ ، سُبْحَانَ اللَّهِ الْعَظِيمِ»',
  '«أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ» [الرعد: ٢٨]',
  '«لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ»',
  '«اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ ﷺ»',
  '«أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ»',
  '«فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ» [البقرة: ١٥٢]',
  '«لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ»',
  '«رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ»',
] as const;

export interface WallpaperOption {
  id: string;
  name: string;
  style: string;
}

export const WALLPAPERS: WallpaperOption[] = [
  { id: 'starry', name: 'نجوم', style: 'bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-sky-950 via-zinc-950 to-black border-sky-950' },
  { id: 'desert', name: 'صحراء', style: 'bg-gradient-to-tr from-[#1f1235] via-[#481d3d] to-[#99413b] border-pink-900/30' },
  { id: 'forest', name: 'غابة', style: 'bg-gradient-to-b from-[#061f18] via-[#0c2e26] to-[#143d34] border-emerald-950' },
  { id: 'slate', name: 'رمادي', style: 'bg-[#111720] border-zinc-700' },
  { id: 'light', name: 'نهار', style: 'bg-gradient-to-br from-amber-50 via-sky-50 to-emerald-50 border-amber-200' },
];

export interface UseWidgetSimulatorLogicProps {
  prayerTimes: PrayerTimes | Record<string, string>;
  settings: AppSettings;
  setSettings?: React.Dispatch<React.SetStateAction<AppSettings>>;
  prayerLogs?: Record<string, DailyPrayerLogs>;
  setPrayerLogs?: React.Dispatch<React.SetStateAction<Record<string, DailyPrayerLogs>>>;
  currentPrayer?: string;
  nextPrayer?: string;
  timeRemainingStr?: string;
  hijri?: {
    day: number;
    month: number;
    year: number;
    monthName: string;
    fullString: string;
  };
  dayNameArabic?: string;
  gregorianStr?: string;
}

export function useWidgetSimulatorLogic({
  prayerTimes,
  settings,
  setSettings,
  prayerLogs,
  setPrayerLogs,
  currentPrayer = 'Dhuhr',
  nextPrayer = 'Asr',
  timeRemainingStr = '02:15:30',
  hijri,
  dayNameArabic = 'الجمعة',
  gregorianStr = '١٧ يوليو ٢٠٢٦',
}: UseWidgetSimulatorLogicProps) {
  const [widgetType, setWidgetType] = useState<WidgetType>('custom');
  const [widgetTheme, setWidgetTheme] = useState<WidgetTheme>(
    (settings?.pinnedWidget?.theme as WidgetTheme) || 'dark-blue'
  );
  const [activeWallpaper, setActiveWallpaper] = useState(settings?.pinnedWidget?.wallpaper || 'starry');
  const internalTime = useAuthoritativeClock();
  const [subhaCount, setSubhaCount] = useState<number>(0);
  const [dhikrIndex, setDhikrIndex] = useState<number>(0);
  const [localPrayedMap, setLocalPrayedMap] = useState<Record<string, boolean>>({});
  const [isKhushuPreviewActive, setIsKhushuPreviewActive] = useState<boolean>(false);
  const [, setIsPinned] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const [clockStyle, setClockStyle] = useState<'none' | 'digital' | 'analog'>(
    settings?.pinnedWidget?.clockStyle || 'none'
  );
  const [showMoonPhase, setShowMoonPhase] = useState<boolean>(
    settings?.pinnedWidget?.showMoonPhase ?? true
  );
  const [prayerDisplay, setPrayerDisplay] = useState<'none' | 'next_only' | 'all_prayers'>(
    settings?.pinnedWidget?.prayerDisplay || 'all_prayers'
  );
  const [showDate, setShowDate] = useState<boolean>(
    settings?.pinnedWidget?.showDate ?? true
  );
  const [showDhikr, setShowDhikr] = useState<boolean>(
    settings?.pinnedWidget?.showDhikr ?? false
  );
  const [showAyah, setShowAyah] = useState<boolean>(
    settings?.pinnedWidget?.showAyah ?? false
  );
  const [showQibla, setShowQibla] = useState<boolean>(
    settings?.pinnedWidget?.showQibla ?? false
  );
  const [showSubhaBtn, setShowSubhaBtn] = useState<boolean>(
    settings?.pinnedWidget?.showSubhaBtn ?? false
  );
  const [showProgressBar, setShowProgressBar] = useState<boolean>(
    settings?.pinnedWidget?.showProgressBar ?? true
  );
  const [cardSize, setCardSize] = useState<'compact' | 'medium' | 'large'>(
    settings?.pinnedWidget?.cardSize || 'medium'
  );
  const [showKhushuBtn, setShowKhushuBtn] = useState<boolean>(
    settings?.pinnedWidget?.showKhushuBtn ?? false
  );
  const [showMarkPrayedBtn, setShowMarkPrayedBtn] = useState<boolean>(
    settings?.pinnedWidget?.showMarkPrayedBtn ?? true
  );
  const [showLiveChronometer, setShowLiveChronometer] = useState<boolean>(
    settings?.pinnedWidget?.showLiveChronometer ?? true
  );

  const currentWallpaper = WALLPAPERS.find((w) => w.id === activeWallpaper) || WALLPAPERS[0];

  const todayKey = useMemo(() => formatDateKey(internalTime), [internalTime]);

  const prayedTodayMap = useMemo<Record<string, boolean>>(() => {
    if (prayerLogs) {
      const todayLogs = prayerLogs[todayKey] || {};
      return {
        Fajr: todayLogs.Fajr?.status === 'A' || todayLogs.Fajr?.status === 'B' || todayLogs.Fajr?.status === 'done',
        Dhuhr: todayLogs.Dhuhr?.status === 'A' || todayLogs.Dhuhr?.status === 'B' || todayLogs.Dhuhr?.status === 'done',
        Asr: todayLogs.Asr?.status === 'A' || todayLogs.Asr?.status === 'B' || todayLogs.Asr?.status === 'done',
        Maghrib: todayLogs.Maghrib?.status === 'A' || todayLogs.Maghrib?.status === 'B' || todayLogs.Maghrib?.status === 'done',
        Isha: todayLogs.Isha?.status === 'A' || todayLogs.Isha?.status === 'B' || todayLogs.Isha?.status === 'done',
      };
    }
    return localPrayedMap;
  }, [prayerLogs, todayKey, localPrayedMap]);

  const currentObligatoryPrayer = useMemo(() => {
    if (currentPrayer === 'Sunrise') return 'Fajr';
    if (['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].includes(currentPrayer)) {
      return currentPrayer;
    }
    return 'Dhuhr';
  }, [currentPrayer]);

  const togglePrayerPrayed = (prayerKey?: string) => {
    const targetKey = prayerKey && prayerKey !== 'Sunrise' ? prayerKey : currentObligatoryPrayer;
    const isCurrentlyPrayed = prayedTodayMap[targetKey] === true;
    const nextStatus = isCurrentlyPrayed ? 'not_yet' : 'A';

    if (setPrayerLogs) {
      setPrayerLogs((prev) => {
        const dayLogs = { ...(prev[todayKey] || {}) };
        const existing = dayLogs[targetKey] || { status: 'not_yet' as const };
        dayLogs[targetKey] = {
          ...existing,
          status: nextStatus,
          timestamp: Date.now(),
        };
        return {
          ...prev,
          [todayKey]: dayLogs,
        };
      });
    } else {
      setLocalPrayedMap((prev) => ({
        ...prev,
        [targetKey]: !isCurrentlyPrayed,
      }));
    }
  };

  const cycleDhikr = () => {
    setDhikrIndex((prev) => (prev + 1) % CURATED_ADHKAR.length);
  };

  const currentDhikrText = CURATED_ADHKAR[dhikrIndex] || CURATED_ADHKAR[0];

  const getWidgetThemeClass = (overrideTheme?: WidgetTheme) => {
    if (widgetType === 'teal' && !overrideTheme) {
      return 'bg-gradient-to-tr from-[#029587] via-[#05ab95] to-[#0ea185] text-white border border-teal-400/30 shadow-xl';
    }
    const themeToUse = overrideTheme || widgetTheme;
    switch (themeToUse) {
      case 'material_you':
        return 'bg-gradient-to-br from-[#0F2E2C] via-[#13383B] to-[#172A3A] border border-teal-300/40 text-slate-50 shadow-xl';
      case 'auto': {
        const h = internalTime.getHours();
        const isFriday = internalTime.getDay() === 5;
        if (isFriday && h >= 6 && h <= 17) {
          return 'bg-gradient-to-b from-[#064E3B] via-[#0F766E] to-[#115E59] border border-amber-300/40 text-white shadow-xl';
        }
        if (h >= 16 && h <= 18) {
          return 'bg-gradient-to-tr from-[#2d1706] via-[#581c1c] to-[#1e1b4b] border border-amber-400/35 text-amber-50 shadow-xl';
        }
        if (h >= 6 && h <= 16) {
          return 'bg-gradient-to-b from-[#0F4C5C] via-[#165B6D] to-[#0C2D48] border border-sky-300/35 text-white shadow-xl';
        }
        return 'bg-gradient-to-b from-[#070E20] via-[#0D1B36] to-[#050A18] border border-indigo-400/25 text-white shadow-xl';
      }
      case 'green':
        return 'bg-gradient-to-b from-emerald-950/95 via-emerald-900/95 to-teal-950/95 border border-emerald-500/30 text-white shadow-xl';
      case 'gold':
        return 'bg-gradient-to-b from-[#1c1b18]/95 via-[#23201a]/95 to-[#2b2720]/95 border border-amber-500/30 text-amber-100 shadow-xl';
      case 'glass':
        return 'bg-white/10 backdrop-blur-xl border border-white/20 text-white shadow-xl';
      case 'amber':
        return 'bg-gradient-to-tr from-[#2d1706]/95 via-[#452309]/95 to-[#1c0f04]/95 border border-amber-600/30 text-amber-100 shadow-xl';
      case 'onyx':
        return 'bg-gradient-to-b from-[#090d12]/95 via-[#111823]/95 to-[#080b0f]/95 border border-zinc-700/40 text-zinc-100 shadow-xl';
      case 'dark-blue':
      default:
        return 'bg-gradient-to-b from-[#0c1826]/95 to-[#112236]/95 border border-blue-900/40 text-white shadow-2xl';
    }
  };

  const getArabicName = (p: string) => {
    const names: Record<string, string> = {
      Fajr: 'الفجر',
      Sunrise: 'الشروق',
      Dhuhr: 'الظهر',
      Asr: 'العصر',
      Maghrib: 'المغرب',
      Isha: 'العشاء',
    };
    if (p === 'Dhuhr' && internalTime.getDay() === 5) return 'الجمعة';
    return names[p] || p;
  };

  const getFormattedTimeRemaining = (tStr: string) => {
    if (!tStr) return '';
    const clean = tStr.replace(/[-⏳]/g, '').replace(/^(متبقي:|باقي)\s*/u, '').trim();
    const parts = clean.split(':');
    if (parts.length >= 2 && /^\d+$/.test(parts[0].trim())) {
      const h = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10);
      if (h > 0) {
        return `${toArabicNumbers(h)} س و ${toArabicNumbers(m)} د`;
      }
      return `${toArabicNumbers(m)} دقيقة`;
    }
    return toArabicNumbers(clean);
  };

  const getChronometerClock = (tStr: string) => {
    // Compute exact live ticking MM:SS or HH:MM:SS from nextPrayer time & internalTime
    const nextRaw = (prayerTimes as Record<string, string>)?.[nextPrayer] || '';
    const nextMin = parseTimeToMinutes(nextRaw);
    if (nextMin > 0 || nextRaw.includes(':')) {
      const nowSecs =
        internalTime.getHours() * 3600 +
        internalTime.getMinutes() * 60 +
        internalTime.getSeconds();
      let targetSecs = nextMin * 60;
      if (targetSecs <= nowSecs) targetSecs += 24 * 3600;
      const diffSecs = Math.max(0, targetSecs - nowSecs);
      const totalMins = Math.floor(diffSecs / 60);
      const remSecs = diffSecs % 60;
      if (totalMins <= 90) {
        return `${String(totalMins).padStart(2, '0')}:${String(remSecs).padStart(2, '0')}`;
      }
      const h = Math.floor(totalMins / 60);
      const m = totalMins % 60;
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(remSecs).padStart(2, '0')}`;
    }

    const clean = (tStr || '00:43:15').replace('-', '').trim();
    const parts = clean.split(':');
    if (parts.length >= 3 && /^\d+$/.test(parts[0])) {
      const h = parseInt(parts[0], 10) || 0;
      const m = parseInt(parts[1], 10) || 0;
      const s = parseInt(parts[2], 10) || 0;
      const totalMins = h * 60 + m;
      if (totalMins <= 90) {
        return `${String(totalMins).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      }
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    return '00:00';
  };

  const getPrayerProgressPercent = () => {
    if (!prayerTimes || !currentPrayer || !nextPrayer) return 50;
    const currMin = parseTimeToMinutes(prayerTimes[currentPrayer] || '');
    let nextMin = parseTimeToMinutes(prayerTimes[nextPrayer] || '');
    const nowMin = internalTime.getHours() * 60 + internalTime.getMinutes();
    if (nextMin <= currMin) nextMin += 24 * 60;
    let currentAdjusted = nowMin;
    if (currentAdjusted < currMin && nextMin > 24 * 60) currentAdjusted += 24 * 60;
    const total = nextMin - currMin;
    if (total <= 0) return 50;
    const elapsed = currentAdjusted - currMin;
    return Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)));
  };

  const getCompactCountdown = () => {
    const parts = timeRemainingStr.split(':');
    if (parts.length < 3) return timeRemainingStr;
    const h = parseInt(parts[0]);
    const m = parseInt(parts[1]);
    return `${toArabicNumbers(h)} س ${toArabicNumbers(m)} د`;
  };

  const sec = internalTime.getSeconds();
  const min = internalTime.getMinutes();
  const hr = internalTime.getHours();

  const secDeg = sec * 6;
  const minDeg = min * 6 + sec * 0.1;
  const hrDeg = (hr % 12) * 30 + min * 0.5;

  const currentDayDigit = hijri?.day || internalTime.getDate();
  const currentMonthName = hijri?.monthName || 'شوال';
  const currentYear = hijri?.year || 1448;

  useEffect(() => {
    const pinned = {
      type: widgetType,
      theme: widgetTheme,
      wallpaper: activeWallpaper,
      clockStyle,
      showMoonPhase,
      prayerDisplay,
      showDate,
      showDhikr,
      showAyah,
      showQibla,
      showSubhaBtn,
      showProgressBar,
      cardSize,
      showKhushuBtn,
      showMarkPrayedBtn,
      showLiveChronometer,
    };

    if (setSettings) {
      setSettings((prev) => {
        if (JSON.stringify(prev.pinnedWidget) === JSON.stringify(pinned)) return prev;
        return {
          ...prev,
          pinnedWidget: pinned,
        };
      });
    }

    if (prayerTimes) {
      const timer = setTimeout(() => {
        updateNativeWidgetData(prayerTimes, settings?.cityName || 'مواقيت الصلاة', {
          theme: widgetTheme,
          widgetTheme,
          clockStyle,
          showMoonPhase,
          prayerDisplay,
          showDate,
          showDhikr,
          showSubhaBtn,
          showKhushuBtn,
          showMarkPrayedBtn,
          showLiveChronometer,
          showProgressBar,
          cardSize,
          pinnedWidget: pinned,
          prayedToday: prayedTodayMap,
          prayedDateKey: todayKey,
        }).catch(() => {});
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [
    widgetType,
    widgetTheme,
    activeWallpaper,
    clockStyle,
    showMoonPhase,
    prayerDisplay,
    showDate,
    showDhikr,
    showAyah,
    showQibla,
    showSubhaBtn,
    showProgressBar,
    cardSize,
    showKhushuBtn,
    showMarkPrayedBtn,
    showLiveChronometer,
  ]);

  const handlePinWidget = () => {
    const pinned = {
      type: widgetType,
      theme: widgetTheme,
      wallpaper: activeWallpaper,
      clockStyle,
      showMoonPhase,
      prayerDisplay,
      showDate,
      showDhikr,
      showAyah,
      showQibla,
      showSubhaBtn,
      showProgressBar,
      cardSize,
      showKhushuBtn,
      showMarkPrayedBtn,
      showLiveChronometer,
    };

    if (setSettings) {
      setSettings((prev) => ({
        ...prev,
        pinnedWidget: pinned,
      }));
      setIsPinned(true);
      setToastMessage('تم حفظ وتحديث إعدادات الويدجيت على شاشة الهاتف بنجاح.');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 5000);
    }

    if (prayerTimes) {
      updateNativeWidgetData(prayerTimes, settings?.cityName || 'مواقيت الصلاة', {
        theme: widgetTheme,
        widgetTheme,
        clockStyle,
        showMoonPhase,
        prayerDisplay,
        showDate,
        showDhikr,
        showSubhaBtn,
        showKhushuBtn,
        showMarkPrayedBtn,
        showLiveChronometer,
        showProgressBar,
        cardSize,
        pinnedWidget: pinned,
        prayedToday: prayedTodayMap,
        prayedDateKey: todayKey,
      }).catch((err) => {
        console.warn('[useWidgetSimulatorLogic] Failed to update native widget data:', err);
      });
    }
  };

  const handleDownloadWidgetSVG = () => {
    const fullSvg = generateWidgetSvg({
      widgetType,
      widgetTheme,
      settings,
      prayerTimes,
      currentPrayer,
      nextPrayer,
      timeRemainingStr,
      currentDayDigit,
      currentMonthName,
      currentYear,
      dayNameArabic,
      gregorianStr,
      hrDeg,
      minDeg,
      secDeg,
      getArabicName,
    });

    const blob = new Blob([fullSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hemmaty_${widgetType}_widget.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setToastMessage('تم تحميل ملف الـ Widget كملف SVG عالي الدقة بنجاح.');
    setShowToast(true);
    setTimeout(() => setShowToast(false), 5000);
  };

  const applyPreset = (presetKey: 'hero' | 'digital' | 'spiritual' | 'minimal' | 'material') => {
    if (presetKey === 'hero') {
      setWidgetType('custom');
      setClockStyle('none');
      setPrayerDisplay('all_prayers');
      setCardSize('medium');
      setShowProgressBar(true);
      setShowMoonPhase(true);
      setShowDate(true);
      setShowDhikr(false);
      setShowAyah(false);
      setShowQibla(false);
      setShowSubhaBtn(false);
      setShowKhushuBtn(false);
      setShowMarkPrayedBtn(true);
      setShowLiveChronometer(true);
      setWidgetTheme('glass');
      setToastMessage('تم تفعيل قالب: الهيرو كارد الأصلي بنجاح.');
      setShowToast(true);
    } else if (presetKey === 'digital') {
      setWidgetType('custom');
      setClockStyle('digital');
      setPrayerDisplay('all_prayers');
      setCardSize('medium');
      setShowProgressBar(true);
      setShowMoonPhase(true);
      setShowDate(true);
      setShowDhikr(false);
      setShowAyah(false);
      setShowQibla(false);
      setShowSubhaBtn(false);
      setShowKhushuBtn(false);
      setShowMarkPrayedBtn(true);
      setShowLiveChronometer(true);
      setWidgetTheme('onyx');
      setToastMessage('تم تفعيل قالب: الساعة الكلاسيكية.');
      setShowToast(true);
    } else if (presetKey === 'spiritual') {
      setWidgetType('custom');
      setClockStyle('none');
      setPrayerDisplay('all_prayers');
      setCardSize('large');
      setShowProgressBar(true);
      setShowMoonPhase(true);
      setShowDate(true);
      setShowDhikr(true);
      setShowAyah(true);
      setShowQibla(false);
      setShowSubhaBtn(true);
      setShowKhushuBtn(true);
      setShowMarkPrayedBtn(true);
      setShowLiveChronometer(true);
      setWidgetTheme('green');
      setToastMessage('تم تفعيل قالب: الأذكار والسبحة الروحانية.');
      setShowToast(true);
    } else if (presetKey === 'minimal') {
      setWidgetType('custom');
      setClockStyle('none');
      setPrayerDisplay('next_only');
      setCardSize('compact');
      setShowProgressBar(true);
      setShowMoonPhase(false);
      setShowDate(true);
      setShowDhikr(false);
      setShowAyah(false);
      setShowQibla(false);
      setShowSubhaBtn(false);
      setShowKhushuBtn(false);
      setShowMarkPrayedBtn(true);
      setShowLiveChronometer(true);
      setWidgetTheme('glass');
      setToastMessage('تم تفعيل قالب: الزجاجي المصغر.');
      setShowToast(true);
    } else if (presetKey === 'material') {
      setWidgetType('custom');
      setClockStyle('none');
      setPrayerDisplay('all_prayers');
      setCardSize('large');
      setShowProgressBar(true);
      setShowMoonPhase(true);
      setShowDate(true);
      setShowDhikr(true);
      setShowAyah(false);
      setShowQibla(false);
      setShowSubhaBtn(true);
      setShowKhushuBtn(true);
      setShowMarkPrayedBtn(true);
      setShowLiveChronometer(true);
      setWidgetTheme('material_you');
      setToastMessage('تم تفعيل نمط تدرج النظام (Material You).');
      setShowToast(true);
    }
    setTimeout(() => setShowToast(false), 3500);
  };

  const isFaithBright = settings.appStyle === 'faith-bright';

  return {
    applyPreset,
    widgetType,
    setWidgetType,
    widgetTheme,
    setWidgetTheme,
    cardSize,
    setCardSize,
    showKhushuBtn,
    setShowKhushuBtn,
    showMarkPrayedBtn,
    setShowMarkPrayedBtn,
    showLiveChronometer,
    setShowLiveChronometer,
    activeWallpaper,
    setActiveWallpaper,
    currentWallpaper,
    internalTime,
    subhaCount,
    setSubhaCount,
    dhikrIndex,
    cycleDhikr,
    currentDhikrText,
    prayedTodayMap,
    currentObligatoryPrayer,
    togglePrayerPrayed,
    isKhushuPreviewActive,
    setIsKhushuPreviewActive,
    showToast,
    setShowToast,
    toastMessage,
    clockStyle,
    setClockStyle,
    showMoonPhase,
    setShowMoonPhase,
    prayerDisplay,
    setPrayerDisplay,
    showDate,
    setShowDate,
    showDhikr,
    setShowDhikr,
    showAyah,
    setShowAyah,
    showQibla,
    setShowQibla,
    showSubhaBtn,
    setShowSubhaBtn,
    showProgressBar,
    setShowProgressBar,
    getWidgetThemeClass,
    getArabicName,
    getFormattedTimeRemaining,
    getChronometerClock,
    getPrayerProgressPercent,
    getCompactCountdown,
    hrDeg,
    minDeg,
    secDeg,
    currentDayDigit,
    currentMonthName,
    currentYear,
    handlePinWidget,
    handleDownloadWidgetSVG,
    isFaithBright,
  };
}
