/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Check, Pin, SlidersHorizontal, Moon } from 'lucide-react';
import type { AppSettings, FastingLog, PrayerTimes } from '../../types';
import { getHijriDate } from '../../utils/hijri';
import { parseTimeToMinutes } from '../../utils/prayerCalc';
import { formatDateKey } from '../../utils/prayerDayBoundary';
import { syncRamadanWidgetPrefs } from '../../services/athanAlarmPlugin';

export interface RamadanCountdownWidgetProps {
  internalTime: Date;
  prayerTimes: PrayerTimes | Record<string, string>;
  settings: AppSettings;
  fastingLogs?: Record<string, FastingLog>;
  setFastingLogs?: React.Dispatch<React.SetStateAction<Record<string, FastingLog>>>;
  onPinWidget: () => void;
  onOpenStudio: (params: { bg: string; offset: number }) => void;
  isLightWallpaper?: boolean;
}

interface RamadanSeason {
  hijriYear: number;
  ramadanStart: string;
  days: number;
  eidFitr: string;
  arafah: string;
  eidAdha: string;
}

const RAMADAN_SEASONS: RamadanSeason[] = [
  { hijriYear: 1447, ramadanStart: '2026-02-18', days: 30, eidFitr: '2026-03-20', arafah: '2026-05-26', eidAdha: '2026-05-27' },
  { hijriYear: 1448, ramadanStart: '2027-02-08', days: 29, eidFitr: '2027-03-09', arafah: '2027-05-15', eidAdha: '2027-05-16' },
  { hijriYear: 1449, ramadanStart: '2028-01-28', days: 30, eidFitr: '2028-02-27', arafah: '2028-05-04', eidAdha: '2028-05-05' },
  { hijriYear: 1450, ramadanStart: '2029-01-16', days: 30, eidFitr: '2029-02-15', arafah: '2029-04-23', eidAdha: '2029-04-24' },
  { hijriYear: 1451, ramadanStart: '2030-01-05', days: 30, eidFitr: '2030-02-04', arafah: '2030-04-12', eidAdha: '2030-04-13' },
];

const PATCH_COLORS = [
  { id: '#0d4b37', label: 'زمردي' },
  { id: '#0e1f2a', label: 'كحلي ليلي' },
  { id: '#2d1b4e', label: 'بنفسجي هلالي' },
  { id: '#0c3b3e', label: 'بترولي دمشقي' },
  { id: '#2a3b22', label: 'زيتوني شامي' },
  { id: '#183254', label: 'نيلي فاسي' },
  { id: '#3f1724', label: 'عنابي مخملي' },
  { id: '#5a3210', label: 'عنبر نحاسي' },
  { id: '#4a2c16', label: 'بني تمر مذهّب' },
  { id: '#1c1f24', label: 'فحمي' },
  { id: '#efe3c8', label: 'رملي عتيق' },
  { id: '#f2ede2', label: 'لؤلؤي فضي' },
  { id: '#faf4e6', label: 'كريمي' },
  { id: '#ffffff', label: 'أبيض' },
] as const;

const EASTERN_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
function formatNum(value: string | number, useEastern: boolean): string {
  const s = String(value);
  return useEastern ? s.replace(/[0-9]/g, (d) => EASTERN_DIGITS[Number(d)]) : s;
}

const ARABIC_DAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const ARABIC_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

