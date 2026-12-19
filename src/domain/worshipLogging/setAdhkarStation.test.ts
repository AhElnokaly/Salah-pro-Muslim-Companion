/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { getSevenStationsProgress, SEVEN_STATIONS } from '../../utils/adhkarCalc';
import { ADHKAR_DATA, getDhikrItemRequiredCount, isDhikrItemVisible } from '../../utils/adhkarData';
import { setAdhkarStation } from './index';

const TODAY = '2026-12-10';
const YESTERDAY = '2026-12-09';
const OTHER_PAST_DAY = '2026-12-05';
const TOMORROW = '2026-12-11';

describe('setAdhkarStation — past-day station toggling', () => {
  test('marks each of the 7 stations completed on a past day and matches getSevenStationsProgress', () => {
    let state = {
      dhikrLogs: {
        [OTHER_PAST_DAY]: { morning: 22, custom_sleep_key: 3 },
      } as Record<string, Record<string, number>>,
    };

    for (let idx = 0; idx < SEVEN_STATIONS.length; idx++) {
      const station = SEVEN_STATIONS[idx];
      const res = setAdhkarStation(state, YESTERDAY, {
        stationId: station.id,
        completed: true,
        todayStr: TODAY,
      });

      assert.equal(res.ok, true);
      state = res.state;

      const progress = getSevenStationsProgress(state.dhikrLogs[YESTERDAY] ?? {});
      const targetStation = progress.stations.find((s) => s.id === station.id);
      assert.ok(targetStation);
      assert.equal(targetStation.isDone, true);
      assert.equal(targetStation.percent, 100);
      assert.equal(targetStation.completedItems, targetStation.totalItems);
      assert.equal(progress.completedStationsCount, idx + 1);
    }

    assert.deepEqual(state.dhikrLogs[OTHER_PAST_DAY], { morning: 22, custom_sleep_key: 3 });
  });

  test('toggling a station to incomplete clears both summary key and per-item counters so getSevenStationsProgress reflects 0%', () => {
    const eveningCat = ADHKAR_DATA.find((c) => c.id === 'evening');
    const afterPrayerCat = ADHKAR_DATA.find((c) => c.id === 'after_prayer');
    assert.ok(eveningCat && afterPrayerCat);

    const populatedYesterday: Record<string, number> = {
      evening: eveningCat.items.length,
      morning: 99,
      wake_extra: 1,
    };
    for (const it of eveningCat.items) {
      populatedYesterday[it.id] = it.count;
    }

    const fajrItems = afterPrayerCat.items.filter((it) => isDhikrItemVisible(it, 'fajr'));
    populatedYesterday.after_prayer_fajr = fajrItems.length;
    for (const it of fajrItems) {
      populatedYesterday[`fajr_${it.id}`] = getDhikrItemRequiredCount(it, 'fajr');
    }

    const beforeProgress = getSevenStationsProgress(populatedYesterday);
    assert.equal(beforeProgress.stations.find((s) => s.id === 'evening')?.isDone, true);
    assert.equal(beforeProgress.stations.find((s) => s.id === 'fajr')?.isDone, true);

    const state = {
      dhikrLogs: {
        [YESTERDAY]: populatedYesterday,
        [OTHER_PAST_DAY]: { evening: eveningCat.items.length },
      },
    };

    const resEveningOff = setAdhkarStation(state, YESTERDAY, {
      stationId: 'evening',
      completed: false,
      todayStr: TODAY,
    });
    assert.equal(resEveningOff.ok, true);

    const afterEveningOff = getSevenStationsProgress(resEveningOff.state.dhikrLogs[YESTERDAY]);
    const eveningStatus = afterEveningOff.stations.find((s) => s.id === 'evening');
    assert.ok(eveningStatus);
    assert.equal(eveningStatus.isDone, false);
    assert.equal(eveningStatus.percent, 0);
    assert.equal(eveningStatus.completedItems, 0);
    assert.equal(afterEveningOff.stations.find((s) => s.id === 'fajr')?.isDone, true);
    assert.equal(resEveningOff.state.dhikrLogs[YESTERDAY].wake_extra, 1);

    const resFajrOff = setAdhkarStation(resEveningOff.state, YESTERDAY, {
      stationId: 'fajr',
      completed: false,
      todayStr: TODAY,
    });
    assert.equal(resFajrOff.ok, true);

    const afterFajrOff = getSevenStationsProgress(resFajrOff.state.dhikrLogs[YESTERDAY]);
    const fajrStatus = afterFajrOff.stations.find((s) => s.id === 'fajr');
    assert.ok(fajrStatus);
    assert.equal(fajrStatus.isDone, false);
    assert.equal(fajrStatus.percent, 0);
    assert.equal(fajrStatus.completedItems, 0);

    assert.deepEqual(resFajrOff.state.dhikrLogs[OTHER_PAST_DAY], {
      evening: eveningCat.items.length,
    });
  });

  test('rejects today, future dates, and invalid dates without mutating dhikrLogs', () => {
    const initialLogs = {
      [TODAY]: { morning: 1 },
      [YESTERDAY]: { evening: 2 },
    };
    const state = { dhikrLogs: initialLogs };

    const todayRes = setAdhkarStation(state, TODAY, {
      stationId: 'morning',
      completed: true,
      todayStr: TODAY,
    });
    assert.equal(todayRes.ok, false);
    if (!todayRes.ok) {
      assert.equal(todayRes.reason, 'today_not_allowed');
    }
    assert.equal(todayRes.state, state);

    const futureRes = setAdhkarStation(state, TOMORROW, {
      stationId: 'morning',
      completed: true,
      todayStr: TODAY,
    });
    assert.equal(futureRes.ok, false);
    if (!futureRes.ok) {
      assert.equal(futureRes.reason, 'future_date');
    }
    assert.equal(futureRes.state, state);

    const invalidRes = setAdhkarStation(state, 'not-a-date', {
      stationId: 'morning',
      completed: true,
      todayStr: TODAY,
    });
    assert.equal(invalidRes.ok, false);
    if (!invalidRes.ok) {
      assert.equal(invalidRes.reason, 'invalid_date');
    }
    assert.equal(invalidRes.state, state);
  });

  test('does not import or call trackFeatureCompletion or useAdhkarCounter', () => {
    const domainSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/domain/worshipLogging/setAdhkarStation.ts'),
      'utf8'
    );
    const sectionSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/calendar/DayWorshipSection.tsx'),
      'utf8'
    );

    assert.equal(domainSrc.includes('trackFeatureCompletion'), false);
    assert.equal(domainSrc.includes('useAdhkarCounter'), false);
    assert.equal(sectionSrc.includes('trackFeatureCompletion'), false);
    assert.equal(sectionSrc.includes('useAdhkarCounter'), false);
  });
});
