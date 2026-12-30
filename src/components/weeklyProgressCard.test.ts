import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import WeeklyProgressCard from './WeeklyProgressCard';
import type { AppSettings, PrayerLog, PrayerTimes } from '../types';
import { colors } from '../design/tokens';
import { formatArabicDayCount, getHijriDate, toArabicNumbers } from '../utils/hijri';
import { calculatePrayerTimes, getTimezoneOffsetForLocation, parseTimeToMinutes } from '../utils/prayerCalc';
import { addDays, formatDateKey, subtractDays } from '../utils/prayerDayBoundary';
import { calculateWeeklyHabitProgress } from '../utils/progressEngine';
import { generateSpiritualNotifications } from '../utils/spiritualNotifications';

const SAMPLE_TIMES: PrayerTimes = {
  Fajr: '٠٤:٤٥ ص',
  Sunrise: '٠٦:١٥ ص',
  Dhuhr: '١٢:٠٠ م',
  Asr: '٠٣:١٥ م',
  Maghrib: '٠٥:٣٠ م',
  Isha: '٠٦:٥٠ م',
};

const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

function makeCompletedPrayerDay(): Record<string, PrayerLog> {
  return {
    Fajr: { status: 'A' },
    Dhuhr: { status: 'A' },
    Asr: { status: 'A' },
    Maghrib: { status: 'A' },
    Isha: { status: 'A' },
  };
}

