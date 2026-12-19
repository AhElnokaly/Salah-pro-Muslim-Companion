/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { FastingLog, RecentUserData } from '../types';
import { generateActiveNudge } from './nudgeRules';
import { formatDateKey } from './prayerDayBoundary';

function localOffset(base: Date, daysAgo: number): string {
  const d = new Date(base.getTime());
  d.setDate(base.getDate() - daysAgo);
  return formatDateKey(d);
}

function makeFastLog(date: string, fasted: boolean): FastingLog {
  return {
    date,
    hijriDate: '',
    fastType: 'Sunnah',
    fasted,
    isQada: false,
  };
}

describe('nudgeRules — fasting count in last 7 days', () => {
  const refDate = new Date('2026-12-07T12:00:00.000Z');

  test('counts non-consecutive fasted days within the last 7 days', () => {
    const day2Ago = localOffset(refDate, 2);
    const day5Ago = localOffset(refDate, 5);

    const data: RecentUserData = {
      prayerLogs: {},
      pendingQadaPrayers: [],
      fastingLogs: {
        [day2Ago]: makeFastLog(day2Ago, true),
        [day5Ago]: makeFastLog(day5Ago, true),
      },
      quranSessions: [],
      dhikrLogs: {},
    };

    const nudge = generateActiveNudge(data, refDate);
    assert.equal(nudge.ruleId, 'fasting_streak');
    assert.equal(nudge.actionKey, 'encourage');
    assert.match(nudge.message, /يومين/);
  });

  test('produces identical result whether unfasted days are missing or have fasted: false', () => {
    const todayKey = localOffset(refDate, 0);
    const day1Ago = localOffset(refDate, 1);
    const day3Ago = localOffset(refDate, 3);
    const day6Ago = localOffset(refDate, 6);

    const withMissingKeys: RecentUserData = {
      prayerLogs: {},
      pendingQadaPrayers: [],
      fastingLogs: {
        [day1Ago]: makeFastLog(day1Ago, true),
        [day6Ago]: makeFastLog(day6Ago, true),
      },
      quranSessions: [],
      dhikrLogs: {},
    };

    const withFastedFalseKeys: RecentUserData = {
      prayerLogs: {},
      pendingQadaPrayers: [],
      fastingLogs: {
        [todayKey]: makeFastLog(todayKey, false),
        [day1Ago]: makeFastLog(day1Ago, true),
        [day3Ago]: makeFastLog(day3Ago, false),
        [day6Ago]: makeFastLog(day6Ago, true),
      },
      quranSessions: [],
      dhikrLogs: {},
    };

    const nudgeMissing = generateActiveNudge(withMissingKeys, refDate);
    const nudgeFalse = generateActiveNudge(withFastedFalseKeys, refDate);

    assert.deepEqual(nudgeMissing, nudgeFalse);
    assert.equal(nudgeMissing.ruleId, 'fasting_streak');

    // Single fasted day (< 2) falls back identically to default_motivation
    const oneDayMissing: RecentUserData = {
      prayerLogs: {},
      pendingQadaPrayers: [],
      fastingLogs: {
        [day3Ago]: makeFastLog(day3Ago, true),
      },
      quranSessions: [],
      dhikrLogs: {},
    };
    const oneDayFalse: RecentUserData = {
      prayerLogs: {},
      pendingQadaPrayers: [],
      fastingLogs: {
        [todayKey]: makeFastLog(todayKey, false),
        [day3Ago]: makeFastLog(day3Ago, true),
      },
      quranSessions: [],
      dhikrLogs: {},
    };

    assert.deepEqual(
      generateActiveNudge(oneDayMissing, refDate),
      generateActiveNudge(oneDayFalse, refDate)
    );
    assert.equal(generateActiveNudge(oneDayMissing, refDate).ruleId, 'default_motivation');
  });

  test('treats 12:30 AM local referenceDate as local today rather than UTC yesterday', () => {
    // 12:30 AM local time on 2026-12-08
    const earlyMorningLocal = new Date(2026, 11, 8, 0, 30, 0);
    const localToday = formatDateKey(earlyMorningLocal); // '2026-12-08'
    assert.equal(localToday, '2026-12-08');

    // Window must be ['2026-12-08', '2026-12-07', ..., '2026-12-02'] (NOT shifted to '2026-12-07'..'2026-12-01')
    const dataWithLocalToday: RecentUserData = {
      prayerLogs: {
        '2026-12-08': { Fajr: { status: 'A', sunnahBefore: 0, sunnahAfter: 0 } },
        '2026-12-07': { Fajr: { status: 'A', sunnahBefore: 0, sunnahAfter: 0 } },
        '2026-12-06': { Fajr: { status: 'A', sunnahBefore: 0, sunnahAfter: 0 } },
      },
      pendingQadaPrayers: [],
      fastingLogs: {},
      quranSessions: [],
      dhikrLogs: {},
    };
    const fajrNudge = generateActiveNudge(dataWithLocalToday, earlyMorningLocal);
    assert.equal(fajrNudge.ruleId, 'fajr_streak');

    // Day '2026-12-01' is 7 days before local today ('2026-12-08') and must be excluded
    const dataWith7DaysAgoOnly: RecentUserData = {
      prayerLogs: {},
      pendingQadaPrayers: [],
      fastingLogs: {
        '2026-12-06': makeFastLog('2026-12-06', true),
        '2026-12-01': makeFastLog('2026-12-01', true),
      },
      quranSessions: [],
      dhikrLogs: {},
    };
    const excludedOldDayNudge = generateActiveNudge(dataWith7DaysAgoOnly, earlyMorningLocal);
    assert.equal(excludedOldDayNudge.ruleId, 'default_motivation');
  });
});

