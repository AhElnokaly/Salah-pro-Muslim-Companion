/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveSeasonalWidgetMode,
  getActiveIqamaWindow,
} from './widgetContentHelpers';

describe('Widget Content Helpers — seasonal auto-switch & Iqama window', () => {
  it('auto-detects Ramadan, Dhul Hijjah/Arafah, White Days, and Friday in priority order', () => {
    const friday = new Date(2026, 11, 18, 10, 0); // Friday
    const tuesday = new Date(2026, 11, 15, 10, 0);

    assert.equal(resolveSeasonalWidgetMode(friday, 10, 'رمضان').mode, 'ramadan');
    assert.equal(resolveSeasonalWidgetMode(tuesday, 9, 'ذو الحجة').mode, 'dhul_hijjah');
    assert.equal(resolveSeasonalWidgetMode(tuesday, 9, 'ذو الحجة').badge, 'يوم عرفة');
    assert.equal(resolveSeasonalWidgetMode(tuesday, 14, 'شعبان').mode, 'white_days');
    assert.equal(resolveSeasonalWidgetMode(friday, 5, 'جمادى الآخرة').mode, 'friday');
    assert.equal(resolveSeasonalWidgetMode(tuesday, 5, 'جمادى الآخرة', 'friday').mode, 'friday');
  });

  it('detects active Iqama window within 15 minutes after prayer time and returns null outside', () => {
    const times = {
      Fajr: '05:00',
      Sunrise: '06:25',
      Dhuhr: '12:05',
      Asr: '15:20',
      Maghrib: '17:50',
      Isha: '19:15',
    };

    const duringIqama = getActiveIqamaWindow(times, new Date(2026, 11, 19, 12, 12), 15);
    assert.ok(duringIqama);
    assert.equal(duringIqama.prayerKey, 'Dhuhr');
    assert.equal(duringIqama.remainingMinutes, 8);

    const afterIqama = getActiveIqamaWindow(times, new Date(2026, 11, 19, 12, 20), 15);
    assert.equal(afterIqama, null);

    const beforePrayer = getActiveIqamaWindow(times, new Date(2026, 11, 19, 12, 4), 15);
    assert.equal(beforePrayer, null);
  });
});
