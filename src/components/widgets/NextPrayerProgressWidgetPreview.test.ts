import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeNextPrayerInterval,
  PROGRESS_PERIOD_DAY_COLORS,
  PROGRESS_PERIOD_NIGHT_COLORS,
} from './nextPrayerProgressLogic.ts';

function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const channels = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(a: string, b: string): number {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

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

  it('uses 25% cap (52.5 min) for count-up on Isha 20:00 -> Midnight 23:30 (3.5h interval)', () => {
    // Maghrib 18:00 -> next Fajr 05:00 = 11h; half = 5.5h => Islamic midnight = 23:30.
    // Isha 20:00 -> Midnight 23:30 = 210 min; 25% = 52.5 min (3150 sec).
    const before = computeNextPrayerInterval(makeDate(2026, 12, 22, 20, 52, 0), BASE_TIMES);
    assert.equal(before.currentKey, 'isha');
    assert.equal(before.nextKey, 'midnight');
    assert.equal(before.isCountUp, true);

    const after = computeNextPrayerInterval(makeDate(2026, 12, 22, 20, 53, 0), BASE_TIMES);
    assert.equal(after.isCountUp, false);
    assert.equal(after.modeLabel, 'متبقي');
  });

  it('excludes Sunrise from count-up and goes straight to countdown toward Dhuhr', () => {
    const res = computeNextPrayerInterval(makeDate(2026, 12, 22, 6, 35, 0), BASE_TIMES);
    assert.equal(res.currentKey, 'sunrise');
    assert.equal(res.nextKey, 'dhuhr');
    assert.equal(res.isCountUp, false);
    assert.equal(res.modeLabel, 'متبقي');
  });

  it('splits night at Islamic midnight (23:30) rather than 00:00 and excludes Midnight from count-up', () => {
    // BASE_TIMES: Maghrib 18:00, Fajr 05:00 -> Islamic midnight = 23:30.
    // At 21:45: Isha (20:00) -> Midnight (23:30) = 105 / 210 = 50%.
    const duringIsha = computeNextPrayerInterval(makeDate(2026, 12, 22, 21, 45, 0), BASE_TIMES);
    assert.equal(duringIsha.currentKey, 'isha');
    assert.equal(duringIsha.nextKey, 'midnight');
    assert.equal(duringIsha.nextLabel, 'منتصف الليل');
    assert.ok(Math.abs(duringIsha.progress - 0.5) < 0.0001);

    // At 23:35: Midnight (23:30) -> Fajr (05:00) — straight to countdown.
    const justAfterIslamicMidnight = computeNextPrayerInterval(makeDate(2026, 12, 22, 23, 35, 0), BASE_TIMES);
    assert.equal(justAfterIslamicMidnight.currentKey, 'midnight');
    assert.equal(justAfterIslamicMidnight.nextKey, 'fajr');
    assert.equal(justAfterIslamicMidnight.currentLabel, 'منتصف الليل');
    assert.equal(justAfterIslamicMidnight.isCountUp, false);
    assert.equal(justAfterIslamicMidnight.modeLabel, 'متبقي');

    // At 00:30 (crosses 00:00): Midnight (23:30 prev) -> Fajr (05:00) = 60 / 330.
    const afterCalendarMidnight = computeNextPrayerInterval(makeDate(2026, 12, 23, 0, 30, 0), BASE_TIMES);
    assert.equal(afterCalendarMidnight.currentKey, 'midnight');
    assert.equal(afterCalendarMidnight.nextKey, 'fajr');
    assert.ok(Math.abs(afterCalendarMidnight.progress - 60 / 330) < 0.0001);
  });

  it('handles Islamic midnight falling after 00:00 (Maghrib 19:30, Fajr 05:00 -> midnight 00:15)', () => {
    const summerTimes = {
      Fajr: '05:00',
      Sunrise: '06:30',
      Dhuhr: '12:30',
      Asr: '16:00',
      Maghrib: '19:30',
      Isha: '21:00',
    };
    // 19:30 -> 05:00 next day = 9h30m (570m), half = 285m -> 00:15.
    const at0005 = computeNextPrayerInterval(makeDate(2026, 6, 22, 0, 5, 0), summerTimes);
    assert.equal(at0005.currentKey, 'isha');
    assert.equal(at0005.nextKey, 'midnight');

    const at0020 = computeNextPrayerInterval(makeDate(2026, 6, 22, 0, 20, 0), summerTimes);
    assert.equal(at0020.currentKey, 'midnight');
    assert.equal(at0020.nextKey, 'fajr');
    assert.equal(at0020.isCountUp, false);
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

  it('maintains >= 4.5:1 text contrast on elapsed and remaining parts across all 7 periods, day and night', () => {
    const expectedKeys = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha', 'midnight'];
    for (const [label, palette] of [
      ['day', PROGRESS_PERIOD_DAY_COLORS],
      ['night', PROGRESS_PERIOD_NIGHT_COLORS],
    ] as const) {
      assert.deepEqual(Object.keys(palette), expectedKeys);
      for (const key of expectedKeys) {
        const c = palette[key];
        const crElapsed = contrastRatio(c.elapsed, c.ink);
        const crRemaining = contrastRatio(c.remaining, c.ink);
        const separation = contrastRatio(c.elapsed, c.remaining);
        assert.ok(crElapsed >= 4.5, `${label} ${key} elapsed contrast too low: ${crElapsed.toFixed(2)}`);
        assert.ok(crRemaining >= 4.5, `${label} ${key} remaining contrast too low: ${crRemaining.toFixed(2)}`);
        assert.ok(separation >= 1.5, `${label} ${key} elapsed/remaining too similar: ${separation.toFixed(2)}`);
      }
    }
  });
});
