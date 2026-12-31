import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateStreaks } from './heatmapUtils';
import type { PrayerLog, PrayerStatus } from '../../../types';

function makeFullDay(status: PrayerStatus = 'A'): Record<string, PrayerLog> {
  return {
    Fajr: { status },
    Dhuhr: { status },
    Asr: { status },
    Maghrib: { status },
    Isha: { status },
  };
}

describe('heatmapUtils — calculateStreaks', () => {
  test('1. Preserves streak in the morning before today prayers are completed', () => {
    const refMorning = new Date(2026, 11, 6, 7, 30); // Dec 6, 2026 07:30 AM
    const logs: Record<string, Record<string, PrayerLog>> = {
      '2026-12-03': makeFullDay('A'),
      '2026-12-04': makeFullDay('B'),
      '2026-12-05': makeFullDay('E'),
      // 2026-12-06 has only Fajr prayed so far
      '2026-12-06': { Fajr: { status: 'A' } },
    };

    const res = calculateStreaks(logs, refMorning);
    assert.equal(res.current, 3);
    assert.equal(res.best, 3);
  });

  test('2. Increments streak when today reaches 5/5 prayers', () => {
    const refNight = new Date(2026, 11, 6, 21, 0);
    const logs: Record<string, Record<string, PrayerLog>> = {
      '2026-12-04': makeFullDay('A'),
      '2026-12-05': makeFullDay('A'),
      '2026-12-06': makeFullDay('A'),
    };

    const res = calculateStreaks(logs, refNight);
    assert.equal(res.current, 3);
    assert.equal(res.best, 3);
  });

  test('3. Breaks streak if a past day (yesterday) was missed or incomplete', () => {
    const ref = new Date(2026, 11, 6, 9, 0);
    const logs: Record<string, Record<string, PrayerLog>> = {
      '2026-12-01': makeFullDay('A'),
      '2026-12-02': makeFullDay('A'),
      '2026-12-03': makeFullDay('A'),
      '2026-12-04': makeFullDay('A'),
      // 2026-12-05 missed Asr ('D')
      '2026-12-05': {
        Fajr: { status: 'A' },
        Dhuhr: { status: 'A' },
        Asr: { status: 'D' },
        Maghrib: { status: 'A' },
        Isha: { status: 'A' },
      },
      '2026-12-06': {},
    };

    const res = calculateStreaks(logs, ref);
    assert.equal(res.current, 0);
    assert.equal(res.best, 4);
  });

  test('4. Resets streak across missing calendar gap before today, while keeping best streak', () => {
    const ref = new Date(2026, 11, 6, 10, 0);
    const logs: Record<string, Record<string, PrayerLog>> = {
      '2026-12-01': makeFullDay('A'),
      '2026-12-02': makeFullDay('A'),
      // 2026-12-03, 04 missing
      '2026-12-05': makeFullDay('A'),
    };

    const res = calculateStreaks(logs, ref);
    assert.equal(res.current, 1);
    assert.equal(res.best, 2);
  });

  test('5. Handles early-morning local time (e.g. 00:05) without UTC date-shift bug', () => {
    const refEarly = new Date(2026, 11, 6, 0, 5);
    const logs: Record<string, Record<string, PrayerLog>> = {
      '2026-12-05': makeFullDay('A'),
      '2026-12-06': makeFullDay('A'),
    };

    const res = calculateStreaks(logs, refEarly);
    assert.equal(res.current, 2);
    assert.equal(res.best, 2);
  });

  test('6. Ignores malformed/future keys and returns 0/0 on empty logs', () => {
    assert.deepEqual(calculateStreaks({}), { current: 0, best: 0 });

    const ref = new Date(2026, 11, 6, 12, 0);
    const logs: Record<string, Record<string, PrayerLog>> = {
      'invalid-key': makeFullDay('A'),
      '2026-12-10': makeFullDay('A'),
      '2026-12-05': makeFullDay('done'),
    };

    const res = calculateStreaks(logs, ref);
    assert.equal(res.current, 1);
    assert.equal(res.best, 1);
  });
});
