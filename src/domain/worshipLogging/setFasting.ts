/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { FastingLog } from '../../types';
import { getHijriDate, isForbiddenFastDay } from '../../utils/hijri';
import { getDateFromPrayerDay } from '../../utils/prayerDayBoundary';
import { validateWorshipDate } from './dateValidation';
import type {
  FastingLogState,
  SetFastingAction,
  WorshipActionResult,
} from './types';

function formatForbiddenFastMessage(hDay: number, hMonth: number): string {
  let reasonStr = '';
  if (hMonth === 10 && hDay === 1) {
    reasonStr = 'أول أيام عيد الفطر المبارك (١ شوال)';
  } else if (hMonth === 12 && hDay === 10) {
    reasonStr = 'أول أيام عيد الأضحى المبارك (١٠ ذو الحجة)';
  } else {
    const dayArabic =
      hDay === 11 ? 'الحادي عشر' : hDay === 12 ? 'الثاني عشر' : 'الثالث عشر';
    reasonStr = `أيام التشريق المباركة (يوم ${dayArabic} ذو الحجة)`;
  }
  return `تنبيه شرعي: لا يجوز الصيام في هذا التاريخ لأنه يصادف ${reasonStr}. الصيام في العيد وأيام التشريق محرّم شرعاً.`;
}

export function setFasting(
  currentState: FastingLogState,
  dateStr: string,
  action: SetFastingAction
): WorshipActionResult<FastingLogState> {
  const prevLog = currentState.fastingLogs[dateStr];
  const isExplicitDeleteExisting =
    action.fasted === false && !action.toggle && Boolean(prevLog);

  const dateCheck = validateWorshipDate(dateStr, action.todayStr);
  if (!dateCheck.valid) {
    if (!(dateCheck.reason === 'future_date' && isExplicitDeleteExisting)) {
      return {
        ok: false,
        reason: dateCheck.reason,
        message: dateCheck.message,
        state: currentState,
      };
    }
  }

  const parsedDate = dateCheck.valid
    ? dateCheck.date
    : getDateFromPrayerDay(dateStr);

  const currentlyFasted = Boolean(prevLog?.fasted);
  const targetFasted = action.toggle ? !currentlyFasted : (action.fasted ?? true);

  const hDate = getHijriDate(parsedDate, action.hijriOffset ?? 0);
  if (targetFasted && isForbiddenFastDay(hDate.day, hDate.month)) {
    return {
      ok: false,
      reason: 'forbidden_fast_day',
      message: formatForbiddenFastMessage(hDate.day, hDate.month),
      state: currentState,
    };
  }

  const wasFastedQada = Boolean(prevLog?.fasted && prevLog?.fastType === 'Qada');

  if (!targetFasted) {
    const nextLogs: Record<string, FastingLog> = { ...currentState.fastingLogs };
    delete nextLogs[dateStr];

    const nextQada = wasFastedQada
      ? {
          ...currentState.ramadanQada,
          daysCompleted: Math.max(0, currentState.ramadanQada.daysCompleted - 1),
          ...(action.decrementDaysOwedOnQada
            ? { daysOwed: currentState.ramadanQada.daysOwed + 1 }
            : {}),
        }
      : currentState.ramadanQada;

    return {
      ok: true,
      state: {
        fastingLogs: nextLogs,
        ramadanQada: nextQada,
      },
    };
  }

  const resolvedType =
    action.fastType ??
    (prevLog?.fastType as FastingLog['fastType'] | undefined) ??
    'Sunnah';
  const nextIsQada = resolvedType === 'Qada';

  const nextEntry: FastingLog = {
    date: dateStr,
    hijriDate: hDate.fullString,
    fastType: resolvedType,
    fasted: true,
    isQada: nextIsQada,
    ...(action.reason ? { reason: action.reason } : {}),
  };

  let nextQada = currentState.ramadanQada;
  if (!wasFastedQada && nextIsQada) {
    nextQada = {
      ...currentState.ramadanQada,
      daysCompleted: currentState.ramadanQada.daysCompleted + 1,
      ...(action.decrementDaysOwedOnQada
        ? { daysOwed: Math.max(0, currentState.ramadanQada.daysOwed - 1) }
        : {}),
    };
  } else if (wasFastedQada && !nextIsQada) {
    nextQada = {
      ...currentState.ramadanQada,
      daysCompleted: Math.max(0, currentState.ramadanQada.daysCompleted - 1),
      ...(action.decrementDaysOwedOnQada
        ? { daysOwed: currentState.ramadanQada.daysOwed + 1 }
        : {}),
    };
  }

  return {
    ok: true,
    state: {
      fastingLogs: {
        ...currentState.fastingLogs,
        [dateStr]: nextEntry,
      },
      ramadanQada: nextQada,
    },
  };
}
