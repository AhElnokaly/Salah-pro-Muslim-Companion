/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { WeeklyHabitId } from '../utils/progressEngine';
import {
  addDays,
  formatDateKey,
  getDateFromPrayerDay,
} from '../utils/prayerDayBoundary';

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

export function canStepForward(
  activeDateKey: string,
  todayKey: string
): boolean {
  return activeDateKey < todayKey;
}

export function stepSelectedDateKey(
  activeDateKey: string,
  deltaDays: number,
  todayKey: string
): string {
  if (!Number.isFinite(deltaDays) || deltaDays === 0) {
    return activeDateKey;
  }
  if (deltaDays > 0) {
    if (activeDateKey >= todayKey) {
      return activeDateKey;
    }
    const candidate = formatDateKey(
      addDays(getDateFromPrayerDay(activeDateKey), deltaDays)
    );
    return candidate > todayKey ? todayKey : candidate;
  }
  return formatDateKey(
    addDays(getDateFromPrayerDay(activeDateKey), deltaDays)
  );
}

export function toSelectedDateState(
  dateKey: string,
  todayKey: string
): string | null {
  return dateKey === todayKey ? null : dateKey;
}

export function getWeekBoundsForDateKey(dateKey: string): {
  weekStartKey: string;
  weekEndKey: string;
} {
  const dateNoon = getDateFromPrayerDay(dateKey);
  const daysSinceSaturday = (dateNoon.getDay() + 1) % 7;
  const weekStart = addDays(dateNoon, -daysSinceSaturday);
  const weekEnd = addDays(weekStart, 6);
  return {
    weekStartKey: formatDateKey(weekStart),
    weekEndKey: formatDateKey(weekEnd),
  };
}
