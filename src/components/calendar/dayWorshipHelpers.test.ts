/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { AppSettings, FastingLog, PendingQadaPrayer, PrayerLog, VoluntaryPrayerLog } from '../../types';
import CalendarGridCard from './CalendarGridCard';
import SelectedDayDetails from './SelectedDayDetails';
import {
  NAFILAH_SLOTS,
  STICKY_HEADER_SCROLL_OFFSET_PX,
  buildFastingArchiveEntry,
  buildSalahArchiveEntry,
  buildSunnahNafilahArchiveEntry,
  getDayPermissionMode,
  hasRestoreSlotConflict,
  readDayNafilahDraft,
  readDaySalahDraft,
  readDaySunnahDraft,
  shouldScrollRowHeaderIntoView,
  stepNafilahRakahs,
  stepWitr,
  summarizeDayFasting,
  summarizeDayQuran,
  summarizeDaySalah,
  summarizeDaySunnahNafilah,
} from './dayWorshipHelpers';

const PAST = '2026-12-05';
const TODAY = '2026-12-10';
const FUTURE = '2026-12-15';

describe('dayWorshipHelpers — permissions, readers, summaries, archive conflicts', () => {
  test('getDayPermissionMode distinguishes past, today, and future accurately', () => {
    assert.equal(getDayPermissionMode(PAST, TODAY), 'past');
    assert.equal(getDayPermissionMode(TODAY, TODAY), 'today');
    assert.equal(getDayPermissionMode(FUTURE, TODAY), 'future');
  });

  test('reads Sunnah and Nafilah preferring voluntaryPrayerLogs with legacy fallback', () => {
    const prayerLogs: Record<string, Record<string, PrayerLog>> = {
      [PAST]: {
        Fajr: { status: 'A', sunnahBefore: 2 },
        Dhuhr: { status: 'B', sunnahBefore: 4, sunnahAfter: 2 },
        Duha: { status: 'A', extraRakahs: 2 },
        Qiyam: { status: 'A', extraRakahs: 4 },
      },
    };
    const voluntaryLogs: VoluntaryPrayerLog[] = [
      { id: 'v1', appPrayerDay: PAST, type: 'duha', rakaat: 6, loggedAt: 1000 },
      { id: 'v2', appPrayerDay: PAST, type: 'shafi', rakaat: 2, loggedAt: 1000 },
    ];

    const sunnah = readDaySunnahDraft(prayerLogs, PAST);
    assert.equal(sunnah.Fajr_before, 2);
    assert.equal(sunnah.Dhuhr_before, 4);
    assert.equal(sunnah.Dhuhr_after, 2);

    const naf = readDayNafilahDraft(prayerLogs, voluntaryLogs, PAST);
    assert.equal(naf.duha, 6); // prefers voluntaryPrayerLogs over legacy extraRakahs=2
    assert.equal(naf.shafi, 2);
    assert.equal(naf.qiyam, 4); // falls back to prayerLogs.Qiyam

    const sunnahSummary = summarizeDaySunnahNafilah(sunnah, naf);
    assert.equal(sunnahSummary.rawatibTotal, 8);
    assert.equal(sunnahSummary.nafilahTotal, 12);
    assert.equal(sunnahSummary.totalRakahs, 20);
  });

  test('reads and summarizes Salah, Fasting, and Quran cleanly', () => {
    const salahDraft = readDaySalahDraft(
      {
        [PAST]: {
          Fajr: { status: 'A' },
          Dhuhr: { status: 'B' },
          Asr: { status: 'D' },
        },
      },
      PAST
    );
    const salahSummary = summarizeDaySalah(salahDraft);
    assert.equal(salahSummary.hasAnyLogged, true);
    assert.equal(salahSummary.completedCount, 2);

    const fastSummary = summarizeDayFasting({
      date: PAST,
      hijriDate: '٢٥ جمادى الآخرة',
      fastType: 'Qada',
      fasted: true,
    });
    assert.equal(fastSummary.isFasted, true);
    assert.ok(fastSummary.summaryText.includes('قضاء'));

    const quranSummary = summarizeDayQuran([
      { id: 'q1', date: PAST, sessionType: 'read', unitType: 'pages', unitValue: 5 },
      { id: 'q2', date: PAST, sessionType: 'memorize', unitType: 'juz', unitValue: 1 },
    ]);
    assert.equal(quranSummary.hasSessions, true);
  });

  test('archive builders capture Qada/Fasting metadata and hasRestoreSlotConflict detects overwrite', () => {
    const dayLogs: Record<string, PrayerLog> = {
      Fajr: { status: 'A' },
      Asr: { status: 'D' },
    };
    const pendingQada: PendingQadaPrayer[] = [
      { id: 'pq_1', date: PAST, hijriDate: '٢٥ جمادى الآخرة', prayerName: 'Asr' },
    ];
    const salahEntry = buildSalahArchiveEntry(PAST, dayLogs, pendingQada, 1000, 'arch_s');
    assert.ok(salahEntry);
    assert.equal(salahEntry.snapshot.category, 'salah');
    assert.equal(salahEntry.snapshot.items.length, 2);
    assert.equal(salahEntry.snapshot.items[1].hadPendingQada, true);
    assert.equal(salahEntry.snapshot.items[1].qadaId, 'pq_1');

    const fastLog: FastingLog = {
      date: PAST,
      hijriDate: '٢٥ جمادى الآخرة',
      fastType: 'Sunnah',
      fasted: true,
    };
    const fastEntry = buildFastingArchiveEntry(PAST, fastLog, 1000, 'arch_f');
    assert.ok(fastEntry);

    const sunnahEntry = buildSunnahNafilahArchiveEntry(
      PAST,
      { Fajr_before: 2 },
      { duha: 4, shafi: 0, witr: 0, qiyam: 0, taraweeh: 0 },
      [],
      1000,
      'arch_sn'
    );
    assert.ok(sunnahEntry);

    const conflictingState = {
      prayerLogs: { [PAST]: { Fajr: { status: 'B' as const } } },
      pendingQadaPrayers: [],
      voluntaryPrayerLogs: [],
      fastingLogs: { [PAST]: fastLog },
      ramadanQada: { daysOwed: 0, daysCompleted: 0, trackMode: 'fasting' as const, fidyaTarget: 0, fidyaCompleted: 0 },
      quranSessions: [],
      khatmat: [],
    };
    assert.equal(hasRestoreSlotConflict(salahEntry, conflictingState), true);
    assert.equal(hasRestoreSlotConflict(fastEntry, conflictingState), true);
    assert.equal(hasRestoreSlotConflict(sunnahEntry, conflictingState), false);
  });

  test('stepWitr steps odd-only 0->1->3->5->7 up to max, reverses cleanly, snaps even 2, and leaves Shafi/Duha unchanged', () => {
    const witrMax = NAFILAH_SLOTS.find((s) => s.volType === 'witr')?.max ?? 11;
    assert.equal(witrMax, 11);

    // Increment progression: 0 -> 1 -> 3 -> 5 -> 7 -> ... -> max, then clamp
    assert.equal(stepWitr(0, 1, witrMax), 1);
    assert.equal(stepWitr(1, 1, witrMax), 3);
    assert.equal(stepWitr(3, 1, witrMax), 5);
    assert.equal(stepWitr(5, 1, witrMax), 7);
    assert.equal(stepWitr(9, 1, witrMax), 11);
    assert.equal(stepWitr(11, 1, witrMax), 11);
    assert.equal(stepWitr(7, 1, 7), 7);

    // Decrement progression: 7 -> 5 -> 3 -> 1 -> 0
    assert.equal(stepWitr(7, -1, witrMax), 5);
    assert.equal(stepWitr(5, -1, witrMax), 3);
    assert.equal(stepWitr(3, -1, witrMax), 1);
    assert.equal(stepWitr(1, -1, witrMax), 0);
    assert.equal(stepWitr(0, -1, witrMax), 0);

    // Even safety recovery
    assert.equal(stepWitr(2, 1, witrMax), 3);
    assert.equal(stepWitr(2, -1, witrMax), 1);

    // Shafi & Duha remain step 2
    assert.equal(stepNafilahRakahs('shafi', 0, 1, 10), 2);
    assert.equal(stepNafilahRakahs('shafi', 2, 1, 10), 4);
    assert.equal(stepNafilahRakahs('shafi', 4, -1, 10), 2);
    assert.equal(stepNafilahRakahs('duha', 0, 1, 12), 2);
    assert.equal(stepNafilahRakahs('duha', 12, 1, 12), 12);
    assert.equal(stepNafilahRakahs('duha', 2, -1, 12), 0);

    // Above-max Witr value (e.g. 13 > 11) does not crash and clamps cleanly to maxOdd (11)
    assert.equal(stepWitr(13, 1, witrMax), 11);
    assert.equal(stepWitr(13, -1, witrMax), 11);
    assert.equal(stepWitr(14, 1, witrMax), 11);
    assert.equal(stepWitr(14, -1, witrMax), 11);
  });

  test('shouldScrollRowHeaderIntoView detects off-screen/sticky-covered headers and skips visible rows', () => {
    assert.equal(STICKY_HEADER_SCROLL_OFFSET_PX, 76);

    // Scrolled above viewport
    assert.equal(
      shouldScrollRowHeaderIntoView({ top: -180, bottom: -120 }, 800),
      true
    );

    // Covered by sticky top header (top < 76)
    assert.equal(
      shouldScrollRowHeaderIntoView({ top: 24, bottom: 90 }, 800),
      true
    );

    // Pushed below viewport bottom
    assert.equal(
      shouldScrollRowHeaderIntoView({ top: 760, bottom: 820 }, 800),
      true
    );

    // Comfortably visible within safe band -> no jump needed
    assert.equal(
      shouldScrollRowHeaderIntoView({ top: 180, bottom: 230 }, 800),
      false
    );

    // Invalid viewport metrics -> safe no-op
    assert.equal(
      shouldScrollRowHeaderIntoView({ top: -10, bottom: 40 }, 0),
      false
    );
    assert.equal(
      shouldScrollRowHeaderIntoView({ top: Number.NaN, bottom: 40 }, 800),
      false
    );
  });
});

