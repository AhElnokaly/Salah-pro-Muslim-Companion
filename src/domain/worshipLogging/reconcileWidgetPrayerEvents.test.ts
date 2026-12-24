import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  reconcileWidgetPrayerEvents,
  resolveWidgetEventId,
  syncAndAckWidgetPrayerEvents,
  type WidgetPrayerSyncEvent,
} from './reconcileWidgetPrayerEvents';
import { logPrayerStatus } from './logPrayerStatus';
import type { PrayerStatusLogState } from './types';
import { StorageFacade } from '../storage/StorageFacade';
import {
  formatDateKeyInTimeZone,
  resolvePrayerTargetDateKey,
} from '../../utils/prayerDayBoundary';

function emptyState(): PrayerStatusLogState {
  return {
    prayerLogs: {},
    pendingQadaPrayers: [],
  };
}

describe('reconcileWidgetPrayerEvents', () => {
  it('duplicate apply: applying the same eventId twice changes nothing', () => {
    const ev: WidgetPrayerSyncEvent = {
      eventId: 'evt-1',
      dateKey: '2026-12-24',
      prayerKey: 'Fajr',
      status: 'A',
      timestamp: 1_700_000_000_000,
    };

    const first = reconcileWidgetPrayerEvents(emptyState(), [ev], {
      todayStr: '2026-12-24',
    });
    assert.equal(first.changed, true);
    assert.equal(first.prayerLogsChanged, true);
    assert.deepEqual(first.ackIds, ['evt-1']);
    assert.equal(first.nextState.prayerLogs['2026-12-24'].Fajr.status, 'A');
    assert.equal(first.nextState.prayerLogs['2026-12-24'].Fajr.timestamp, 1_700_000_000_000);

    const second = reconcileWidgetPrayerEvents(first.nextState, [ev], {
      todayStr: '2026-12-24',
      appliedEventIds: first.nextAppliedEventIds,
    });
    assert.equal(second.changed, false);
    assert.equal(second.prayerLogsChanged, false);
    assert.equal(second.pendingQadaChanged, false);
    assert.equal(second.nextState, first.nextState);
    assert.deepEqual(second.ackIds, ['evt-1']);
  });

  it('app killed before ack: re-reading unacked event after save does not duplicate or overwrite later app changes', () => {
    const ev: WidgetPrayerSyncEvent = {
      eventId: 'evt-kill-before-ack',
      dateKey: '2026-12-24',
      prayerKey: 'Dhuhr',
      status: 'A',
      timestamp: 1_000,
    };

    // Pass 1: applied and saved locally, but process dies BEFORE ackWidgetPrayerLogs completes
    const pass1 = reconcileWidgetPrayerEvents(emptyState(), [ev], {
      todayStr: '2026-12-24',
    });
    assert.equal(pass1.nextState.prayerLogs['2026-12-24'].Dhuhr.status, 'A');

    // User subsequently changed Dhuhr in the app to 'B' (late/qada) at t=2000
    const afterAppEdit: PrayerStatusLogState = {
      prayerLogs: {
        '2026-12-24': {
          Dhuhr: { status: 'B', timestamp: 2_000 },
        },
      },
      pendingQadaPrayers: [],
    };

    // Pass 2: same unacked event arrives again after restart (with AND without appliedEventIds)
    const pass2WithIds = reconcileWidgetPrayerEvents(afterAppEdit, [ev], {
      todayStr: '2026-12-24',
      appliedEventIds: pass1.nextAppliedEventIds,
    });
    assert.equal(pass2WithIds.changed, false);
    assert.equal(pass2WithIds.nextState.prayerLogs['2026-12-24'].Dhuhr.status, 'B');
    assert.deepEqual(pass2WithIds.ackIds, ['evt-kill-before-ack']);

    const pass2WithoutIds = reconcileWidgetPrayerEvents(afterAppEdit, [ev], {
      todayStr: '2026-12-24',
    });
    assert.equal(pass2WithoutIds.changed, false);
    assert.equal(pass2WithoutIds.nextState.prayerLogs['2026-12-24'].Dhuhr.status, 'B');
    assert.deepEqual(pass2WithoutIds.ackIds, ['evt-kill-before-ack']);
  });

  it('existing B/D/E: widget mark never downgrades B, D, or E and keeps pendingQadaPrayers for D', () => {
    const initial: PrayerStatusLogState = {
      prayerLogs: {
        '2026-12-24': {
          Fajr: { status: 'B', timestamp: 100 },
          Dhuhr: { status: 'D', timestamp: 100 },
          Asr: { status: 'E', timestamp: 100 },
        },
      },
      pendingQadaPrayers: [
        {
          id: 'qada-dhuhr-1',
          date: '2026-12-24',
          hijriDate: '14 جمادى الآخرة 1448',
          prayerName: 'Dhuhr',
        },
      ],
    };

    const events: WidgetPrayerSyncEvent[] = [
      { eventId: 'm-fajr', dateKey: '2026-12-24', prayerKey: 'Fajr', status: 'A', timestamp: 500 },
      { eventId: 'm-dhuhr', dateKey: '2026-12-24', prayerKey: 'Dhuhr', status: 'A', timestamp: 501 },
      { eventId: 'm-asr', dateKey: '2026-12-24', prayerKey: 'Asr', status: 'A', timestamp: 502 },
    ];

    const res = reconcileWidgetPrayerEvents(initial, events, {
      todayStr: '2026-12-24',
      gender: 'female',
    });

    assert.equal(res.changed, false);
    assert.equal(res.nextState.prayerLogs['2026-12-24'].Fajr.status, 'B');
    assert.equal(res.nextState.prayerLogs['2026-12-24'].Dhuhr.status, 'D');
    assert.equal(res.nextState.prayerLogs['2026-12-24'].Asr.status, 'E');
    assert.equal(res.nextState.pendingQadaPrayers.length, 1);
    assert.deepEqual(res.ackIds, ['m-fajr', 'm-dhuhr', 'm-asr']);
  });

  it('clears orphaned pendingQadaPrayers entry via logPrayerStatus when widget marks a prayer A', () => {
    const initial: PrayerStatusLogState = {
      prayerLogs: {
        '2026-12-24': {
          Maghrib: { status: 'not_yet', timestamp: 100 },
        },
      },
      pendingQadaPrayers: [
        {
          id: 'qada-orphan',
          date: '2026-12-24',
          hijriDate: '14 جمادى الآخرة 1448',
          prayerName: 'Maghrib',
        },
      ],
    };

    const res = reconcileWidgetPrayerEvents(
      initial,
      [{ eventId: 'm-maghrib', dateKey: '2026-12-24', prayerKey: 'Maghrib', status: 'A', timestamp: 300 }],
      { todayStr: '2026-12-24' }
    );

    assert.equal(res.changed, true);
    assert.equal(res.prayerLogsChanged, true);
    assert.equal(res.pendingQadaChanged, true);
    assert.equal(res.nextState.prayerLogs['2026-12-24'].Maghrib.status, 'A');
    assert.equal(res.nextState.pendingQadaPrayers.length, 0);
  });

  it('mark then unmark: applies in timestamp order even when received out of order', () => {
    const events: WidgetPrayerSyncEvent[] = [
      // Unmark arrived earlier in array, but has newer timestamp
      { eventId: 'u-1', dateKey: '2026-12-24', prayerKey: 'Asr', status: 'not_yet', timestamp: 2_000 },
      { eventId: 'm-1', dateKey: '2026-12-24', prayerKey: 'Asr', status: 'A', timestamp: 1_000 },
    ];

    const res = reconcileWidgetPrayerEvents(emptyState(), events, {
      todayStr: '2026-12-24',
    });

    assert.equal(res.changed, true);
    assert.equal(res.nextState.prayerLogs['2026-12-24'].Asr.status, 'not_yet');
    assert.equal(res.nextState.prayerLogs['2026-12-24'].Asr.timestamp, 2_000);
    assert.deepEqual(res.ackIds, ['m-1', 'u-1']);
  });

  it('unmark does not erase a status set later in the app', () => {
    const initial: PrayerStatusLogState = {
      prayerLogs: {
        '2026-12-24': {
          Fajr: { status: 'A', timestamp: 5_000 },
        },
      },
      pendingQadaPrayers: [],
    };

    const res = reconcileWidgetPrayerEvents(
      initial,
      [{ eventId: 'old-unmark', dateKey: '2026-12-24', prayerKey: 'Fajr', status: 'not_yet', timestamp: 2_000 }],
      { todayStr: '2026-12-24' }
    );

    assert.equal(res.changed, false);
    assert.equal(res.nextState.prayerLogs['2026-12-24'].Fajr.status, 'A');
    assert.equal(res.nextState.prayerLogs['2026-12-24'].Fajr.timestamp, 5_000);
    assert.deepEqual(res.ackIds, ['old-unmark']);
  });

  it('legacy event without eventId is still applied and gets deterministic ack key', () => {
    const legacyEvent: WidgetPrayerSyncEvent = {
      dateKey: '2026-12-24',
      prayerKey: 'Isha',
      status: 'A',
      timestamp: 123456,
    };

    const res = reconcileWidgetPrayerEvents(emptyState(), [legacyEvent], {
      todayStr: '2026-12-24',
    });

    const expectedId = resolveWidgetEventId(legacyEvent);
    assert.equal(expectedId, 'legacy:2026-12-24:Isha:A:123456');
    assert.equal(res.changed, true);
    assert.equal(res.nextState.prayerLogs['2026-12-24'].Isha.status, 'A');
    assert.deepEqual(res.ackIds, [expectedId]);
  });

  it('Isha at 01:00 maps to yesterday dateKey in the given timezone and reconciles cleanly', () => {
    // 2026-12-24 01:00 in Africa/Cairo (UTC+2) === 2026-12-23T23:00:00Z
    const oneAmCairo = new Date('2026-12-23T23:00:00Z');
    const todayInCairo = formatDateKeyInTimeZone(oneAmCairo, 'Africa/Cairo');
    assert.equal(todayInCairo, '2026-12-24');

    const ishaTarget = resolvePrayerTargetDateKey('Isha', oneAmCairo, '05:18 ص', 'Africa/Cairo');
    assert.equal(ishaTarget, '2026-12-23');

    const fajrTarget = resolvePrayerTargetDateKey('Fajr', oneAmCairo, '05:18 ص', 'Africa/Cairo');
    assert.equal(fajrTarget, '2026-12-24');

    // After Fajr (06:00 Cairo === 04:00Z), Isha belongs to today
    const sixAmCairo = new Date('2026-12-24T04:00:00Z');
    assert.equal(
      resolvePrayerTargetDateKey('Isha', sixAmCairo, '05:18 ص', 'Africa/Cairo'),
      '2026-12-24'
    );

    const res = reconcileWidgetPrayerEvents(
      emptyState(),
      [
        {
          eventId: 'isha-01am',
          dateKey: ishaTarget,
          prayerKey: 'Isha',
          status: 'A',
          timestamp: oneAmCairo.getTime(),
        },
      ],
      { todayStr: todayInCairo }
    );

    assert.equal(res.changed, true);
    assert.equal(res.nextState.prayerLogs['2026-12-23']?.Isha?.status, 'A');
    assert.equal(res.nextState.prayerLogs['2026-12-24']?.Isha, undefined);
    assert.deepEqual(res.ackIds, ['isha-01am']);
  });

  it('failed save means no ack (when IndexedDB is unavailable and localStorage fails)', async () => {
    const prevLocalStorage = (globalThis as any).localStorage;
    const prevWindow = (globalThis as any).window;
    const ackedCalls: string[][] = [];
    const savedAppliedIds: string[][] = [];

    try {
      // Simulate db === null (no IndexedDB) and failing localStorage.setItem (quota exceeded)
      (globalThis as any).window = undefined;
      (globalThis as any).localStorage = {
        getItem: () => null,
        setItem: () => {
          throw new Error('QuotaExceededError');
        },
        removeItem: () => {},
        clear: () => {},
        key: () => null,
        length: 0,
      };

      const result = await syncAndAckWidgetPrayerEvents(
        emptyState(),
        [
          {
            eventId: 'evt-failed-save',
            dateKey: '2026-12-24',
            prayerKey: 'Fajr',
            status: 'A',
            timestamp: 1_000,
          },
        ],
        {
          todayStr: '2026-12-24',
          savePrayerLogs: (logs) => StorageFacade.savePrayerLogs(logs),
          saveQadaLedger: (ledger) => StorageFacade.saveQadaLedger(ledger),
          saveAppliedEventIds: (ids) => {
            savedAppliedIds.push(ids);
          },
          ackWidgetPrayerLogs: async (ids) => {
            ackedCalls.push(ids);
            return ids.length;
          },
        }
      );

      assert.equal(result.saveConfirmed, false);
      assert.equal(result.acked, false);
      assert.equal(ackedCalls.length, 0);
      assert.equal(savedAppliedIds.length, 0);
    } finally {
      (globalThis as any).localStorage = prevLocalStorage;
      (globalThis as any).window = prevWindow;
    }
  });

  it('mark in widget, change in app (no timestamp passed), unmark in widget keeps the app status', () => {
    const now = Date.now();
    const widgetMarkAt = now - 10_000;
    const widgetUnmarkAt = now - 5_000; // older than the app edit at `now`

    // 1. Mark in widget
    const afterWidgetMark = reconcileWidgetPrayerEvents(
      emptyState(),
      [
        {
          eventId: 'w-mark-1',
          dateKey: '2026-12-24',
          prayerKey: 'Dhuhr',
          status: 'A',
          timestamp: widgetMarkAt,
        },
      ],
      { todayStr: '2026-12-24' }
    );
    assert.equal(afterWidgetMark.nextState.prayerLogs['2026-12-24'].Dhuhr.status, 'A');

    // 2. Change in app via logPrayerStatus WITHOUT passing timestamp (matches all in-app callers)
    const appChange = logPrayerStatus(afterWidgetMark.nextState, '2026-12-24', {
      prayer: 'Dhuhr',
      status: 'A',
      todayStr: '2026-12-24',
    });
    assert.equal(appChange.ok, true);
    assert.equal(typeof appChange.state.prayerLogs['2026-12-24'].Dhuhr.timestamp, 'number');
    assert.ok((appChange.state.prayerLogs['2026-12-24'].Dhuhr.timestamp as number) >= now);

    // 3. Delayed older unmark from widget arrives
    const afterWidgetUnmark = reconcileWidgetPrayerEvents(
      appChange.state,
      [
        {
          eventId: 'w-unmark-1',
          dateKey: '2026-12-24',
          prayerKey: 'Dhuhr',
          status: 'not_yet',
          timestamp: widgetUnmarkAt,
        },
      ],
      {
        todayStr: '2026-12-24',
        appliedEventIds: afterWidgetMark.nextAppliedEventIds,
      }
    );

    assert.equal(afterWidgetUnmark.changed, false);
    assert.equal(afterWidgetUnmark.nextState.prayerLogs['2026-12-24'].Dhuhr.status, 'A');
    assert.deepEqual(afterWidgetUnmark.ackIds, ['w-unmark-1']);
  });
});
