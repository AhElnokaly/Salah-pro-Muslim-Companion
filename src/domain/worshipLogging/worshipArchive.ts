/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type {
  FastingLog,
  PendingQadaPrayer,
  PrayerLog,
  PrayerName,
  PrayerStatus,
  QuranKhatma,
  QuranSession,
  RamadanQadaTracker,
  VoluntaryPrayerLog,
} from '../../types';
import { safeGetJSON, safeSetJSON } from '../../utils/storage';
import { CANONICAL_STORAGE_KEYS, StorageFacade } from '../storage/StorageFacade';
import { logPrayerStatus } from './logPrayerStatus';
import { setFasting } from './setFasting';
import { setSunnahRakahs } from './setSunnahRakahs';
import type { NafilahTypeInput } from './types';
import { updateNafilah } from './updateNafilah';
import { restoreQuranSession } from './updateQuranSession';

export const WORSHIP_ARCHIVE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const MAX_WORSHIP_ARCHIVE_ENTRIES = 100;

export type WorshipArchiveCategory =
  | 'salah'
  | 'sunnah_nafilah'
  | 'fasting'
  | 'quran';

export interface ArchivedSalahItem {
  prayer: PrayerName;
  previousStatus: PrayerStatus;
  hadPendingQada: boolean;
  qadaId?: string;
  hijriDate?: string;
}

export interface ArchivedSunnahItem {
  prayer: PrayerName;
  sunnahBefore: number;
  sunnahAfter: number;
}

export interface ArchivedNafilahItem {
  type: NafilahTypeInput;
  rakahs: number;
  logId?: string;
}

export type WorshipArchiveSnapshot =
  | {
      category: 'salah';
      items: ArchivedSalahItem[];
    }
  | {
      category: 'sunnah_nafilah';
      sunnahItems: ArchivedSunnahItem[];
      nafilahItems: ArchivedNafilahItem[];
    }
  | {
      category: 'fasting';
      log: FastingLog;
    }
  | {
      category: 'quran';
      session: QuranSession;
    };

export interface WorshipArchiveEntry {
  id: string;
  dateKey: string;
  category: WorshipArchiveCategory;
  label: string;
  deletedAtMs: number;
  expiresAtMs: number;
  snapshot: WorshipArchiveSnapshot;
}

export interface FullWorshipRestoreState {
  prayerLogs: Record<string, Record<string, PrayerLog>>;
  pendingQadaPrayers: PendingQadaPrayer[];
  voluntaryPrayerLogs: VoluntaryPrayerLog[];
  fastingLogs: Record<string, FastingLog>;
  ramadanQada: RamadanQadaTracker;
  quranSessions: QuranSession[];
  khatmat: QuranKhatma[];
}

export function pruneExpiredWorshipArchive(
  entries: WorshipArchiveEntry[],
  nowMs: number = Date.now()
): WorshipArchiveEntry[] {
  if (!Array.isArray(entries)) return [];
  return entries.filter(
    (entry) =>
      entry &&
      typeof entry.id === 'string' &&
      typeof entry.expiresAtMs === 'number' &&
      entry.expiresAtMs > nowMs
  );
}

export function addWorshipArchiveEntry(
  entries: WorshipArchiveEntry[],
  newEntry: WorshipArchiveEntry,
  nowMs: number = Date.now()
): WorshipArchiveEntry[] {
  const valid = pruneExpiredWorshipArchive(entries, nowMs).filter(
    (e) => e.id !== newEntry.id
  );
  return [newEntry, ...valid].slice(0, MAX_WORSHIP_ARCHIVE_ENTRIES);
}

export function removeWorshipArchiveEntry(
  entries: WorshipArchiveEntry[],
  entryId: string
): WorshipArchiveEntry[] {
  return entries.filter((e) => e.id !== entryId);
}

export function loadWorshipArchive(
  nowMs: number = Date.now()
): WorshipArchiveEntry[] {
  const raw = safeGetJSON<WorshipArchiveEntry[]>(
    CANONICAL_STORAGE_KEYS.WORSHIP_ARCHIVE,
    []
  );
  const pruned = pruneExpiredWorshipArchive(raw, nowMs);
  if (Array.isArray(raw) && pruned.length !== raw.length) {
    safeSetJSON(CANONICAL_STORAGE_KEYS.WORSHIP_ARCHIVE, pruned);
  }
  return pruned;
}

export function saveWorshipArchive(
  entries: WorshipArchiveEntry[],
  nowMs: number = Date.now()
): WorshipArchiveEntry[] {
  const pruned = pruneExpiredWorshipArchive(entries, nowMs).slice(
    0,
    MAX_WORSHIP_ARCHIVE_ENTRIES
  );
  safeSetJSON(CANONICAL_STORAGE_KEYS.WORSHIP_ARCHIVE, pruned);
  void StorageFacade.saveItem(CANONICAL_STORAGE_KEYS.WORSHIP_ARCHIVE, pruned);
  return pruned;
}

export function clearWorshipArchive(): void {
  safeSetJSON(CANONICAL_STORAGE_KEYS.WORSHIP_ARCHIVE, []);
  void StorageFacade.saveItem(CANONICAL_STORAGE_KEYS.WORSHIP_ARCHIVE, []);
}

