import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import WeeklyProgressCard from './WeeklyProgressCard';
import type { AppSettings, PrayerLog, PrayerTimes } from '../types';
import { colors } from '../design/tokens';
import { formatArabicDayCount, getHijriDate } from '../utils/hijri';
import { calculatePrayerTimes, getTimezoneOffsetForLocation, parseTimeToMinutes } from '../utils/prayerCalc';
import { addDays, formatDateKey } from '../utils/prayerDayBoundary';
import { calculateWeeklyHabitProgress } from '../utils/progressEngine';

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
});


