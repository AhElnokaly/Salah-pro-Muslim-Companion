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
      },
    },
  };

  let nextPendingQada = currentState.pendingQadaPrayers;
  if (action.status === 'D') {
    const alreadyPending = currentState.pendingQadaPrayers.some(
      (q) => q.date === dateStr && q.prayerName === action.prayer
    );
    if (!alreadyPending) {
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
    }
  } else {
    nextPendingQada = currentState.pendingQadaPrayers.filter(
      (q) => !(q.date === dateStr && q.prayerName === action.prayer)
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
