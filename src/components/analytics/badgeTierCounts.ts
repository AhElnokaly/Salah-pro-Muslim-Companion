/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BadgeTierCounts {
  crystalCount: number;
  goldCount: number;
  silverCount: number;
  bronzeCount: number;
}

export function countBadgeTiers(
  cards: ReadonlyArray<{ badgeTier: { tierLevel: number } }>
): BadgeTierCounts {
  let crystalCount = 0;
  let goldCount = 0;
  let silverCount = 0;
  let bronzeCount = 0;

  for (const card of cards) {
    switch (card.badgeTier.tierLevel) {
      case 5:
        crystalCount++;
        break;
      case 4:
        goldCount++;
        break;
      case 3:
        silverCount++;
        break;
      case 1:
        bronzeCount++;
        break;
      default:
        break;
    }
  }

  return { crystalCount, goldCount, silverCount, bronzeCount };
}
