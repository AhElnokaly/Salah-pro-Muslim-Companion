import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { QuranKhatma, QuranSession } from '../../types';
import {
  calculateQuranStreak,
  calculateRecentReadingPace,
  calculateSmartDailyRedistribution,
  computeTodayReadingRange,
  estimateKhatmaCompletionDate,
  getJuzEndPage,
  getJuzForPageMadani,
  getJuzStartPage,
  getQuranPagePosition,
  getSurahStartPage,
} from './quranProgressHelpers';

const ACTIVE_KHATMA: QuranKhatma = {
  id: 'k-1',
  name: 'ختمتي',
  startDate: '2026-12-01',
  durationDays: 30,
  totalPages: 604,
  currentPage: 65,
  status: 'active',
};

describe('quranProgressHelpers', () => {
  test('#1 getQuranPagePosition resolves Surah and exact Madani Juz', () => {
    const pos0 = getQuranPagePosition(0, 604);
    assert.equal(pos0.page, 0);
    assert.equal(pos0.surahName, 'الفاتحة');
    assert.equal(pos0.juzNumber, 1);

    const pos65 = getQuranPagePosition(65, 604);
    assert.equal(pos65.surahName, 'آل عمران');
    assert.equal(pos65.juzNumber, 4);
    assert.ok(pos65.detailLabel.includes('ص ٦٥'));
    assert.ok(pos65.detailLabel.includes('آل عمران'));
    assert.ok(pos65.detailLabel.includes('الجزء ٤'));
    assert.equal(pos65.shortMetaLabel, 'آل عمران · ج ٤');

    assert.equal(getJuzForPageMadani(121), 7);
    assert.equal(getJuzForPageMadani(201), 11);
    assert.equal(getJuzForPageMadani(604), 30);

    // Shared boundary page (end of Al-Isra & start of Al-Kahf) prefers the newly starting Surah
    const pos293 = getQuranPagePosition(293, 604);
    assert.equal(pos293.surahName, 'الكهف');
    assert.equal(pos293.juzNumber, 15);
  });

  test('#3 Surah and Juz jump helpers return accurate Madani boundaries', () => {
    assert.equal(getSurahStartPage(18), 293); // الكهف
    assert.equal(getJuzStartPage(1), 1);
    assert.equal(getJuzEndPage(1), 21);
    assert.equal(getJuzStartPage(30), 582);
    assert.equal(getJuzEndPage(30), 604);
  });

  test('#4 computeTodayReadingRange computes exact start and end page read today', () => {
    const sessions: QuranSession[] = [
      { id: 's1', date: '2026-12-12', sessionType: 'read', unitType: 'pages', unitValue: 5, khatmaId: 'k-1' },
      { id: 's2', date: '2026-12-11', sessionType: 'read', unitType: 'pages', unitValue: 10, khatmaId: 'k-1' },
      { id: 's3', date: '2026-12-12', sessionType: 'memorize', unitType: 'pages', unitValue: 2 },
    ];
    const range = computeTodayReadingRange(sessions, ACTIVE_KHATMA, '2026-12-12');
    assert.ok(range);
    assert.equal(range.fromPage, 61);
    assert.equal(range.toPage, 65);
    assert.equal(range.label, 'قرأت اليوم من ص ٦١ إلى ص ٦٥');
    assert.equal(range.compactLabel, 'اليوم: ص ٦١–٦٥');

    const singlePage = computeTodayReadingRange(
      [{ id: 's-one', date: '2026-12-12', sessionType: 'read', unitType: 'pages', unitValue: 1, khatmaId: 'k-1' }],
      { ...ACTIVE_KHATMA, currentPage: 61 },
      '2026-12-12'
    );
    assert.equal(singlePage?.label, 'قرأت اليوم ص ٦١');
    assert.equal(computeTodayReadingRange([], ACTIVE_KHATMA, '2026-12-12'), null);
  });

  test('#7 estimateKhatmaCompletionDate produces Hijri and Gregorian estimate', () => {
    const ref = new Date(2026, 11, 12, 10, 0, 0);
    const est = estimateKhatmaCompletionDate(100, 10, ref, 0);
    assert.ok(est);
    assert.equal(est.daysNeeded, 10);
    assert.ok(est.hijriLabel.includes('هـ'));
    assert.ok(est.summaryText.includes('بمعدلك الحالي ستختم'));
    assert.equal(estimateKhatmaCompletionDate(0, 10, ref, 0), null);

    // Crossing into next Gregorian year appends the year
    const crossYear = estimateKhatmaCompletionDate(400, 10, ref, 0);
    assert.ok(crossYear);
    assert.ok(crossYear.gregorianLabel.includes('٢٠٢٧'));
  });

  test('#10 calculateSmartDailyRedistribution spreads remaining pages across remaining prayers', () => {
    // Fajr slot (1): returns null (full day still ahead)
    assert.equal(
      calculateSmartDailyRedistribution({
        dailyTarget: 20,
        readToday: 4,
        currentPrayerSlotIndex: 1,
        remainingDays: 20,
        remainingTotalPages: 400,
      }),
      null
    );

    // Asr slot (3): 3 prayers remain (Asr, Maghrib, Isha); 12 pages left -> 4/prayer
    const red = calculateSmartDailyRedistribution({
      dailyTarget: 20,
      readToday: 8,
      currentPrayerSlotIndex: 3,
      remainingDays: 20,
      remainingTotalPages: 400,
    });
    assert.ok(red);
    assert.equal(red.remainingToday, 12);
    assert.equal(red.remainingPrayerSlots, 3);
    assert.equal(red.perRemainingPrayer, 4);
    assert.ok(red.message.includes('١٢ صفحة'));
  });

  test('#11 calculateRecentReadingPace detects slower actual pace and computes comfortable duration', () => {
    const ref = new Date(2026, 11, 12, 10, 0, 0);
    const sessions: QuranSession[] = [
      { id: 'r1', date: '2026-12-12', sessionType: 'read', unitType: 'pages', unitValue: 10 },
      { id: 'r2', date: '2026-12-11', sessionType: 'read', unitType: 'pages', unitValue: 10 },
      { id: 'r3', date: '2026-12-10', sessionType: 'read', unitType: 'pages', unitValue: 8 },
    ];
    const pace = calculateRecentReadingPace(sessions, ref, 7, 20, 400);
    assert.equal(pace.totalReadPages, 28);
    assert.equal(pace.activeDays, 3);
    assert.equal(pace.averagePerDay, 4);
    assert.equal(pace.isSignificantlyBelowGoal, true);
    assert.ok(pace.comfortableDurationDays && pace.comfortableDurationDays > 30);
  });

  test('#12 calculateQuranStreak counts consecutive days with grace for today', () => {
    const ref = new Date(2026, 11, 12, 10, 0, 0);
    // Read on Dec 9, 10, 11 (not yet today Dec 12) -> streak still 3
    const sessions: QuranSession[] = [
      { id: 'st1', date: '2026-12-11', sessionType: 'read', unitType: 'pages', unitValue: 2 },
      { id: 'st2', date: '2026-12-10', sessionType: 'read', unitType: 'pages', unitValue: 1 },
      { id: 'st3', date: '2026-12-09', sessionType: 'read', unitType: 'pages', unitValue: 4 },
      { id: 'st4', date: '2026-12-05', sessionType: 'read', unitType: 'pages', unitValue: 3 },
      { id: 'st5', date: '2026-12-06', sessionType: 'read', unitType: 'pages', unitValue: 3 },
    ];
    const streak = calculateQuranStreak(sessions, ref);
    assert.equal(streak.currentStreak, 3);
    assert.equal(streak.longestStreak, 3);
    assert.equal(streak.hasReadToday, false);

    const streakWithToday = calculateQuranStreak(
      [...sessions, { id: 'st-today', date: '2026-12-12', sessionType: 'read', unitType: 'pages', unitValue: 1 }],
      ref
    );
    assert.equal(streakWithToday.currentStreak, 4);
    assert.equal(streakWithToday.longestStreak, 4);
    assert.equal(streakWithToday.hasReadToday, true);
  });
});
