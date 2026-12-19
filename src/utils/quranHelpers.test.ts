/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { QuranKhatma, QuranSession } from '../types';
import { attributeKhatmaToHijriYear } from './quranHelpers';
import { addQuranPages } from '../domain/worshipLogging';
import { runQuickLogQuran, runSmartReadingCompleted } from '../components/app/useAppGlobalEvents';

describe('quranHelpers & quick-log integration', () => {
  test('(a) combines legacy untagged read sessions + final tagged session near Hijri New Year and preserves already-attributed completed khatma', () => {
    // 2025-06-15 .. 2025-06-20 fall in 1446 AH (Dhu al-Hijjah)
    // 2025-07-10 falls in 1447 AH (Muharram)
    const legacyUntaggedSessions: QuranSession[] = [
      { id: 'old-1', date: '2025-06-15', sessionType: 'read', unitType: 'pages', unitValue: 200 },
      { id: 'old-2', date: '2025-06-20', sessionType: 'read', unitType: 'pages', unitValue: 200 },
      // Memorization sessions without khatmaId must not be pulled into read attribution
      { id: 'mem-1', date: '2025-07-08', sessionType: 'memorize', unitType: 'pages', unitValue: 300 },
    ];

    const khatma: QuranKhatma = {
      id: 'k-ny',
      name: 'ختمة رأس السنة',
      startDate: '2025-06-10',
      durationDays: 35,
      totalPages: 604,
      currentPage: 400,
      status: 'active',
    };

    // Completing on 2025-07-10 (1447 AH) with 204 pages via tagged session
    // Total matched read pages: 400 in 1446 AH (untagged, in range) + 204 in 1447 AH (tagged) => 1446 AH wins (>= 50%)
    const res = addQuranPages(
      { quranSessions: legacyUntaggedSessions, khatmat: [khatma] },
      '2025-07-10',
      {
        pages: 204,
        khatmaId: 'k-ny',
        todayStr: '2025-07-10',
        sessionId: 'final-tagged',
        nowIso: '2025-07-10T12:00:00.000Z',
      }
    );

    assert.equal(res.ok, true);
    const completed = res.state.khatmat?.[0];
    assert.equal(completed?.status, 'completed');
    assert.equal(completed?.completedAt, '2025-07-10T12:00:00.000Z');
    assert.equal(completed?.attributedHijriYear, 1446);
    if (res.ok) {
      assert.equal(res.khatmaCompletion?.attribution.hijriYear, 1446);
      assert.equal(res.khatmaCompletion?.attribution.needsUserChoice, false);
    }

    // Previously completed khatma with stored attributedHijriYear must NOT be recalculated
    const lockedCompleted: QuranKhatma = {
      id: 'k-locked',
      name: 'ختمة قديمة محفوظة',
      startDate: '2025-06-01',
      durationDays: 30,
      totalPages: 604,
      currentPage: 604,
      status: 'completed',
      completedAt: '2025-07-10T12:00:00.000Z',
      attributedHijriYear: 1447,
    };
    const directAttr = attributeKhatmaToHijriYear(lockedCompleted, legacyUntaggedSessions);
    assert.equal(directAttr.hijriYear, 1447);
    assert.equal(directAttr.needsUserChoice, false);
  });

  test('(b) two consecutive khatmat in the same period do not pull untagged sessions from the first into the second', () => {
    const firstKhatma: QuranKhatma = {
      id: 'k-first',
      name: 'الختمة الأولى',
      startDate: '2025-06-01',
      durationDays: 20,
      totalPages: 604,
      currentPage: 604,
      status: 'completed',
      completedAt: '2025-06-20T12:00:00.000Z',
      attributedHijriYear: 1446,
    };

    const secondKhatma: QuranKhatma = {
      id: 'k-second',
      name: 'الختمة الثانية',
      startDate: '2025-06-21',
      durationDays: 25,
      totalPages: 604,
      currentPage: 550,
      status: 'active',
    };

    // Even if an imported/backdated khatma has an earlier startDate, previous completion bound ('2025-06-20') protects k-first's sessions
    const secondKhatmaWithOverlapStart: QuranKhatma = {
      ...secondKhatma,
      id: 'k-second-overlap',
      startDate: '2025-06-05',
    };

    const sessions: QuranSession[] = [
      // Untagged sessions belonging to firstKhatma (in 1446 AH) — high page count that would flip k-second to 1446 if leaked
      { id: 'f-1', date: '2025-06-06', sessionType: 'read', unitType: 'pages', unitValue: 400 },
      { id: 'f-2', date: '2025-06-18', sessionType: 'read', unitType: 'pages', unitValue: 204 },
      // Untagged session for secondKhatma after 2025-06-25 (1447 AH begins 2025-06-26)
      { id: 's-1', date: '2025-07-02', sessionType: 'read', unitType: 'pages', unitValue: 300 },
      // Tagged final session for secondKhatma in 1447 AH
      { id: 's-2', date: '2025-07-10', sessionType: 'read', unitType: 'pages', unitValue: 304, khatmaId: 'k-second' },
    ];

    const attrStandard = attributeKhatmaToHijriYear(
      { ...secondKhatma, status: 'completed', completedAt: '2025-07-10T12:00:00.000Z' },
      sessions,
      [firstKhatma, secondKhatma]
    );
    assert.equal(attrStandard.hijriYear, 1447);

    const sessionsForOverlap = sessions.map((s) =>
      s.id === 's-2' ? { ...s, khatmaId: 'k-second-overlap' } : s
    );
    const attrOverlap = attributeKhatmaToHijriYear(
      { ...secondKhatmaWithOverlapStart, status: 'completed', completedAt: '2025-07-10T12:00:00.000Z' },
      sessionsForOverlap,
      [firstKhatma, secondKhatmaWithOverlapStart]
    );
    assert.equal(attrOverlap.hijriYear, 1447);

    // Also verify firstKhatma keeps its saved attributedHijriYear (1446) untouched when secondKhatma completes via addQuranPages
    const resCompleteSecond = addQuranPages(
      { quranSessions: sessions.slice(0, 3), khatmat: [firstKhatma, secondKhatma] },
      '2025-07-10',
      {
        pages: 54,
        khatmaId: 'k-second',
        todayStr: '2025-07-10',
        sessionId: 's-finish-2',
        nowIso: '2025-07-10T12:00:00.000Z',
      }
    );
    assert.equal(resCompleteSecond.ok, true);
    assert.equal(resCompleteSecond.state.khatmat?.[0].attributedHijriYear, 1446);
    assert.equal(resCompleteSecond.state.khatmat?.[1].status, 'completed');
    assert.equal(resCompleteSecond.state.khatmat?.[1].attributedHijriYear, 1447);
  });

  test('(c) quick-log from Home advances active khatma (and sets completion fields) vs leaves completed/missing khatmat untouched', () => {
    const today = '2025-07-10';
    const completedK: QuranKhatma = {
      id: 'k-done',
      name: 'مكتملة',
      startDate: '2025-06-01',
      durationDays: 20,
      totalPages: 604,
      currentPage: 604,
      status: 'completed',
      completedAt: '2025-06-20T12:00:00.000Z',
      attributedHijriYear: 1446,
    };
    const activeK: QuranKhatma = {
      id: 'k-active',
      name: 'الختمة النشطة',
      startDate: '2025-07-01',
      durationDays: 30,
      totalPages: 604,
      currentPage: 602,
      status: 'active',
    };

    // 1. With active khatma (incomplete step): stamps khatmaId and increments currentPage by 1
    const step1 = runQuickLogQuran([], [completedK, activeK], today, {
      sessionId: 'ql-1',
    });
    assert.equal(step1.activeKhatma?.id, 'k-active');
    assert.equal(step1.res.ok, true);
    assert.equal(step1.res.state.quranSessions[0].khatmaId, 'k-active');
    assert.equal(step1.res.state.quranSessions[0].unitValue, 1);
    assert.equal(step1.res.state.khatmat?.[0].attributedHijriYear, 1446);
    assert.equal(step1.res.state.khatmat?.[1].currentPage, 603);
    assert.equal(step1.res.state.khatmat?.[1].status, 'active');

    // 2. Completing active khatma via quick-log sets completedAt & attributedHijriYear
    const step2 = runQuickLogQuran(
      step1.res.state.quranSessions,
      step1.res.state.khatmat,
      today,
      {
        sessionId: 'ql-2',
        nowIso: '2025-07-10T12:00:00.000Z',
      }
    );
    assert.equal(step2.res.ok, true);
    assert.equal(step2.res.state.quranSessions[0].khatmaId, 'k-active');
    assert.equal(step2.res.state.khatmat?.[1].currentPage, 604);
    assert.equal(step2.res.state.khatmat?.[1].status, 'completed');
    assert.equal(step2.res.state.khatmat?.[1].completedAt, '2025-07-10T12:00:00.000Z');
    assert.equal(step2.res.state.khatmat?.[1].attributedHijriYear, 1447);

    // 3. When NO active khatma exists (only completed or empty): logs general session without khatmaId and leaves khatmat untouched
    const noActiveRes = runQuickLogQuran(
      step2.res.state.quranSessions,
      step2.res.state.khatmat,
      today,
      { sessionId: 'ql-3' }
    );
    assert.equal(noActiveRes.activeKhatma, undefined);
    assert.equal(noActiveRes.res.ok, true);
    assert.equal(noActiveRes.res.state.quranSessions[0].khatmaId, undefined);
    assert.equal(noActiveRes.res.state.quranSessions[0].unitValue, 1);
    assert.equal(noActiveRes.res.state.khatmat, undefined);

    const emptyKhatmatRes = runQuickLogQuran([], [], today, { sessionId: 'ql-4' });
    assert.equal(emptyKhatmatRes.activeKhatma, undefined);
    assert.equal(emptyKhatmatRes.res.ok, true);
    assert.equal(emptyKhatmatRes.res.state.quranSessions[0].khatmaId, undefined);
    assert.equal(emptyKhatmatRes.res.state.khatmat, undefined);
  });

  test('(d) smart-reading completion picks active khatma by status (not index 0) and logs general session when none is active', () => {
    const today = '2025-07-10';
    const completedFirst: QuranKhatma = {
      id: 'k-completed-first',
      name: 'ختمة مكتملة أولاً',
      startDate: '2025-06-01',
      durationDays: 20,
      totalPages: 604,
      currentPage: 604,
      status: 'completed',
      completedAt: '2025-06-20T12:00:00.000Z',
      attributedHijriYear: 1446,
    };
    const activeSecond: QuranKhatma = {
      id: 'k-active-second',
      name: 'ختمة نشطة ثانية',
      startDate: '2025-07-01',
      durationDays: 30,
      totalPages: 604,
      currentPage: 100,
      status: 'active',
    };

    // 1. Completed khatma first + active khatma second -> updates second, leaves first untouched
    const withBoth = runSmartReadingCompleted([], [completedFirst, activeSecond], today, 4, {
      sessionId: 'sr-1',
    });
    assert.equal(withBoth.activeKhatma?.id, 'k-active-second');
    assert.equal(withBoth.res.ok, true);
    assert.equal(withBoth.res.state.quranSessions[0].khatmaId, 'k-active-second');
    assert.equal(withBoth.res.state.quranSessions[0].unitValue, 4);
    assert.deepEqual(withBoth.res.state.khatmat?.[0], completedFirst);
    assert.equal(withBoth.res.state.khatmat?.[1].currentPage, 104);
    assert.equal(withBoth.res.state.khatmat?.[1].status, 'active');

    // 2. No active khatma at all (only completed) -> general session without khatmaId, completed untouched
    const onlyCompleted = runSmartReadingCompleted([], [completedFirst], today, 2, {
      sessionId: 'sr-2',
    });
    assert.equal(onlyCompleted.activeKhatma, undefined);
    assert.equal(onlyCompleted.res.ok, true);
    assert.equal(onlyCompleted.res.state.quranSessions[0].khatmaId, undefined);
    assert.equal(onlyCompleted.res.state.quranSessions[0].unitValue, 2);
    assert.equal(onlyCompleted.res.state.khatmat, undefined);

    // 3. No khatmat at all -> general session without khatmaId
    const noneAtAll = runSmartReadingCompleted([], [], today, 3, {
      sessionId: 'sr-3',
    });
    assert.equal(noneAtAll.activeKhatma, undefined);
    assert.equal(noneAtAll.res.ok, true);
    assert.equal(noneAtAll.res.state.quranSessions[0].khatmaId, undefined);
    assert.equal(noneAtAll.res.state.quranSessions[0].unitValue, 3);
    assert.equal(noneAtAll.res.state.khatmat, undefined);

    // 4. Single active khatma -> attaches khatmaId and updates progress
    const singleActive = runSmartReadingCompleted([], [activeSecond], today, 2, {
      sessionId: 'sr-4',
    });
    assert.equal(singleActive.activeKhatma?.id, 'k-active-second');
    assert.equal(singleActive.res.ok, true);
    assert.equal(singleActive.res.state.quranSessions[0].khatmaId, 'k-active-second');
    assert.equal(singleActive.res.state.khatmat?.[0].currentPage, 102);
  });
});