describe('nudgeRules — personalization and gentle event detection', () => {
  const refDate = new Date(2026, 11, 19, 10, 0, 0);

  test('personalizes greeting and gentle missed-yesterday reminder with userName', () => {
    const twoDaysAgo = localOffset(refDate, 2);
    const data: RecentUserData = {
      prayerLogs: {
        [twoDaysAgo]: {
          Fajr: { status: 'A', jamaah: true },
        },
      },
      pendingQadaPrayers: [],
      fastingLogs: {},
      quranSessions: [],
      dhikrLogs: {},
    };

    const nudge = generateActiveNudge(data, refDate, { userName: 'أحمد', gender: 'male' });
    assert.equal(nudge.ruleId, 'missed_yesterday_log');
    assert.equal(nudge.actionKey, 'log_yesterday');
    assert.match(nudge.message, /يا أحمد/);
    assert.match(nudge.message, /أمس/);
  });

  test('suggests custom pre-Fajr alarm gently when >= 2 Fajr prayers missed jamaah', () => {
    const d1 = localOffset(refDate, 1);
    const d2 = localOffset(refDate, 2);
    const data: RecentUserData = {
      prayerLogs: {
        [d1]: { Fajr: { status: 'A', jamaah: false } },
        [d2]: { Fajr: { status: 'B', jamaah: false } },
      },
      pendingQadaPrayers: [],
      fastingLogs: {},
      quranSessions: [],
      dhikrLogs: {},
    };

    const nudge = generateActiveNudge(data, refDate, { userName: 'أحمد', gender: 'male' });
    assert.equal(nudge.ruleId, 'suggest_fajr_alarm');
    assert.equal(nudge.actionKey, 'setup_fajr_alarm');
    assert.match(nudge.message, /يا أحمد/);
    assert.match(nudge.message, /منبه مخصص قبل الفجر/);

    // Female users should not get the mosque-congregation Fajr alarm prompt
    const femaleNudge = generateActiveNudge(data, refDate, { userName: 'سارة', gender: 'female' });
    assert.notEqual(femaleNudge.ruleId, 'suggest_fajr_alarm');
  });
});