function findForbiddenFastGregorianDate(): Date {
  const cursor = new Date(2026, 0, 1, 12, 0, 0);
  for (let i = 0; i < 400; i++) {
    const h = getHijriDate(cursor, 0);
    if (h.month === 10 && h.day === 1) {
      return new Date(cursor.getTime());
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  throw new Error('Could not find 1 Shawwal in search window');
}

describe('WeeklyProgressCard — shared strip, prohibited Sunnah alert, forbidden fast day', () => {
  test('renders 7-day strip with 44px touch targets and hides Today button when on today', () => {
    const html = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs: {},
        fastingLogs: {},
        dhikrLogs: {},
        prayerTimes: SAMPLE_TIMES,
        referenceDate: new Date(2026, 11, 7, 10, 0, 0),
        appStyle: 'faith-bright',
      })
    );

    assert.ok(html.includes('aria-label="الأسبوع السابق"'));
    assert.ok(html.includes('aria-label="اليوم السابق"'));
    assert.ok(html.includes('aria-label="اليوم التالي"'));
    assert.ok(html.includes('aria-label="الأسبوع التالي"'));
    assert.ok(html.includes('aria-label="أيام الأسبوع"'));
    assert.ok(html.includes('min-h-11'));
    assert.ok(html.includes('min-w-11'));
    assert.equal(html.includes('aria-label="العودة إلى اليوم"'), false);
    assert.equal(html.includes('وقت النهي عن النافلة'), false);

    // At actual today, both forward buttons must be disabled
    assert.match(html, /disabled=""[^>]*aria-label="اليوم التالي"|aria-label="اليوم التالي"[^>]*disabled=""/);
    assert.match(html, /disabled=""[^>]*aria-label="الأسبوع التالي"|aria-label="الأسبوع التالي"[^>]*disabled=""/);
  });

  test('switches Sunnah card to danger red with banner text (without emoji) during prohibited window', () => {
    const html = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs: {},
        fastingLogs: {},
        dhikrLogs: {},
        prayerTimes: SAMPLE_TIMES,
        referenceDate: new Date(2026, 11, 7, 11, 55, 0), // zenith prohibited (Dhuhr 12:00 - 5m)
        appStyle: 'glass-dark',
      })
    );

    assert.ok(html.includes('وقت النهي عند استواء الشمس'));
    assert.ok(html.includes('قبل أذان الظهر بـ ١٠ دقائق تقريباً حتى تزول الشمس، يُكره فيها صلاة النافلة.'));
    assert.ok(html.includes(colors.status.danger) || html.includes('rgb(239, 68, 68)'));
    assert.equal(EMOJI_RE.test(html), false);
  });

  test('derives prohibited window from settings alone when prayerTimes prop is omitted', () => {
    const dayDate = new Date(2026, 11, 7, 12, 0, 0);
    const settings: AppSettings = {
      latitude: 30.0444,
      longitude: 31.2357,
      cityName: 'القاهرة',
      timezoneId: 'Africa/Cairo',
      calcMethod: 'Egypt',
      madhab: 'standard',
      hijriOffset: 0,
      adhanEnabled: {
        Fajr: true,
        Sunrise: false,
        Dhuhr: true,
        Asr: true,
        Maghrib: true,
        Isha: true,
      },
      hasCompletedOnboarding: true,
    };
    const tzOffset = getTimezoneOffsetForLocation(dayDate, settings.timezoneId);
    const computed = calculatePrayerTimes(
      dayDate,
      settings.latitude,
      settings.longitude,
      tzOffset,
      settings.calcMethod,
      settings.madhab,
      {}
    );
    const sunriseMins = parseTimeToMinutes(computed.Sunrise) + 5;
    const inSunriseRef = new Date(2026, 11, 7, Math.floor(sunriseMins / 60), sunriseMins % 60, 0);

    const html = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs: {},
        fastingLogs: {},
        dhikrLogs: {},
        settings,
        referenceDate: inSunriseRef,
        appStyle: 'faith-bright',
      })
    );

    assert.ok(html.includes('وقت النهي عن النافلة (عند الشروق)'));
  });

  test('renders forbidden fast day text and X indicator when selected day is Eid / Tashreeq', () => {
    const eidDate = findForbiddenFastGregorianDate();
    const html = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs: {},
        fastingLogs: {},
        dhikrLogs: {},
        prayerTimes: SAMPLE_TIMES,
        referenceDate: eidDate,
        appStyle: 'faith-bright',
      })
    );

    assert.ok(html.includes('يوم لا يُصام'));
    assert.ok(html.includes('أيام العيد والتشريق'));
  });

  test('preserves actual today prayerStreak when selecting a future day', () => {
    const actualToday = new Date(2026, 11, 7, 10, 0, 0);
    const dayMinus2 = formatDateKey(addDays(actualToday, -2));
    const dayMinus1 = formatDateKey(addDays(actualToday, -1));
    const todayKey = formatDateKey(actualToday);
    const futureDate = addDays(actualToday, 2);
    const futureKey = formatDateKey(futureDate);

    const prayerLogs: Record<string, Record<string, PrayerLog>> = {
      [dayMinus2]: makeCompletedPrayerDay(),
      [dayMinus1]: makeCompletedPrayerDay(),
      [todayKey]: makeCompletedPrayerDay(),
    };

    // Confirm engine alone would drop streak to 0 when given futureDate as referenceDate
    const futureBoard = calculateWeeklyHabitProgress({
      prayerLogs,
      fastingLogs: {},
      dhikrLogs: {},
      referenceDate: futureDate,
    });
    assert.equal(futureBoard.prayerStreak, 0);

    const html = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs,
        fastingLogs: {},
        dhikrLogs: {},
        prayerTimes: SAMPLE_TIMES,
        referenceDate: actualToday,
        initialSelectedDateKey: futureKey,
        appStyle: 'faith-bright',
      })
    );

    assert.ok(html.includes(`سلسلة ${formatArabicDayCount(3)}`));
    assert.ok(html.includes('يوم قادم — للعرض فقط'));
    assert.ok(html.includes('aria-label="العودة إلى اليوم"'));
  });

  test('updates Sunnah prohibited state accurately across minute boundaries', () => {
    const renderAt = (hour: number, minute: number, second = 0) =>
      renderToStaticMarkup(
        React.createElement(WeeklyProgressCard, {
          prayerLogs: {},
          fastingLogs: {},
          dhikrLogs: {},
          prayerTimes: SAMPLE_TIMES, // Sunrise 06:15, Dhuhr 12:00, Asr 15:15, Maghrib 17:30
          referenceDate: new Date(2026, 11, 7, hour, minute, second),
          appStyle: 'faith-bright',
        })
      );

    // Zenith window: [11:50, 12:00)
    assert.equal(renderAt(11, 49, 59).includes('وقت النهي عند استواء الشمس'), false);
    assert.ok(renderAt(11, 50, 0).includes('وقت النهي عند استواء الشمس'));
    assert.ok(renderAt(11, 59, 59).includes('وقت النهي عند استواء الشمس'));
    assert.equal(renderAt(12, 0, 0).includes('وقت النهي عند استواء الشمس'), false);

    // Sunrise window: [06:15, 06:30)
    assert.equal(renderAt(6, 14, 59).includes('وقت النهي عن النافلة (عند الشروق)'), false);
    assert.ok(renderAt(6, 15, 0).includes('وقت النهي عن النافلة (عند الشروق)'));
    assert.ok(renderAt(6, 29, 59).includes('وقت النهي عن النافلة (عند الشروق)'));
    assert.equal(renderAt(6, 30, 0).includes('وقت النهي عن النافلة (عند الشروق)'), false);
  });

  test('activates interactive day buttons when onOpenDayDetails is provided without adding emojis', () => {
    const actualToday = new Date(2026, 11, 7, 10, 0, 0);
    const pastDateKey = formatDateKey(addDays(actualToday, -2));

    const html = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs: {},
        fastingLogs: {},
        dhikrLogs: {},
        prayerTimes: SAMPLE_TIMES,
        referenceDate: actualToday,
        initialSelectedDateKey: pastDateKey,
        onOpenDayDetails: () => {},
        appStyle: 'faith-bright',
      })
    );

    assert.ok(html.includes('aria-label="أيام الأسبوع"'));
    assert.ok(html.includes('cursor-pointer'));
    assert.ok(html.includes('min-h-11'));
    assert.equal(EMOJI_RE.test(html), false);
  });

  test('enables forward controls on past days, shifts week strip across boundary, and preserves onOpenDayDetails on day tap', () => {
    const actualToday = new Date(2026, 11, 15, 10, 0, 0); // Tuesday 2026-12-15
    const fridayPrevWeek = '2026-12-11';
    const saturdayThisWeek = '2026-12-12';

    const fridayHtml = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs: {
          [fridayPrevWeek]: makeCompletedPrayerDay(),
        },
        fastingLogs: {},
        dhikrLogs: {},
        prayerTimes: SAMPLE_TIMES,
        referenceDate: actualToday,
        initialSelectedDateKey: fridayPrevWeek,
        onOpenDayDetails: () => {},
        appStyle: 'faith-bright',
      })
    );

    // Forward buttons are enabled on past days and Today reset button is shown
    assert.equal(/disabled=""[^>]*aria-label="اليوم التالي"|aria-label="اليوم التالي"[^>]*disabled=""/.test(fridayHtml), false);
    assert.equal(/disabled=""[^>]*aria-label="الأسبوع التالي"|aria-label="الأسبوع التالي"[^>]*disabled=""/.test(fridayHtml), false);
    assert.ok(fridayHtml.includes('aria-label="العودة إلى اليوم"'));
    // Week header reflects Dec 5 - Dec 11 and hero card shows selected past day completion
    assert.ok(fridayHtml.includes('٥'));
    assert.ok(fridayHtml.includes('١١'));
    assert.ok(fridayHtml.includes('أتممت الصلوات المكتوبة في هذا اليوم'));

    const saturdayHtml = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs: {},
        fastingLogs: {},
        dhikrLogs: {},
        prayerTimes: SAMPLE_TIMES,
        referenceDate: actualToday,
        initialSelectedDateKey: saturdayThisWeek,
        onOpenDayDetails: () => {},
        appStyle: 'faith-bright',
      })
    );

    // Crossing Friday -> Saturday shifts strip to Dec 12 - Dec 18
    assert.ok(saturdayHtml.includes('١٢'));
    assert.ok(saturdayHtml.includes('١٨'));

    // Verify source structure keeps handleSelectDay -> onOpenDayDetails while handleStepDate only updates local state
    const cardSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/WeeklyProgressCard.tsx'),
      'utf8'
    );
    const selectMatch = cardSrc.match(/const handleSelectDay[\s\S]*?^\s*\};/m);
    const stepMatch = cardSrc.match(/const handleStepDate[\s\S]*?^\s*\};/m);
    assert.ok(selectMatch && selectMatch[0].includes('onOpenDayDetails(dateKey)'));
    assert.ok(stepMatch && !stepMatch[0].includes('onOpenDayDetails'));
  });

  test('uses accessible accent-text (#047857) for Today small text in light mode while preserving status.success on rings', () => {
    const actualToday = new Date(2026, 11, 7, 10, 0, 0);
    const pastDateKey = formatDateKey(addDays(actualToday, -2));

    const html = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs: {},
        fastingLogs: {},
        dhikrLogs: {},
        prayerTimes: SAMPLE_TIMES,
        referenceDate: actualToday,
        initialSelectedDateKey: pastDateKey,
        appStyle: 'faith-bright',
      })
    );

    const hasAccentText =
      html.includes(colors.light.accentText) || html.includes('rgb(4, 120, 87)');
    const hasRingSuccess =
      html.includes(colors.status.success) ||
      html.includes('rgb(5, 150, 105)') ||
      html.includes('rgba(5, 150, 105');

    assert.equal(hasAccentText, true, 'Today labels must use accessible light accentText (#047857)');
    assert.equal(hasRingSuccess, true, 'Hero circle ring must retain status.success (#059669)');
    assert.match(html, /color:#047857">اليوم<\/button>|color:#047857">اليوم<\/span>/);
  });

  test('uses dark accent-text (#10b981) for Today small text in dark mode while preserving status.success on rings', () => {
    const actualToday = new Date(2026, 11, 7, 10, 0, 0);
    const pastDateKey = formatDateKey(addDays(actualToday, -2));

    const html = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs: {},
        fastingLogs: {},
        dhikrLogs: {},
        prayerTimes: SAMPLE_TIMES,
        referenceDate: actualToday,
        initialSelectedDateKey: pastDateKey,
        appStyle: 'glass-dark',
      })
    );

    const hasDarkAccentText =
      html.includes(colors.dark.accentText) || html.includes('rgb(16, 185, 129)');
    const hasRingSuccess =
      html.includes(colors.status.success) ||
      html.includes('rgb(5, 150, 105)') ||
      html.includes('rgba(5, 150, 105');

    assert.equal(hasDarkAccentText, true, 'Dark mode Today labels must use colors.dark.accentText (#10b981)');
    assert.equal(hasRingSuccess, true, 'Hero circle ring must retain status.success (#059669)');
    assert.match(html, /color:#10b981">اليوم<\/button>|color:#10b981">اليوم<\/span>/);
  });

  test('renders interactive Quran quick-add, time-aware Adhkar shortcut, and mid-window Salah reminder without emojis', () => {
    // 14:00 is past 50% of Dhuhr (12:00) -> Asr (15:15), and before Asr -> morning Adhkar
    const midDhuhr = new Date(2026, 11, 12, 14, 0, 0);
    const htmlMorning = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs: {},
        fastingLogs: {},
        dhikrLogs: {},
        prayerTimes: SAMPLE_TIMES,
        referenceDate: midDhuhr,
        appStyle: 'glass-dark',
        onNavigateTab: () => {},
        onLogCurrentPrayer: () => {},
        onQuickAddQuranPage: () => {},
        onOpenAdhkarCategory: () => {},
      })
    );

    assert.ok(htmlMorning.includes('صفحة لورد اليوم'));
    assert.ok(htmlMorning.includes('أذكار الصباح'));
    assert.ok(htmlMorning.includes('انتصف وقت الظهر — لا تنسَ تسجيلها'));
    assert.equal(EMOJI_RE.test(htmlMorning), false);

    // 16:30 is after Asr -> evening Adhkar
    const eveningRef = new Date(2026, 11, 12, 16, 30, 0);
    const htmlEvening = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs: {},
        fastingLogs: {},
        dhikrLogs: {},
        prayerTimes: SAMPLE_TIMES,
        referenceDate: eveningRef,
        appStyle: 'glass-dark',
        onNavigateTab: () => {},
        onOpenAdhkarCategory: () => {},
      })
    );
    assert.ok(htmlEvening.includes('أذكار المساء'));

    // 22:00 is late night -> sleep Adhkar
    const sleepRef = new Date(2026, 11, 12, 22, 0, 0);
    const htmlSleep = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs: {},
        fastingLogs: {},
        dhikrLogs: {},
        prayerTimes: SAMPLE_TIMES,
        referenceDate: sleepRef,
        appStyle: 'glass-dark',
        onNavigateTab: () => {},
        onOpenAdhkarCategory: () => {},
      })
    );
    assert.ok(htmlSleep.includes('أذكار النوم'));
  });

  test('advances Adhkar shortcut to next due station and hides button once completed', () => {
    const midDhuhr = new Date(2026, 11, 12, 14, 0, 0);
    const todayKey = formatDateKey(midDhuhr);

    // Step 1: Morning done -> advances to Dhuhr post-prayer Adhkar
    const htmlAfterMorning = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs: {},
        fastingLogs: {},
        dhikrLogs: {
          [todayKey]: { morning: 100 },
        },
        prayerTimes: SAMPLE_TIMES,
        referenceDate: midDhuhr,
        appStyle: 'glass-dark',
        onNavigateTab: () => {},
        onOpenAdhkarCategory: () => {},
      })
    );
    assert.equal(htmlAfterMorning.includes('أذكار الصباح'), false);
    assert.ok(htmlAfterMorning.includes('أذكار صلاة الظهر'));

    // Step 2: Both morning and Dhuhr done -> button disappears cleanly
    const htmlAllDone = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs: {},
        fastingLogs: {},
        dhikrLogs: {
          [todayKey]: { morning: 100, after_prayer_dhuhr: 100 },
        },
        prayerTimes: SAMPLE_TIMES,
        referenceDate: midDhuhr,
        appStyle: 'glass-dark',
        onNavigateTab: () => {},
        onOpenAdhkarCategory: () => {},
      })
    );
    assert.equal(htmlAllDone.includes('أذكار صلاة الظهر'), false);
    assert.ok(htmlAllDone.includes('أتممت أذكار الوقت'));

    // Step 3: Sleep done at 22:00 -> button disappears cleanly
    const sleepRef = new Date(2026, 11, 12, 22, 0, 0);
    const htmlSleepDone = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs: {},
        fastingLogs: {},
        dhikrLogs: {
          [formatDateKey(sleepRef)]: { sleep: 100 },
        },
        prayerTimes: SAMPLE_TIMES,
        referenceDate: sleepRef,
        appStyle: 'glass-dark',
        onNavigateTab: () => {},
        onOpenAdhkarCategory: () => {},
      })
    );
    assert.equal(htmlSleepDone.includes('أذكار النوم'), false);
  });

  test('syncs Quran daily target and per-prayer split with active Khatma', () => {
    const today = new Date(2026, 11, 12, 10, 0, 0);
    const todayKey = formatDateKey(today);
    const startStr = formatDateKey(addDays(today, -2));

    const html = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs: {},
        fastingLogs: {},
        dhikrLogs: {},
        quranSessions: [
          {
            id: 'q-today-1',
            date: todayKey,
            sessionType: 'read',
            unitType: 'pages',
            unitValue: 1,
          },
        ],
        khatmat: [
          {
            id: 'khatma-1',
            name: 'ختمتي المباركة',
            startDate: startStr,
            durationDays: 30,
            currentPage: 60,
            totalPages: 604,
            status: 'active',
          },
        ],
        prayerTimes: SAMPLE_TIMES,
        referenceDate: today,
        appStyle: 'glass-dark',
        onNavigateTab: () => {},
        onQuickAddQuranPage: () => {},
      })
    );

    assert.ok(html.includes('من ٢٠ صفحة'));
    assert.ok(html.includes('٤/صلاة'));
    assert.ok(html.includes('متبقي ١٩ للورد'));
    assert.equal(EMOJI_RE.test(html), false);
  });

  test('turns Fasting card red and blocks logging on forbidden days, and hides Nafilah button during prohibited hours', () => {
    const eidDate = findForbiddenFastGregorianDate();
    const htmlEid = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs: {},
        fastingLogs: {},
        dhikrLogs: {},
        prayerTimes: SAMPLE_TIMES,
        referenceDate: eidDate,
        appStyle: 'glass-dark',
        onNavigateTab: () => {},
        onToggleTodayFasting: () => {},
      })
    );

    assert.ok(htmlEid.includes('يوم لا يُصام'));
    assert.ok(htmlEid.includes('التسجيل غير متاح شرعاً'));
    assert.equal(htmlEid.includes('سجّل صيام اليوم'), false);
    assert.ok(htmlEid.includes(colors.status.danger) || htmlEid.includes('rgb(239, 68, 68)'));

    const zenithRef = new Date(2026, 11, 7, 11, 55, 0);
    const htmlZenith = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs: {},
        fastingLogs: {},
        dhikrLogs: {},
        prayerTimes: SAMPLE_TIMES,
        referenceDate: zenithRef,
        appStyle: 'glass-dark',
        onNavigateTab: () => {},
        onOpenNafilahModal: () => {},
      })
    );

    assert.ok(htmlZenith.includes('تتوقف النافلة حتى يزول النهي'));
    assert.equal(htmlZenith.includes('الضحى والقيام والوتر'), false);
    assert.equal(EMOJI_RE.test(htmlZenith), false);
  });

  test('renders Quran prayer-slot quick add and hint, prohibited prayer alternatives, Friday single-fast caution, and backup notification', () => {
    // 1. Quran prayer-slot quick add + slot hint (at Asr -> slot 3 -> expected 12, read 4 -> remaining 8)
    const asrRef = new Date(2026, 11, 12, 16, 0, 0);
    const todayKey = formatDateKey(asrRef);
    const startStr = formatDateKey(addDays(asrRef, -2));

    const htmlQuran = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs: {},
        fastingLogs: {},
        dhikrLogs: {},
        quranSessions: [
          {
            id: 'q-asr-1',
            date: todayKey,
            sessionType: 'read',
            unitType: 'pages',
            unitValue: 4,
          },
        ],
        khatmat: [
          {
            id: 'khatma-1',
            name: 'ختمتي المباركة',
            startDate: startStr,
            durationDays: 30,
            currentPage: 60,
            totalPages: 604,
            status: 'active',
          },
        ],
        prayerTimes: SAMPLE_TIMES,
        referenceDate: asrRef,
        appStyle: 'glass-dark',
        onNavigateTab: () => {},
        onQuickAddQuranPages: () => {},
      })
    );

    assert.ok(htmlQuran.includes('ورد صلاة (+٤)'));
    assert.ok(htmlQuran.includes('+١'));
    assert.ok(htmlQuran.includes('ورد العصر: متبقي ٨ صفحات'));
    assert.equal(EMOJI_RE.test(htmlQuran), false);

    // 2. Prohibited prayer alternatives: Qada when pendingQadaCount > 0, Dhikr when 0
    const zenithRef = new Date(2026, 11, 7, 11, 55, 0);
    const htmlWithQada = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs: {},
        fastingLogs: {},
        dhikrLogs: {},
        pendingQadaCount: 2,
        prayerTimes: SAMPLE_TIMES,
        referenceDate: zenithRef,
        appStyle: 'glass-dark',
        onNavigateTab: () => {},
      })
    );
    assert.ok(htmlWithQada.includes('قضاء فائتة (٢)'));

    const htmlNoQada = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs: {},
        fastingLogs: {},
        dhikrLogs: {},
        pendingQadaCount: 0,
        prayerTimes: SAMPLE_TIMES,
        referenceDate: zenithRef,
        appStyle: 'glass-dark',
        onNavigateTab: () => {},
      })
    );
    assert.ok(htmlNoQada.includes('الذكر والاستغفار'));

    // 3. Friday single-fasting caution (find a normal Friday not White Day/Ramadan/Forbidden)
    let normalFriday: Date | null = null;
    const cursor = new Date(2026, 10, 6, 12, 0, 0);
    for (let i = 0; i < 60; i++) {
      const h = getHijriDate(cursor, 0);
      if (
        cursor.getDay() === 5 &&
        h.month !== 9 &&
        ![13, 14, 15].includes(h.day) &&
        !(h.month === 8 && h.day === 30)
      ) {
        normalFriday = new Date(cursor.getTime());
        break;
      }
      cursor.setDate(cursor.getDate() + 7);
    }
    assert.ok(normalFriday, 'Expected to find a normal Friday');

    const htmlFridaySingle = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs: {},
        fastingLogs: {},
        dhikrLogs: {},
        prayerTimes: SAMPLE_TIMES,
        referenceDate: normalFriday,
        appStyle: 'glass-dark',
        onNavigateTab: () => {},
        onToggleTodayFasting: () => {},
      })
    );
    assert.ok(htmlFridaySingle.includes('تنبيه: إفراد الجمعة'));
    assert.ok(htmlFridaySingle.includes('يُكره إفراده؛ صُمه مع الخميس أو السبت'));

    const thursdayKey = formatDateKey(subtractDays(normalFriday, 1));
    const htmlFridayPaired = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs: {},
        fastingLogs: {
          [thursdayKey]: { date: thursdayKey, fasted: true, fastType: 'Sunnah' },
        },
        dhikrLogs: {},
        prayerTimes: SAMPLE_TIMES,
        referenceDate: normalFriday,
        appStyle: 'glass-dark',
        onNavigateTab: () => {},
        onToggleTodayFasting: () => {},
      })
    );
    assert.equal(htmlFridayPaired.includes('تنبيه: إفراد الجمعة'), false);

    // 4. Backup reminder lives in Spiritual Notifications when due
    const notifsWithBackup = generateSpiritualNotifications({
      now: asrRef,
      hijri: getHijriDate(asrRef, 0),
      pendingQadaPrayers: [],
      setPendingQadaPrayers: () => {},
      setFastingLogs: () => {},
      toArabicNumbers,
      needsBackup: true,
      onExportBackup: () => {},
    });
    assert.equal(notifsWithBackup[0]?.id, 'backup-reminder');
  });

  test('displays active Khatma current page on Quran card for today and updates dynamically', () => {
    const today = new Date(2026, 11, 12, 10, 0, 0);
    const todayKey = formatDateKey(today);
    const pastKey = formatDateKey(subtractDays(today, 1));
    const startStr = formatDateKey(addDays(today, -2));

    const renderWithPage = (currentPage: number, initialSelectedDateKey?: string, quranToday = 0) =>
      renderToStaticMarkup(
        React.createElement(WeeklyProgressCard, {
          prayerLogs: {},
          fastingLogs: {},
          dhikrLogs: {},
          quranSessions:
            quranToday > 0
              ? [
                  {
                    id: 'q-page-test',
                    date: todayKey,
                    sessionType: 'read',
                    unitType: 'pages',
                    unitValue: quranToday,
                  },
                ]
              : [],
          khatmat: [
            {
              id: 'khatma-page-test',
              name: 'ختمتي المباركة',
              startDate: startStr,
              durationDays: 30,
              currentPage,
              totalPages: 604,
              status: 'active',
            },
          ],
          prayerTimes: SAMPLE_TIMES,
          referenceDate: today,
          initialSelectedDateKey,
          appStyle: 'glass-dark',
          onNavigateTab: () => {},
          onQuickAddQuranPages: () => {},
        })
      );

    const htmlAt60 = renderWithPage(60);
    assert.ok(htmlAt60.includes('الصفحة ٦٠ من ٦٠٤'));
    assert.ok(htmlAt60.includes('data-testid="quran-current-page"'));
    assert.equal(EMOJI_RE.test(htmlAt60), false);

    const htmlAt64 = renderWithPage(64, undefined, 4);
    assert.ok(htmlAt64.includes('الصفحة ٦٤ من ٦٠٤'));
    assert.ok(htmlAt64.includes('١١٪'));

    const htmlPastDay = renderWithPage(64, pastKey, 4);
    assert.equal(htmlPastDay.includes('data-testid="quran-current-page"'), false);

    const htmlNoKhatma = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs: {},
        fastingLogs: {},
        dhikrLogs: {},
        prayerTimes: SAMPLE_TIMES,
        referenceDate: today,
        appStyle: 'faith-bright',
        onNavigateTab: () => {},
        onQuickAddQuranPage: () => {},
      })
    );
    assert.equal(htmlNoKhatma.includes('data-testid="quran-current-page"'), false);
  });

  test('renders prayer milestone letters, Surah/Juz, today range, streak, undo button, and clickable page edit without emojis', () => {
    const today = new Date(2026, 11, 12, 16, 0, 0);
    const todayKey = formatDateKey(today);
    const yesterdayKey = formatDateKey(subtractDays(today, 1));
    const twoDaysAgoKey = formatDateKey(subtractDays(today, 2));
    const startStr = formatDateKey(subtractDays(today, 2));

    const html = renderToStaticMarkup(
      React.createElement(WeeklyProgressCard, {
        prayerLogs: {},
        fastingLogs: {},
        dhikrLogs: {},
        quranSessions: [
          {
            id: 'q-1',
            date: twoDaysAgoKey,
            sessionType: 'read',
            unitType: 'pages',
            unitValue: 8,
            khatmaId: 'khatma-1',
          },
          {
            id: 'q-2',
            date: yesterdayKey,
            sessionType: 'read',
            unitType: 'pages',
            unitValue: 10,
            khatmaId: 'khatma-1',
          },
          {
            id: 'q-3',
            date: todayKey,
            sessionType: 'read',
            unitType: 'pages',
            unitValue: 5,
            khatmaId: 'khatma-1',
          },
        ],
        khatmat: [
          {
            id: 'khatma-1',
            name: 'ختمتي المباركة',
            startDate: startStr,
            durationDays: 30,
            currentPage: 65,
            totalPages: 604,
            status: 'active',
          },
        ],
        prayerTimes: SAMPLE_TIMES,
        referenceDate: today,
        appStyle: 'glass-dark',
        onNavigateTab: () => {},
        onQuickAddQuranPages: () => {},
        onUndoLastQuranAdd: () => {},
        lastQuranAddedPages: 4,
        onEditQuranPage: () => {},
      })
    );

    // #5 Prayer slot initials ف، ظ، ع، م، ش
    for (const letter of ['ف', 'ظ', 'ع', 'م', 'ش']) {
      assert.ok(html.includes(`>${letter}</span>`), `Expected prayer letter ${letter}`);
    }
    assert.ok(html.includes('aria-label="ورد الفجر:'));
    assert.ok(html.includes('aria-label="ورد العشاء:'));

    // #1 Surah name & Madani Juz next to page 65 (Al-Imran, Juz 4)
    assert.ok(html.includes('آل عمران · ج ٤'));

    // #4 Today reading range (61 to 65)
    assert.ok(html.includes('data-testid="quran-today-range"'));
    assert.ok(html.includes('اليوم: ص ٦١–٦٥'));

    // #12 Quran reading streak (3 consecutive days)
    assert.ok(html.includes('data-testid="quran-streak-badge"'));
    assert.ok(html.includes('٣'));

    // #2 Undo button
    assert.ok(html.includes('data-testid="quran-undo-btn"'));
    assert.ok(html.includes('تراجع عن آخر إضافة (+٤)'));

    // #6 Clickable page number renders as <button>
    assert.match(html, /<button[^>]*data-testid="quran-current-page"/);

    // Zero emojis enforced
    assert.equal(EMOJI_RE.test(html), false);
  });
});

