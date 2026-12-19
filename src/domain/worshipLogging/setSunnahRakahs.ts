/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { PrayerStatus } from '../../types';
import { validateWorshipDate } from './dateValidation';
import type {
  SetSunnahRakahsAction,
  SunnahRakahsState,
  WorshipActionResult,
} from './types';

export function setSunnahRakahs<TState extends SunnahRakahsState>(
  currentState: TState,
  dateStr: string,
  action: SetSunnahRakahsAction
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

  const hasRakahs = action.rakahs !== undefined;
  const hasDelta = action.delta !== undefined;
  if (
    (!hasRakahs && !hasDelta) ||
    (hasRakahs && !Number.isFinite(action.rakahs)) ||
    (hasDelta && !Number.isFinite(action.delta)) ||
    (action.max !== undefined && (!Number.isFinite(action.max) || action.max < 0))
  ) {
    return {
      ok: false,
      reason: 'invalid_amount',
      message: 'عدد ركعات السنة غير صالح.',
      state: currentState,
    };
  }

  const dayLogs = currentState.prayerLogs[dateStr] || {};
  const existingLog = dayLogs[action.prayer] || {
    status: 'not_yet' as PrayerStatus,
    sunnahBefore: 0,
    sunnahAfter: 0,
  };

  const key = action.sunnahType === 'before' ? 'sunnahBefore' : 'sunnahAfter';
  const currentVal = existingLog[key] ?? 0;
  const rawTarget = hasRakahs ? (action.rakahs as number) : currentVal + (action.delta as number);
  const uncapped = Math.max(0, rawTarget);
  const newVal = action.max !== undefined ? Math.min(action.max, uncapped) : uncapped;

  return {
    ok: true,
    state: {
      ...currentState,
      prayerLogs: {
        ...currentState.prayerLogs,
        [dateStr]: {
          ...dayLogs,
          [action.prayer]: {
            ...existingLog,
            [key]: newVal,
          },
        },
      },
    },
  };
}