function parseLocalYMD(ymd: string): Date {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

function addDays(d: Date, n: number): Date {
  const nd = new Date(d.getTime());
  nd.setDate(nd.getDate() + n);
  return nd;
}

function diffCalendarDays(target: Date, base: Date): number {
  const t = Date.UTC(target.getFullYear(), target.getMonth(), target.getDate());
  const b = Date.UTC(base.getFullYear(), base.getMonth(), base.getDate());
  return Math.round((t - b) / 86400000);
}

function getLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const rgb = [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function formatArabicDaysMeta(n: number): { numText: string; subText: string; isPhrase: boolean } {
  const num = Math.max(0, Math.floor(n));
  if (num === 0) return { numText: 'اليوم', subText: 'بداية شهر رمضان', isPhrase: true };
  if (num === 1) return { numText: 'يوم واحد', subText: 'على رمضان', isPhrase: true };
  if (num === 2) return { numText: 'يومان', subText: 'على رمضان', isPhrase: true };
  const mod = num % 100;
  let unit = 'يوماً';
  if (num >= 3 && num <= 10) unit = 'أيام';
  else if (num >= 11 && num <= 99) unit = 'يوماً';
  else if (mod >= 3 && mod <= 10) unit = 'أيام';
  else if (mod >= 11 && mod <= 99) unit = 'يوماً';
  else unit = 'يوم';
  return { numText: String(num), subText: `${unit} على رمضان`, isPhrase: false };
}

function pad2(n: number): string {
  return String(Math.floor(Math.max(0, n))).padStart(2, '0');
}

function formatShortArabicDate(d: Date): string {
  return `${ARABIC_DAYS[d.getDay()]} ${d.getDate()} ${ARABIC_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export const RamadanCountdownWidget: React.FC<RamadanCountdownWidgetProps> = ({
  internalTime,
  prayerTimes,
  settings,
  fastingLogs,
  setFastingLogs,
  onPinWidget,
  onOpenStudio,
  isLightWallpaper = false,
}) => {
  const [selectedBg, setSelectedBg] = useState<string>(() => {
    try {
      const saved = window.localStorage.getItem('hemmaty_ramadan_patch_bg');
      if (saved && /^#[0-9a-fA-F]{6}$/.test(saved)) return saved;
    } catch {
      // Ignore storage error
    }
    return '#0d4b37';
  });

  const [useEasternDigits, setUseEasternDigits] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('hemmaty_ramadan_eastern_digits');
      if (saved === '0') return false;
      if (saved === '1') return true;
    } catch {
      // Ignore storage error
    }
    return true;
  });

  const [autoSeasonalColor, setAutoSeasonalColor] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('hemmaty_ramadan_auto_seasonal') === '1';
    } catch {
      return false;
    }
  });

  const [widgetMode, setWidgetMode] = useState<'events' | 'ramadan'>(() => {
    try {
      const saved = window.localStorage.getItem('hemmaty_ramadan_mode');
      return saved === 'ramadan' ? 'ramadan' : 'events';
    } catch {
      return 'events';
    }
  });

  const hijriOffset = Number.isFinite(settings.hijriOffset) ? Math.round(settings.hijriOffset) : 0;
  const clampedSightingOffset = Math.max(-1, Math.min(1, hijriOffset));

  const handleSelectBg = (hex: string) => {
    setSelectedBg(hex);
    setAutoSeasonalColor(false);
    try {
      window.localStorage.setItem('hemmaty_ramadan_patch_bg', hex);
      window.localStorage.setItem('hemmaty_ramadan_auto_seasonal', '0');
    } catch {
      // Ignore storage error
    }
    void syncRamadanWidgetPrefs({
      bgHex: hex,
      sightingOffset: clampedSightingOffset,
      useEasternDigits,
      autoSeasonalColor: false,
      mode: widgetMode,
    });
  };

  const handleToggleAutoSeasonal = () => {
    setAutoSeasonalColor((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('hemmaty_ramadan_auto_seasonal', next ? '1' : '0');
      } catch {
        // Ignore storage error
      }
      void syncRamadanWidgetPrefs({
        autoSeasonalColor: next,
        mode: widgetMode,
      });
      return next;
    });
  };

  const handleSetMode = (nextMode: 'events' | 'ramadan') => {
    setWidgetMode(nextMode);
    try {
      window.localStorage.setItem('hemmaty_ramadan_mode', nextMode);
    } catch {
      // Ignore storage error
    }
    void syncRamadanWidgetPrefs({
      mode: nextMode,
    });
  };

  const handleToggleDigits = () => {
    setUseEasternDigits((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('hemmaty_ramadan_eastern_digits', next ? '1' : '0');
      } catch {
        // Ignore storage error
      }
      void syncRamadanWidgetPrefs({
        useEasternDigits: next,
        mode: widgetMode,
      });
      return next;
    });
  };

  useEffect(() => {
    void syncRamadanWidgetPrefs({
      sightingOffset: clampedSightingOffset,
      useEasternDigits,
      autoSeasonalColor,
      mode: widgetMode,
    });
  }, [clampedSightingOffset, useEasternDigits, autoSeasonalColor, widgetMode]);

  const cityLabel =
    settings.cityName && settings.cityName !== 'مواقيت الصلاة' ? settings.cityName : 'القاهرة';

  const model = useMemo(() => {
    const today0 = new Date(
      internalTime.getFullYear(),
      internalTime.getMonth(),
      internalTime.getDate(),
      0,
      0,
      0,
      0
    );

    const seasons = RAMADAN_SEASONS.map((s) => ({
      ...s,
      start: addDays(parseLocalYMD(s.ramadanStart), hijriOffset),
      eidFitrDate: addDays(parseLocalYMD(s.eidFitr), hijriOffset),
      arafahDate: addDays(parseLocalYMD(s.arafah), hijriOffset),
      eidAdhaDate: addDays(parseLocalYMD(s.eidAdha), hijriOffset),
    }));

    const pt = prayerTimes as Record<string, string>;
    const fajrRaw = pt.Fajr || '05:13';
    const maghribRaw = pt.Maghrib || '17:38';
    const fajrMins = parseTimeToMinutes(fajrRaw);
    const maghribMins = parseTimeToMinutes(maghribRaw);
    const nowMins = internalTime.getHours() * 60 + internalTime.getMinutes();

    for (let i = 0; i < seasons.length; i++) {
      const s = seasons[i];
      const nextS = seasons[i + 1] || null;
      const dStart = diffCalendarDays(today0, s.start);

      if (dStart >= 0 && dStart < s.days) {
        const dayNum = dStart + 1;
        const isFastingNow = nowMins >= fajrMins && nowMins < maghribMins;
        const targetLabel = isFastingNow ? 'باقي على الإفطار' : 'باقي على الفجر';
        const diffMins = isFastingNow
          ? maghribMins - nowMins
          : nowMins < fajrMins
          ? fajrMins - nowMins
          : 1440 - nowMins + fajrMins;
        const h = Math.floor(Math.max(0, diffMins) / 60);
        const m = Math.max(0, diffMins) % 60;
        const fastPct =
          isFastingNow && maghribMins > fajrMins
            ? Math.min(100, Math.max(0, Math.round(((nowMins - fajrMins) / (maghribMins - fajrMins)) * 100)))
            : nowMins >= maghribMins
            ? 100
            : 0;
        const isPreMaghribSoon = isFastingNow && diffMins >= 1 && diffMins <= 30;
        const juzNumber = Math.min(30, Math.max(1, dayNum));
        const isLastTen = dayNum >= 21;
        const isNight27 = dayNum === 27 || (dayNum === 26 && nowMins >= maghribMins);
        const badge = isPreMaghribSoon
          ? 'اقترب أذان المغرب • وقت الدعاء'
          : isNight27
          ? 'ليلة 27 • ليلة القدر'
          : isLastTen
          ? 'العشر الأواخر'
          : `${s.hijriYear} هـ • الجزء ${juzNumber} من 30`;

        return {
          kind: 'ramadan' as const,
          numText: String(dayNum),
          subText: `من رمضان ${s.hijriYear} هـ`,
          isPhrase: false,
          badge,
          metaText: `${targetLabel} ${pad2(h)}:${pad2(m)}`,
          progressPct: Math.min(100, Math.round((dayNum / s.days) * 100)),
          fastPct,
          isFastingNow,
          isLastTen,
          preMaghribSoon: isPreMaghribSoon,
          juzNumber,
          fajrRaw,
          maghribRaw,
        };
      }

      const dEidFitr = diffCalendarDays(today0, s.eidFitrDate);
      if (dEidFitr >= 0 && dEidFitr <= 2) {
        return {
          kind: 'eid' as const,
          numText: 'عيد فطر',
          subText: 'مبارك وتقبّل الله',
          isPhrase: true,
          badge: `شوال ${s.hijriYear} هـ`,
          metaText: nextS ? `رمضان القادم بعد ${diffCalendarDays(nextS.start, today0)} يوماً` : '',
          progressPct: 100,
          fastPct: 0,
          isFastingNow: false,
          fajrRaw,
          maghribRaw,
        };
      }

      if (diffCalendarDays(today0, s.arafahDate) === 0) {
        return {
          kind: 'arafah' as const,
          numText: 'يوم عرفة',
          subText: 'أعظم أيام الدعاء',
          isPhrase: true,
          badge: `9 ذو الحجة ${s.hijriYear} هـ`,
          metaText: 'صيامه يُكفّر سنتين',
          progressPct: 0,
          fastPct: 0,
          isFastingNow: false,
          fajrRaw,
          maghribRaw,
        };
      }

      const dEidAdha = diffCalendarDays(today0, s.eidAdhaDate);
      if (dEidAdha >= 0 && dEidAdha <= 3) {
        return {
          kind: 'eid' as const,
          numText: 'عيد أضحى',
          subText: 'مبارك وكل عام وأنتم بخير',
          isPhrase: true,
          badge: `ذو الحجة ${s.hijriYear} هـ`,
          metaText: nextS ? `رمضان القادم بعد ${diffCalendarDays(nextS.start, today0)} يوماً` : '',
          progressPct: 0,
          fastPct: 0,
          isFastingNow: false,
          fajrRaw,
          maghribRaw,
        };
      }
    }

    const upcoming = seasons.find((s) => s.start > internalTime) || seasons[seasons.length - 1];
    const daysLeft = Math.max(1, diffCalendarDays(upcoming.start, today0));
    const isTaraweehEve = daysLeft === 1 && internalTime.getHours() >= 16;

    // Next Event & Fasting resolution (1:1 mirror of RamadanWidgetRenderer.kt MODE_EVENTS)
    if (widgetMode === 'events' && !isTaraweehEve && daysLeft > 7) {
      const h = getHijriDate(internalTime, hijriOffset);
      const dow = internalTime.getDay(); // 0=Sun, 1=Mon, ..., 4=Thu, 5=Fri
      const isMuharram = h.month === 1;

      if (isMuharram && h.day === 9) {
        return {
          kind: 'fast_sunnah' as const,
          numText: 'تاسوعاء',
          subText: 'اليوم • صيام مستحب',
          isPhrase: true,
          badge: `9 محرم · ${cityLabel}`,
          metaText: `رمضان بعد ${daysLeft} يوماً • الفجر ${fajrRaw}`,
          progressPct: 0,
          fastPct: 0,
          isFastingNow: false,
          fajrRaw,
          maghribRaw,
          isLastTen: false,
          preMaghribSoon: false,
          juzNumber: 0,
        };
      }
      if (isMuharram && h.day === 10) {
        return {
          kind: 'fast_sunnah' as const,
          numText: 'عاشوراء',
          subText: 'اليوم • صيام يُكفّر سنة',
          isPhrase: true,
          badge: `10 محرم · ${cityLabel}`,
          metaText: `رمضان بعد ${daysLeft} يوماً • الفجر ${fajrRaw}`,
          progressPct: 0,
          fastPct: 0,
          isFastingNow: false,
          fajrRaw,
          maghribRaw,
          isLastTen: false,
          preMaghribSoon: false,
          juzNumber: 0,
        };
      }
      if (h.day >= 13 && h.day <= 15) {
        return {
          kind: 'white_days' as const,
          numText: 'الأيام البيض',
          subText: `اليوم ${h.day} • صيام مستحب`,
          isPhrase: true,
          badge: `المناسبات القادمة · ${cityLabel}`,
          metaText: `رمضان ${upcoming.hijriYear} بعد ${daysLeft} يوماً`,
          progressPct: 0,
          fastPct: 0,
          isFastingNow: false,
          fajrRaw,
          maghribRaw,
          isLastTen: false,
          preMaghribSoon: false,
          juzNumber: 0,
        };
      }
      if (dow === 1 || dow === 4) {
        const dayName = dow === 1 ? 'الإثنين' : 'الخميس';
        return {
          kind: 'fast_sunnah' as const,
          numText: `صيام ${dayName}`,
          subText: 'اليوم • سُنّة نبوية',
          isPhrase: true,
          badge: `المناسبات القادمة · ${cityLabel}`,
          metaText: `رمضان بعد ${daysLeft} يوماً • المغرب ${maghribRaw}`,
          progressPct: 0,
          fastPct: 0,
          isFastingNow: false,
          fajrRaw,
          maghribRaw,
          isLastTen: false,
          preMaghribSoon: false,
          juzNumber: 0,
        };
      }
      if (dow === 5) {
        return {
          kind: 'friday' as const,
          numText: 'الجمعة',
          subText: 'سورة الكهف وساعة الإجابة',
          isPhrase: true,
          badge: `المناسبات القادمة · ${cityLabel}`,
          metaText: `رمضان ${upcoming.hijriYear} بعد ${daysLeft} يوماً`,
          progressPct: 0,
          fastPct: 0,
          isFastingNow: false,
          fajrRaw,
          maghribRaw,
          isLastTen: false,
          preMaghribSoon: false,
          juzNumber: 0,
        };
      }

      const daysToMon = (1 - dow + 7) % 7;
      const daysToThu = (4 - dow + 7) % 7;
      const daysToFri = (5 - dow + 7) % 7;
      const nextFast = daysToMon <= daysToThu ? { label: 'صيام الإثنين', days: daysToMon } : { label: 'صيام الخميس', days: daysToThu };
      const whiteDayDelta = h.day >= 1 && h.day <= 12 ? 13 - h.day : 999;
      const isAfterMaghrib = nowMins >= maghribMins;

      const upcomingEvent =
        whiteDayDelta >= 1 && whiteDayDelta <= 2
          ? {
              title: 'الأيام البيض',
              sub:
                whiteDayDelta === 1
                  ? isAfterMaghrib
                    ? 'غداً صيام • جهّز نيتك'
                    : 'غداً • صيام مستحب'
                  : 'بعد يومين • صيام مستحب',
              badge: 'المناسبة القادمة · صيام',
            }
          : nextFast.days === 1
          ? {
              title: nextFast.label,
              sub: isAfterMaghrib ? 'غداً صيام • جهّز نيتك' : 'غداً • سُنّة نبوية',
              badge: 'المناسبة القادمة · صيام',
            }
          : daysToFri === 1
          ? { title: 'يوم الجمعة', sub: 'غداً • سورة الكهف', badge: 'المناسبة القادمة' }
          : { title: nextFast.label, sub: `بعد ${nextFast.days === 2 ? 'يومين' : `${nextFast.days} أيام`}`, badge: 'المناسبة القادمة · صيام' };

      return {
        kind: 'next_event' as const,
        numText: upcomingEvent.title,
        subText: upcomingEvent.sub,
        isPhrase: true,
        badge: `${upcomingEvent.badge} · ${cityLabel}`,
        metaText: `رمضان ${upcoming.hijriYear} بعد ${daysLeft} يوماً`,
        progressPct: 0,
        fastPct: 0,
        isFastingNow: false,
        fajrRaw,
        maghribRaw,
        isLastTen: false,
        preMaghribSoon: false,
        juzNumber: 0,
      };
    }

    const fmt = formatArabicDaysMeta(daysLeft);
    return {
      kind: 'before' as const,
      numText: fmt.numText,
      subText: isTaraweehEve ? 'أول تراويح الليلة' : fmt.subText,
      isPhrase: fmt.isPhrase,
      badge: `${upcoming.hijriYear} هـ · ${cityLabel}`,
      metaText: formatShortArabicDate(upcoming.start),
      progressPct: 0,
      fastPct: 0,
      isFastingNow: false,
      fajrRaw,
      maghribRaw,
      isLastTen: false,
      preMaghribSoon: false,
      juzNumber: 0,
    };
  }, [internalTime, hijriOffset, prayerTimes, cityLabel, widgetMode]);

  const effectiveBg = useMemo(() => {
    if (!autoSeasonalColor) return selectedBg;
    if (model.kind === 'eid') return '#faf4e6';
    if (model.kind === 'arafah') return '#5a3210';
    if (model.kind === 'ramadan' && model.isLastTen) return '#2d1b4e';
    if (model.kind === 'ramadan') return '#0d4b37';
    if (model.kind === 'white_days') return '#efe3c8';
    if (model.kind === 'friday') return '#0c3b3e';
    return selectedBg;
  }, [autoSeasonalColor, model.kind, model.isLastTen, selectedBg]);

  const isLightPatch = useMemo(() => getLuminance(effectiveBg) >= 0.44, [effectiveBg]);
  const fgColor = isLightPatch ? '#103b2d' : '#f7f3e8';
  const accentColor = isLightPatch ? '#9c7212' : '#e8c45f';
  const stitchColor = isLightPatch ? 'rgba(156, 114, 18, 0.72)' : 'rgba(217, 123, 56, 0.88)';
  const innerLineColor = isLightPatch ? 'rgba(16, 59, 45, 0.16)' : 'rgba(247, 243, 232, 0.18)';

  const todayKey = formatDateKey(internalTime);
  const isFastedToday = Boolean(fastingLogs?.[todayKey]?.fasted);

  const handleToggleFastingToday = () => {
    if (!setFastingLogs) return;
    setFastingLogs((prev) => {
      const existing = prev[todayKey];
      const nextFasted = !(existing?.fasted);
      return {
        ...prev,
        [todayKey]: {
          fasted: nextFasted,
          type: model.kind === 'ramadan' ? 'ramadan' : model.kind === 'arafah' ? 'sunnah' : existing?.type,
        },
      };
    });
  };

  const labelHeadingClass = isLightWallpaper ? 'text-slate-900' : 'text-white';
  const labelSubClass = isLightWallpaper ? 'text-slate-600' : 'text-white/75';

  const noiseBg =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.85'/%3E%3C/svg%3E\")";

  return (
    <div className="space-y-2.5" dir="rtl">
      <div className="flex items-center justify-between gap-2 px-1">
        <span className={`text-xs font-extrabold flex items-center gap-1.5 ${labelHeadingClass}`}>
          <Moon className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
          <span>ويدجيت المناسبات القادمة ورمضان (مطرز)</span>
        </span>
        <button
          type="button"
          onClick={() => onOpenStudio({ bg: selectedBg, offset: hijriOffset })}
          className={`min-h-7 px-2.5 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer border whitespace-nowrap shrink-0 transition-colors ${
            isLightWallpaper
              ? 'bg-slate-900/10 hover:bg-slate-900/15 border-slate-900/15 text-slate-900'
              : 'bg-white/10 hover:bg-white/20 border-white/15 text-white'
          }`}
        >
          <SlidersHorizontal className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>تخصيص وتحميل HTML</span>
        </button>
      </div>

      {/* Main Tactile Grid: Square Stitched Patch + Connected App Info & Actions */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Square Stitched Patch (Screenshot Signature Design) */}
        <div className="md:col-span-5 flex flex-col items-center gap-2.5">
          <div
            className="relative w-full max-w-[240px] aspect-square rounded-[28px] overflow-hidden select-none flex flex-col items-center justify-center text-center"
            style={{
              backgroundColor: effectiveBg,
              color: fgColor,
              boxShadow: isLightPatch
                ? '0 14px 28px -10px rgba(16,59,45,0.22), inset 0 2px 3px rgba(255,255,255,0.7), inset 0 -2px 4px rgba(16,59,45,0.08)'
                : '0 16px 32px -12px rgba(0,0,0,0.65), inset 0 2px 3px rgba(255,255,255,0.18), inset 0 -3px 6px rgba(0,0,0,0.24)',
            }}
          >
            {/* Subtle woven carpet texture + inline SVG noise */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 2px, rgba(0,0,0,0.06) 2px, rgba(0,0,0,0.06) 4px), repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 2px, rgba(0,0,0,0.05) 2px, rgba(0,0,0,0.05) 5px)',
                opacity: isLightPatch ? 0.35 : 0.65,
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage: noiseBg,
                backgroundSize: '160px 160px',
                mixBlendMode: isLightPatch ? 'multiply' : 'soft-light',
                opacity: isLightPatch ? 0.16 : 0.32,
              }}
            />

            {/* Hand-sewn running-stitch double border */}
            <div
              aria-hidden="true"
              className="absolute pointer-events-none"
              style={{
                inset: '8px',
                borderRadius: '20px',
                border: `2px dashed ${stitchColor}`,
              }}
            />
            <div
              aria-hidden="true"
              className="absolute pointer-events-none"
              style={{
                inset: '12px',
                borderRadius: '16px',
                border: `1px solid ${innerLineColor}`,
              }}
            />

            {/* Top Hanging Celestial Ornaments */}
            <div
              aria-hidden="true"
              className="absolute top-[8px] inset-x-0 px-5 flex justify-between items-start pointer-events-none"
            >
              <svg width="32" height="62" viewBox="0 0 44 92" fill="none">
                <line x1="22" y1="0" x2="22" y2="38" stroke={fgColor} strokeOpacity="0.68" strokeWidth="1.4" />
                <path d="M27 36A15 15 0 1 0 34 62A12 12 0 1 1 27 36Z" fill={fgColor} />
              </svg>
              <svg width="14" height="44" viewBox="0 0 18 60" fill="none">
                <line x1="9" y1="0" x2="9" y2="38" stroke={fgColor} strokeOpacity="0.58" strokeWidth="1.2" />
                <circle cx="9" cy="41" r="3.4" fill={fgColor} />
              </svg>
              <svg width="14" height="32" viewBox="0 0 18 44" fill="none">
                <line x1="9" y1="0" x2="9" y2="24" stroke={fgColor} strokeOpacity="0.58" strokeWidth="1.2" />
                <path d="M9 21L10.3 25L14 26.3L10.3 27.6L9 31.5L7.7 27.6L4 26.3L7.7 25L9 21Z" fill={fgColor} />
              </svg>
              <svg width="20" height="58" viewBox="0 0 28 82" fill="none">
                <line x1="14" y1="0" x2="14" y2="27" stroke={accentColor} strokeOpacity="0.82" strokeWidth="1.3" />
                <circle cx="14" cy="29" r="2.1" stroke={accentColor} strokeWidth="1.3" />
                <path d="M9 35L14 30.5L19 35Z" fill={accentColor} />
                <rect x="7.5" y="35" width="13" height="2" rx="1" fill={accentColor} />
                <path d="M9 37H19L17.6 53H10.4L9 37Z" stroke={accentColor} strokeWidth="1.35" fill={accentColor} fillOpacity="0.18" />
                <line x1="14" y1="37" x2="14" y2="53" stroke={accentColor} strokeOpacity="0.6" strokeWidth="1" />
                <circle cx="14" cy="45" r="2.2" fill={accentColor} fillOpacity="0.88" />
                <path d="M10 53H18L15.8 58.5H12.2L10 53Z" fill={accentColor} />
                <line x1="14" y1="58.5" x2="14" y2="63" stroke={accentColor} strokeWidth="1.2" />
                <circle cx="14" cy="64.5" r="1.6" fill={accentColor} />
              </svg>
            </div>

            {/* Top-left quick mode toggle hit area (mirrors ramadan_widget_toggle_mode_hit) */}
            <button
              type="button"
              onClick={() => handleSetMode(widgetMode === 'events' ? 'ramadan' : 'events')}
              title={widgetMode === 'events' ? 'التبديل إلى عداد رمضان فقط' : 'التبديل إلى المناسبات القادمة والصيام'}
              aria-label={widgetMode === 'events' ? 'التبديل إلى عداد رمضان' : 'التبديل إلى المناسبات والصيام'}
              className="absolute top-[16px] left-[16px] z-20 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-transform hover:scale-105 active:scale-95"
              style={{
                backgroundColor: isLightPatch ? 'rgba(16,59,45,0.1)' : 'rgba(247,243,232,0.14)',
                color: accentColor,
                border: `1px solid ${innerLineColor}`,
              }}
            >
              {widgetMode === 'events' ? (
                <CalendarDays className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            {/* Hero Countdown Numeral & Label */}
            <div className="relative z-10 px-4 pt-9 pb-3 flex flex-col items-center">
              <span
                className={`font-black tabular-nums leading-none tracking-tight ${
                  model.isPhrase ? 'text-[30px]' : 'text-[68px]'
                }`}
                style={{
                  color: model.isPhrase ? accentColor : fgColor,
                  textShadow: isLightPatch ? '0 1px 0 rgba(255,255,255,0.6)' : '0 2px 0 rgba(0,0,0,0.18)',
                }}
              >
                {formatNum(model.numText, useEasternDigits)}
              </span>
              <span className="text-[16px] font-extrabold mt-2 leading-snug" style={{ color: fgColor }}>
                {formatNum(model.subText, useEasternDigits)}
              </span>
            </div>
          </div>

          {/* Screenshot-Inspired "Add to Home Screen" Button */}
          <button
            type="button"
            onClick={onPinWidget}
            className="w-full max-w-[240px] min-h-10 px-4 rounded-full bg-[#161514] hover:bg-[#23201d] active:scale-[0.98] text-[#faf4e6] border-2 border-[#9e5a28] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer shadow-md transition-transform whitespace-nowrap"
          >
            <Pin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>أضف للشاشة الرئيسية</span>
          </button>
        </div>

        {/* Connected Controls & App State Card */}
        <div
          className={`md:col-span-7 rounded-[20px] p-4 border space-y-3.5 ${
            isLightWallpaper
              ? 'bg-white/75 border-slate-900/12 text-slate-900'
              : 'bg-black/32 border-white/15 text-white backdrop-blur-sm'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className={`text-[11px] font-bold ${isLightWallpaper ? 'text-emerald-800' : 'text-amber-300'}`}>
                {formatNum(model.badge, useEasternDigits)}
              </p>
              <p className="text-sm font-extrabold mt-0.5 truncate">{formatNum(model.metaText, useEasternDigits)}</p>
            </div>
            <button
              type="button"
              onClick={handleToggleDigits}
              className={`min-h-7 px-2.5 rounded-lg text-[10.5px] font-bold shrink-0 cursor-pointer border transition-colors whitespace-nowrap ${
                isLightWallpaper
                  ? 'bg-slate-900/8 hover:bg-slate-900/12 border-slate-900/15 text-slate-900'
                  : 'bg-white/10 hover:bg-white/18 border-white/15 text-white'
              }`}
              title="تبديل شكل الأرقام ومزامنته مع ويدجيت الشاشة الرئيسية"
            >
              {useEasternDigits ? 'الأرقام: ١٢٣' : 'الأرقام: 123'}
            </button>
          </div>

          {/* Explicit Next Event vs Ramadan-Only Toggle */}
          <div
            role="group"
            aria-label="وضع الويدجيت المطرز"
            className={`inline-flex items-center p-0.5 rounded-xl border ${
              isLightWallpaper ? 'bg-slate-900/5 border-slate-900/12' : 'bg-white/8 border-white/15'
            }`}
          >
            <button
              type="button"
              onClick={() => handleSetMode('events')}
              aria-pressed={widgetMode === 'events'}
              className={`min-h-8 px-3 rounded-lg text-[11px] font-extrabold cursor-pointer transition-colors whitespace-nowrap ${
                widgetMode === 'events'
                  ? 'bg-[#0B6E5C] text-white'
                  : isLightWallpaper
                  ? 'text-slate-700 hover:text-slate-900'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              المناسبات والصيام
            </button>
            <button
              type="button"
              onClick={() => handleSetMode('ramadan')}
              aria-pressed={widgetMode === 'ramadan'}
              className={`min-h-8 px-3 rounded-lg text-[11px] font-extrabold cursor-pointer transition-colors whitespace-nowrap ${
                widgetMode === 'ramadan'
                  ? 'bg-[#18C794] text-[#04211B]'
                  : isLightWallpaper
                  ? 'text-slate-700 hover:text-slate-900'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              رمضان فقط
            </button>
          </div>

          {/* Live Ramadan Fasting Progress Bar when inside Ramadan */}
          {model.kind === 'ramadan' ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold tabular-nums">
                <span>الفجر {formatNum(model.fajrRaw, useEasternDigits)}</span>
                <span>المغرب {formatNum(model.maghribRaw, useEasternDigits)}</span>
              </div>
              <div className="h-2 rounded-full bg-white/15 overflow-hidden border border-white/10">
                <div
                  className="h-full rounded-full bg-amber-300 transition-all duration-300"
                  style={{ width: `${model.isFastingNow ? model.fastPct : model.progressPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] opacity-80 tabular-nums">
                <span>{formatNum(model.isFastingNow ? `تقدّم صيام اليوم: ${model.fastPct}%` : `تقدّم الشهر: ${model.progressPct}%`, useEasternDigits)}</span>
                <span>{cityLabel}</span>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <p className={`text-[11px] font-bold tabular-nums ${isLightWallpaper ? 'text-emerald-800' : 'text-amber-200/90'}`}>
                {cityLabel}: الفجر {formatNum(model.fajrRaw, useEasternDigits)} • المغرب {formatNum(model.maghribRaw, useEasternDigits)}
              </p>
              <p className={`text-xs leading-relaxed ${labelSubClass}`}>
                مرتبط تلقائياً بمدينتك وتعديل التاريخ الهجري في هِمَّتي. <span className="opacity-80">حسب الحساب الفلكي — والرؤية الشرعية هي الفاصل.</span>
              </p>
            </div>
          )}

          {/* Color Swatches + Auto-Seasonal Toggle */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className={`text-[11px] font-bold block ${labelSubClass}`}>لون النسيج المطرز</span>
              <button
                type="button"
                onClick={handleToggleAutoSeasonal}
                aria-pressed={autoSeasonalColor}
                className={`min-h-6 px-2 rounded-md text-[10px] font-bold cursor-pointer border transition-colors whitespace-nowrap ${
                  autoSeasonalColor
                    ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                    : isLightWallpaper
                    ? 'bg-slate-900/5 border-slate-900/15 text-slate-700'
                    : 'bg-white/8 border-white/15 text-white/75'
                }`}
              >
                {autoSeasonalColor ? 'موسمي تلقائي ✓' : 'موسمي تلقائي'}
              </button>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {PATCH_COLORS.map((c) => {
                const active = !autoSeasonalColor && selectedBg.toLowerCase() === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelectBg(c.id)}
                    title={c.label}
                    aria-label={`لون ${c.label}`}
                    aria-pressed={active}
                    className={`w-8 h-8 rounded-lg border cursor-pointer transition-transform ${
                      active ? 'scale-105 ring-2 ring-amber-300 ring-offset-1 ring-offset-transparent border-white' : 'border-white/25 hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.id }}
                  />
                );
              })}
            </div>
          </div>

          {/* Real Hemmaty Actions */}
          <div className="flex items-center gap-2 flex-wrap pt-1">
            {setFastingLogs && (
              <button
                type="button"
                onClick={handleToggleFastingToday}
                className={`min-h-9 px-3.5 rounded-xl text-[11px] font-extrabold flex items-center gap-1.5 cursor-pointer border transition-colors whitespace-nowrap ${
                  isFastedToday
                    ? 'bg-emerald-400 border-emerald-200 text-slate-950'
                    : isLightWallpaper
                    ? 'bg-emerald-800 border-emerald-900 text-white hover:bg-emerald-700'
                    : 'bg-amber-300/20 hover:bg-amber-300/30 border-amber-300/45 text-amber-100'
                }`}
              >
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{isFastedToday ? 'تم توثيق صيام اليوم' : 'توثيق صيام اليوم'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenStudio({ bg: selectedBg, offset: hijriOffset })}
              className={`min-h-9 px-3.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 cursor-pointer border transition-colors whitespace-nowrap ${
                isLightWallpaper
                  ? 'bg-slate-900/8 hover:bg-slate-900/12 border-slate-900/15 text-slate-900'
                  : 'bg-white/10 hover:bg-white/16 border-white/15 text-white'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>فتح الاستوديو الكامل</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RamadanCountdownWidget;
