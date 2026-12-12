/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { QuranKhatma, QuranSession } from '../../types';
import {
  WORSHIP_ARCHIVE_TTL_MS,
  addQuranSession,
  addWorshipArchiveEntry,
  clearWorshipArchive,
  deleteQuranSession,
  loadWorshipArchive,
  pruneExpiredWorshipArchive,
  removeWorshipArchiveEntry,
  restoreArchivedWorshipEntry,
  saveWorshipArchive,
  updateQuranSession,
  type FullWorshipRestoreState,
  type WorshipArchiveEntry,
} from './index';

const TODAY = '2026-12-10';
const PAST_DAY = '2026-12-06';
const FUTURE_DAY = '2026-12-12';

function makeBaseState(): FullWorshipRestoreState {
  return {
    prayerLogs: {},
    pendingQadaPrayers: [],
    voluntaryPrayerLogs: [],
    fastingLogs: {},
    ramadanQada: { daysOwed: 5, daysCompleted: 1, trackMode: 'fasting', fidyaTarget: 0, fidyaCompleted: 0 },
    quranSessions: [],
    khatmat: [],
  };
}

describe('Quran Session Edit/Delete/Restore & Active Khatma Sync', () => {
  test('addQuranSession rejects future dates and invalid amounts', () => {
    const state = makeBaseState();
    const futureRes = addQuranSession(state, FUTURE_DAY, {
      sessionType: 'read',
      unitType: 'pages',
      unitValue: 4,
      todayStr: TODAY,
    });
    assert.equal(futureRes.ok, false);

    const zeroRes = addQuranSession(state, PAST_DAY, {
      sessionType: 'read',
      unitType: 'pages',
      unitValue: 0,
      todayStr: TODAY,
    });
    assert.equal(zeroRes.ok, false);
  });

  test('updateQuranSession and deleteQuranSession reconcile active khatma currentPage cleanly', () => {
    const activeKhatma: QuranKhatma = {
      id: 'k_active',
      name: 'ختمة شهرية',
      startDate: '2026-12-01',
      durationDays: 30,
      totalPages: 604,
      currentPage: 20,
      status: 'active',
    };
    const session: QuranSession = {
      id: 'qs_1',
      date: PAST_DAY,
      sessionType: 'read',
      unitType: 'pages',
      unitValue: 8,
      khatmaId: 'k_active',
    };

    const updated = updateQuranSession(
      { quranSessions: [session], khatmat: [activeKhatma] },
      'qs_1',
      { unitValue: 12, todayStr: TODAY }
    );
    assert.equal(updated.ok, true);
    assert.equal(updated.state.quranSessions[0].unitValue, 12);
    assert.equal(updated.state.khatmat?.[0].currentPage, 24);

    const deleted = deleteQuranSession(updated.state, 'qs_1');
    assert.equal(deleted.ok, true);
    assert.equal(deleted.state.quranSessions.length, 0);
    assert.equal(deleted.state.khatmat?.[0].currentPage, 12);
  });

  test('deleteQuranSession preserves completed khatma and its attributedHijriYear', () => {
    const completedKhatma: QuranKhatma = {
      id: 'k_done',
      name: 'ختمة مكتملة',
      startDate: '2025-11-01',
      durationDays: 30,
      completedAt: '2025-12-20T10:00:00.000Z',
      totalPages: 604,
      currentPage: 604,
      status: 'completed',
      attributedHijriYear: 1447,
    };
    const session: QuranSession = {
      id: 'qs_done',
      date: PAST_DAY,
      sessionType: 'read',
      unitType: 'pages',
      unitValue: 10,
      khatmaId: 'k_done',
    };

    const deleted = deleteQuranSession(
      { quranSessions: [session], khatmat: [completedKhatma] },
      'qs_done'
    );
    assert.equal(deleted.ok, true);
    assert.equal(deleted.state.khatmat?.[0].status, 'completed');
    assert.equal(deleted.state.khatmat?.[0].currentPage, 604);
    assert.equal(deleted.state.khatmat?.[0].attributedHijriYear, 1447);
  });

  test('updateQuranSession preserves completed khatma currentPage, status, and attributedHijriYear', () => {
    const completedKhatma: QuranKhatma = {
      id: 'k_done',
      name: 'ختمة مكتملة',
      startDate: '2025-11-01',
      durationDays: 30,
      completedAt: '2025-12-20T10:00:00.000Z',
      totalPages: 604,
      currentPage: 604,
      status: 'completed',
      attributedHijriYear: 1447,
    };
    const session: QuranSession = {
      id: 'qs_done_edit',
      date: PAST_DAY,
      sessionType: 'read',
      unitType: 'pages',
      unitValue: 10,
      khatmaId: 'k_done',
    };

    const updated = updateQuranSession(
      { quranSessions: [session], khatmat: [completedKhatma] },
      'qs_done_edit',
      { unitValue: 20, todayStr: TODAY }
    );
    assert.equal(updated.ok, true);
    assert.equal(updated.state.quranSessions[0].unitValue, 20);
    assert.equal(updated.state.khatmat?.[0].currentPage, 604);
    assert.equal(updated.state.khatmat?.[0].status, 'completed');
    assert.equal(updated.state.khatmat?.[0].attributedHijriYear, 1447);
  });

  test('updateQuranSession and deleteQuranSession on session without khatmaId leave khatmat unchanged', () => {
    const activeKhatma: QuranKhatma = {
      id: 'k_active',
      name: 'ختمة جارية',
      startDate: '2026-12-01',
      durationDays: 30,
      totalPages: 604,
      currentPage: 45,
      status: 'active',
    };
    const unlinkedSession: QuranSession = {
      id: 'qs_no_khatma',
      date: PAST_DAY,
      sessionType: 'read',
      unitType: 'pages',
      unitValue: 5,
    };

    const updated = updateQuranSession(
      { quranSessions: [unlinkedSession], khatmat: [activeKhatma] },
      'qs_no_khatma',
      { unitValue: 15, todayStr: TODAY }
    );
    assert.equal(updated.ok, true);
    assert.equal(updated.state.quranSessions[0].unitValue, 15);
    assert.deepEqual(updated.state.khatmat, [activeKhatma]);

    const deleted = deleteQuranSession(updated.state, 'qs_no_khatma');
    assert.equal(deleted.ok, true);
    assert.equal(deleted.state.quranSessions.length, 0);
    assert.deepEqual(deleted.state.khatmat, [activeKhatma]);
  });
});