const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

const TEST_SETTINGS: AppSettings = {
  latitude: 30.0444,
  longitude: 31.2357,
  cityName: 'القاهرة',
  timezoneId: 'Africa/Cairo',
  calcMethod: 'Egypt',
  madhab: 'standard',
  hijriOffset: 0,
  primaryCalendar: 'hijri',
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

describe('SelectedDayDetails & CalendarGridCard UI hygiene', () => {
  test('SelectedDayDetails renders all 5 worship rows, anchor id, + إضافة, 44px targets, zero emojis or indigo/purple', () => {
    const pastDate = new Date(2020, 4, 15, 12, 0, 0);
    const noop = () => {};

    const html = renderToStaticMarkup(
      React.createElement(SelectedDayDetails, {
        selectedDate: pastDate,
        settings: TEST_SETTINGS,
        setSettings: noop as React.Dispatch<React.SetStateAction<AppSettings>>,
        prayerLogs: {},
        setPrayerLogs: noop as any,
        pendingQadaPrayers: [],
        setPendingQadaPrayers: noop as any,
        voluntaryPrayerLogs: [],
        setVoluntaryPrayerLogs: noop as any,
        fastingLogs: {},
        setFastingLogs: noop as any,
        ramadanQada: { daysOwed: 0, daysCompleted: 0, trackMode: 'fasting', fidyaTarget: 0, fidyaCompleted: 0 },
        setRamadanQada: noop as any,
        dhikrLogs: {},
        setDhikrLogs: noop as any,
        quranSessions: [],
        setQuranSessions: noop as any,
        khatmat: [],
        setKhatmat: noop as any,
        onNavigateTab: noop,
      })
    );

    assert.ok(html.includes('id="selected-day-details"'));
    assert.ok(html.includes('الصلوات المفروضة'));
    assert.ok(html.includes('السنن والنوافل'));
    assert.ok(html.includes('الصيام'));
    assert.ok(html.includes('القرآن الكريم'));
    assert.ok(html.includes('الأذكار اليومية'));
    assert.ok(html.includes('إضافة'));
    assert.equal(html.includes('عرض فقط'), false);
    assert.ok(html.includes('min-h-11'));
    assert.ok(html.includes('scroll-mt-20'));
    assert.equal(EMOJI_RE.test(html), false);
    assert.equal(/indigo|purple|shadow-glow/.test(html), false);
  });

  test('SelectedDayDetails shows edit affordance on past day with completed Adhkar and keeps متابعة on today', () => {
    const pastDate = new Date(2020, 4, 15, 12, 0, 0);
    const todayDate = new Date();
    const noop = () => {};

    const pastWithAdhkarHtml = renderToStaticMarkup(
      React.createElement(SelectedDayDetails, {
        selectedDate: pastDate,
        settings: TEST_SETTINGS,
        setSettings: noop as React.Dispatch<React.SetStateAction<AppSettings>>,
        prayerLogs: {},
        setPrayerLogs: noop as any,
        pendingQadaPrayers: [],
        setPendingQadaPrayers: noop as any,
        voluntaryPrayerLogs: [],
        setVoluntaryPrayerLogs: noop as any,
        fastingLogs: {},
        setFastingLogs: noop as any,
        ramadanQada: { daysOwed: 0, daysCompleted: 0, trackMode: 'fasting', fidyaTarget: 0, fidyaCompleted: 0 },
        setRamadanQada: noop as any,
        dhikrLogs: { '2020-05-15': { morning: 30 } },
        setDhikrLogs: noop as any,
        quranSessions: [],
        setQuranSessions: noop as any,
        khatmat: [],
        setKhatmat: noop as any,
        onNavigateTab: noop,
      })
    );

    assert.ok(pastWithAdhkarHtml.includes('تعديل الأذكار اليومية'));
    assert.equal(pastWithAdhkarHtml.includes('عرض فقط'), false);
    assert.equal(EMOJI_RE.test(pastWithAdhkarHtml), false);
    assert.equal(/indigo|purple|shadow-glow|gradient/.test(pastWithAdhkarHtml), false);

    const todayHtml = renderToStaticMarkup(
      React.createElement(SelectedDayDetails, {
        selectedDate: todayDate,
        settings: TEST_SETTINGS,
        setSettings: noop as React.Dispatch<React.SetStateAction<AppSettings>>,
        prayerLogs: {},
        setPrayerLogs: noop as any,
        pendingQadaPrayers: [],
        setPendingQadaPrayers: noop as any,
        voluntaryPrayerLogs: [],
        setVoluntaryPrayerLogs: noop as any,
        fastingLogs: {},
        setFastingLogs: noop as any,
        ramadanQada: { daysOwed: 0, daysCompleted: 0, trackMode: 'fasting', fidyaTarget: 0, fidyaCompleted: 0 },
        setRamadanQada: noop as any,
        dhikrLogs: {},
        setDhikrLogs: noop as any,
        quranSessions: [],
        setQuranSessions: noop as any,
        khatmat: [],
        setKhatmat: noop as any,
        onNavigateTab: noop,
      })
    );

    assert.ok(todayHtml.includes('متابعة'));
    assert.equal(todayHtml.includes('عرض فقط'), false);
  });

  test('SelectedDayDetails enforces read-only mode on future days', () => {
    const futureDate = new Date(2099, 0, 15, 12, 0, 0);
    const noop = () => {};

    const html = renderToStaticMarkup(
      React.createElement(SelectedDayDetails, {
        selectedDate: futureDate,
        settings: TEST_SETTINGS,
        setSettings: noop as React.Dispatch<React.SetStateAction<AppSettings>>,
        prayerLogs: {},
        setPrayerLogs: noop as any,
        pendingQadaPrayers: [],
        setPendingQadaPrayers: noop as any,
        voluntaryPrayerLogs: [],
        setVoluntaryPrayerLogs: noop as any,
        fastingLogs: {},
        setFastingLogs: noop as any,
        ramadanQada: { daysOwed: 0, daysCompleted: 0, trackMode: 'fasting', fidyaTarget: 0, fidyaCompleted: 0 },
        setRamadanQada: noop as any,
        dhikrLogs: {},
        setDhikrLogs: noop as any,
        quranSessions: [],
        setQuranSessions: noop as any,
        khatmat: [],
        setKhatmat: noop as any,
      })
    );

    assert.ok(html.includes('يوم قادم · عرض فقط'));
    assert.equal(html.includes('<span>إضافة</span>'), false);
    assert.equal(EMOJI_RE.test(html), false);
  });

  test('CalendarGridCard renders 44px controls with semantic tokens and zero emojis or indigo/purple', () => {
    const d = new Date(2026, 11, 10, 12, 0, 0);
    const noop = () => {};

    const html = renderToStaticMarkup(
      React.createElement(CalendarGridCard, {
        settings: TEST_SETTINGS,
        setSettings: noop as React.Dispatch<React.SetStateAction<AppSettings>>,
        viewDate: d,
        selectedDate: d,
        setSelectedDate: noop,
        onPrevMonth: noop,
        onNextMonth: noop,
        onGoToToday: noop,
        gridCells: [
          { dayNum: 10, date: d, isCurrentMonth: true },
          { dayNum: 1, date: new Date(2026, 11, 1, 12, 0, 0), isCurrentMonth: true },
        ],
        hijriMonthHeader: 'جمادى الآخرة ١٤٤٨ هـ',
        gregorianMonthName: 'ديسمبر',
        year: 2026,
      })
    );

    assert.ok(html.includes('min-h-11'));
    assert.equal(EMOJI_RE.test(html), false);
    assert.equal(/indigo|purple|shadow-glow/.test(html), false);
  });
});

