/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { getBadgeTierForRate } from '../../data/badgeTiers';
import { countBadgeTiers } from './badgeTierCounts';

describe('countBadgeTiers', () => {
  test('counts each BADGE_TIERS_MAP tierLevel against the matching label without off-by-one shift', () => {
    const cards = [
      { badgeTier: getBadgeTierForRate(0) },   // 0: gray
      { badgeTier: getBadgeTierForRate(5) },   // 1: bronze
      { badgeTier: getBadgeTierForRate(15) },  // 2: copper (unlisted in the 4 counters)
      { badgeTier: getBadgeTierForRate(30) },  // 3: silver
      { badgeTier: getBadgeTierForRate(60) },  // 4: gold
      { badgeTier: getBadgeTierForRate(80) },  // 5: crystal
      { badgeTier: getBadgeTierForRate(100) }, // 5: crystal
      { badgeTier: getBadgeTierForRate(120) }, // 6: luminous (unlisted in the 4 counters)
    ];

    const counts = countBadgeTiers(cards);
    assert.deepEqual(counts, {
      crystalCount: 2,
      goldCount: 1,
      silverCount: 1,
      bronzeCount: 1,
    });
  });
});
