import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeKhatmaPace,
  computeRamadanProgressOverride,
  computeRealPrayerStreak,
  cycleKahfStatus,
  getJuzForPage,
  isKahfWindow,
  resolvePeriodQuranVerse,
  resolveSmartDailyAction,
  resolveSolarIsDay,
} from './smartWidgetLogic';
import { getSkyPaletteForPeriod, SKY_PERIOD_PALETTES } from './nextPrayerProgressLogic';

const BASE_TIMES = {
  Fajr: '05:00',
  Sunrise: '06:30',
  Dhuhr: '12:00',
  Asr: '15:30',
  Maghrib: '18:00',
  Isha: '19:30',
};

describe('smartWidgetLogic', () => {
  it('resolveSolarIsDay switches automatically at Sunrise and Maghrib and respects manual overrides', () => {
    const beforeSunrise = new Date(2026, 4, 10, 6, 15, 0);
    const midday = new Date(2026, 4, 10, 12, 30, 0);
    const afterMaghrib = new Date(2026, 4, 10, 18, 5, 0);

    assert.equal(resolveSolarIsDay(beforeSunrise, BASE_TIMES, 'auto'), false);
    assert.equal(resolveSolarIsDay(midday, BASE_TIMES, 'auto'), true);
    assert.equal(resolveSolarIsDay(afterMaghrib, BASE_TIMES, 'auto'), false);

    // Manual override wins regardless of sun position
    assert.equal(resolveSolarIsDay(afterMaghrib, BASE_TIMES, 'day'), true);
    assert.equal(resolveSolarIsDay(midday, BASE_TIMES, 'night'), false);
    assert.equal(resolveSolarIsDay(midday, BASE_TIMES, 'period'), false);
  });

  it('resolveSmartDailyAction picks the right contextual button including Quran Wird and Surah Al-Mulk', () => {
    // Non-Friday (Sunday = 0)
    assert.equal(resolveSmartDailyAction(new Date(2026, 4, 10, 7, 0, 0), BASE_TIMES).id, 'morning_adhkar');
    const middayAction = resolveSmartDailyAction(new Date(2026, 4, 10, 13, 0, 0), BASE_TIMES, {
      currentPage: 12,
      completedToday: false,
    });
    assert.equal(middayAction.id, 'quran_wird');
    assert.equal(middayAction.label, 'ورد ص ١٢');
    assert.equal(resolveSmartDailyAction(new Date(2026, 4, 10, 16, 0, 0), BASE_TIMES).id, 'evening_adhkar');
    assert.equal(resolveSmartDailyAction(new Date(2026, 4, 10, 22, 0, 0), BASE_TIMES).id, 'mulk');
    assert.equal(resolveSmartDailyAction(new Date(2026, 4, 10, 3, 0, 0), BASE_TIMES).id, 'mulk');

    // Friday daytime (May 8, 2026 is Friday)
    const fridayMorning = new Date(2026, 4, 8, 10, 0, 0);
    const fridayNight = new Date(2026, 4, 8, 20, 0, 0);
    assert.equal(resolveSmartDailyAction(fridayMorning, BASE_TIMES).id, 'kahf');
    assert.equal(resolveSmartDailyAction(fridayNight, BASE_TIMES).id, 'mulk');
  });

  it('computeRamadanProgressOverride tracks fast during daytime and Suhoor/Fajr at night', () => {
    const fastingNoon = new Date(2026, 1, 20, 11, 30, 0); // halfway between 05:00 & 18:00
    const fastState = computeRamadanProgressOverride(fastingNoon, BASE_TIMES, 0, true);
    assert.ok(fastState);
    assert.equal(fastState.currentKey, 'ramadan_fast');
    assert.equal(fastState.nextLabel, 'الإفطار');
    assert.equal(Math.round(fastState.progress * 100), 50);

    const nightState = computeRamadanProgressOverride(new Date(2026, 1, 20, 23, 30, 0), BASE_TIMES, 0, true);
    assert.ok(nightState);
    assert.equal(nightState.currentKey, 'ramadan_night');
    assert.equal(nightState.nextLabel, 'السحور · الفجر');
    assert.equal(Math.round(nightState.progress * 100), 50);
  });

  it('computeRealPrayerStreak counts genuine consecutive 5/5 days and never fabricates streaks', () => {
    const full = { Fajr: true, Dhuhr: true, Asr: true, Maghrib: true, Isha: true };
    const partial = { Fajr: true, Dhuhr: true, Asr: false, Maghrib: false, Isha: false };
    const today = new Date(2026, 4, 10, 19, 0, 0);

    assert.equal(computeRealPrayerStreak(today, 2, {}), 0);
    assert.equal(
      computeRealPrayerStreak(today, 5, {
        '2026-05-09': full,
        '2026-05-08': full,
        '2026-05-07': partial,
      }),
      3
    );
    // Yesterday streak preserved while today is still in progress
    assert.equal(
      computeRealPrayerStreak(today, 3, {
        '2026-05-09': full,
        '2026-05-08': full,
      }),
      2
    );
  });

  it('resolvePeriodQuranVerse returns calm verses matching each period and Friday', () => {
    assert.equal(resolvePeriodQuranVerse(new Date(2026, 4, 10, 7, 0, 0), BASE_TIMES).period, 'morning');
    assert.equal(resolvePeriodQuranVerse(new Date(2026, 4, 10, 13, 0, 0), BASE_TIMES).period, 'midday');
    assert.equal(resolvePeriodQuranVerse(new Date(2026, 4, 10, 16, 0, 0), BASE_TIMES).period, 'evening');
    assert.equal(resolvePeriodQuranVerse(new Date(2026, 4, 10, 22, 0, 0), BASE_TIMES).period, 'night');

    // Friday daytime vs night
    const friDay = resolvePeriodQuranVerse(new Date(2026, 4, 8, 11, 0, 0), BASE_TIMES);
    assert.equal(friDay.period, 'friday');
    assert.ok(friDay.reference.length > 0 && friDay.text.includes('﴿'));
    assert.equal(resolvePeriodQuranVerse(new Date(2026, 4, 8, 21, 0, 0), BASE_TIMES).period, 'night');
  });

  it('getJuzForPage and computeKhatmaPace compute accurate Madani Juz and gentle pace reminders', () => {
    assert.equal(getJuzForPage(1), 1);
    assert.equal(getJuzForPage(22), 2);
    assert.equal(getJuzForPage(582), 30);
    assert.equal(getJuzForPage(604), 30);

    const steady = computeKhatmaPace(584, 4);
    assert.equal(steady.status, 'steady');
    assert.equal(steady.remainingPages, 20);
    assert.equal(steady.estimatedDaysToFinish, 5);
    assert.equal(steady.label, 'على وتيرتك: الختمة خلال ٥ أيام');

    const targeted = computeKhatmaPace(504, 4, 10);
    assert.equal(targeted.status, 'target');
    assert.equal(targeted.pagesPerDayNeeded, 10);
    assert.equal(targeted.label, 'باقٍ ١٠ صفحات/يوم');

    const complete = computeKhatmaPace(604, 4);
    assert.equal(complete.status, 'complete');
    assert.equal(complete.label, 'ما شاء الله · ختمة مكتملة!');
  });

  it('cycleKahfStatus transitions cleanly not_started -> reading -> done -> not_started', () => {
    assert.equal(cycleKahfStatus('not_started'), 'reading');
    assert.equal(cycleKahfStatus('reading'), 'done');
    assert.equal(cycleKahfStatus('done'), 'not_started');
  });

  it('isKahfWindow is true only from Thursday Maghrib through Friday before Maghrib', () => {
    // 2026-05-07 is Thursday, 2026-05-08 is Friday, 2026-05-09 is Saturday
    assert.equal(isKahfWindow(new Date(2026, 4, 7, 17, 59, 0), BASE_TIMES), false);
    assert.equal(isKahfWindow(new Date(2026, 4, 7, 18, 0, 0), BASE_TIMES), true);
    assert.equal(isKahfWindow(new Date(2026, 4, 8, 10, 0, 0), BASE_TIMES), true);
    assert.equal(isKahfWindow(new Date(2026, 4, 8, 17, 59, 0), BASE_TIMES), true);
    assert.equal(isKahfWindow(new Date(2026, 4, 8, 18, 0, 0), BASE_TIMES), false);
    assert.equal(isKahfWindow(new Date(2026, 4, 9, 10, 0, 0), BASE_TIMES), false);
  });

  it('getSkyPaletteForPeriod returns 5-stop Sky palettes for all 7 periods and Ramadan', () => {
    for (const key of ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha', 'midnight', 'ramadan_fast', 'ramadan_night']) {
      const p = SKY_PERIOD_PALETTES[key];
      assert.ok(p, `Missing sky palette for ${key}`);
      assert.equal(p.stops.length, 5, `${key} should have 5 sky stops`);
    }
    assert.equal(getSkyPaletteForPeriod('sunrise').isBrightSky, true);
    assert.equal(getSkyPaletteForPeriod('dhuhr').isBrightSky, true);
    assert.equal(getSkyPaletteForPeriod('jumuah').stops[0], SKY_PERIOD_PALETTES.dhuhr.stops[0]);
    assert.equal(getSkyPaletteForPeriod('maghrib').isBrightSky, false);
  });
});
