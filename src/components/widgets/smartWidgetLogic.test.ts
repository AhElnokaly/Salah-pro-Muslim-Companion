import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeRamadanProgressOverride,
  computeRealPrayerStreak,
  resolveSmartDailyAction,
  resolveSolarIsDay,
} from './smartWidgetLogic';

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
  });

  it('resolveSmartDailyAction picks the right contextual button for each period', () => {
    // Non-Friday (Sunday = 0)
    assert.equal(resolveSmartDailyAction(new Date(2026, 4, 10, 7, 0, 0), BASE_TIMES).id, 'morning_adhkar');
    assert.equal(resolveSmartDailyAction(new Date(2026, 4, 10, 13, 0, 0), BASE_TIMES).id, 'istighfar');
    assert.equal(resolveSmartDailyAction(new Date(2026, 4, 10, 16, 0, 0), BASE_TIMES).id, 'evening_adhkar');
    assert.equal(resolveSmartDailyAction(new Date(2026, 4, 10, 22, 0, 0), BASE_TIMES).id, 'witr');
    assert.equal(resolveSmartDailyAction(new Date(2026, 4, 10, 3, 0, 0), BASE_TIMES).id, 'witr');

    // Friday daytime (May 8, 2026 is Friday)
    const fridayMorning = new Date(2026, 4, 8, 10, 0, 0);
    const fridayNight = new Date(2026, 4, 8, 20, 0, 0);
    assert.equal(resolveSmartDailyAction(fridayMorning, BASE_TIMES).id, 'kahf');
    assert.equal(resolveSmartDailyAction(fridayNight, BASE_TIMES).id, 'witr');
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
});
