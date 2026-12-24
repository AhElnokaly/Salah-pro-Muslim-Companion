import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeNextPrayerInterval } from './nextPrayerProgressLogic.ts';

const BASE_TIMES = {
  Fajr: '05:00',
  Sunrise: '06:30',
  Dhuhr: '12:00',
  Asr: '15:00',
  Maghrib: '18:00',
  Isha: '20:00',
};

function makeDate(year: number, month: number, day: number, h: number, m: number, s = 0): Date {
  return new Date(year, month - 1, day, h, m, s);
}

describe('NextPrayerProgressWidgetPreview — computeNextPrayerInterval', () => {
  it('starts at 0% with count-up mode at exact prayer start', () => {
    const res = computeNextPrayerInterval(makeDate(2026, 12, 22, 12, 0, 0), BASE_TIMES);
    assert.equal(res.hasValidSchedule, true);
    assert.equal(res.currentKey, 'dhuhr');
    assert.equal(res.nextKey, 'asr');
    assert.equal(res.currentLabel, 'الظهر');
    assert.equal(res.nextLabel, 'العصر');
    assert.equal(res.progress, 0);
    assert.equal(res.isCountUp, true);
    assert.equal(res.modeLabel, 'مضى');
  });

  it('switches from count-up to countdown at exactly 25% for a 3-hour interval (45 min)', () => {
    const before = computeNextPrayerInterval(makeDate(2026, 12, 22, 12, 44, 59), BASE_TIMES);
    assert.equal(before.isCountUp, true);
    assert.equal(before.modeLabel, 'مضى');

    const atLimit = computeNextPrayerInterval(makeDate(2026, 12, 22, 12, 45, 0), BASE_TIMES);
    assert.equal(atLimit.isCountUp, false);
    assert.equal(atLimit.modeLabel, 'متبقي');
    assert.ok(Math.abs(atLimit.progress - 0.25) < 0.0001);
  });

  it('caps count-up at 60 minutes for long intervals (Isha 20:00 -> Fajr 05:00 = 9h)', () => {
    const at59 = computeNextPrayerInterval(makeDate(2026, 12, 22, 20, 59, 0), BASE_TIMES);
    assert.equal(at59.isCountUp, true);

    const at60 = computeNextPrayerInterval(makeDate(2026, 12, 22, 21, 0, 0), BASE_TIMES);
    assert.equal(at60.isCountUp, false);
    assert.equal(at60.modeLabel, 'متبقي');
  });

  it('excludes Sunrise from count-up and goes straight to countdown toward Dhuhr', () => {
    const res = computeNextPrayerInterval(makeDate(2026, 12, 22, 6, 35, 0), BASE_TIMES);
    assert.equal(res.currentKey, 'sunrise');
    assert.equal(res.nextKey, 'dhuhr');
    assert.equal(res.isCountUp, false);
    assert.equal(res.modeLabel, 'متبقي');
  });

  it('handles midnight crossing cleanly before and after 00:00', () => {
    // Isha 20:00 -> Fajr 05:00 (9h total). At 23:00 = 3/9 = 33.33%.
    const lateNight = computeNextPrayerInterval(makeDate(2026, 12, 22, 23, 0, 0), BASE_TIMES);
    assert.equal(lateNight.currentKey, 'isha');
    assert.equal(lateNight.nextKey, 'fajr');
    assert.ok(Math.abs(lateNight.progress - 3 / 9) < 0.0001);

    // At 00:30 = 4.5/9 = 50%.
    const afterMidnight = computeNextPrayerInterval(makeDate(2026, 12, 23, 0, 30, 0), BASE_TIMES);
    assert.equal(afterMidnight.currentKey, 'isha');
    assert.equal(afterMidnight.nextKey, 'fajr');
    assert.ok(Math.abs(afterMidnight.progress - 0.5) < 0.0001);
  });

  it('uses الجمعة instead of الظهر on Fridays', () => {
    // 2026-12-25 is a Friday
    const before = computeNextPrayerInterval(makeDate(2026, 12, 25, 11, 0, 0), BASE_TIMES);
    assert.equal(before.nextLabel, 'الجمعة');

    const during = computeNextPrayerInterval(makeDate(2026, 12, 25, 13, 0, 0), BASE_TIMES);
    assert.equal(during.currentLabel, 'الجمعة');
  });

  it('never returns fake 50% when prayer schedule is missing', () => {
    const res = computeNextPrayerInterval(makeDate(2026, 12, 22, 12, 0, 0), {});
    assert.equal(res.hasValidSchedule, false);
    assert.equal(res.progress, 0);
  });
});
