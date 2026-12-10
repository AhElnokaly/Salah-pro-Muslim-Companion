/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { QuranKhatma, QuranSession } from '../../types';
import { attributeKhatmaToHijriYear } from '../../utils/quranHelpers';
import { safeUUID } from '../../utils/uuid';
import { validateWorshipDate } from './dateValidation';
import type { AddQuranPagesResult, KhatmaYearAttribution, QuranPagesState } from './types';

export interface AddQuranSessionAction {
  sessionType: 'read' | 'memorize' | 'review';
  unitType: 'pages' | 'juz' | 'surah' | 'verses';
  unitValue: number;
  khatmaId?: string;
  surahOrJuzName?: string;
  syncActiveKhatma?: boolean;
  todayStr?: string;
  sessionId?: string;
  nowIso?: string;
}

export interface UpdateQuranSessionAction {
  sessionType?: 'read' | 'memorize' | 'review';
  unitType?: 'pages' | 'juz' | 'surah' | 'verses';
  unitValue?: number;
  surahOrJuzName?: string;
  todayStr?: string;
  nowIso?: string;
}

export function getQuranSessionPageWeight(
  session: Pick<QuranSession, 'sessionType' | 'unitType' | 'unitValue'>
): number {
  if (session.sessionType !== 'read') return 0;
  if (!Number.isFinite(session.unitValue)) return 0;
  if (session.unitType === 'pages') return session.unitValue;
  if (session.unitType === 'juz') return session.unitValue * 20;
  return 0;
}

