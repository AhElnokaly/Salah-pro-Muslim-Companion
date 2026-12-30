/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  areAllCardsExpanded,
  createInitialExpandedState,
  formatToggleStatus,
  setAllExpandedCards,
  toggleExpandedCard,
} from './settingsCardState';

test('createInitialExpandedState keeps all cards collapsed by default', () => {
  const state = createInitialExpandedState(['a', 'b', 'c']);
  assert.deepEqual(state, { a: false, b: false, c: false });
});

test('createInitialExpandedState opens only the requested initial key', () => {
  const state = createInitialExpandedState(['a', 'b', 'c'], 'b');
  assert.deepEqual(state, { a: false, b: true, c: false });
});

test('toggleExpandedCard toggles target key immutably', () => {
  const initial = { a: false, b: true };
  const toggled = toggleExpandedCard(initial, 'a');
  assert.deepEqual(initial, { a: false, b: true });
  assert.deepEqual(toggled, { a: true, b: true });

  const collapsed = toggleExpandedCard(toggled, 'b');
  assert.deepEqual(collapsed, { a: true, b: false });
});

test('setAllExpandedCards and areAllCardsExpanded agree', () => {
  const keys = ['theme', 'clock', 'style'];
  const allOpen = setAllExpandedCards(keys, true);
  assert.equal(areAllCardsExpanded(allOpen, keys), true);

  const partial = toggleExpandedCard(allOpen, 'clock');
  assert.equal(areAllCardsExpanded(partial, keys), false);

  const allClosed = setAllExpandedCards(keys, false);
  assert.equal(areAllCardsExpanded(allClosed, keys), false);
  assert.equal(areAllCardsExpanded(allClosed, []), false);
});

test('formatToggleStatus returns Arabic status labels', () => {
  assert.equal(formatToggleStatus(true), 'مفعّل');
  assert.equal(formatToggleStatus(false), 'متوقف');
  assert.equal(formatToggleStatus(true, 'تلقائي', 'صامت'), 'تلقائي');
  assert.equal(formatToggleStatus(false, 'تلقائي', 'صامت'), 'صامت');
});
