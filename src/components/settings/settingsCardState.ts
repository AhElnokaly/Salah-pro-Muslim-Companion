/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Pure state helpers for expandable setting cards across all settings tabs.
 */

export type ExpandedCardsMap = Record<string, boolean>;

/**
 * Returns the initial expanded state map for a list of card keys.
 * If `initialExpandedKey` is provided and present in `keys`, only that card starts open.
 */
export function createInitialExpandedState(
  keys: readonly string[],
  initialExpandedKey?: string | null
): ExpandedCardsMap {
  const next: ExpandedCardsMap = {};
  for (const key of keys) {
    next[key] = Boolean(initialExpandedKey && key === initialExpandedKey);
  }
  return next;
}

/**
 * Toggles a single card's expanded state without mutating the previous map.
 */
export function toggleExpandedCard(
  prev: ExpandedCardsMap,
  key: string
): ExpandedCardsMap {
  return {
    ...prev,
    [key]: !prev[key],
  };
}

/**
 * Sets every given card key to the same expanded boolean state.
 */
export function setAllExpandedCards(
  keys: readonly string[],
  expanded: boolean
): ExpandedCardsMap {
  const next: ExpandedCardsMap = {};
  for (const key of keys) {
    next[key] = expanded;
  }
  return next;
}

/**
 * Checks whether all given card keys are currently expanded.
 */
export function areAllCardsExpanded(
  state: ExpandedCardsMap,
  keys: readonly string[]
): boolean {
  if (keys.length === 0) return false;
  return keys.every((key) => Boolean(state[key]));
}

/**
 * Formats a concise Arabic status label for a boolean toggle setting.
 */
export function formatToggleStatus(
  checked: boolean,
  onLabel = 'مفعّل',
  offLabel = 'متوقف'
): string {
  return checked ? onLabel : offLabel;
}