function applyKhatmaDelta<TState extends QuranPagesState>(
  currentState: TState,
  nextSessions: QuranSession[],
  khatmaId: string | undefined,
  deltaPages: number,
  nowIso?: string,
  allowReopenCompleted = false
): {
  nextKhatmat: QuranKhatma[] | undefined;
  khatmaCompletion?: { khatma: QuranKhatma; attribution: KhatmaYearAttribution };
} {
  if (!Array.isArray(currentState.khatmat) || currentState.khatmat.length === 0 || !khatmaId || deltaPages === 0) {
    return { nextKhatmat: currentState.khatmat };
  }

  let khatmaCompletion: { khatma: QuranKhatma; attribution: KhatmaYearAttribution } | undefined;

  const nextKhatmat = currentState.khatmat.map((k) => {
    if (k.id !== khatmaId) return k;
    if (k.status === 'completed' && !allowReopenCompleted) {
      // Keep completed khatma and its Hijri year attribution intact when adjusting historical entries
      return k;
    }
    const total = k.totalPages > 0 ? k.totalPages : 604;
    const wasAlreadyCompleted = k.status === 'completed';
    const newPage = Math.min(total, Math.max(0, k.currentPage + deltaPages));
    const isCompletedNow = newPage >= total;
    const updatedK: QuranKhatma = {
      ...k,
      currentPage: newPage,
      status: isCompletedNow ? 'completed' : 'active',
      completedAt: isCompletedNow
        ? wasAlreadyCompleted && k.completedAt
          ? k.completedAt
          : nowIso ?? new Date().toISOString()
        : undefined,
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

  return { nextKhatmat, khatmaCompletion };
}

export function addQuranSession<TState extends QuranPagesState>(
  currentState: TState,
  dateStr: string,
  action: AddQuranSessionAction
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

  if (!Number.isFinite(action.unitValue) || action.unitValue <= 0) {
    return {
      ok: false,
      reason: 'invalid_amount',
      message: 'القيمة المدخلة للقرآن غير صالحة.',
      state: currentState,
    };
  }

  const activeKhatma = action.khatmaId
    ? currentState.khatmat?.find((k) => k.id === action.khatmaId)
    : action.syncActiveKhatma
    ? currentState.khatmat?.find((k) => k.status === 'active')
    : undefined;

  const newSession: QuranSession = {
    id: action.sessionId ?? safeUUID(),
    date: dateStr,
    sessionType: action.sessionType,
    unitType: action.unitType,
    unitValue: action.unitValue,
    ...(activeKhatma && action.sessionType === 'read' ? { khatmaId: activeKhatma.id } : {}),
    ...(action.surahOrJuzName?.trim() ? { surahOrJuzName: action.surahOrJuzName.trim() } : {}),
  };

  const nextSessions = [newSession, ...currentState.quranSessions];
  const deltaPages = getQuranSessionPageWeight(newSession);
  const { nextKhatmat, khatmaCompletion } = applyKhatmaDelta(
    currentState,
    nextSessions,
    newSession.khatmaId,
    deltaPages,
    action.nowIso
  );

  return {
    ok: true,
    state: {
      ...currentState,
      quranSessions: nextSessions,
      ...(nextKhatmat !== undefined ? { khatmat: nextKhatmat } : {}),
    },
    ...(khatmaCompletion ? { khatmaCompletion } : {}),
  };
}

export function updateQuranSession<TState extends QuranPagesState>(
  currentState: TState,
  sessionId: string,
  action: UpdateQuranSessionAction
): AddQuranPagesResult<TState> {
  const existing = currentState.quranSessions.find((s) => s.id === sessionId);
  if (!existing) {
    return {
      ok: false,
      reason: 'invalid_amount',
      message: 'لم يتم العثور على الجلسة المطلوب تعديلها.',
      state: currentState,
    };
  }

  const dateCheck = validateWorshipDate(existing.date, action.todayStr);
  if (!dateCheck.valid) {
    return {
      ok: false,
      reason: dateCheck.reason,
      message: dateCheck.message,
      state: currentState,
    };
  }

  const nextUnitValue = action.unitValue ?? existing.unitValue;
  const isAllowedNegative = Boolean(existing.isCorrection && nextUnitValue !== 0);
  if (!Number.isFinite(nextUnitValue) || nextUnitValue === 0 || (nextUnitValue < 0 && !isAllowedNegative)) {
    return {
      ok: false,
      reason: 'invalid_amount',
      message: 'القيمة المدخلة للقرآن غير صالحة.',
      state: currentState,
    };
  }

  const updatedSession: QuranSession = {
    ...existing,
    sessionType: action.sessionType ?? existing.sessionType,
    unitType: action.unitType ?? existing.unitType,
    unitValue: nextUnitValue,
    surahOrJuzName:
      action.surahOrJuzName !== undefined
        ? action.surahOrJuzName.trim() || undefined
        : existing.surahOrJuzName,
  };

  const nextSessions = currentState.quranSessions.map((s) =>
    s.id === sessionId ? updatedSession : s
  );

  const oldWeight = getQuranSessionPageWeight(existing);
  const newWeight = getQuranSessionPageWeight(updatedSession);
  const deltaPages = newWeight - oldWeight;

  const { nextKhatmat, khatmaCompletion } = applyKhatmaDelta(
    currentState,
    nextSessions,
    existing.khatmaId,
    deltaPages,
    action.nowIso
  );

  return {
    ok: true,
    state: {
      ...currentState,
      quranSessions: nextSessions,
      ...(nextKhatmat !== undefined ? { khatmat: nextKhatmat } : {}),
    },
    ...(khatmaCompletion ? { khatmaCompletion } : {}),
  };
}

export function restoreQuranSession<TState extends QuranPagesState>(
  currentState: TState,
  session: QuranSession,
  todayStr?: string
): AddQuranPagesResult<TState> {
  const dateCheck = validateWorshipDate(session.date, todayStr);
  if (!dateCheck.valid) {
    return {
      ok: false,
      reason: dateCheck.reason,
      message: dateCheck.message,
      state: currentState,
    };
  }

  const alreadyExists = currentState.quranSessions.some((s) => s.id === session.id);
  const nextSessions = alreadyExists
    ? currentState.quranSessions.map((s) => (s.id === session.id ? session : s))
    : [session, ...currentState.quranSessions];

  const deltaPages = alreadyExists ? 0 : getQuranSessionPageWeight(session);
  const { nextKhatmat, khatmaCompletion } = applyKhatmaDelta(
    currentState,
    nextSessions,
    session.khatmaId,
    deltaPages
  );

  return {
    ok: true,
    state: {
      ...currentState,
      quranSessions: nextSessions,
      ...(nextKhatmat !== undefined ? { khatmat: nextKhatmat } : {}),
    },
    ...(khatmaCompletion ? { khatmaCompletion } : {}),
  };
}
