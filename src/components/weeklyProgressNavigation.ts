/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { WeeklyHabitId } from '../utils/progressEngine';

export const SALAH_SUBTAB_NAV_EVENT = 'navigate-salah-subtab' as const;
export const SALAH_SUBTAB_NAV_DELAY_MS = 50;

let pendingSubtabTimer: ReturnType<typeof setTimeout> | null = null;

export function cancelPendingSalahSubtabEvent(): void {
  if (pendingSubtabTimer !== null) {
    clearTimeout(pendingSubtabTimer);
    pendingSubtabTimer = null;
  }
}

export function scheduleSalahSubtabEvent(
  subTab: string,
  eventName: string = SALAH_SUBTAB_NAV_EVENT,
  delayMs: number = SALAH_SUBTAB_NAV_DELAY_MS
): void {
  cancelPendingSalahSubtabEvent();
  if (typeof window === 'undefined') return;

  pendingSubtabTimer = setTimeout(() => {
    pendingSubtabTimer = null;
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(eventName, { detail: subTab }));
    }
  }, delayMs);
}

export interface WorshipDestination {
  tab: 'salah' | 'adhkar' | 'fasting' | 'quran';
  customEventName?: typeof SALAH_SUBTAB_NAV_EVENT;
  subTab?: 'worship';
}

export function getWorshipDestination(
  worshipId: WeeklyHabitId | 'dhikr'
): WorshipDestination {
  if (worshipId === 'salah' || worshipId === 'sunnah') {
    return {
      tab: 'salah',
      customEventName: SALAH_SUBTAB_NAV_EVENT,
      subTab: 'worship',
    };
  }
  if (worshipId === 'adhkar' || worshipId === 'dhikr') {
    return { tab: 'adhkar' };
  }
  if (worshipId === 'fasting') {
    return { tab: 'fasting' };
  }
  return { tab: 'quran' };
}

export function navigateToWorship(
  worshipId: WeeklyHabitId | 'dhikr',
  onNavigateTab?: (tab: string) => void
): void {
  if (!onNavigateTab) return;
  const destination = getWorshipDestination(worshipId);
  onNavigateTab(destination.tab);

  if (destination.customEventName && destination.subTab) {
    scheduleSalahSubtabEvent(destination.subTab, destination.customEventName);
  } else {
    cancelPendingSalahSubtabEvent();
  }
}
