import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  getFridayChecklistStats,
  getFridayWindowKey,
  getMinutesUntilFridayMaghrib,
  isFridayAfternoonPhase,
  isFridayHourOfAcceptance,
  sanitizeFridayChecklist,
} from './fridayState';

describe('fridayState helpers', () => {
  test('getFridayWindowKey maps Thursday night and Friday day to the same Friday local key', () => {
    // 2026-12-24 is Thursday, 2026-12-25 is Friday
    const thursdayNight = new Date(2026, 11, 24, 21, 30, 0);
    const fridayMorning = new Date(2026, 11, 25, 9, 0, 0);
    const fridayAfternoon = new Date(2026, 11, 25, 16, 15, 0);

    assert.equal(getFridayWindowKey(thursdayNight), '2026-12-25');
    assert.equal(getFridayWindowKey(fridayMorning), '2026-12-25');
    assert.equal(getFridayWindowKey(fridayAfternoon), '2026-12-25');
  });

  test('isFridayHourOfAcceptance uses actual Maghrib time (last 60 minutes on Friday only)', () => {
    const times = { Asr: '14:30', Maghrib: '17:10' };

    const thursdayLastHour = new Date(2026, 11, 24, 16, 40, 0);
    const fridayBeforeWindow = new Date(2026, 11, 25, 15, 30, 0);
    const fridayInsideWindow = new Date(2026, 11, 25, 16, 25, 0);
    const fridayAtMaghrib = new Date(2026, 11, 25, 17, 10, 0);

    assert.equal(isFridayHourOfAcceptance(thursdayLastHour, times), false);
    assert.equal(isFridayHourOfAcceptance(fridayBeforeWindow, times), false);
    assert.equal(isFridayHourOfAcceptance(fridayInsideWindow, times), true);
    assert.equal(isFridayHourOfAcceptance(fridayAtMaghrib, times), false);
  });

  test('getMinutesUntilFridayMaghrib returns accurate remaining minutes', () => {
    const times = { Maghrib: '17:10' };
    assert.equal(getMinutesUntilFridayMaghrib(new Date(2026, 11, 25, 16, 45, 0), times), 25);
    assert.equal(getMinutesUntilFridayMaghrib(new Date(2026, 11, 25, 17, 10, 0), times), null);
    assert.equal(getMinutesUntilFridayMaghrib(new Date(2026, 11, 24, 16, 45, 0), times), null);
  });

  test('isFridayAfternoonPhase turns true from Asr until Maghrib on Friday', () => {
    const times = { Asr: '14:30', Maghrib: '17:10' };
    assert.equal(isFridayAfternoonPhase(new Date(2026, 11, 25, 11, 0, 0), times), false);
    assert.equal(isFridayAfternoonPhase(new Date(2026, 11, 25, 14, 30, 0), times), true);
    assert.equal(isFridayAfternoonPhase(new Date(2026, 11, 25, 16, 55, 0), times), true);
    assert.equal(isFridayAfternoonPhase(new Date(2026, 11, 25, 17, 15, 0), times), false);
  });

  test('sanitizeFridayChecklist handles legacy arrays and counts accurately', () => {
    const fromArray = sanitizeFridayChecklist([]);
    assert.deepEqual(getFridayChecklistStats(fromArray), { completedCount: 0, totalCount: 5 });

    const partial = sanitizeFridayChecklist({ ghusl: true, kahf: true, extra: true });
    assert.deepEqual(getFridayChecklistStats(partial), { completedCount: 2, totalCount: 5 });
    assert.equal('extra' in partial, false);
  });
});
