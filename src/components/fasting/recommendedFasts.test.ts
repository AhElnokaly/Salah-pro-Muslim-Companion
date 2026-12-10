/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { getHijriDate, isForbiddenFastDay } from '../../utils/hijri';
import { getRecommendedFasts } from './recommendedFasts';

describe('getRecommendedFasts', () => {
  test('excludes Eid al-Adha and Tashreeq days (10-13 Dhu al-Hijjah, including 13th White Day & Mon/Thu) while keeping Arafah and filling to 5 before slicing', () => {
    // 2026-05-23 is 9 Dhu al-Hijjah 1447 (Arafah)
    const start = new Date(2026, 4, 23, 12, 0, 0);
    const items = getRecommendedFasts(start, 0);

    assert.equal(items.length, 5);
    assert.ok(items.some((item) => item.name === 'يوم عرفة'));

    for (const item of items) {
      const h = getHijriDate(item.date, 0);
      assert.equal(
        isForbiddenFastDay(h.day, h.month),
        false,
        `Forbidden day leaked into recommendations: ${item.name} (${h.day}/${h.month})`
      );
      assert.notEqual(h.month === 12 && h.day === 13, true);
    }
  });

  test('excludes 1 Shawwal even when it falls on Thursday, and filters Ramadan Mon/Thu before slicing to 5', () => {
    // 2028-02-24 is Thursday 1 Shawwal 1449; scanning from 2028-02-20 covers late Ramadan + 1 Shawwal + early Shawwal
    const start = new Date(2028, 1, 20, 12, 0, 0);
    const items = getRecommendedFasts(start, 0);

    assert.ok(items.length > 0 && items.length <= 5);
    for (const item of items) {
      const h = getHijriDate(item.date, 0);
      assert.notEqual(h.month, 9, `Ramadan day leaked into recommendations: ${item.name}`);
      assert.equal(
        h.month === 10 && h.day === 1,
        false,
        `1 Shawwal leaked into recommendations: ${item.name}`
      );
      assert.equal(isForbiddenFastDay(h.day, h.month), false);
    }
  });

  test('excludes Monday/Thursday and White Days when all 14 days are inside Ramadan (month === 9)', () => {
    // 2026-02-24 is 10 Ramadan 1447 (next 14 days span 10-23 Ramadan)
    const start = new Date(2026, 1, 24, 12, 0, 0);
    const items = getRecommendedFasts(start, 0);

    assert.deepEqual(items, []);
  });

  test('recommends Monday/Thursday and White Days on a normal Hijri month up to 5 items', () => {
    // 2026-12-17 is 10 Rajab 1448
    const start = new Date(2026, 11, 17, 12, 0, 0);
    const items = getRecommendedFasts(start, 0);

    assert.equal(items.length, 5);
    assert.ok(items.some((item) => item.name === 'صيام الإثنين' || item.name === 'صيام الخميس'));
    assert.ok(items.some((item) => item.name.startsWith('الأيام البيض')));
  });
});
