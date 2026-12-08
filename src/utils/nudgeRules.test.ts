/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { FastingLog, RecentUserData } from '../types';
import { generateActiveNudge } from './nudgeRules';

function isoOffset(base: Date, daysAgo: number): string {
  const d = new Date(base.getTime());
  d.setDate(base.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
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
    const day2Ago = isoOffset(refDate, 2);
    const day5Ago = isoOffset(refDate, 5);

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
    const todayKey = isoOffset(refDate, 0);
    const day1Ago = isoOffset(refDate, 1);
    const day3Ago = isoOffset(refDate, 3);
    const day6Ago = isoOffset(refDate, 6);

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
});
