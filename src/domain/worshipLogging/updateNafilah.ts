/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { PrayerStatus, VoluntaryPrayerLog, VoluntaryPrayerType } from '../../types';
import { safeUUID } from '../../utils/uuid';
import { validateWorshipDate } from './dateValidation';
import type {
  NafilahLogState,
  NafilahTypeInput,
  UpdateNafilahAction,
  WorshipActionResult,
} from './types';

function normalizeNafilahType(type: NafilahTypeInput): {
  voluntaryType: VoluntaryPrayerType;
  prayerLogKey: 'Duha' | 'Qiyam' | 'Witr' | null;
} {
  const lower = type.toLowerCase() as VoluntaryPrayerType;
  if (lower === 'duha') return { voluntaryType: 'duha', prayerLogKey: 'Duha' };
  if (lower === 'qiyam') return { voluntaryType: 'qiyam', prayerLogKey: 'Qiyam' };
  if (lower === 'witr') return { voluntaryType: 'witr', prayerLogKey: 'Witr' };
  if (lower === 'shafi') return { voluntaryType: 'shafi', prayerLogKey: null };
  return { voluntaryType: 'taraweeh', prayerLogKey: null };
}

export function updateNafilah<TState extends NafilahLogState>(
  currentState: TState,
  dateStr: string,
  action: UpdateNafilahAction
): WorshipActionResult<TState> {
  const dateCheck = validateWorshipDate(dateStr, action.todayStr);
  if (!dateCheck.valid) {
    return {
      ok: false,
      reason: dateCheck.reason,
      message: dateCheck.message,
      state: currentState,
    };
  }

  if (!Number.isFinite(action.rakahs)) {
    return {
      ok: false,
      reason: 'invalid_amount',
      message: 'عدد ركعات النافلة غير صالح.',
      state: currentState,
    };
  }

  const newRakahs = Math.max(0, action.rakahs);
  const newStatus: PrayerStatus = newRakahs > 0 ? 'A' : 'not_yet';
  const { voluntaryType, prayerLogKey } = normalizeNafilahType(action.type);

  let nextPrayerLogs = currentState.prayerLogs;
  if (prayerLogKey) {
    const dayLogs = currentState.prayerLogs[dateStr] || {};
    const existingLog = dayLogs[prayerLogKey] || {
      status: 'not_yet' as PrayerStatus,
      sunnahBefore: 0,
      sunnahAfter: 0,
      extraRakahs: 0,
    };

    nextPrayerLogs = {
      ...currentState.prayerLogs,
      [dateStr]: {
        ...dayLogs,
        [prayerLogKey]: {
          ...existingLog,
          status: newStatus,
          extraRakahs: newRakahs,
        },
      },
    };
  }

  const shouldSyncVoluntary =
    currentState.voluntaryPrayerLogs !== undefined || prayerLogKey === null;

  if (!shouldSyncVoluntary) {
    return {
      ok: true,
      state: {
        ...currentState,
        prayerLogs: nextPrayerLogs,
      },
    };
  }

  const prevVoluntary = currentState.voluntaryPrayerLogs ?? [];
  const filteredVoluntary = prevVoluntary.filter(
    (l) => !(l.appPrayerDay === dateStr && l.type === voluntaryType)
  );
  const nextVoluntary: VoluntaryPrayerLog[] =
    newRakahs > 0
      ? [
          ...filteredVoluntary,
          {
            id: action.logId ?? safeUUID(),
            appPrayerDay: dateStr,
            type: voluntaryType,
            rakaat: newRakahs,
            loggedAt: action.loggedAt ?? Date.now(),
          },
        ]
      : filteredVoluntary;

  return {
    ok: true,
    state: {
      ...currentState,
      prayerLogs: nextPrayerLogs,
      voluntaryPrayerLogs: nextVoluntary,
    },
  };
}
