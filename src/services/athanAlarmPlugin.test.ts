import { describe, test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { Capacitor } from '@capacitor/core';
import AthanAlarm, {
  chunkBinaryData,
  ATHAN_CHUNK_SIZE,
  setAthanPluginBridgeForTesting,
  syncPrayerMuezzinsToNative,
  NativeAthanPathsMap,
  buildNativePrayerTimeAlarms,
  DailyPrayerTimesEntry,
  groupScheduledAlarmsByType,
  getNativeEventLog,
  reconcileNativeAthanAlarms,
  getAlarmDiagnostics,
  getRingCoordinatorEnabled,
  setRingCoordinatorEnabled,
  scheduleNativeAthanAlarms,
  getLastScheduledOptions,
  NativeAlarmCalcParams,
  stopNativeCustomAlarm,
} from './athanAlarmPlugin';
import { safeSetItem, safeRemoveItem } from '../utils/storage';

// Ensure localStorage mock exists for node test environment
class MockStorage implements Storage {
  private store = new Map<string, string>();
  get length(): number { return this.store.size; }
  clear(): void { this.store.clear(); }
  getItem(key: string): string | null { return this.store.has(key) ? this.store.get(key)! : null; }
  key(index: number): string | null { return Array.from(this.store.keys())[index] ?? null; }
  removeItem(key: string): void { this.store.delete(key); }
  setItem(key: string, value: string): void { this.store.set(key, String(value)); }
}

if (typeof (globalThis as any).localStorage === 'undefined') {
  (globalThis as any).localStorage = new MockStorage();
}

describe('TASK 4: Native athan file bridge (Kotlin + JS)', () => {
  beforeEach(() => {
    // Clear storage keys
    const keysToClean = [
      'salah_general_muezzin',
      'salah_fajr_muezzin',
      'salah_muezzin_Fajr',
      'salah_muezzin_Dhuhr',
      'salah_muezzin_Asr',
      'salah_muezzin_Maghrib',
      'salah_muezzin_Isha',
      'salah_native_athan_fajr_default',
      'salah_native_athan_prayer_default',
      'salah_native_athan_path_fajr_default',
      'salah_native_athan_path_prayer_default',
      'salah_native_athan_custom_offline',
      'salah_native_athan_path_custom_offline',
    ];
    for (const k of keysToClean) {
      safeRemoveItem(k);
    }
  });

  afterEach(() => {
    setAthanPluginBridgeForTesting(null);
  });

  test('chunkBinaryData correctly slices bytes into 512KB chunks with accurate index and isLast', () => {
    // Create a 1.2 MB buffer (1,258,291 bytes)
    const totalBytes = 1024 * 1024 + 200 * 1024; // 1,228,800 bytes
    const buffer = new Uint8Array(totalBytes);
    for (let i = 0; i < totalBytes; i++) {
      buffer[i] = i % 256;
    }

    const chunks = chunkBinaryData(buffer, ATHAN_CHUNK_SIZE);
    // Expected chunks: 1,228,800 / 524,288 = 2.34 -> 3 chunks
    assert.equal(chunks.length, 3, 'Must produce exactly 3 chunks for 1.2MB');

    assert.equal(chunks[0].index, 0);
    assert.equal(chunks[0].isLast, false);

    assert.equal(chunks[1].index, 1);
    assert.equal(chunks[1].isLast, false);

    assert.equal(chunks[2].index, 2);
    assert.equal(chunks[2].isLast, true);

    // Verify non-empty base64 strings
    for (const chunk of chunks) {
      assert.ok(chunk.chunkBase64.length > 0, 'Chunk base64 must not be empty');
    }
  });

  test('chunkBinaryData handles empty buffer gracefully', () => {
    const empty = new Uint8Array(0);
    const chunks = chunkBinaryData(empty);
    assert.equal(chunks.length, 1);
    assert.equal(chunks[0].index, 0);
    assert.equal(chunks[0].isLast, true);
    assert.equal(chunks[0].chunkBase64, '');
  });

  test('syncPrayerMuezzinsToNative dedupes transfers by muezzin id and produces correct paths map shape', async () => {
    // Fajr uses 'fajr_default', other 4 prayers + general use 'prayer_default'
    safeSetItem('salah_fajr_muezzin', 'fajr_default');
    safeSetItem('salah_general_muezzin', 'prayer_default');

    const savedChunks: { muezzinId: string; index: number; isLast: boolean }[] = [];
    let receivedPaths: NativeAthanPathsMap | undefined;

    const mockPlugin = {
      saveAthanFileChunk: async (options: {
        muezzinId: string;
        chunkBase64: string;
        index: number;
        isLast: boolean;
      }) => {
        savedChunks.push({
          muezzinId: options.muezzinId,
          index: options.index,
          isLast: options.isLast,
        });
        return {
          path: `/data/user/0/com.salahpro.app/files/athan/${options.muezzinId}.audio`,
          saved: true,
          chunk: options.index,
        };
      },
      setNativeAthanFiles: async (options: { paths?: NativeAthanPathsMap }) => {
        receivedPaths = options.paths;
        return { saved: true };
      },
      getNativeAthanFiles: async () => ({
        general: { path: '', exists: false, sizeBytes: 0 },
        fajr: { path: '', exists: false, sizeBytes: 0 },
        dhuhr: { path: '', exists: false, sizeBytes: 0 },
        asr: { path: '', exists: false, sizeBytes: 0 },
        maghrib: { path: '', exists: false, sizeBytes: 0 },
        isha: { path: '', exists: false, sizeBytes: 0 },
      }),
    };

    setAthanPluginBridgeForTesting(mockPlugin as any);

    // Mock global fetch for local bundled audio
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async (url: any) => {
      // Return a dummy 20KB audio blob
      const dummyData = new Uint8Array(20 * 1024);
      return new Response(dummyData, {
        status: 200,
        headers: { 'Content-Type': 'audio/mpeg' },
      });
    };

    try {
      const res = await syncPrayerMuezzinsToNative();

      assert.ok(res, 'Sync result must not be null');
      const paths = res.paths;

      // Verify deduplication: only 2 unique muezzins ('fajr_default' and 'prayer_default') should be sent
      const transferredMuezzins = Array.from(new Set(savedChunks.map(c => c.muezzinId)));
      assert.deepEqual(
        transferredMuezzins.sort(),
        ['fajr_default', 'prayer_default'].sort(),
        'Only distinct muezzins should be transferred via bridge'
      );

      // Verify paths map shape
      assert.ok(receivedPaths, 'setNativeAthanFiles must be called with paths');
      assert.equal(typeof receivedPaths?.fajr, 'string');
      assert.equal(typeof receivedPaths?.dhuhr, 'string');
      assert.equal(typeof receivedPaths?.asr, 'string');
      assert.equal(typeof receivedPaths?.maghrib, 'string');
      assert.equal(typeof receivedPaths?.isha, 'string');
      assert.equal(typeof receivedPaths?.general, 'string');

      assert.ok(receivedPaths!.fajr!.includes('fajr_default.audio'));
      assert.ok(receivedPaths!.dhuhr!.includes('prayer_default.audio'));
      assert.ok(receivedPaths!.general!.includes('prayer_default.audio'));
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  test('TASK 4C: cached file (from listAthanCache) => zero fetch calls and immediate reuse', async () => {
    safeSetItem('salah_fajr_muezzin', 'fajr_default');
    safeSetItem('salah_general_muezzin', 'prayer_default');

    let fetchCalls = 0;
    const mockPlugin = {
      listAthanCache: async () => ({
        fajr_default: { exists: true, sizeBytes: 20480 },
        prayer_default: { exists: true, sizeBytes: 20480 },
      }),
      getNativeAthanFiles: async () => ({
        general: { path: '/data/user/0/com.salahpro.app/files/athan/prayer_default.audio', exists: true, sizeBytes: 20480 },
        fajr: { path: '/data/user/0/com.salahpro.app/files/athan/fajr_default.audio', exists: true, sizeBytes: 20480 },
        dhuhr: { path: '', exists: false, sizeBytes: 0 },
        asr: { path: '', exists: false, sizeBytes: 0 },
        maghrib: { path: '', exists: false, sizeBytes: 0 },
        isha: { path: '', exists: false, sizeBytes: 0 },
      }),
      saveAthanFileChunk: async () => ({ saved: true }),
      setNativeAthanFiles: async () => ({ saved: true }),
    };

    setAthanPluginBridgeForTesting(mockPlugin as any);

    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => {
      fetchCalls++;
      return new Response(new Uint8Array(20480), { status: 200 });
    };

    try {
      const res = await syncPrayerMuezzinsToNative();
      assert.equal(fetchCalls, 0, 'Cached file in listAthanCache must make zero fetch calls');
      assert.ok(res.paths.fajr?.includes('fajr_default.audio'));
      assert.ok(res.paths.general?.includes('prayer_default.audio'));
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  test('TASK 4C: failed download keeps old path and returns failed item', async () => {
    // Isha was using an existing track; other prayers use cached defaults
    safeSetItem('salah_fajr_muezzin', 'fajr_default');
    safeSetItem('salah_general_muezzin', 'prayer_default');
    safeSetItem('salah_muezzin_Isha', 'broken_track');

    let setNativeFilesCalledWith: NativeAthanPathsMap | undefined;
    const mockPlugin = {
      listAthanCache: async () => ({
        fajr_default: { exists: true, sizeBytes: 20480 },
        prayer_default: { exists: true, sizeBytes: 20480 },
      }),
      getNativeAthanFiles: async () => ({
        general: { path: '/data/user/0/com.salahpro.app/files/athan/prayer_default.audio', exists: true, sizeBytes: 20480 },
        fajr: { path: '/data/user/0/com.salahpro.app/files/athan/fajr_default.audio', exists: true, sizeBytes: 20480 },
        dhuhr: { path: '/data/user/0/com.salahpro.app/files/athan/prayer_default.audio', exists: true, sizeBytes: 20480 },
        asr: { path: '/data/user/0/com.salahpro.app/files/athan/prayer_default.audio', exists: true, sizeBytes: 20480 },
        maghrib: { path: '/data/user/0/com.salahpro.app/files/athan/prayer_default.audio', exists: true, sizeBytes: 20480 },
        isha: { path: '/data/user/0/com.salahpro.app/files/athan/old_working_isha.audio', exists: true, sizeBytes: 20480 },
      }),
      saveAthanFileChunk: async () => {
        throw new Error('Save error');
      },
      setNativeAthanFiles: async (options: { paths?: NativeAthanPathsMap }) => {
        setNativeFilesCalledWith = options.paths;
        return { saved: true };
      },
    };

    setAthanPluginBridgeForTesting(mockPlugin as any);

    const originalFetch = globalThis.fetch;
    globalThis.fetch = async (url: any) => {
      if (typeof url === 'string' && url.includes('broken')) {
        return new Response(null, { status: 500, statusText: 'Server Error' });
      }
      return new Response(new Uint8Array(20480), { status: 200 });
    };

    try {
      const res = await syncPrayerMuezzinsToNative();
      assert.ok(res.failed.length > 0, 'Must record failure in failed[]');
      assert.equal(res.failed[0].muezzinId, 'broken_track');
      // Failed download must retain previous working path in pathsMap
      assert.equal(
        setNativeFilesCalledWith?.isha,
        '/data/user/0/com.salahpro.app/files/athan/old_working_isha.audio',
        'Failed download must retain previously saved working path'
      );
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  test('TASK 4C: offline sync sends no "" keys to native bridge', async () => {
    safeSetItem('salah_muezzin_Isha', 'makkah');

    let setNativeFilesCalledWith: NativeAthanPathsMap | undefined;
    const mockPlugin = {
      listAthanCache: async () => ({}),
      getNativeAthanFiles: async () => null,
      saveAthanFileChunk: async () => ({ saved: true }),
      setNativeAthanFiles: async (options: { paths?: NativeAthanPathsMap }) => {
        setNativeFilesCalledWith = options.paths;
        return { saved: true };
      },
    };

    setAthanPluginBridgeForTesting(mockPlugin as any);

    const originalNavigator = globalThis.navigator;
    Object.defineProperty(globalThis, 'navigator', {
      value: { onLine: false },
      configurable: true,
    });

    const originalFetch = globalThis.fetch;
    globalThis.fetch = async (url: any) => {
      if (typeof url === 'string' && url.startsWith('http')) {
        throw new TypeError('Failed to fetch (offline)');
      }
      return new Response(new Uint8Array(20480), { status: 200 });
    };

    try {
      const res = await syncPrayerMuezzinsToNative();
      assert.ok(res, 'Sync should complete gracefully');
      // Verify no key in paths is empty string ""
      if (setNativeFilesCalledWith) {
        for (const [key, val] of Object.entries(setNativeFilesCalledWith)) {
          assert.notEqual(val, '', `Path for key ${key} must never be sent as empty string ""`);
        }
      }
      assert.ok(res.failed.some(f => f.reason === 'offline'));
    } finally {
      Object.defineProperty(globalThis, 'navigator', {
        value: originalNavigator,
        configurable: true,
      });
      globalThis.fetch = originalFetch;
    }
  });

  test('TASK 4C: second call during in-flight triggers one re-run with latest selection', async () => {
    safeSetItem('salah_fajr_muezzin', 'fajr_default');
    safeSetItem('salah_general_muezzin', 'prayer_default');

    let syncExecutionCount = 0;
    const mockPlugin = {
      listAthanCache: async () => ({
        fajr_default: { exists: true, sizeBytes: 20480 },
        prayer_default: { exists: true, sizeBytes: 20480 },
        abdulbasit: { exists: true, sizeBytes: 20480 },
      }),
      getNativeAthanFiles: async () => ({
        general: { path: '/data/user/0/com.salahpro.app/files/athan/prayer_default.audio', exists: true, sizeBytes: 20480 },
        fajr: { path: '/data/user/0/com.salahpro.app/files/athan/fajr_default.audio', exists: true, sizeBytes: 20480 },
        dhuhr: { path: '/data/user/0/com.salahpro.app/files/athan/prayer_default.audio', exists: true, sizeBytes: 20480 },
        asr: { path: '', exists: false, sizeBytes: 0 },
        maghrib: { path: '', exists: false, sizeBytes: 0 },
        isha: { path: '', exists: false, sizeBytes: 0 },
      }),
      saveAthanFileChunk: async () => ({ saved: true }),
      setNativeAthanFiles: async () => {
        syncExecutionCount++;
        // Small delay to simulate async work
        await new Promise(r => setTimeout(r, 20));
        return { saved: true };
      },
    };

    setAthanPluginBridgeForTesting(mockPlugin as any);

    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => new Response(new Uint8Array(20480), { status: 200 });

    try {
      // Call 1
      const p1 = syncPrayerMuezzinsToNative();
      // Change selection while Call 1 is in-flight
      safeSetItem('salah_muezzin_Asr', 'abdulbasit');
      // Call 2
      const p2 = syncPrayerMuezzinsToNative();

      const [res1, res2] = await Promise.all([p1, p2]);
      assert.equal(syncExecutionCount, 2, 'In-flight collision must trigger exactly one re-run (2 executions total)');
      assert.ok(res2.paths.asr?.includes('abdulbasit.audio'), 'Second sync must reflect latest selection for Asr');
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});

describe('TASK 6: Post-prayer alert vs Khushu collision & Same-minute priority', () => {
  // ~2 days in the future, but never a Friday: Friday Dhuhr has its own Iqama/duration offsets
  // (covered by the dedicated Friday test below), so a Friday here made these tests fail every Wednesday.
  const futureDate = new Date(Date.now() + 86400000 * 2);
  while (futureDate.getDay() === 5) futureDate.setDate(futureDate.getDate() + 1);
  const baseEntry: DailyPrayerTimesEntry = {
    date: futureDate,
    timesMap: {
      fajr: '05:00',
      dhuhr: '12:00',
      asr: '15:30',
      maghrib: '18:00',
      isha: '19:30',
    },
  };

  test('B6: system postalert items are completely removed and never produced, Khushu alarms remain functional', () => {
    const alarms = buildNativePrayerTimeAlarms([baseEntry], undefined, {
      prayerPostAlert: true,
      postAlertMinutes: 15,
      khushuAutoWithIqama: true,
      khushuSettings: {
        autoWithIqama: true,
        defaultDurationMinutes: 15,
        iqamaOffsets: { fajr: 15, dhuhr: 15, asr: 15, maghrib: 15, isha: 15, friday: 25 },
        prayerDurations: { fajr: 15, dhuhr: 15, asr: 15, maghrib: 15, isha: 15, friday: 45 },
        preferredMode: 'silent',
        enableGentleHapticPulse: true,
        enableDistractionShield: true,
        enableEmergencyCallBypass: true,
        enablePostPrayerAthkar: true,
        enableFridaySpecial: true,
      },
    });

    const dhuhrAthan = alarms.find(a => a.prayerKey === 'Dhuhr' && a.alarmType === 'athan');
    const dhuhrPost = alarms.find(a => a.prayerKey === 'Dhuhr_postalert');
    const dhuhrKhushu = alarms.find(a => a.prayerKey === 'Dhuhr_khushu');

    assert.ok(dhuhrAthan && dhuhrKhushu, 'Dhuhr athan and khushu must be scheduled');
    assert.equal(dhuhrPost, undefined, 'B6: System postalert must not be generated');
    assert.equal(dhuhrKhushu.timeMs, dhuhrAthan.timeMs + 15 * 60000, 'Khushu alarm must be at Iqama offset (+15m)');
  });

  test('B6: Friday Dhuhr special case preserves Friday Khushu window (+25m offset, 45m duration) with no postalert items', () => {
    const fridayDate = new Date();
    fridayDate.setDate(fridayDate.getDate() + ((7 - fridayDate.getDay() + 5) % 7 || 7)); // Next Friday
    fridayDate.setHours(0, 0, 0, 0);

    const fridayEntry: DailyPrayerTimesEntry = {
      date: fridayDate,
      timesMap: {
        fajr: '05:00',
        dhuhr: '12:00',
        asr: '15:30',
        maghrib: '18:00',
        isha: '19:30',
      },
    };

    const alarms = buildNativePrayerTimeAlarms([fridayEntry], undefined, {
      prayerPostAlert: true,
      postAlertMinutes: 30,
      khushuAutoWithIqama: true,
      khushuSettings: {
        autoWithIqama: true,
        defaultDurationMinutes: 15,
        iqamaOffsets: { fajr: 15, dhuhr: 15, asr: 15, maghrib: 15, isha: 15, friday: 25 },
        prayerDurations: { fajr: 15, dhuhr: 15, asr: 15, maghrib: 15, isha: 15, friday: 45 },
        preferredMode: 'silent',
        enableGentleHapticPulse: true,
        enableDistractionShield: true,
        enableEmergencyCallBypass: true,
        enablePostPrayerAthkar: true,
        enableFridaySpecial: true,
      },
    });

    const dhuhrAthan = alarms.find(a => a.prayerKey === 'Dhuhr' && a.alarmType === 'athan');
    const dhuhrPost = alarms.find(a => a.prayerKey === 'Dhuhr_postalert');
    const dhuhrKhushu = alarms.find(a => a.prayerKey === 'Dhuhr_khushu');

    assert.ok(dhuhrAthan && dhuhrKhushu);
    assert.equal(dhuhrPost, undefined, 'B6: Postalert must not be generated');
    assert.equal(dhuhrKhushu.timeMs, dhuhrAthan.timeMs + 25 * 60000, 'Friday Dhuhr Khushu must use friday iqama offset (+25m)');
    assert.equal(dhuhrKhushu.durationMinutes, 45, 'Friday Dhuhr Khushu duration must be 45m');
  });

  test('Same-minute priority: athan > prealert > postalert > khushu > custom (lower priority gets +1 min)', () => {
    // Setup a custom alarm at exactly the same minute as Dhuhr athan (12:00)
    const customAtDhuhr = {
      id: 'custom_lunch',
      title: 'Lunch Reminder',
      enabled: true,
      type: 'fixed' as const,
      time: '12:00',
      days: [0, 1, 2, 3, 4, 5, 6],
      soundType: 'beep' as const,
    };

    const alarms = buildNativePrayerTimeAlarms([baseEntry], undefined, {
      customAlarms: [customAtDhuhr],
    });

    const dhuhrAthan = alarms.find(a => a.prayerKey === 'Dhuhr' && a.alarmType === 'athan');
    const customAlarm = alarms.find(a => a.alarmType === 'custom' && a.prayerName === 'Lunch Reminder');

    assert.ok(dhuhrAthan && customAlarm);
    // Dhuhr athan has priority 1, custom has priority 5. Custom gets shifted to 12:01.
    assert.equal(customAlarm.timeMs, dhuhrAthan.timeMs + 60000, 'Custom alarm in same minute as athan must get shifted +1 min');
  });
});

describe('TASK 7: System pre/post prayer alerts sound selection and deduplication', () => {
  const futureDate = new Date(Date.now() + 86400000 * 2);
  const baseEntry: DailyPrayerTimesEntry = {
    date: futureDate,
    timesMap: {
      fajr: '05:00',
      dhuhr: '12:00',
      asr: '15:30',
      maghrib: '18:00',
      isha: '19:30',
    },
  };

  test('B6: building native items with prayerPreAlert=true produces NO prealert items', () => {
    const alarmsWithCustomSound = buildNativePrayerTimeAlarms([baseEntry], undefined, {
      prayerPreAlert: true,
      preAlertMinutes: 15,
      preAlertSound: 'hayya',
    });

    const preAlertItem = alarmsWithCustomSound.find(a => a.alarmType === 'prealert');
    assert.equal(preAlertItem, undefined, 'B6: No system prealert item must be built');
  });

  test('B6: building native items with prayerPostAlert=true produces NO postalert items', () => {
    const alarmsWithCustomSound = buildNativePrayerTimeAlarms([baseEntry], undefined, {
      prayerPostAlert: true,
      postAlertMinutes: 20,
      postAlertSound: 'ayat_kursi',
    });

    const postAlertItem = alarmsWithCustomSound.find(a => a.alarmType === 'postalert');
    assert.equal(postAlertItem, undefined, 'B6: No system postalert item must be built');
  });

  test('user-created prayer-relative before-salah alarm produces custom alarm items', () => {
    const customBeforeAlarm = {
      id: 'alarm_before_salah',
      title: 'Custom Pre Salah',
      enabled: true,
      type: 'prayer_relative' as const,
      relation: 'before' as const,
      prayers: ['Dhuhr'] as any,
      offsetMinutes: 10,
      days: [0, 1, 2, 3, 4, 5, 6],
      soundType: 'hayya' as const,
    };

    const alarms = buildNativePrayerTimeAlarms([baseEntry], undefined, {
      prayerPreAlert: true,
      preAlertMinutes: 15,
      preAlertSound: 'reminder',
      customAlarms: [customBeforeAlarm],
    });

    const systemPreAlerts = alarms.filter(a => a.alarmType === 'prealert');
    assert.equal(systemPreAlerts.length, 0, 'No system prealerts must be scheduled');

    const customPreAlerts = alarms.filter(a => a.alarmType === 'custom' && a.prayerKey.includes('alarm_before_salah'));
    assert.ok(customPreAlerts.length > 0, 'User custom before prayer alarm must be scheduled');
    assert.equal(customPreAlerts[0].soundType, 'hayya');
  });

  test('user-created prayer-relative after-salah alarm produces custom alarm items', () => {
    const customAfterAlarm = {
      id: 'alarm_after_salah',
      title: 'Custom Post Salah',
      enabled: true,
      type: 'prayer_relative' as const,
      relation: 'after' as const,
      prayers: ['Dhuhr'] as any,
      offsetMinutes: 15,
      days: [0, 1, 2, 3, 4, 5, 6],
      soundType: 'salawat' as const,
    };

    const alarms = buildNativePrayerTimeAlarms([baseEntry], undefined, {
      prayerPostAlert: true,
      postAlertMinutes: 15,
      customAlarms: [customAfterAlarm],
    });

    const systemPostAlerts = alarms.filter(a => a.alarmType === 'postalert');
    assert.equal(systemPostAlerts.length, 0, 'No system postalerts must be scheduled');

    const customPostAlerts = alarms.filter(a => a.alarmType === 'custom' && a.prayerKey.includes('alarm_after_salah'));
    assert.ok(customPostAlerts.length > 0, 'User custom after prayer alarm must be scheduled');
    assert.equal(customPostAlerts[0].soundType, 'salawat');
  });
});

describe('diag D1: groupScheduledAlarmsByType', () => {
  test('correctly groups alarms by alarmType and calculates total', () => {
    const alarms = [
      { alarmType: 'athan' },
      { alarmType: 'athan' },
      { alarmType: 'khushu' },
      { alarmType: 'custom' },
      { alarmType: 'custom' },
      { alarmType: 'custom' },
    ];
    const counts = groupScheduledAlarmsByType(alarms);
    assert.equal(counts.athan, 2);
    assert.equal(counts.prealert, 0);
    assert.equal(counts.postalert, 0);
    assert.equal(counts.khushu, 1);
    assert.equal(counts.custom, 3);
    assert.equal(counts.other, 0);
    assert.equal(counts.total, 6);
  });

  test('handles empty list, null, and undefined gracefully', () => {
    const emptyResult = groupScheduledAlarmsByType([]);
    assert.deepEqual(emptyResult, {
      athan: 0,
      prealert: 0,
      postalert: 0,
      khushu: 0,
      custom: 0,
      other: 0,
      total: 0,
    });

    const nullResult = groupScheduledAlarmsByType(null);
    assert.deepEqual(nullResult, {
      athan: 0,
      prealert: 0,
      postalert: 0,
      khushu: 0,
      custom: 0,
      other: 0,
      total: 0,
    });

    const undefinedResult = groupScheduledAlarmsByType(undefined);
    assert.deepEqual(undefinedResult, {
      athan: 0,
      prealert: 0,
      postalert: 0,
      khushu: 0,
      custom: 0,
      other: 0,
      total: 0,
    });
  });

  test('classifies unknown or missing alarmType into "other"', () => {
    const alarms = [
      { alarmType: 'athan' },
      { alarmType: 'unknown_type' },
      { alarmType: 'test_alarm' },
      { alarmType: '' },
      { alarmType: undefined },
    ];
    const counts = groupScheduledAlarmsByType(alarms as any);
    assert.equal(counts.athan, 1);
    assert.equal(counts.other, 4);
    assert.equal(counts.total, 5);
  });

  test('after B6 upgrade, prealert and postalert must read 0 for scheduled alarms', () => {
    const alarmsAfterUpgrade = [
      { alarmType: 'athan' },
      { alarmType: 'athan' },
      { alarmType: 'khushu' },
      { alarmType: 'custom' },
    ];
    const counts = groupScheduledAlarmsByType(alarmsAfterUpgrade);
    assert.equal(counts.prealert, 0, 'prealert count must be 0');
    assert.equal(counts.postalert, 0, 'postalert count must be 0');
  });
});

describe('Native Event Log (Ring Buffer) diagnostics', () => {
  beforeEach(() => {
    setAthanPluginBridgeForTesting(null);
  });

  afterEach(() => {
    setAthanPluginBridgeForTesting(null);
  });

  test('returns empty array when bridge is not set or returns no events', async () => {
    const logs = await getNativeEventLog();
    assert.deepEqual(logs, []);
  });

  test('fetches last N events from native plugin bridge (newest first)', async () => {
    const mockEvents = [
      {
        timestampMs: 1729000000000,
        event: 'reconcile',
        details: 'scheduled=10, cancelled=0, retained=100, total=110',
      },
      {
        timestampMs: 1729000010000,
        event: 'fire_received',
        details: 'prayerKey=fajr, alarmType=athan, requestCode=1001, soundType=makkah, notifyMode=both, autoKhushu=false',
      },
      {
        timestampMs: 1729000020000,
        event: 'khushu_attempt',
        details: 'mode=silent, durationMinutes=30',
      },
      {
        timestampMs: 1729000021000,
        event: 'khushu_result',
        details: 'mode=silent, durationMinutes=30, status=success',
      },
      {
        timestampMs: 1729000030000,
        event: 'service_start',
        details: 'prayerName=الفجر, prayerKey=fajr, isFajr=true',
      },
      {
        timestampMs: 1729000090000,
        event: 'service_stop',
        details: 'reason=stop_or_completed',
      },
      {
        timestampMs: 1729000100000,
        event: 'boot_restore',
        details: 'result=success, restoredCount=110',
      },
    ];

    setAthanPluginBridgeForTesting({
      getNativeEventLog: async (options) => {
        const limit = options?.limit || 100;
        return {
          events: mockEvents.slice(0, limit),
          total: mockEvents.length,
        };
      },
    } as any);

    const result = await getNativeEventLog(100);
    assert.equal(result.length, 7);
    assert.equal(result[0].event, 'reconcile');
    assert.equal(result[1].event, 'fire_received');
    assert.equal(result[2].event, 'khushu_attempt');
    assert.equal(result[3].event, 'khushu_result');
    assert.equal(result[4].event, 'service_start');
    assert.equal(result[5].event, 'service_stop');
    assert.equal(result[6].event, 'boot_restore');
  });

  test('does not throw into caller if native plugin throws error', async () => {
    setAthanPluginBridgeForTesting({
      getNativeEventLog: async () => {
        throw new Error('Native IPC bridge disconnected');
      },
    } as any);

    const result = await getNativeEventLog(100);
    assert.deepEqual(result, []);
  });

  test('preserves error details when native log item contains an error string', async () => {
    const errorEvent = {
      timestampMs: 1729000000000,
      event: 'khushu_result',
      details: 'mode=dnd, fallback_vibrate=true',
      error: 'SecurityException: Not allowed to change DND interruption filter',
    };

    setAthanPluginBridgeForTesting({
      getNativeEventLog: async () => ({
        events: [errorEvent],
        total: 1,
      }),
    } as any);

    const result = await getNativeEventLog(50);
    assert.equal(result.length, 1);
    assert.equal(result[0].error, 'SecurityException: Not allowed to change DND interruption filter');
  });

  test('parses pi_missing_before and failed=N correctly from reconcile event details (without os_verified)', async () => {
    const reconcileEvent = {
      timestampMs: 1729000000000,
      event: 'reconcile',
      details: 'scheduled=0, cancelled=0, retained=70, failed=2, pi_missing_before=3/70, total=68',
    };

    setAthanPluginBridgeForTesting({
      getNativeEventLog: async () => ({
        events: [reconcileEvent],
        total: 1,
      }),
    } as any);

    const result = await getNativeEventLog(10);
    assert.equal(result.length, 1);
    const piMatch = result[0].details.match(/pi_missing_before=([^, ]+)/);
    assert.ok(piMatch, 'pi_missing_before must be present in details');
    assert.equal(piMatch![1], '3/70');
    const failedMatch = result[0].details.match(/failed=(\d+)/);
    assert.ok(failedMatch, 'failed=N must be present in details');
    assert.equal(failedMatch![1], '2');
    assert.equal(result[0].details.includes('os_verified'), false);
  });

  test('supports pi_missing_before=0/0 on boot reconcile when ledger was cleared before restore', async () => {
    const bootReconcileEvent = {
      timestampMs: 1729000000000,
      event: 'reconcile',
      details: 'scheduled=70, cancelled=0, retained=0, failed=0, pi_missing_before=0/0, total=70',
    };

    setAthanPluginBridgeForTesting({
      getNativeEventLog: async () => ({
        events: [bootReconcileEvent],
        total: 1,
      }),
    } as any);

    const result = await getNativeEventLog(10);
    const piMatch = result[0].details.match(/pi_missing_before=([^, ]+)/);
    assert.ok(piMatch);
    assert.equal(piMatch![1], '0/0');
  });

  test('supports new native event types: alarm_cancel, package_replaced, schedule_failed', async () => {
    const events = [
      {
        timestampMs: 1729000000000,
        event: 'alarm_cancel',
        details: 'requestCode=5012, reason=cancel_by_requestCode',
      },
      {
        timestampMs: 1729000001000,
        event: 'alarm_cancel',
        details: 'count=10, reason=reconcile_obsolete',
      },
      {
        timestampMs: 1729000002000,
        event: 'package_replaced',
        details: 'action=android.intent.action.MY_PACKAGE_REPLACED',
      },
      {
        timestampMs: 1729000003000,
        event: 'schedule_failed',
        details: 'requestCode=5013, prayerKey=fajr, timeMs=1729000000000',
        error: 'SecurityException: Caller not allowed to schedule exact alarms',
      },
    ];

    setAthanPluginBridgeForTesting({
      getNativeEventLog: async () => ({
        events,
        total: events.length,
      }),
    } as any);

    const result = await getNativeEventLog(10);
    assert.equal(result.length, 4);
    assert.equal(result[0].event, 'alarm_cancel');
    assert.ok(result[0].details.includes('requestCode=5012'));
    assert.equal(result[1].event, 'alarm_cancel');
    assert.ok(result[1].details.includes('count=10'));
    assert.equal(result[2].event, 'package_replaced');
    assert.ok(result[2].details.includes('MY_PACKAGE_REPLACED'));
    assert.equal(result[3].event, 'schedule_failed');
    assert.ok(result[3].error?.includes('SecurityException'));
  });

  test('reconcileNativeAthanAlarms includes failedCount, failedSample, and pi_missing_before (no os_verified) on web fallback', async () => {
    const mockAlarms = [
      { prayerKey: 'Fajr', prayerName: 'الفجر', timeMs: Date.now() + 10000 },
      { prayerKey: 'Dhuhr', prayerName: 'الظهر', timeMs: Date.now() + 20000 },
    ];
    const res = await reconcileNativeAthanAlarms({ times: mockAlarms as any });
    assert.ok(res !== null);
    assert.equal(res?.pi_missing_before, '0/0');
    assert.equal(res?.failedCount, 0);
    assert.deepEqual(res?.failedSample, []);
    assert.equal('os_verified' in (res || {}), false);
  });

  test('AthanAlarm.scheduleAthanAlarms web fallback exposes failedCount and failedSample', async () => {
    const mockAlarms = [
      { prayerKey: 'Fajr', prayerName: 'الفجر', timeMs: Date.now() + 10000 },
    ];
    const res = await AthanAlarm.scheduleAthanAlarms({ times: mockAlarms as any });
    assert.equal(res.failedCount, 0);
    assert.deepEqual(res.failedSample, []);
  });

  test('reconcileNativeAthanAlarms surfaces failedCount, failedSample (max 5), and pi_missing_before from native bridge', async () => {
    const sample = [
      { requestCode: 4100, errorType: 'IllegalStateException' },
      { requestCode: 4101, errorType: 'IllegalStateException' },
      { requestCode: 4102, errorType: 'IllegalStateException' },
      { requestCode: 4103, errorType: 'IllegalStateException' },
      { requestCode: 4104, errorType: 'SecurityException' },
    ];
    setAthanPluginBridgeForTesting({
      reconcileAthanAlarms: async () => ({
        scheduledCount: 65,
        addedCount: 5,
        removedCount: 0,
        retainedCount: 60,
        failedCount: 7,
        failedSample: sample,
        pi_missing_before: '2/62',
        exactAlarmPermissionMissing: false,
      }),
    } as any);

    const res = await reconcileNativeAthanAlarms({ times: [] });
    assert.ok(res !== null);
    assert.equal(res?.failedCount, 7);
    assert.equal(res?.failedSample?.length, 5);
    assert.deepEqual(res?.failedSample?.[0], { requestCode: 4100, errorType: 'IllegalStateException' });
    assert.equal(res?.pi_missing_before, '2/62');
  });

  test('getAlarmDiagnostics web fallback & bridge include lastReconcileFailedCount, lastReconcileFailedSample, and lastReconcileAtMs', async () => {
    const webDiag = await AthanAlarm.getAlarmDiagnostics!();
    assert.equal(webDiag.lastReconcileFailedCount, 0);
    assert.deepEqual(webDiag.lastReconcileFailedSample, []);
    assert.equal(webDiag.lastReconcileAtMs, 0);

    setAthanPluginBridgeForTesting({
      getAlarmDiagnostics: async () => ({
        savedAlarms: [],
        nextAlarmClockMs: 0,
        fireEvents: [],
        isIgnoringBatteryOptimizations: true,
        canScheduleExactAlarms: true,
        standbyBucket: 10,
        nativeEvents: [],
        lastReconcileFailedCount: 3,
        lastReconcileFailedSample: [
          { requestCode: 9001, errorType: 'IllegalStateException' },
        ],
        lastReconcileAtMs: 1735689600000,
      }),
    } as any);

    const bridgeDiag = await getAlarmDiagnostics();
    assert.ok(bridgeDiag !== null);
    assert.equal(bridgeDiag?.lastReconcileFailedCount, 3);
    assert.deepEqual(bridgeDiag?.lastReconcileFailedSample, [
      { requestCode: 9001, errorType: 'IllegalStateException' },
    ]);
    assert.equal(bridgeDiag?.lastReconcileAtMs, 1735689600000);
  });

  test('getRingCoordinatorEnabled and setRingCoordinatorEnabled return false on web without throwing and delegate when bridge is set', async () => {
    setAthanPluginBridgeForTesting(null);

    assert.equal(await getRingCoordinatorEnabled(), false);
    assert.equal(await setRingCoordinatorEnabled(true), false);

    const webGet = await AthanAlarm.getRingCoordinatorEnabled!();
    const webSet = await AthanAlarm.setRingCoordinatorEnabled!({ enabled: true });
    assert.equal(webGet.enabled, false);
    assert.equal(webSet.enabled, false);

    let flagState = false;
    setAthanPluginBridgeForTesting({
      getRingCoordinatorEnabled: async () => ({ enabled: flagState }),
      setRingCoordinatorEnabled: async ({ enabled }) => {
        flagState = enabled;
        return { enabled: flagState };
      },
    });

    assert.equal(await getRingCoordinatorEnabled(), false);
    assert.equal(await setRingCoordinatorEnabled(true), true);
    assert.equal(await getRingCoordinatorEnabled(), true);
    assert.equal(await setRingCoordinatorEnabled(false), false);
  });
});

describe('Commit 5a-1: RingCoordinator TS time-shift bypass behind flag', () => {
  const futureDate = new Date(Date.now() + 86400000 * 3);
  while (futureDate.getDay() === 5) futureDate.setDate(futureDate.getDate() + 1);
  futureDate.setHours(0, 0, 0, 0);

  const entry: DailyPrayerTimesEntry = {
    date: futureDate,
    timesMap: {
      fajr: '05:00',
      dhuhr: '12:00',
      asr: '15:30',
      maghrib: '18:00',
      isha: '19:30',
    },
  };

  const khushuSettings = {
    autoWithIqama: true,
    defaultDurationMinutes: 15,
    iqamaOffsets: { fajr: 15, dhuhr: 15, asr: 15, maghrib: 15, isha: 15, friday: 25 },
    prayerDurations: { fajr: 15, dhuhr: 15, asr: 15, maghrib: 15, isha: 15, friday: 45 },
    preferredMode: 'silent' as const,
    enableGentleHapticPulse: true,
    enableDistractionShield: true,
    enableEmergencyCallBypass: true,
    enablePostPrayerAthkar: true,
    enableFridaySpecial: true,
  };

  const baseParams: NativeAlarmCalcParams = {
    khushuAutoWithIqama: true,
    khushuSettings,
    customAlarms: [
      {
        id: 'after_dhuhr_inside_khushu',
        title: 'Post Dhuhr Reminder',
        enabled: true,
        type: 'prayer_relative',
        relation: 'after',
        prayers: ['Dhuhr'],
        offsetMinutes: 20, // 12:20 -> inside Dhuhr khushu window [12:15, 12:30)
        days: [0, 1, 2, 3, 4, 5, 6],
        soundType: 'reminder',
      },
      {
        id: 'fixed_at_dhuhr_minute',
        title: 'Lunch Collision',
        enabled: true,
        type: 'fixed',
        time: '12:00', // same minute as Dhuhr athan (12:00)
        days: [0, 1, 2, 3, 4, 5, 6],
        soundType: 'beep',
      },
    ],
  };

  afterEach(() => {
    setAthanPluginBridgeForTesting(null);
  });

  test('when ringCoordinatorEnabled is false or omitted, output and shift logs are 100% identical', () => {
    const captureLogs = (fn: () => ReturnType<typeof buildNativePrayerTimeAlarms>) => {
      const logs: string[] = [];
      const origLog = console.log;
      console.log = (...args: any[]) => {
        logs.push(args.map(String).join(' '));
      };
      try {
        return { alarms: fn(), logs };
      } finally {
        console.log = origLog;
      }
    };

    const withOmitted = captureLogs(() => buildNativePrayerTimeAlarms([entry], undefined, baseParams));
    const withFalse = captureLogs(() =>
      buildNativePrayerTimeAlarms([entry], undefined, { ...baseParams, ringCoordinatorEnabled: false })
    );

    assert.deepEqual(withFalse.alarms, withOmitted.alarms, 'ringCoordinatorEnabled=false must match omitted flag identically');
    assert.deepEqual(withFalse.logs, withOmitted.logs, 'console.log output must match identically when flag is false');
    assert.ok(withFalse.logs.some(l => l.includes('reason=khushu_window_collision')));
    assert.ok(withFalse.logs.some(l => l.includes('reason=same_minute_priority')));

    const dhuhrAthan = withFalse.alarms.find(a => a.prayerKey === 'Dhuhr' && a.alarmType === 'athan')!;
    const afterDhuhr = withFalse.alarms.find(a => a.prayerKey.includes('after_dhuhr_inside_khushu'))!;
    const sameMinCustom = withFalse.alarms.find(a => a.prayerKey.includes('fixed_at_dhuhr_minute'))!;

    assert.equal(afterDhuhr.timeMs, dhuhrAthan.timeMs + 30 * 60000, 'Classic mode shifts custom post-prayer alarm to khushu end (+30m)');
    assert.equal(sameMinCustom.timeMs, dhuhrAthan.timeMs + 60000, 'Classic mode shifts same-minute custom alarm by +1m');
  });

  test('when ringCoordinatorEnabled is true, skips both khushu_window_collision and same_minute_priority shifts', () => {
    const logs: string[] = [];
    const origLog = console.log;
    console.log = (...args: any[]) => {
      logs.push(args.map(String).join(' '));
    };
    let alarms: ReturnType<typeof buildNativePrayerTimeAlarms>;
    try {
      alarms = buildNativePrayerTimeAlarms([entry], undefined, {
        ...baseParams,
        ringCoordinatorEnabled: true,
      });
    } finally {
      console.log = origLog;
    }

    assert.equal(logs.some(l => l.includes('khushu_window_collision')), false, 'Must not log khushu_window_collision when flag is true');
    assert.equal(logs.some(l => l.includes('same_minute_priority')), false, 'Must not log same_minute_priority when flag is true');

    const dhuhrAthan = alarms.find(a => a.prayerKey === 'Dhuhr' && a.alarmType === 'athan')!;
    const afterDhuhr = alarms.find(a => a.prayerKey.includes('after_dhuhr_inside_khushu'))!;
    const sameMinCustom = alarms.find(a => a.prayerKey.includes('fixed_at_dhuhr_minute'))!;

    assert.equal(afterDhuhr.timeMs, dhuhrAthan.timeMs + 20 * 60000, 'Post-prayer alarm keeps exact +20m offset without Khushu window shift');
    assert.equal(sameMinCustom.timeMs, dhuhrAthan.timeMs, 'Same-minute custom alarm keeps exact 12:00 timestamp without +1m shift');
  });

  test('scheduleNativeAthanAlarms reads getRingCoordinatorEnabled once and fail-safes to false on web or error', async () => {
    // 1) Bridge returns enabled=true -> read once, unshifted times scheduled
    let getFlagCalls = 0;
    setAthanPluginBridgeForTesting({
      getRingCoordinatorEnabled: async () => {
        getFlagCalls++;
        return { enabled: true };
      },
    });

    await scheduleNativeAthanAlarms([entry], undefined, baseParams);
    assert.equal(getFlagCalls, 1, 'getRingCoordinatorEnabled must be read once per scheduleNativeAthanAlarms call');

    let scheduled = (getLastScheduledOptions()?.times || []) as any[];
    let dhuhrAthan = scheduled.find(a => a.prayerKey === 'Dhuhr' && a.alarmType === 'athan');
    let afterDhuhr = scheduled.find(a => a.prayerKey.includes('after_dhuhr_inside_khushu'));
    let sameMinCustom = scheduled.find(a => a.prayerKey.includes('fixed_at_dhuhr_minute'));
    assert.equal(afterDhuhr.timeMs, dhuhrAthan.timeMs + 20 * 60000);
    assert.equal(sameMinCustom.timeMs, dhuhrAthan.timeMs);

    // 2) Bridge throws -> fail-safe to false (shifts still applied)
    setAthanPluginBridgeForTesting({
      getRingCoordinatorEnabled: async () => {
        throw new Error('bridge failure');
      },
    });
    await scheduleNativeAthanAlarms([entry], undefined, baseParams);
    scheduled = (getLastScheduledOptions()?.times || []) as any[];
    dhuhrAthan = scheduled.find(a => a.prayerKey === 'Dhuhr' && a.alarmType === 'athan');
    afterDhuhr = scheduled.find(a => a.prayerKey.includes('after_dhuhr_inside_khushu'));
    sameMinCustom = scheduled.find(a => a.prayerKey.includes('fixed_at_dhuhr_minute'));
    assert.equal(afterDhuhr.timeMs, dhuhrAthan.timeMs + 30 * 60000);
    assert.equal(sameMinCustom.timeMs, dhuhrAthan.timeMs + 60000);

    // 3) Web fallback (no bridge) -> fail-safe to false (shifts still applied)
    setAthanPluginBridgeForTesting(null);
    await scheduleNativeAthanAlarms([entry], undefined, baseParams);
    scheduled = (getLastScheduledOptions()?.times || []) as any[];
    dhuhrAthan = scheduled.find(a => a.prayerKey === 'Dhuhr' && a.alarmType === 'athan');
    afterDhuhr = scheduled.find(a => a.prayerKey.includes('after_dhuhr_inside_khushu'));
    sameMinCustom = scheduled.find(a => a.prayerKey.includes('fixed_at_dhuhr_minute'));
    assert.equal(afterDhuhr.timeMs, dhuhrAthan.timeMs + 30 * 60000);
    assert.equal(sameMinCustom.timeMs, dhuhrAthan.timeMs + 60000);
  });
});

describe('Commit 4b-1: listOrder propagation on custom PrayerTimeAlarm', () => {
  const futureDate = new Date(Date.now() + 86400000 * 4);
  futureDate.setHours(0, 0, 0, 0);

  const entry: DailyPrayerTimesEntry = {
    date: futureDate,
    timesMap: {
      fajr: '05:00',
      dhuhr: '12:00',
      asr: '15:30',
      maghrib: '18:00',
      isha: '19:30',
    },
  };

  afterEach(() => {
    setAthanPluginBridgeForTesting(null);
  });

  test('sets listOrder from customAlarms array index for fixed and prayer_relative alarms in both flag states', () => {
    const customAlarms: any[] = [
      {
        id: 'first_fixed',
        title: 'First Fixed',
        enabled: true,
        type: 'fixed',
        time: '14:00',
        days: [0, 1, 2, 3, 4, 5, 6],
        soundType: 'takbeer',
      },
      {
        id: 'middle_disabled',
        title: 'Disabled Middle',
        enabled: false,
        type: 'fixed',
        time: '14:00',
        days: [0, 1, 2, 3, 4, 5, 6],
        soundType: 'duaa',
      },
      {
        id: 'third_relative',
        title: 'Third Relative',
        enabled: true,
        type: 'prayer_relative',
        relation: 'after',
        prayers: ['Asr'],
        offsetMinutes: 10,
        days: [0, 1, 2, 3, 4, 5, 6],
        soundType: 'reminder',
      },
    ];

    for (const flagState of [false, true]) {
      const alarms = buildNativePrayerTimeAlarms([entry], undefined, {
        customAlarms,
        ringCoordinatorEnabled: flagState,
      });

      const first = alarms.find(a => a.prayerKey.includes('first_fixed'))!;
      const third = alarms.find(a => a.prayerKey.includes('third_relative'))!;
      const asrAthan = alarms.find(a => a.prayerKey === 'Asr' && a.alarmType === 'athan')!;

      assert.equal(first.listOrder, 0, `flag=${flagState}: first_fixed must carry listOrder=0`);
      assert.equal(third.listOrder, 2, `flag=${flagState}: third_relative must preserve original array index listOrder=2`);
      assert.equal(asrAthan.listOrder, undefined, `flag=${flagState}: athan alarms do not set listOrder`);
    }
  });

  test('scheduleNativeAthanAlarms forwards listOrder in times payload', async () => {
    setAthanPluginBridgeForTesting({
      getRingCoordinatorEnabled: async () => ({ enabled: false }),
    });

    await scheduleNativeAthanAlarms([entry], undefined, {
      customAlarms: [
        {
          id: 'c_zero',
          title: 'Zero',
          enabled: true,
          type: 'fixed',
          time: '10:00',
          days: [0, 1, 2, 3, 4, 5, 6],
          soundType: 'duaa',
        },
        {
          id: 'c_one',
          title: 'One',
          enabled: true,
          type: 'fixed',
          time: '10:00',
          days: [0, 1, 2, 3, 4, 5, 6],
          soundType: 'beep',
        },
      ],
    });

    const scheduled = (getLastScheduledOptions()?.times || []) as any[];
    const zero = scheduled.find(a => a.prayerKey.includes('c_zero'));
    const one = scheduled.find(a => a.prayerKey.includes('c_one'));
    assert.equal(zero.listOrder, 0);
    assert.equal(one.listOrder, 1);
  });
});

describe('stopNativeCustomAlarm bridge guard', () => {
  let origIsNative: () => boolean;

  beforeEach(() => {
    origIsNative = Capacitor.isNativePlatform;
  });

  afterEach(() => {
    (Capacitor as any).isNativePlatform = origIsNative;
    setAthanPluginBridgeForTesting(null);
  });

  test('Native + flag ON: calls plugin.stopCustomAlarm with exact alarmId and snoozeOf', async () => {
    (Capacitor as any).isNativePlatform = () => true;
    const calls: Array<{ alarmId: string; snoozeOf?: string }> = [];
    let stopAthanCalls = 0;

    setAthanPluginBridgeForTesting({
      getRingCoordinatorEnabled: async () => ({ enabled: true }),
      stopAthan: async () => {
        stopAthanCalls += 1;
        return { stopped: true };
      },
      stopCustomAlarm: async (opts) => {
        calls.push(opts);
        return { stopped: true };
      },
    });

    const ok = await stopNativeCustomAlarm({ alarmId: 'c_1', snoozeOf: 'orig_1' });
    assert.equal(ok, true);
    assert.equal(stopAthanCalls, 0);
    assert.deepEqual(calls, [{ alarmId: 'c_1', snoozeOf: 'orig_1' }]);
  });

  test('Native + flag OFF or web: does not call plugin.stopCustomAlarm', async () => {
    let calls = 0;
    setAthanPluginBridgeForTesting({
      getRingCoordinatorEnabled: async () => ({ enabled: false }),
      stopCustomAlarm: async () => {
        calls += 1;
        return { stopped: true };
      },
    });

    (Capacitor as any).isNativePlatform = () => true;
    assert.equal(await stopNativeCustomAlarm({ alarmId: 'c_1' }), true);
    assert.equal(calls, 0);

    (Capacitor as any).isNativePlatform = () => false;
    setAthanPluginBridgeForTesting({
      getRingCoordinatorEnabled: async () => ({ enabled: true }),
      stopCustomAlarm: async () => {
        calls += 1;
        return { stopped: true };
      },
    });
    assert.equal(await stopNativeCustomAlarm({ alarmId: 'c_1' }), true);
    assert.equal(calls, 0);
  });
});
