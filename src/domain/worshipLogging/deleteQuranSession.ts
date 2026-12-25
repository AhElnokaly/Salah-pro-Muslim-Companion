/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { QuranSession } from '../../types';
import { getQuranSessionPageWeight } from './updateQuranSession';
import type { QuranPagesState, WorshipLogRejectReason } from './types';

export type DeleteQuranSessionResult<TState> =
  | { ok: true; state: TState; deletedSession: QuranSession }
  | { ok: false; reason: WorshipLogRejectReason; message: string; state: TState };

export function deleteQuranSession<TState extends QuranPagesState>(
  currentState: TState,
  sessionId: string
): DeleteQuranSessionResult<TState> {
  const existing = currentState.quranSessions.find((s) => s.id === sessionId);
  if (!existing) {
    return {
      ok: false,
      reason: 'invalid_amount',
      message: 'لم يتم العثور على الجلسة المطلوب حذفها.',
      state: currentState,
    };
  }

  const nextSessions = currentState.quranSessions.filter((s) => s.id !== sessionId);
  const pageWeight = getQuranSessionPageWeight(existing);

  let nextKhatmat = currentState.khatmat;
  if (
    Array.isArray(currentState.khatmat) &&
    existing.khatmaId &&
    pageWeight !== 0
  ) {
    nextKhatmat = currentState.khatmat.map((k) => {
      if (k.id !== existing.khatmaId) return k;
      // Preserve completed khatmat and their attributedHijriYear when historical logs are deleted
      if (k.status === 'completed') return k;
      const total = k.totalPages > 0 ? k.totalPages : 604;
      const nextPage = Math.min(total, Math.max(0, k.currentPage - pageWeight));
      return {
        ...k,
        currentPage: nextPage,
      };
    });
  }

  return {
    ok: true,
    deletedSession: existing,
    state: {
      ...currentState,
      quranSessions: nextSessions,
      ...(nextKhatmat !== undefined ? { khatmat: nextKhatmat } : {}),
    },
  };
}
