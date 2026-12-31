import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_BACKUP_BYTES,
  StorageAdapter,
  commitBackupAtomically,
  validateAndPrepareBackup,
} from './backupImport';
import { CANONICAL_STORAGE_KEYS } from '../domain/storage/StorageFacade';

function createMemoryStorage(initial: Record<string, string> = {}, failOnKey?: string): StorageAdapter & { data: Map<string, string> } {
  const data = new Map<string, string>(Object.entries(initial));
  return {
    data,
    getItem(key: string) {
      return data.has(key) ? data.get(key)! : null;
    },
    setItem(key: string, value: string) {
      if (failOnKey && key === failOnKey) {
        const err = new Error('QuotaExceededError');
        err.name = 'QuotaExceededError';
        throw err;
      }
      data.set(key, value);
    },
    removeItem(key: string) {
      data.delete(key);
    },
  };
}

describe('backupImport — validation & atomic commit', () => {
  test('accepts a valid modern backup including object fridayChecklist and strips diag alarms', () => {
    const payload = {
      appName: 'Hemmaty',
      version: '2.5',
      backupVersion: 1,
      settings: {
        latitude: 30.0444,
        longitude: 31.2357,
        cityName: 'القاهرة',
        adhanEnabled: { Fajr: true, Dhuhr: true },
        hasCompletedOnboarding: true,
      },
      prayerLogs: {
        '2026-12-27': { Fajr: { status: 'A', jamaah: true } },
      },
      fridayChecklist: { ghusl: true, perfume: false, kahf: true, early: false, dua: false },
      customAlarms: [
        { id: 'diag_123', label: 'Synthetic' },
        { id: 'alarm_1', label: 'الفجر' },
      ],
      spiritualAlerts: { enabled: true },
      soundModes: { Fajr: 'adhan' },
      audioPreferences: { fajrMuezzin: 'makkah', generalMuezzin: 'madinah' },
    };

    const res = validateAndPrepareBackup(JSON.stringify(payload));
    assert.equal(res.ok, true);
    if (!res.ok) return;

    assert.equal(res.value.shouldClearWorshipArchive, true);
    assert.deepEqual(res.value.stateUpdates.sanitizedAlarms, [{ id: 'alarm_1', label: 'الفجر' }]);
    assert.equal(res.value.stateUpdates.fajrMuezzin, 'makkah');
    assert.equal(res.value.stateUpdates.generalMuezzin, 'madinah');

    const storage = createMemoryStorage({
      [CANONICAL_STORAGE_KEYS.WORSHIP_ARCHIVE]: '[{"old":1}]',
    });
    const commit = commitBackupAtomically(res.value, storage);
    assert.equal(commit.ok, true);
    assert.equal(storage.getItem(CANONICAL_STORAGE_KEYS.WORSHIP_ARCHIVE), '[]');
    assert.equal(storage.getItem('salah_fajr_muezzin'), 'makkah');
  });

  test('accepts legacy backups without metadata, partial fields, null optionals, and array fridayChecklist', () => {
    const legacyPayload = {
      settings: { cityName: 'مكة', calcMethod: 'UmmAlQura' },
      prayerLogs: { '2024-01-01': { Dhuhr: { status: 'B' } } },
      fridayChecklist: ['ghusl', 'kahf'],
      spiritualAlerts: null,
      soundModes: null,
      exportDate: '2024-01-02T00:00:00.000Z',
    };

    const res = validateAndPrepareBackup(JSON.stringify(legacyPayload));
    assert.equal(res.ok, true);
    if (!res.ok) return;
    assert.equal(res.value.restoredCount, 3);
  });

  test('rejects empty input, invalid JSON, array root, and unrelated JSON objects', () => {
    assert.equal(validateAndPrepareBackup('').ok, false);
    assert.equal(validateAndPrepareBackup('   ').ok, false);
    assert.equal(validateAndPrepareBackup('{bad json').ok, false);
    assert.equal(validateAndPrepareBackup('[]').ok, false);
    assert.equal(validateAndPrepareBackup('"hello"').ok, false);
    assert.equal(validateAndPrepareBackup('{"foo":"bar"}').ok, false);
  });

  test('rejects payloads exceeding MAX_BACKUP_BYTES (including multi-byte UTF-8)', () => {
    const arabicChunk = 'أ'.repeat(Math.floor(MAX_BACKUP_BYTES / 2) + 10);
    const oversized = JSON.stringify({ settings: { userName: arabicChunk } });
    const res = validateAndPrepareBackup(oversized);
    assert.equal(res.ok, false);
  });

  test('rejects dangerous prototype keys and excessive nesting depth', () => {
    const protoJson = '{"settings":{},"__proto__":{"polluted":true}}';
    assert.equal(validateAndPrepareBackup(protoJson).ok, false);

    let nested: Record<string, unknown> = { status: 'A' };
    for (let i = 0; i < 20; i++) {
      nested = { child: nested };
    }
    assert.equal(validateAndPrepareBackup(JSON.stringify({ settings: nested })).ok, false);
  });

  test('rejects invalid field types anywhere in payload without producing writes', () => {
    assert.equal(validateAndPrepareBackup(JSON.stringify({ settings: [] })).ok, false);
    assert.equal(validateAndPrepareBackup(JSON.stringify({ prayerLogs: { '2026-01-01': 'bad' } })).ok, false);
    assert.equal(validateAndPrepareBackup(JSON.stringify({ quranSessions: {} })).ok, false);
    assert.equal(validateAndPrepareBackup(JSON.stringify({ customAlarms: 'invalid' })).ok, false);
    assert.equal(
      validateAndPrepareBackup(JSON.stringify({ dhikrLogs: { '2026-01-01': { morning: 'oops' } } })).ok,
      false
    );
    assert.equal(
      validateAndPrepareBackup(JSON.stringify({ audioPreferences: { fajrMuezzin: 123 } })).ok,
      false
    );
    assert.equal(
      validateAndPrepareBackup(JSON.stringify({ settings: { latitude: '30.0' } })).ok,
      false
    );
  });

  test('rolls back every written key when a mid-import write throws QuotaExceededError', () => {
    const oldSettings = JSON.stringify({ cityName: 'قديمة' });
    const oldPrayerLogs = JSON.stringify({ '2025-01-01': { Fajr: { status: 'A' } } });
    const oldArchive = JSON.stringify([{ kept: true }]);

    const storage = createMemoryStorage(
      {
        mc_settings: oldSettings,
        salah_settings: oldSettings,
        mc_prayer_logs: oldPrayerLogs,
        [CANONICAL_STORAGE_KEYS.WORSHIP_ARCHIVE]: oldArchive,
      },
      'mc_quran_sessions'
    );

    const incoming = JSON.stringify({
      settings: { cityName: 'جديدة' },
      prayerLogs: { '2026-12-27': { Fajr: { status: 'B' } } },
      quranSessions: [{ id: 'q1', date: '2026-12-27', sessionType: 'read', unitType: 'pages', unitValue: 2 }],
      customDuas: [{ id: 'd1', text: 'دعاء', showOnHome: true, order: 0 }],
    });

    const prepared = validateAndPrepareBackup(incoming);
    assert.equal(prepared.ok, true);
    if (!prepared.ok) return;

    const commit = commitBackupAtomically(prepared.value, storage);
    assert.equal(commit.ok, false);
    if (commit.ok) return;
    assert.equal(commit.rolledBack, true);

    assert.equal(storage.getItem('mc_settings'), oldSettings);
    assert.equal(storage.getItem('salah_settings'), oldSettings);
    assert.equal(storage.getItem('mc_prayer_logs'), oldPrayerLogs);
    assert.equal(storage.getItem(CANONICAL_STORAGE_KEYS.WORSHIP_ARCHIVE), oldArchive);
    assert.equal(storage.getItem('mc_quran_sessions'), null);
    assert.equal(storage.getItem('mc_custom_duas'), null);
  });
});
