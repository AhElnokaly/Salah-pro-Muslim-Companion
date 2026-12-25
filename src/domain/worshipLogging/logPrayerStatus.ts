/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { PendingQadaPrayer, PrayerStatus } from '../../types';
import { getHijriDate } from '../../utils/hijri';
import { safeUUID } from '../../utils/uuid';
import { validateWorshipDate } from './dateValidation';
import type {
  LogPrayerStatusAction,
  PrayerStatusLogState,
  WorshipActionResult,
} from './types';

export function logPrayerStatus(
  currentState: PrayerStatusLogState,
  dateStr: string,
  action: LogPrayerStatusAction
): WorshipActionResult<PrayerStatusLogState> {
  const dateCheck = validateWorshipDate(dateStr, action.todayStr);
  if (!dateCheck.valid) {
    return {
      ok: false,
      reason: dateCheck.reason,
      message: dateCheck.message,
      state: currentState,
    };
  }

  if (action.status === 'E' && action.gender !== 'female') {
    return {
      ok: false,
      reason: 'female_only_excused',
      message: 'حالة العذر الشرعي متاحة للإناث فقط.',
      state: currentState,
    };
  }

  const dayLogs = currentState.prayerLogs[dateStr] || {};
  const existingLog = dayLogs[action.prayer] || {
    status: 'not_yet' as PrayerStatus,
    sunnahBefore: 0,
    sunnahAfter: 0,
  };

  const nextPrayerLogs = {
    ...currentState.prayerLogs,
    [dateStr]: {
      ...dayLogs,
      [action.prayer]: {
        ...existingLog,
        status: action.status,
        timestamp: action.timestamp ?? Date.now(),
      },
    },
  };

  const isMatchingQada = (q: PendingQadaPrayer) =>
    q.date === dateStr && q.prayerName === action.prayer;
  const matchingCount = currentState.pendingQadaPrayers.reduce(
    (count, q) => (isMatchingQada(q) ? count + 1 : count),
    0
  );

  let nextPendingQada = currentState.pendingQadaPrayers;
  if (action.status === 'D') {
    if (matchingCount === 0) {
      const hijriDate =
        action.hijriDateString ??
        getHijriDate(dateCheck.date, action.hijriOffset ?? 0).fullString;
      const newQada: PendingQadaPrayer = {
        id: action.qadaId ?? safeUUID(),
        date: dateStr,
        hijriDate,
        prayerName: action.prayer,
      };
      nextPendingQada = [...currentState.pendingQadaPrayers, newQada];
    } else if (matchingCount > 1) {
      let keptFirst = false;
      nextPendingQada = currentState.pendingQadaPrayers.filter((q) => {
        if (!isMatchingQada(q)) return true;
        if (!keptFirst) {
          keptFirst = true;
          return true;
        }
        return false;
      });
    }
  } else if (matchingCount > 0) {
    nextPendingQada = currentState.pendingQadaPrayers.filter(
      (q) => !isMatchingQada(q)
    );
  }

  return {
    ok: true,
    state: {
      prayerLogs: nextPrayerLogs,
      pendingQadaPrayers: nextPendingQada,
    },
  };
}
