import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateUnifiedProgress,
  calculateDayProgress,
  calculateWeeklyHabitProgress,
  calculateMonthlyHabitProgress,
} from './progressEngine';
import { formatDateKey } from './prayerDayBoundary';
import { getHijriDate } from './hijri';
import type { PrayerLog, QuranSession, VoluntaryPrayerLog } from '../types';

describe('progressEngine — Sunnah & Rawatib calculation', () => {
  const todayKey = formatDateKey(new Date());

  const findSunnah = (result: ReturnType<typeof calculateUnifiedProgress>['daily']) => {
    const item = result.items.find((i) => i.id === 'sunnah');
    assert.ok(item, 'sunnah item must exist');
    return item;
  };

  test('1. Full 12 Rawatib rakahs equals 100% and displays target', () => {
    const prayerLogs: Record<string, Record<string, PrayerLog>> = {
      [todayKey]: {
        Fajr: { status: 'A', sunnahBefore: 2, sunnahAfter: 0 },
        Dhuhr: { status: 'A', sunnahBefore: 4, sunnahAfter: 2 },
        Asr: { status: 'A', sunnahBefore: 0, sunnahAfter: 0 },
        Maghrib: { status: 'A', sunnahBefore: 0, sunnahAfter: 2 },
        Isha: { status: 'A', sunnahBefore: 0, sunnahAfter: 2 },
      },
    };

    const res = calculateUnifiedProgress({
      prayerLogs,
      fastingLogs: {},
      dhikrLogs: {},
      voluntaryPrayerLogs: [],
    });

    const sunnah = findSunnah(res.daily);
    assert.equal(sunnah.onTimeValue, 12);
    assert.equal(sunnah.percentage, 100);
    assert.equal(sunnah.detailText, '12 من 12 ركعة');
  });

  test('2. Partial Rawatib (even without obligatory status A) counts accurately', () => {
    const prayerLogs: Record<string, Record<string, PrayerLog>> = {
      [todayKey]: {
        Fajr: { status: 'not_yet', sunnahBefore: 2 },
        Dhuhr: { status: 'B', sunnahBefore: 2 },
      },
    };

    const res = calculateUnifiedProgress({
      prayerLogs,
      fastingLogs: {},
      dhikrLogs: {},
    });

    const sunnah = findSunnah(res.daily);
    assert.equal(sunnah.onTimeValue, 4);
    assert.equal(sunnah.percentage, 33);
    assert.equal(sunnah.detailText, '4 من 12 ركعة');
  });

  test('3. No sunnah logged returns 0% and 0 من 12 ركعة', () => {
    const res = calculateUnifiedProgress({
      prayerLogs: {},
      fastingLogs: {},
      dhikrLogs: {},
      voluntaryPrayerLogs: [],
    });

    const sunnah = findSunnah(res.daily);
    assert.equal(sunnah.onTimeValue, 0);
    assert.equal(sunnah.percentage, 0);
    assert.equal(sunnah.detailText, '0 من 12 ركعة');
  });

  test('4. Exceeding 12 rakahs (>100%) is uncapped on sunnah item while overall caps each item at 100%', () => {
    const prayerLogs: Record<string, Record<string, PrayerLog>> = {
      [todayKey]: {
        Fajr: { status: 'A', sunnahBefore: 2 },
        Dhuhr: { status: 'A', sunnahBefore: 4, sunnahAfter: 2 },
        Asr: { status: 'A' },
        Maghrib: { status: 'A', sunnahAfter: 2 },
        Isha: { status: 'A', sunnahAfter: 2 },
      },
    };
    const voluntaryPrayerLogs: VoluntaryPrayerLog[] = [
      { id: 'v1', appPrayerDay: todayKey, type: 'duha', rakaat: 4 },
      { id: 'v2', appPrayerDay: todayKey, type: 'shafi', rakaat: 2 },
      { id: 'v3', appPrayerDay: todayKey, type: 'witr', rakaat: 1 },
    ];

    // Total sunnah = 12 + 4 + 2 + 1 = 19 rakahs => Math.round(19/12 * 100) = 158%
    const res = calculateUnifiedProgress({
      prayerLogs,
      fastingLogs: { [todayKey]: { date: todayKey, fasted: true, fastType: 'Sunnah' } },
      dhikrLogs: { [todayKey]: { morning: 100 } },
      quranSessions: [{ id: 'q1', date: todayKey, sessionType: 'read', unitType: 'pages', unitValue: 4 }],
      voluntaryPrayerLogs,
    });

    const sunnah = findSunnah(res.daily);
    assert.equal(sunnah.onTimeValue, 19);
    assert.equal(sunnah.percentage, 158);
    assert.equal(sunnah.detailText, '19 من 12 ركعة');
    // All 5 items are >= 100%, overall caps each at 100% => average must be 100%, not 112%
    assert.equal(res.daily.overallPercentage, 100);
  });

  test('5. No double counting when duha/qiyam/witr exist in both prayerLogs and voluntaryPrayerLogs, while shafi/taraweeh still count', () => {
    const prayerLogs: Record<string, Record<string, PrayerLog>> = {
      [todayKey]: {
        Duha: { status: 'A', extraRakahs: 4 },
        Qiyam: { status: 'A', extraRakahs: 2 },
        Witr: { status: 'A', extraRakahs: 1 },
      },
    };
    const voluntaryPrayerLogs: VoluntaryPrayerLog[] = [
      { id: 'v1', appPrayerDay: todayKey, type: 'duha', rakaat: 4 },
      { id: 'v2', appPrayerDay: todayKey, type: 'qiyam', rakaat: 2 },
      { id: 'v3', appPrayerDay: todayKey, type: 'witr', rakaat: 1 },
      { id: 'v4', appPrayerDay: todayKey, type: 'shafi', rakaat: 2 },
      { id: 'v5', appPrayerDay: todayKey, type: 'taraweeh', rakaat: 8 },
    ];

    // 4 + 2 + 1 + 2 + 8 = 17 (NOT 24)
    const res = calculateUnifiedProgress({
      prayerLogs,
      fastingLogs: {},
      dhikrLogs: {},
      voluntaryPrayerLogs,
    });

    const sunnah = findSunnah(res.daily);
    assert.equal(sunnah.onTimeValue, 17);
    assert.equal(sunnah.percentage, 142);
    assert.equal(sunnah.detailText, '17 من 12 ركعة');
  });

  test('6. Case-insensitive type matching prevents double counting across mixed casing', () => {
    const prayerLogs: Record<string, Record<string, PrayerLog>> = {
      [todayKey]: {
        DUHA: { status: 'A', extraRakahs: 4 },
        qiyam: { status: 'A', extraRakahs: 2 },
        WiTr: { status: 'A', extraRakahs: 3 },
      },
    };
    const voluntaryPrayerLogs: VoluntaryPrayerLog[] = [
      { id: 'c1', appPrayerDay: todayKey, type: 'duha', rakaat: 4 },
      { id: 'c2', appPrayerDay: todayKey, type: 'Qiyam' as any, rakaat: 2 },
      { id: 'c3', appPrayerDay: todayKey, type: 'witr', rakaat: 3 },
    ];

    // 4 + 2 + 3 = 9 (no double counting despite case differences)
    const res = calculateUnifiedProgress({
      prayerLogs,
      fastingLogs: {},
      dhikrLogs: {},
      voluntaryPrayerLogs,
    });

    const sunnah = findSunnah(res.daily);
    assert.equal(sunnah.onTimeValue, 9);
    assert.equal(sunnah.percentage, 75);
    assert.equal(sunnah.detailText, '9 من 12 ركعة');
  });

  test('7. Missing/malformed/negative fields do not crash and safely yield 0%', () => {
    const res = calculateUnifiedProgress({
      prayerLogs: {
        [todayKey]: {
          Fajr: { status: 'not_yet', sunnahBefore: undefined, sunnahAfter: -4 },
          Dhuhr: { status: 'A', sunnahBefore: Number.NaN },
        },
      },
      fastingLogs: {},
      dhikrLogs: {},
      voluntaryPrayerLogs: undefined,
    });

    const sunnah = findSunnah(res.daily);
    assert.equal(sunnah.onTimeValue, 0);
    assert.equal(sunnah.percentage, 0);
    assert.equal(sunnah.detailText, '0 من 12 ركعة');
  });

  test('8. Regression check: salah, dhikr, fasting, and quran retain identical calculation and unchanged detailText strings', () => {
    const res = calculateUnifiedProgress({
      prayerLogs: {
        [todayKey]: {
          Fajr: { status: 'A' },
          Dhuhr: { status: 'A' },
          Asr: { status: 'B' },
        },
      },
      fastingLogs: {
        [todayKey]: { date: todayKey, fasted: true, fastType: 'Sunnah' },
      },
      dhikrLogs: {
        [todayKey]: { morning: 50 },
      },
      quranSessions: [
        { id: 'q1', date: todayKey, sessionType: 'read', unitType: 'pages', unitValue: 4 },
      ],
    });

    const byId = Object.fromEntries(res.daily.items.map((i) => [i.id, i]));
    assert.equal(byId.salah.percentage, 60);
    assert.equal(byId.salah.detailText, '3/5 صلاة');

    assert.equal(byId.dhikr.percentage, 50);
    assert.equal(byId.dhikr.detailText, '50 ذكر وتسبيح');

    assert.equal(byId.fasting.percentage, 100);
    assert.equal(byId.fasting.detailText, '1 يوم صيام');

    assert.equal(byId.quran.percentage, 100);
    assert.equal(byId.quran.detailText, '4 صفحة مقروءة');
  });
});