export function restoreArchivedWorshipEntry(
  currentState: FullWorshipRestoreState,
  entry: WorshipArchiveEntry,
  options: { hijriOffset?: number; todayStr?: string } = {}
): { ok: boolean; message?: string; state: FullWorshipRestoreState } {
  const todayStr = options.todayStr;
  const hijriOffset = options.hijriOffset ?? 0;
  const snap = entry.snapshot;

  if (snap.category === 'salah') {
    let prayerLogs = currentState.prayerLogs;
    let pendingQadaPrayers = currentState.pendingQadaPrayers;

    for (const item of snap.items) {
      const isMatchingQada = (q: PendingQadaPrayer) =>
        q.date === entry.dateKey && q.prayerName === item.prayer;

      if (item.previousStatus === 'D') {
        const inputPendingQada = item.hadPendingQada
          ? pendingQadaPrayers.filter((q) => !isMatchingQada(q))
          : pendingQadaPrayers;

        const res = logPrayerStatus(
          { prayerLogs, pendingQadaPrayers: inputPendingQada },
          entry.dateKey,
          {
            prayer: item.prayer,
            status: item.previousStatus,
            hijriOffset,
            hijriDateString: item.hijriDate,
            todayStr,
            qadaId: item.qadaId,
          }
        );
        if (!res.ok) {
          return { ok: false, message: res.message, state: currentState };
        }
        prayerLogs = res.state.prayerLogs;
        pendingQadaPrayers = item.hadPendingQada
          ? res.state.pendingQadaPrayers
          : pendingQadaPrayers;
        continue;
      }

      const res = logPrayerStatus(
        { prayerLogs, pendingQadaPrayers },
        entry.dateKey,
        {
          prayer: item.prayer,
          status: item.previousStatus,
          gender: item.previousStatus === 'E' ? 'female' : undefined,
          hijriOffset,
          hijriDateString: item.hijriDate,
          todayStr,
          qadaId: item.qadaId,
        }
      );
      if (!res.ok) {
        return { ok: false, message: res.message, state: currentState };
      }
      prayerLogs = res.state.prayerLogs;
      pendingQadaPrayers = res.state.pendingQadaPrayers;
    }

    return {
      ok: true,
      state: {
        ...currentState,
        prayerLogs,
        pendingQadaPrayers,
      },
    };
  }

  if (snap.category === 'sunnah_nafilah') {
    let prayerLogs = currentState.prayerLogs;
    let voluntaryPrayerLogs = currentState.voluntaryPrayerLogs;

    for (const sItem of snap.sunnahItems) {
      if (sItem.sunnahBefore > 0) {
        const resBefore = setSunnahRakahs({ prayerLogs }, entry.dateKey, {
          prayer: sItem.prayer,
          sunnahType: 'before',
          rakahs: sItem.sunnahBefore,
          max: sItem.prayer === 'Dhuhr' ? 4 : 2,
          todayStr,
        });
        if (!resBefore.ok) {
          return { ok: false, message: resBefore.message, state: currentState };
        }
        prayerLogs = resBefore.state.prayerLogs;
      }
      if (sItem.sunnahAfter > 0) {
        const resAfter = setSunnahRakahs({ prayerLogs }, entry.dateKey, {
          prayer: sItem.prayer,
          sunnahType: 'after',
          rakahs: sItem.sunnahAfter,
          max: 2,
          todayStr,
        });
        if (!resAfter.ok) {
          return { ok: false, message: resAfter.message, state: currentState };
        }
        prayerLogs = resAfter.state.prayerLogs;
      }
    }

    for (const nItem of snap.nafilahItems) {
      const resNaf = updateNafilah(
        { prayerLogs, voluntaryPrayerLogs },
        entry.dateKey,
        {
          type: nItem.type,
          rakahs: nItem.rakahs,
          todayStr,
          logId: nItem.logId,
        }
      );
      if (!resNaf.ok) {
        return { ok: false, message: resNaf.message, state: currentState };
      }
      prayerLogs = resNaf.state.prayerLogs;
      voluntaryPrayerLogs = resNaf.state.voluntaryPrayerLogs ?? voluntaryPrayerLogs;
    }

    return {
      ok: true,
      state: {
        ...currentState,
        prayerLogs,
        voluntaryPrayerLogs,
      },
    };
  }

  if (snap.category === 'fasting') {
    const res = setFasting(
      {
        fastingLogs: currentState.fastingLogs,
        ramadanQada: currentState.ramadanQada,
      },
      entry.dateKey,
      {
        fasted: true,
        fastType: snap.log.fastType,
        reason: snap.log.reason,
        hijriOffset,
        todayStr,
      }
    );
    if (!res.ok) {
      return { ok: false, message: res.message, state: currentState };
    }
    return {
      ok: true,
      state: {
        ...currentState,
        fastingLogs: res.state.fastingLogs,
        ramadanQada: res.state.ramadanQada,
      },
    };
  }

  const res = restoreQuranSession(
    {
      quranSessions: currentState.quranSessions,
      khatmat: currentState.khatmat,
    },
    snap.session,
    todayStr
  );
  if (!res.ok) {
    return { ok: false, message: res.message, state: currentState };
  }
  return {
    ok: true,
    state: {
      ...currentState,
      quranSessions: res.state.quranSessions,
      khatmat: res.state.khatmat ?? currentState.khatmat,
    },
  };
}
