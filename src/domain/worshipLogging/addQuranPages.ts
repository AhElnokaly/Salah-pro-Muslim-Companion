/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { QuranKhatma, QuranSession } from '../../types';
import { attributeKhatmaToHijriYear } from '../../utils/quranHelpers';
import { safeUUID } from '../../utils/uuid';
import { validateWorshipDate } from './dateValidation';
import type {
  AddQuranPagesAction,
  AddQuranPagesResult,
  KhatmaYearAttribution,
  QuranPagesState,
} from './types';

export function addQuranPages<TState extends QuranPagesState>(
  currentState: TState,
  dateStr: string,
  action: AddQuranPagesAction
): AddQuranPagesResult<TState> {
  const dateCheck = validateWorshipDate(dateStr, action.todayStr);
  if (!dateCheck.valid) {
    return {
      ok: false,
      reason: dateCheck.reason,
      message: dateCheck.message,
      state: currentState,
    };
  }

  if (
    !Number.isFinite(action.pages) ||
    action.pages === 0 ||
    (action.pages < 0 && !action.isCorrection)
  ) {
    return {
      ok: false,
      reason: 'invalid_amount',
      message: 'عدد الصفحات غير صالح.',
      state: currentState,
    };
  }

  const newSession: QuranSession = {
    id: action.sessionId ?? safeUUID(),
    date: dateStr,
    sessionType: action.sessionType ?? 'read',
    unitType: 'pages',
    unitValue: action.pages,
    ...(action.khatmaId ? { khatmaId: action.khatmaId } : {}),
    ...(action.isCorrection ? { isCorrection: true } : {}),
  };

  const nextSessions = [newSession, ...currentState.quranSessions];

  const shouldSyncKhatma =
    Array.isArray(currentState.khatmat) &&
    currentState.khatmat.length > 0 &&
    (action.syncActiveKhatma || Boolean(action.khatmaId));

  if (!shouldSyncKhatma || !currentState.khatmat) {
    return {
      ok: true,
      state: {
        ...currentState,
        quranSessions: nextSessions,
      },
    };
  }

  const targetKhatma = action.khatmaId
    ? currentState.khatmat.find((k) => k.id === action.khatmaId)
    : currentState.khatmat.find((k) => k.status === 'active');

  if (!targetKhatma) {
    return {
      ok: true,
      state: {
        ...currentState,
        quranSessions: nextSessions,
      },
    };
  }

  let khatmaCompletion:
    | { khatma: QuranKhatma; attribution: KhatmaYearAttribution }
    | undefined;

  const nextKhatmat: QuranKhatma[] = currentState.khatmat.map((k) => {
    if (k.id !== targetKhatma.id) return k;
    const total = k.totalPages > 0 ? k.totalPages : 604;
    const wasAlreadyCompleted = k.status === 'completed';
    const newPage = Math.min(total, Math.max(0, k.currentPage + action.pages));
    const isCompletedNow = newPage >= total;
    const updatedK: QuranKhatma = {
      ...k,
      currentPage: newPage,
      status: isCompletedNow ? 'completed' : 'active',
      completedAt: isCompletedNow
        ? wasAlreadyCompleted && k.completedAt
          ? k.completedAt
          : action.nowIso ?? new Date().toISOString()
        : k.completedAt,
    };
    if (isCompletedNow && (!wasAlreadyCompleted || !k.attributedHijriYear)) {
      const attr = attributeKhatmaToHijriYear(updatedK, nextSessions, currentState.khatmat);
      if (!attr.needsUserChoice) {
        updatedK.attributedHijriYear = attr.hijriYear;
      }
      if (!wasAlreadyCompleted) {
        khatmaCompletion = { khatma: updatedK, attribution: attr };
      }
    }
    return updatedK;
  });

  return {
    ok: true,
    state: {
      ...currentState,
      quranSessions: nextSessions,
      khatmat: nextKhatmat,
    },
    ...(khatmaCompletion ? { khatmaCompletion } : {}),
  };
}