describe('progressEngine — Indexed Day & Weekly Habit Progress (Saturday -> Friday)', () => {
  test('1. Builds Saturday->Friday week boundaries with accurate past/today/future flags', () => {
    // 2026-12-06 is Sunday -> week is 2026-12-05 (Sat) to 2026-12-11 (Fri)
    const sundayRef = new Date(2026, 11, 6, 9, 0, 0);
    const board = calculateWeeklyHabitProgress({
      prayerLogs: {},
      fastingLogs: {},
      dhikrLogs: {},
      referenceDate: sundayRef,
    });

    assert.equal(board.weekStartKey, '2026-12-05');
    assert.equal(board.weekEndKey, '2026-12-11');
    assert.equal(board.todayKey, '2026-12-06');
    assert.equal(board.days.length, 7);
    assert.deepEqual(
      board.days.map((d) => d.shortLabel),
      ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج']
    );
    assert.equal(board.days[0].isPast, true);
    assert.equal(board.days[1].isToday, true);
    assert.equal(board.days[2].isFuture, true);
    assert.equal(board.days[6].isFuture, true);

    // Saturday reference: Saturday itself is today, no past days in week
    const satBoard = calculateWeeklyHabitProgress({
      prayerLogs: {},
      fastingLogs: {},
      dhikrLogs: {},
      referenceDate: new Date(2026, 11, 5, 8, 0, 0),
    });
    assert.equal(satBoard.weekStartKey, '2026-12-05');
    assert.equal(satBoard.days[0].isToday, true);
    assert.equal(satBoard.days[1].isFuture, true);

    // Friday reference: all 6 preceding days are past, Friday is today
    const friBoard = calculateWeeklyHabitProgress({
      prayerLogs: {},
      fastingLogs: {},
      dhikrLogs: {},
      referenceDate: new Date(2026, 11, 11, 18, 0, 0),
    });
    assert.equal(friBoard.weekStartKey, '2026-12-05');
    assert.equal(friBoard.days[6].isToday, true);
    assert.equal(friBoard.days[5].isPast, true);
  });

  test('2. Salah handles A/B (counted), C/D (not counted), and E (excused effectiveTarget = 5 - excusedCount)', () => {
    const ref = new Date(2026, 11, 10, 14, 0, 0); // Thursday

    // Normal 3/5 (A, B, done counted; C, D missed)
    const normalDay = calculateDayProgress('2026-12-06', {
      prayerLogs: {
        '2026-12-06': {
          Fajr: { status: 'A' },
          Dhuhr: { status: 'B' },
          Asr: { status: 'done' },
          Maghrib: { status: 'C' },
          Isha: { status: 'D' },
        },
      },
      fastingLogs: {},
      dhikrLogs: {},
      referenceDate: ref,
    });
    assert.equal(normalDay.salah.performedCount, 3);
    assert.equal(normalDay.salah.missedCount, 2);
    assert.equal(normalDay.salah.excusedCount, 0);
    assert.equal(normalDay.salah.effectiveTarget, 5);
    assert.equal(normalDay.salah.isComplete, false);
    assert.equal(normalDay.salah.isExcusedDay, false);
    assert.equal(normalDay.salah.percentage, 60);

    // Full excused day (5x E)
    const fullExcuse = calculateDayProgress('2026-12-07', {
      prayerLogs: {
        '2026-12-07': {
          Fajr: { status: 'E' },
          Dhuhr: { status: 'E' },
          Asr: { status: 'E' },
          Maghrib: { status: 'E' },
          Isha: { status: 'E' },
        },
      },
      fastingLogs: {},
      dhikrLogs: {},
      referenceDate: ref,
    });
    assert.equal(fullExcuse.salah.performedCount, 0);
    assert.equal(fullExcuse.salah.excusedCount, 5);
    assert.equal(fullExcuse.salah.effectiveTarget, 0);
    assert.equal(fullExcuse.salah.isExcusedDay, true);
    assert.equal(fullExcuse.salah.isComplete, false);

    // Partial excuse complete (2x A + 3x E => effectiveTarget = 2, complete!)
    const partialComplete = calculateDayProgress('2026-12-08', {
      prayerLogs: {
        '2026-12-08': {
          Fajr: { status: 'A' },
          Dhuhr: { status: 'A' },
          Asr: { status: 'E' },
          Maghrib: { status: 'E' },
          Isha: { status: 'E' },
        },
      },
      fastingLogs: {},
      dhikrLogs: {},
      referenceDate: ref,
    });
    assert.equal(partialComplete.salah.performedCount, 2);
    assert.equal(partialComplete.salah.excusedCount, 3);
    assert.equal(partialComplete.salah.effectiveTarget, 2);
    assert.equal(partialComplete.salah.isExcusedDay, false);
    assert.equal(partialComplete.salah.isComplete, true);
    assert.equal(partialComplete.salah.percentage, 100);

    // Partial excuse incomplete (1x A + 2x E + 2x not_yet => 1/3 = 33%)
    const partialIncomplete = calculateDayProgress('2026-12-09', {
      prayerLogs: {
        '2026-12-09': {
          Fajr: { status: 'A' },
          Dhuhr: { status: 'E' },
          Asr: { status: 'E' },
          Maghrib: { status: 'not_yet' },
        },
      },
      fastingLogs: {},
      dhikrLogs: {},
      referenceDate: ref,
    });
    assert.equal(partialIncomplete.salah.effectiveTarget, 3);
    assert.equal(partialIncomplete.salah.isComplete, false);
    assert.equal(partialIncomplete.salah.percentage, 33);
  });

  test('3. Sunnah caps percentage at 100% while preserving uncapped rakahs (>12)', () => {
    const day = calculateDayProgress('2026-12-06', {
      prayerLogs: {
        '2026-12-06': {
          Fajr: { status: 'A', sunnahBefore: 2 },
          Dhuhr: { status: 'A', sunnahBefore: 4, sunnahAfter: 2 },
          Maghrib: { status: 'A', sunnahAfter: 2 },
          Isha: { status: 'A', sunnahAfter: 2 },
          Duha: { status: 'A', extraRakahs: 4 },
        },
      },
      voluntaryPrayerLogs: [
        { id: 'v1', appPrayerDay: '2026-12-06', type: 'duha', rakaat: 4 },
        { id: 'v2', appPrayerDay: '2026-12-06', type: 'witr', rakaat: 3 },
      ],
      fastingLogs: {},
      dhikrLogs: {},
      referenceDate: new Date(2026, 11, 6, 12, 0, 0),
    });

    // 12 Rawatib + 4 Duha (deduped) + 3 Witr = 19 rakahs
    assert.equal(day.sunnah.rakahs, 19);
    assert.equal(day.sunnah.target, 12);
    assert.equal(day.sunnah.percentage, 100);
  });

  test('4. Adhkar counts completed stations (0..7) via getSevenStationsProgress and ignores sleep/wake', () => {
    const partial = calculateDayProgress('2026-12-06', {
      prayerLogs: {},
      fastingLogs: {},
      dhikrLogs: {
        '2026-12-06': {
          morning: 22, // 1 station done
          after_prayer_fajr: 13, // 2nd station done
          sleep: 9, // out of scope
          wake: 4, // out of scope
          e_ayat_kursi: 1, // partial evening (not complete)
        },
      },
      referenceDate: new Date(2026, 11, 6, 12, 0, 0),
    });
    assert.equal(partial.adhkar.completedStations, 2);
    assert.equal(partial.adhkar.target, 7);
    assert.equal(partial.adhkar.isComplete, false);
    assert.equal(partial.adhkar.percentage, 29);

    const allSeven = calculateDayProgress('2026-12-06', {
      prayerLogs: {},
      fastingLogs: {},
      dhikrLogs: {
        '2026-12-06': {
          morning: 22,
          evening: 22,
          after_prayer_fajr: 13,
          after_prayer_dhuhr: 10,
          after_prayer_asr: 10,
          after_prayer_maghrib: 12,
          after_prayer_isha: 10,
        },
      },
      referenceDate: new Date(2026, 11, 6, 12, 0, 0),
    });
    assert.equal(allSeven.adhkar.completedStations, 7);
    assert.equal(allSeven.adhkar.isComplete, true);
    assert.equal(allSeven.adhkar.percentage, 100);
  });

  test('5. Fasting distinguishes fasted, past missed_opportunity, waiting (today/future), and calm_dot', () => {
    // 2026-12-06 is Sunday; week is 2026-12-05 (Sat) -> 2026-12-11 (Fri)
    // 2026-12-07 is Monday (recommended), 2026-12-10 is Thursday (recommended)
    const wedRef = new Date(2026, 11, 9, 12, 0, 0); // Wednesday
    const board = calculateWeeklyHabitProgress({
      prayerLogs: {},
      fastingLogs: {
        '2026-12-06': { date: '2026-12-06', fasted: true, fastType: 'Sunnah' },
      },
      dhikrLogs: {},
      referenceDate: wedRef,
    });

    const sat = board.days[0]; // 2026-12-05 past
    const sun = board.days[1]; // 2026-12-06 past fasted
    const mon = board.days[2]; // 2026-12-07 past Monday unfasted
    const thu = board.days[5]; // 2026-12-10 future Thursday unfasted

    assert.equal(sun.habits.fasting.state, 'fasted');
    assert.equal(mon.habits.fasting.classification, 'recommended');
    assert.equal(mon.habits.fasting.state, 'missed_opportunity');
    assert.equal(thu.habits.fasting.classification, 'recommended');
    assert.equal(thu.habits.fasting.state, 'waiting');

    // Saturday calm_dot if neither White Day nor Ramadan
    const satHijri = getHijriDate(new Date(2026, 11, 5, 12, 0, 0), 0);
    if (satHijri.month !== 9 && ![13, 14, 15].includes(satHijri.day)) {
      assert.equal(sat.habits.fasting.state, 'calm_dot');
    }
  });

  test('6. Quran aggregates pages/juz + negative corrections (clamped >=0) and keeps pages uncapped', () => {
    const day = calculateDayProgress('2026-12-06', {
      prayerLogs: {},
      fastingLogs: {},
      dhikrLogs: {},
      quranSessions: [
        { id: 'q1', date: '2026-12-06', sessionType: 'read', unitType: 'pages', unitValue: 6 },
        { id: 'q2', date: '2026-12-06', sessionType: 'read', unitType: 'pages', unitValue: -2, isCorrection: true },
        { id: 'q3', date: '2026-12-06', sessionType: 'review', unitType: 'juz', unitValue: 1 },
        // Different day should be ignored
        { id: 'q4', date: '2026-12-05', sessionType: 'read', unitType: 'pages', unitValue: 10 },
      ],
      referenceDate: new Date(2026, 11, 6, 12, 0, 0),
    });

    // 6 - 2 + 20 = 24 pages
    assert.equal(day.quran.pages, 24);
    assert.equal(day.quran.target, 4);
    assert.equal(day.quran.percentage, 100);

    // Large negative correction clamps to 0
    const clamped = calculateDayProgress('2026-12-07', {
      prayerLogs: {},
      fastingLogs: {},
      dhikrLogs: {},
      quranSessions: [
        { id: 'q5', date: '2026-12-07', sessionType: 'read', unitType: 'pages', unitValue: -5, isCorrection: true },
      ],
      referenceDate: new Date(2026, 11, 7, 12, 0, 0),
    });
    assert.equal(clamped.quran.pages, 0);
    assert.equal(clamped.quran.percentage, 0);
  });

  test('7. Empty past week with zero data produces clean zeroes and includes preserved morning prayerStreak', () => {
    const refMorning = new Date(2026, 11, 6, 7, 0, 0); // Sunday morning
    const fullDay = {
      Fajr: { status: 'A' as const },
      Dhuhr: { status: 'A' as const },
      Asr: { status: 'A' as const },
      Maghrib: { status: 'A' as const },
      Isha: { status: 'A' as const },
    };

    const board = calculateWeeklyHabitProgress({
      prayerLogs: {
        '2026-12-04': fullDay,
        '2026-12-05': fullDay,
      },
      fastingLogs: {},
      dhikrLogs: {},
      quranSessions: [],
      voluntaryPrayerLogs: [],
      referenceDate: refMorning,
    });

    // Streak preserved in the morning before Sunday prayers
    assert.equal(board.prayerStreak, 2);

    // Sunday (today, empty) has 0 across all worships without NaN
    const todayHabits = board.days[1].habits;
    assert.equal(todayHabits.salah.performedCount, 0);
    assert.equal(todayHabits.sunnah.rakahs, 0);
    assert.equal(todayHabits.adhkar.completedStations, 0);
    assert.equal(todayHabits.fasting.fasted, false);
    assert.equal(todayHabits.quran.pages, 0);
  });
});

