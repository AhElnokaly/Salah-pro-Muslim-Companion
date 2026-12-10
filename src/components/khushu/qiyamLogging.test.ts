/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { applyQiyamLogUpdate } from '../KhushuQiyamTracker';
import { calculateWeeklyHabitProgress } from '../../utils/progressEngine';
import type { PrayerLog, VoluntaryPrayerLog } from '../../types';

describe('applyQiyamLogUpdate (KhushuQiyamTracker via updateNafilah)', () => {
  test('logs Qiyam with rakahs > 0, preserves formatted notes, and syncs voluntaryPrayerLogs', () => {
    const dateStr = '2026-12-09';
    const result = applyQiyamLogUpdate(
      { prayerLogs: {}, voluntaryPrayerLogs: [] },
      {
        qCount: 4,
        wCount: 3,
        khushuRating: 5,
        surahsRead: 'الملك',
        dateStr,
      }
    );

    assert.equal(result.ok, true);
    assert.deepEqual(result.prayerLogs[dateStr]?.Qiyam, {
      status: 'A',
      sunnahBefore: 0,
      sunnahAfter: 0,
      extraRakahs: 4,
      notes: 'قيام: 4 ركعات، وتر: 3 ركعات. الخشوع: 5/5. السور: الملك',
    });

    assert.equal(result.voluntaryPrayerLogs.length, 1);
    assert.equal(result.voluntaryPrayerLogs[0].appPrayerDay, dateStr);
    assert.equal(result.voluntaryPrayerLogs[0].type, 'qiyam');
    assert.equal(result.voluntaryPrayerLogs[0].rakaat, 4);
  });

  test('resets Qiyam status to not_yet and removes qiyam entry from voluntaryPrayerLogs when rakahs is 0', () => {
    const dateStr = '2026-12-09';
    const initialPrayerLogs: Record<string, Record<string, PrayerLog>> = {
      [dateStr]: {
        Qiyam: { status: 'A', extraRakahs: 4 },
      },
    };
    const initialVoluntary: VoluntaryPrayerLog[] = [
      { id: 'v1', appPrayerDay: dateStr, type: 'qiyam', rakaat: 4 },
      { id: 'v2', appPrayerDay: dateStr, type: 'duha', rakaat: 2 },
    ];

    const result = applyQiyamLogUpdate(
      { prayerLogs: initialPrayerLogs, voluntaryPrayerLogs: initialVoluntary },
      {
        qCount: 0,
        wCount: 1,
        khushuRating: 4,
        surahsRead: '',
        dateStr,
      }
    );

    assert.equal(result.ok, true);
    assert.equal(result.prayerLogs[dateStr]?.Qiyam?.status, 'not_yet');
    assert.equal(result.prayerLogs[dateStr]?.Qiyam?.extraRakahs, 0);
    assert.equal(
      result.prayerLogs[dateStr]?.Qiyam?.notes,
      'قيام: 0 ركعات، وتر: 1 ركعات. الخشوع: 4/5. السور: لم تحدد'
    );
    assert.deepEqual(
      result.voluntaryPrayerLogs.map((l) => l.id),
      ['v2']
    );
  });

  test('updates Qiyam without duplicating voluntaryPrayerLogs or double-counting Sunnah rakahs in progressEngine', () => {
    const dateStr = '2026-12-09';
    const first = applyQiyamLogUpdate(
      { prayerLogs: {}, voluntaryPrayerLogs: [] },
      { qCount: 4, wCount: 3, khushuRating: 5, surahsRead: 'يس', dateStr }
    );
    const second = applyQiyamLogUpdate(
      { prayerLogs: first.prayerLogs, voluntaryPrayerLogs: first.voluntaryPrayerLogs },
      { qCount: 6, wCount: 3, khushuRating: 5, surahsRead: 'يس', dateStr }
    );

    assert.equal(second.ok, true);
    assert.equal(second.voluntaryPrayerLogs.length, 1);
    assert.equal(second.voluntaryPrayerLogs[0].rakaat, 6);

    const refDate = new Date(2026, 11, 9, 12, 0, 0);
    const board = calculateWeeklyHabitProgress({
      prayerLogs: second.prayerLogs,
      fastingLogs: {},
      dhikrLogs: {},
      quranSessions: [],
      voluntaryPrayerLogs: second.voluntaryPrayerLogs,
      referenceDate: refDate,
    });
    const daySnapshot = board.days.find((d) => d.dateKey === dateStr);
    assert.equal(daySnapshot?.habits.sunnah.rakahs, 6);
  });
});