describe('Worship 7-Day Deletion Archive & Restore', () => {
  test('pruneExpiredWorshipArchive keeps entries <= 7 days and removes expired ones', () => {
    const now = 1_765_000_000_000;
    const validEntry: WorshipArchiveEntry = {
      id: 'a_valid',
      dateKey: PAST_DAY,
      category: 'fasting',
      label: 'صيام تطوع',
      deletedAtMs: now - 1000,
      expiresAtMs: now + 1,
      snapshot: {
        category: 'fasting',
        log: { date: PAST_DAY, hijriDate: '٢٦ جمادى الآخرة ١٤٤٨ هـ', fastType: 'Sunnah', fasted: true },
      },
    };
    const expiredAtBoundary: WorshipArchiveEntry = {
      ...validEntry,
      id: 'a_expired',
      deletedAtMs: now - WORSHIP_ARCHIVE_TTL_MS,
      expiresAtMs: now,
    };

    const pruned = pruneExpiredWorshipArchive([validEntry, expiredAtBoundary], now);
    assert.equal(pruned.length, 1);
    assert.equal(pruned[0].id, 'a_valid');

    const added = addWorshipArchiveEntry(pruned, { ...validEntry, id: 'a_new' }, now);
    assert.equal(added.length, 2);
    assert.equal(added[0].id, 'a_new');

    const removed = removeWorshipArchiveEntry(added, 'a_new');
    assert.equal(removed.length, 1);
    assert.equal(removed[0].id, 'a_valid');
  });

  test('restoreArchivedWorshipEntry restores salah + pendingQadaPrayers', () => {
    const base = makeBaseState();
    const entry: WorshipArchiveEntry = {
      id: 'arch_salah',
      dateKey: PAST_DAY,
      category: 'salah',
      label: 'الصلوات المفروضة',
      deletedAtMs: 1000,
      expiresAtMs: 1000 + WORSHIP_ARCHIVE_TTL_MS,
      snapshot: {
        category: 'salah',
        items: [
          { prayer: 'Fajr', previousStatus: 'A', hadPendingQada: false },
          { prayer: 'Asr', previousStatus: 'D', hadPendingQada: true, qadaId: 'q_asr_1', hijriDate: '٢٦ جمادى الآخرة ١٤٤٨ هـ' },
        ],
      },
    };

    const res = restoreArchivedWorshipEntry(base, entry, { todayStr: TODAY });
    assert.equal(res.ok, true);
    assert.equal(res.state.prayerLogs[PAST_DAY].Fajr.status, 'A');
    assert.equal(res.state.prayerLogs[PAST_DAY].Asr.status, 'D');
    assert.equal(res.state.pendingQadaPrayers.length, 1);
    assert.equal(res.state.pendingQadaPrayers[0].id, 'q_asr_1');
    assert.equal(res.state.pendingQadaPrayers[0].hijriDate, '٢٦ جمادى الآخرة ١٤٤٨ هـ');
  });

  test('restoreArchivedWorshipEntry does not create pendingQada when D has hadPendingQada=false and leaves other prayers untouched', () => {
    const otherQada = {
      id: 'q_maghrib_other',
      date: PAST_DAY,
      hijriDate: '٢٦ جمادى الآخرة ١٤٤٨ هـ',
      prayerName: 'Maghrib' as const,
    };
    const base: FullWorshipRestoreState = {
      ...makeBaseState(),
      pendingQadaPrayers: [otherQada],
    };
    const entry: WorshipArchiveEntry = {
      id: 'arch_salah_no_qada',
      dateKey: PAST_DAY,
      category: 'salah',
      label: 'الفجر',
      deletedAtMs: 1000,
      expiresAtMs: 1000 + WORSHIP_ARCHIVE_TTL_MS,
      snapshot: {
        category: 'salah',
        items: [{ prayer: 'Fajr', previousStatus: 'D', hadPendingQada: false }],
      },
    };

    const res = restoreArchivedWorshipEntry(base, entry, { todayStr: TODAY });
    assert.equal(res.ok, true);
    assert.equal(res.state.prayerLogs[PAST_DAY].Fajr.status, 'D');
    assert.equal(res.state.pendingQadaPrayers.length, 1);
    assert.deepEqual(res.state.pendingQadaPrayers[0], otherQada);
  });

  test('restoreArchivedWorshipEntry replaces existing Qada for same (date, prayer) with archived qadaId and hijriDate without duplicates', () => {
    const existingSamePrayer = {
      id: 'q_asr_new',
      date: PAST_DAY,
      hijriDate: 'تاريخ قديم مختلف',
      prayerName: 'Asr' as const,
    };
    const otherPrayerQada = {
      id: 'q_isha_keep',
      date: PAST_DAY,
      hijriDate: '٢٦ جمادى الآخرة ١٤٤٨ هـ',
      prayerName: 'Isha' as const,
    };
    const base: FullWorshipRestoreState = {
      ...makeBaseState(),
      pendingQadaPrayers: [existingSamePrayer, otherPrayerQada],
    };
    const entry: WorshipArchiveEntry = {
      id: 'arch_salah_replace_qada',
      dateKey: PAST_DAY,
      category: 'salah',
      label: 'العصر',
      deletedAtMs: 1000,
      expiresAtMs: 1000 + WORSHIP_ARCHIVE_TTL_MS,
      snapshot: {
        category: 'salah',
        items: [
          {
            prayer: 'Asr',
            previousStatus: 'D',
            hadPendingQada: true,
            qadaId: 'q_asr_archived',
            hijriDate: '٢٦ جمادى الآخرة ١٤٤٨ هـ',
          },
        ],
      },
    };

    const res = restoreArchivedWorshipEntry(base, entry, { todayStr: TODAY });
    assert.equal(res.ok, true);
    assert.equal(res.state.prayerLogs[PAST_DAY].Asr.status, 'D');
    const asrQadas = res.state.pendingQadaPrayers.filter(
      (q) => q.date === PAST_DAY && q.prayerName === 'Asr'
    );
    assert.equal(asrQadas.length, 1);
    assert.equal(asrQadas[0].id, 'q_asr_archived');
    assert.equal(asrQadas[0].hijriDate, '٢٦ جمادى الآخرة ١٤٤٨ هـ');
    assert.ok(res.state.pendingQadaPrayers.some((q) => q.id === 'q_isha_keep'));
  });

  test('restoreArchivedWorshipEntry preserves logPrayerStatus behavior for non-D statuses (A/B/E)', () => {
    const existingDhuhrQada = {
      id: 'q_dhuhr_old',
      date: PAST_DAY,
      hijriDate: '٢٦ جمادى الآخرة ١٤٤٨ هـ',
      prayerName: 'Dhuhr' as const,
    };
    const otherIshaQada = {
      id: 'q_isha_other',
      date: PAST_DAY,
      hijriDate: '٢٦ جمادى الآخرة ١٤٤٨ هـ',
      prayerName: 'Isha' as const,
    };
    const base: FullWorshipRestoreState = {
      ...makeBaseState(),
      pendingQadaPrayers: [existingDhuhrQada, otherIshaQada],
    };
    const entry: WorshipArchiveEntry = {
      id: 'arch_salah_non_d',
      dateKey: PAST_DAY,
      category: 'salah',
      label: 'الصلوات',
      deletedAtMs: 1000,
      expiresAtMs: 1000 + WORSHIP_ARCHIVE_TTL_MS,
      snapshot: {
        category: 'salah',
        items: [
          { prayer: 'Dhuhr', previousStatus: 'A', hadPendingQada: false },
          { prayer: 'Asr', previousStatus: 'B', hadPendingQada: false },
          { prayer: 'Maghrib', previousStatus: 'E', hadPendingQada: false },
        ],
      },
    };

    const res = restoreArchivedWorshipEntry(base, entry, { todayStr: TODAY });
    assert.equal(res.ok, true);
    assert.equal(res.state.prayerLogs[PAST_DAY].Dhuhr.status, 'A');
    assert.equal(res.state.prayerLogs[PAST_DAY].Asr.status, 'B');
    assert.equal(res.state.prayerLogs[PAST_DAY].Maghrib.status, 'E');
    assert.equal(res.state.pendingQadaPrayers.length, 1);
    assert.equal(res.state.pendingQadaPrayers[0].id, 'q_isha_other');
  });

  test('restoreArchivedWorshipEntry restores sunnah_nafilah across prayerLogs and voluntaryPrayerLogs', () => {
    const base = makeBaseState();
    const entry: WorshipArchiveEntry = {
      id: 'arch_sunnah',
      dateKey: PAST_DAY,
      category: 'sunnah_nafilah',
      label: 'السنن والنوافل',
      deletedAtMs: 1000,
      expiresAtMs: 1000 + WORSHIP_ARCHIVE_TTL_MS,
      snapshot: {
        category: 'sunnah_nafilah',
        sunnahItems: [{ prayer: 'Dhuhr', sunnahBefore: 4, sunnahAfter: 2 }],
        nafilahItems: [
          { type: 'Duha', rakahs: 4, logId: 'naf_1' },
          { type: 'Shafi', rakahs: 2, logId: 'naf_2' },
        ],
      },
    };

    const res = restoreArchivedWorshipEntry(base, entry, { todayStr: TODAY });
    assert.equal(res.ok, true);
    assert.equal(res.state.prayerLogs[PAST_DAY].Dhuhr.sunnahBefore, 4);
    assert.equal(res.state.prayerLogs[PAST_DAY].Dhuhr.sunnahAfter, 2);
    assert.equal(res.state.prayerLogs[PAST_DAY].Duha.extraRakahs, 4);
    assert.equal(res.state.voluntaryPrayerLogs.length, 2);
    assert.ok(res.state.voluntaryPrayerLogs.some((v) => v.type === 'shafi' && v.rakaat === 2));
  });

  test('restoreArchivedWorshipEntry restores Qada fasting and increments ramadanQada.daysCompleted', () => {
    const base = makeBaseState();
    const entry: WorshipArchiveEntry = {
      id: 'arch_fast',
      dateKey: PAST_DAY,
      category: 'fasting',
      label: 'صيام قضاء',
      deletedAtMs: 1000,
      expiresAtMs: 1000 + WORSHIP_ARCHIVE_TTL_MS,
      snapshot: {
        category: 'fasting',
        log: {
          date: PAST_DAY,
          hijriDate: '٢٦ جمادى الآخرة ١٤٤٨ هـ',
          fastType: 'Qada',
          fasted: true,
          isQada: true,
        },
      },
    };

    const res = restoreArchivedWorshipEntry(base, entry, { todayStr: TODAY });
    assert.equal(res.ok, true);
    assert.equal(res.state.fastingLogs[PAST_DAY].fasted, true);
    assert.equal(res.state.fastingLogs[PAST_DAY].fastType, 'Qada');
    assert.equal(res.state.ramadanQada.daysCompleted, 2);
  });

  test('restoreArchivedWorshipEntry restores Quran session and active khatma progress', () => {
    const base: FullWorshipRestoreState = {
      ...makeBaseState(),
      khatmat: [
        {
          id: 'k1',
          name: 'ختمة',
          startDate: '2026-12-01',
          durationDays: 30,
          totalPages: 604,
          currentPage: 10,
          status: 'active',
        },
      ],
    };
    const entry: WorshipArchiveEntry = {
      id: 'arch_q',
      dateKey: PAST_DAY,
      category: 'quran',
      label: 'جلسة قرآن',
      deletedAtMs: 1000,
      expiresAtMs: 1000 + WORSHIP_ARCHIVE_TTL_MS,
      snapshot: {
        category: 'quran',
        session: {
          id: 'qs_restored',
          date: PAST_DAY,
          sessionType: 'read',
          unitType: 'pages',
          unitValue: 6,
          khatmaId: 'k1',
        },
      },
    };

    const res = restoreArchivedWorshipEntry(base, entry, { todayStr: TODAY });
    assert.equal(res.ok, true);
    assert.equal(res.state.quranSessions.length, 1);
    assert.equal(res.state.quranSessions[0].id, 'qs_restored');
    assert.equal(res.state.khatmat[0].currentPage, 16);
  });

  test('clearWorshipArchive removes stored archive entries in mc_worship_archive_v1', () => {
    const store = new Map<string, string>();
    const prevStorage = (globalThis as any).localStorage;
    (globalThis as any).localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, String(v)),
      removeItem: (k: string) => store.delete(k),
      clear: () => store.clear(),
      key: (i: number) => Array.from(store.keys())[i] ?? null,
      get length() {
        return store.size;
      },
    };

    try {
      const futureMs = Date.now() + WORSHIP_ARCHIVE_TTL_MS;
      saveWorshipArchive([
        {
          id: 'arch_clear_test',
          dateKey: PAST_DAY,
          category: 'fasting',
          label: 'صيام تطوع',
          deletedAtMs: Date.now(),
          expiresAtMs: futureMs,
          snapshot: {
            category: 'fasting',
            log: { date: PAST_DAY, hijriDate: '٢٦ جمادى الآخرة ١٤٤٨ هـ', fastType: 'Sunnah', fasted: true },
          },
        },
      ]);
      assert.equal(loadWorshipArchive().length, 1);

      clearWorshipArchive();
      assert.deepEqual(loadWorshipArchive(), []);
      assert.equal(store.get('mc_worship_archive_v1'), '[]');
    } finally {
      (globalThis as any).localStorage = prevStorage;
    }
  });
});