describe('progressEngine — Monthly Habit Progress (Calendar-Month Agnostic)', () => {
  test('1. Supports 28, 29, 30, and 31 day past months cleanly', () => {
    const ref = new Date(2027, 0, 15, 12, 0, 0); // 2027-01-15

    const feb28 = calculateMonthlyHabitProgress({
      monthStart: new Date(2026, 1, 1),
      monthEnd: new Date(2026, 1, 28),
      prayerLogs: {},
      fastingLogs: {},
      dhikrLogs: {},
      referenceDate: ref,
    });
    assert.equal(feb28.totalDays, 28);
    assert.equal(feb28.countedDays, 28);
    assert.equal(feb28.habits.salah.target, 140);
    assert.equal(feb28.habits.sunnah.target, 336);
    assert.equal(feb28.habits.adhkar.target, 196);
    assert.equal(feb28.habits.quran.target, 112);

    const feb29Leap = calculateMonthlyHabitProgress({
      monthStart: new Date(2024, 1, 1),
      monthEnd: new Date(2024, 1, 29),
      prayerLogs: {},
      fastingLogs: {},
      dhikrLogs: {},
      referenceDate: ref,
    });
    assert.equal(feb29Leap.totalDays, 29);
    assert.equal(feb29Leap.countedDays, 29);

    const nov30 = calculateMonthlyHabitProgress({
      monthStart: new Date(2026, 10, 1),
      monthEnd: new Date(2026, 10, 30),
      prayerLogs: {},
      fastingLogs: {},
      dhikrLogs: {},
      referenceDate: ref,
    });
    assert.equal(nov30.totalDays, 30);
    assert.equal(nov30.countedDays, 30);

    const dec31 = calculateMonthlyHabitProgress({
      monthStart: new Date(2026, 11, 1),
      monthEnd: new Date(2026, 11, 31),
      prayerLogs: {},
      fastingLogs: {},
      dhikrLogs: {},
      referenceDate: ref,
    });
    assert.equal(dec31.totalDays, 31);
    assert.equal(dec31.countedDays, 31);
  });

  test('2. Full past month aggregates salah, sunnah, adhkar (7 stations), fasting (classification), and quran', () => {
    const prayerLogs: Record<string, Record<string, PrayerLog>> = {};
    const dhikrLogs: Record<string, Record<string, number>> = {};
    const fastingLogs: Record<string, { date: string; fasted: boolean; fastType: string }> = {};
    const quranSessions: QuranSession[] = [];

    // 2026-11 has 30 days. Fill first 15 days completely for salah & adhkar & quran, plus Mondays fasted
    let expectedFastingTarget = 0;
    let fastedCount = 0;
    for (let d = 1; d <= 30; d++) {
      const dk = `2026-11-${String(d).padStart(2, '0')}`;
      const daySnap = calculateDayProgress(dk, {
        prayerLogs: {},
        fastingLogs: {},
        dhikrLogs: {},
        referenceDate: new Date(2026, 11, 5, 12, 0, 0),
      });
      if (
        daySnap.fasting.classification === 'ramadan' ||
        daySnap.fasting.classification === 'recommended'
      ) {
        expectedFastingTarget++;
        if (d <= 15) {
          fastingLogs[dk] = { date: dk, fasted: true, fastType: 'Sunnah' };
          fastedCount++;
        }
      }

      if (d <= 15) {
        prayerLogs[dk] = {
          Fajr: { status: 'A', sunnahBefore: 2 },
          Dhuhr: { status: 'B', sunnahBefore: 4 },
          Asr: { status: 'A' },
          Maghrib: { status: 'A' },
          Isha: { status: 'C' }, // 4 performed out of 5
        };
        dhikrLogs[dk] = {
          morning: 22,
          evening: 22,
          after_prayer_fajr: 13,
        }; // 3 stations/day
        quranSessions.push({
          id: `q-${d}`,
          date: dk,
          sessionType: 'read' as const,
          unitType: 'pages' as const,
          unitValue: 2,
        });
      }
    }

    const res = calculateMonthlyHabitProgress({
      monthStart: new Date(2026, 10, 1),
      monthEnd: new Date(2026, 10, 30),
      prayerLogs,
      fastingLogs,
      dhikrLogs,
      quranSessions,
      referenceDate: new Date(2026, 11, 5, 12, 0, 0),
    });

    assert.equal(res.countedDays, 30);
    // 15 * 4 = 60 / 150 = 40%
    assert.equal(res.habits.salah.achieved, 60);
    assert.equal(res.habits.salah.target, 150);
    assert.equal(res.habits.salah.percentage, 40);
    assert.equal(res.habits.salah.countedDays, 30);

    // 15 * 6 = 90 / 360 = 25%
    assert.equal(res.habits.sunnah.achieved, 90);
    assert.equal(res.habits.sunnah.target, 360);
    assert.equal(res.habits.sunnah.percentage, 25);

    // 15 * 3 = 45 / 210 = 21%
    assert.equal(res.habits.adhkar.achieved, 45);
    assert.equal(res.habits.adhkar.target, 210);
    assert.equal(res.habits.adhkar.percentage, 21);

    // Fasting target comes from actual Hijri/Mon/Thu classifications, not 2/7
    assert.equal(res.habits.fasting.achieved, fastedCount);
    assert.equal(res.habits.fasting.target, expectedFastingTarget);
    assert.equal(
      res.habits.fasting.percentage,
      Math.min(100, Math.round((fastedCount / expectedFastingTarget) * 100))
    );

    // 15 * 2 = 30 / 120 = 25%
    assert.equal(res.habits.quran.achieved, 30);
    assert.equal(res.habits.quran.target, 120);
    assert.equal(res.habits.quran.percentage, 25);
  });

  test('3. Mid-month includes today and excludes future days from denominator and numerator', () => {
    const refMidMonth = new Date(2026, 11, 15, 18, 0, 0); // 2026-12-15
    const prayerLogs: Record<string, Record<string, PrayerLog>> = {
      '2026-12-01': { Fajr: { status: 'A' }, Dhuhr: { status: 'A' } },
      '2026-12-15': { Fajr: { status: 'A' }, Dhuhr: { status: 'A' }, Asr: { status: 'A' } }, // today included
      '2026-12-20': { Fajr: { status: 'A' }, Dhuhr: { status: 'A' } }, // future ignored
    };
    const quranSessions = [
      { id: 'q1', date: '2026-12-15', sessionType: 'read' as const, unitType: 'pages' as const, unitValue: 4 },
      { id: 'q2', date: '2026-12-22', sessionType: 'read' as const, unitType: 'pages' as const, unitValue: 20 }, // future ignored
    ];

    const res = calculateMonthlyHabitProgress({
      monthStart: new Date(2026, 11, 1),
      monthEnd: new Date(2026, 11, 31),
      prayerLogs,
      fastingLogs: {},
      dhikrLogs: {},
      quranSessions,
      referenceDate: refMidMonth,
    });

    assert.equal(res.totalDays, 31);
    assert.equal(res.countedDays, 15);
    assert.equal(res.habits.salah.achieved, 5); // 2 + 3, ignores Dec 20
    assert.equal(res.habits.salah.target, 75); // 15 * 5
    assert.equal(res.habits.salah.countedDays, 15);

    assert.equal(res.habits.quran.achieved, 4); // ignores Dec 22
    assert.equal(res.habits.quran.target, 60); // 15 * 4
    assert.equal(res.habits.sunnah.target, 180); // 15 * 12
    assert.equal(res.habits.adhkar.target, 105); // 15 * 7
  });

  test('4. Future month returns clean zeroes and zero countedDays across all 5 habits', () => {
    const res = calculateMonthlyHabitProgress({
      monthStart: new Date(2027, 0, 1),
      monthEnd: new Date(2027, 0, 31),
      prayerLogs: {
        '2027-01-05': { Fajr: { status: 'A' } },
      },
      fastingLogs: {
        '2027-01-04': { date: '2027-01-04', fasted: true, fastType: 'Sunnah' },
      },
      dhikrLogs: {
        '2027-01-05': { morning: 22 },
      },
      quranSessions: [
        { id: 'qf', date: '2027-01-05', sessionType: 'read', unitType: 'pages', unitValue: 8 },
      ],
      referenceDate: new Date(2026, 11, 15, 12, 0, 0),
    });

    assert.equal(res.totalDays, 31);
    assert.equal(res.countedDays, 0);
    for (const metric of Object.values(res.habits)) {
      assert.equal(metric.achieved, 0);
      assert.equal(metric.target, 0);
      assert.equal(metric.percentage, 0);
      assert.equal(metric.countedDays, 0);
      assert.ok(!Number.isNaN(metric.percentage));
    }
  });

  test('5. Excused days (E) reduce salah target by 5 - excusedCount and ignore isWomenExcuse', () => {
    // Small 4-day window / month check: Dec 1..4 2026
    const res = calculateMonthlyHabitProgress({
      monthStart: new Date(2026, 11, 1),
      monthEnd: new Date(2026, 11, 4),
      prayerLogs: {
        // Day 1: full excuse (5x E -> effectiveTarget = 0)
        '2026-12-01': {
          Fajr: { status: 'E' },
          Dhuhr: { status: 'E' },
          Asr: { status: 'E' },
          Maghrib: { status: 'E' },
          Isha: { status: 'E' },
        },
        // Day 2: partial excuse (2x A + 3x E -> effectiveTarget = 2, performed = 2)
        '2026-12-02': {
          Fajr: { status: 'A' },
          Dhuhr: { status: 'A' },
          Asr: { status: 'E' },
          Maghrib: { status: 'E' },
          Isha: { status: 'E' },
        },
        // Day 3: normal (3x A, 2x C -> effectiveTarget = 5, performed = 3)
        '2026-12-03': {
          Fajr: { status: 'A' },
          Dhuhr: { status: 'A' },
          Asr: { status: 'A' },
          Maghrib: { status: 'C' },
          Isha: { status: 'C' },
        },
        // Day 4: empty (effectiveTarget = 5, performed = 0; even if isWomenExcuse were passed)
      },
      fastingLogs: {},
      dhikrLogs: {},
      referenceDate: new Date(2026, 11, 4, 20, 0, 0),
      ...( { isWomenExcuse: true } as any ),
    });

    // effectiveTarget = 0 + 2 + 5 + 5 = 12; performed = 0 + 2 + 3 + 0 = 5 -> 5/12 = 42%
    assert.equal(res.habits.salah.achieved, 5);
    assert.equal(res.habits.salah.target, 12);
    assert.equal(res.habits.salah.percentage, 42);

    // All counted days fully excused -> target = 0, percentage = 100 (no NaN)
    const allExcused = calculateMonthlyHabitProgress({
      monthStart: new Date(2026, 11, 1),
      monthEnd: new Date(2026, 11, 2),
      prayerLogs: {
        '2026-12-01': {
          Fajr: { status: 'E' }, Dhuhr: { status: 'E' }, Asr: { status: 'E' }, Maghrib: { status: 'E' }, Isha: { status: 'E' },
        },
        '2026-12-02': {
          Fajr: { status: 'E' }, Dhuhr: { status: 'E' }, Asr: { status: 'E' }, Maghrib: { status: 'E' }, Isha: { status: 'E' },
        },
      },
      fastingLogs: {},
      dhikrLogs: {},
      referenceDate: new Date(2026, 11, 2, 20, 0, 0),
    });
    assert.equal(allExcused.habits.salah.achieved, 0);
    assert.equal(allExcused.habits.salah.target, 0);
    assert.equal(allExcused.habits.salah.percentage, 100);
  });

  test('6. Sunnah > 12 rakahs preserves uncapped achieved total while capping percentage at 100%', () => {
    const res = calculateMonthlyHabitProgress({
      monthStart: new Date(2026, 11, 1),
      monthEnd: new Date(2026, 11, 2),
      prayerLogs: {
        '2026-12-01': {
          Fajr: { status: 'A', sunnahBefore: 2 },
          Dhuhr: { status: 'A', sunnahBefore: 4, sunnahAfter: 2 },
          Maghrib: { status: 'A', sunnahAfter: 2 },
          Isha: { status: 'A', sunnahAfter: 2 },
        }, // 12
        '2026-12-02': {
          Fajr: { status: 'A', sunnahBefore: 2 },
          Dhuhr: { status: 'A', sunnahBefore: 4, sunnahAfter: 2 },
          Maghrib: { status: 'A', sunnahAfter: 2 },
          Isha: { status: 'A', sunnahAfter: 2 },
          Duha: { status: 'A', extraRakahs: 8 },
        }, // 12 + 8 = 20
      },
      voluntaryPrayerLogs: [
        { id: 'v1', appPrayerDay: '2026-12-02', type: 'duha', rakaat: 8 }, // deduped
        { id: 'v2', appPrayerDay: '2026-12-02', type: 'qiyam', rakaat: 6 }, // +6
      ],
      fastingLogs: {},
      dhikrLogs: {},
      referenceDate: new Date(2026, 11, 2, 22, 0, 0),
    });

    // 12 + 26 = 38 rakahs vs target 24
    assert.equal(res.habits.sunnah.achieved, 38);
    assert.equal(res.habits.sunnah.target, 24);
    assert.equal(res.habits.sunnah.percentage, 100);
  });

  test('7. Quran negative corrections subtract same-day pages and clamp per day at >= 0 without hurting other days', () => {
    const res = calculateMonthlyHabitProgress({
      monthStart: new Date(2026, 11, 1),
      monthEnd: new Date(2026, 11, 3),
      prayerLogs: {},
      fastingLogs: {},
      dhikrLogs: {},
      quranSessions: [
        // Day 1: 6 - 2 = 4 pages
        { id: 'q1', date: '2026-12-01', sessionType: 'read', unitType: 'pages', unitValue: 6 },
        { id: 'q2', date: '2026-12-01', sessionType: 'read', unitType: 'pages', unitValue: -2, isCorrection: true },
        // Day 2: -10 correction alone -> clamped to 0 (does NOT reduce Day 1 or Day 3)
        { id: 'q3', date: '2026-12-02', sessionType: 'read', unitType: 'pages', unitValue: -10, isCorrection: true },
        // Day 3: 1 juz = 20 pages
        { id: 'q4', date: '2026-12-03', sessionType: 'review', unitType: 'juz', unitValue: 1 },
      ],
      referenceDate: new Date(2026, 11, 3, 22, 0, 0),
    });

    // 4 + 0 + 20 = 24 pages vs target 12 -> achieved 24, percentage capped at 100
    assert.equal(res.habits.quran.achieved, 24);
    assert.equal(res.habits.quran.target, 12);
    assert.equal(res.habits.quran.percentage, 100);
  });

  test('8. Completely empty month produces clean zeroes with no NaN (including single non-recommended day)', () => {
    // 2026-12-05 is Saturday (not Mon/Thu; ensure fastingTarget = 0 yields 0% not NaN if not White day/Ramadan)
    const emptySingleDay = calculateMonthlyHabitProgress({
      monthStart: new Date(2026, 11, 5),
      monthEnd: new Date(2026, 11, 5),
      prayerLogs: {},
      fastingLogs: {},
      dhikrLogs: {},
      quranSessions: [],
      voluntaryPrayerLogs: [],
      referenceDate: new Date(2026, 11, 5, 12, 0, 0),
    });

    assert.equal(emptySingleDay.countedDays, 1);
    for (const metric of Object.values(emptySingleDay.habits)) {
      assert.equal(metric.achieved, 0);
      assert.equal(metric.percentage, 0);
      assert.ok(!Number.isNaN(metric.percentage));
      assert.ok(!Number.isNaN(metric.target));
    }

    const emptyMonth = calculateMonthlyHabitProgress({
      monthStart: new Date(2026, 10, 1),
      monthEnd: new Date(2026, 10, 30),
      prayerLogs: {},
      fastingLogs: {},
      dhikrLogs: {},
      quranSessions: [],
      voluntaryPrayerLogs: [],
      referenceDate: new Date(2026, 11, 5, 12, 0, 0),
    });

    assert.equal(emptyMonth.countedDays, 30);
    for (const metric of Object.values(emptyMonth.habits)) {
      assert.equal(metric.achieved, 0);
      assert.equal(metric.percentage, 0);
      assert.ok(!Number.isNaN(metric.percentage));
    }
  });
});

