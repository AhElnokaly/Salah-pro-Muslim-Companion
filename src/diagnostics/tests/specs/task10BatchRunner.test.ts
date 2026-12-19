/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { AlarmConfig } from '../../../types';
import { DIAG_RUN_STATE_KEY, DiagRunner } from '../diagRunner';
import { DiagRunState } from '../diagTypes';
import {
  loadTask10LatestResult,
  TASK10_LATEST_RESULT_STORAGE_KEY,
  Task10ShortResultRecord,
} from './task10DiagHelpers';
import {
  checkBatchPrayerProximityGuard,
  clearTask10BatchResults,
  estimateBatchPlan,
  formatTask10BatchSummary,
  loadTask10BatchResults,
  runTask10Batch,
  saveTask10BatchResults,
  TASK10_BATCH_ORDER,
  TASK10_BATCH_RESULTS_STORAGE_KEY,
} from './task10BatchRunner';
import { TEST_G_ID } from './testG_customAlarmCoordinator';
import { TEST_I_ID } from './testI_customAlarmBehindAthan';
import { TEST_J_ID } from './testJ_sameMinuteListOrder';
import { TEST_K_ID } from './testK_customAlarmAutoKhushu';

class MockStorage implements Storage {
  private store = new Map<string, string>();
  get length(): number {
    return this.store.size;
  }
  clear(): void {
    this.store.clear();
  }
  getItem(key: string): string | null {
    return this.store.has(key) ? this.store.get(key)! : null;
  }
  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }
  removeItem(key: string): void {
    this.store.delete(key);
  }
  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
}

if (typeof (globalThis as any).localStorage === 'undefined') {
  (globalThis as any).localStorage = new MockStorage();
}

const FIXED_NOW = new Date(2026, 11, 18, 14, 0, 0).getTime();
const FAR_ATHAN_TIMES = [{ name: 'Asr', timeMs: FIXED_NOW + 4 * 60 * 60_000 }];

describe('Task 10 batch plan & full-window prayer proximity guard', () => {
  test('estimateBatchPlan orders canonically, sums times, and separates app-open vs lockable tests', () => {
    const plan = estimateBatchPlan([TEST_K_ID, TEST_G_ID, TEST_K_ID, 'unknown-id', TEST_J_ID, TEST_I_ID]);

    assert.deepEqual(plan.orderedIds, [TEST_G_ID, TEST_I_ID, TEST_J_ID, TEST_K_ID]);
    assert.equal(plan.totalEstimatedMinutes, 16);
    assert.equal(plan.totalGuardMinutes, 23);
    assert.deepEqual(plan.requiresAppOpenIds, [TEST_I_ID, TEST_K_ID]);
    assert.deepEqual(plan.canLockIds, [TEST_G_ID, TEST_J_ID]);
    assert.ok(plan.appOpenWarning && plan.appOpenWarning.includes('I، K'));
    assert.ok(plan.appOpenWarning && plan.appOpenWarning.includes('G، J'));
  });

  test('estimateBatchPlan reports lockable-only message when only G and J are selected', () => {
    const plan = estimateBatchPlan([TEST_J_ID, TEST_G_ID]);
    assert.deepEqual(plan.orderedIds, [TEST_G_ID, TEST_J_ID]);
    assert.equal(plan.totalEstimatedMinutes, 7);
    assert.equal(plan.totalGuardMinutes, 10);
    assert.deepEqual(plan.requiresAppOpenIds, []);
    assert.deepEqual(plan.canLockIds, [TEST_G_ID, TEST_J_ID]);
    assert.ok(plan.appOpenWarning && plan.appOpenWarning.includes('قفل الهاتف'));
  });

  test('checkBatchPrayerProximityGuard rejects empty selection', () => {
    const check = checkBatchPrayerProximityGuard({
      selectedTestIds: [],
      athanTimes: FAR_ATHAN_TIMES,
      now: FIXED_NOW,
    });
    assert.equal(check.allowed, false);
    assert.ok(check.reason && check.reason.length > 0);
  });

  test('checkBatchPrayerProximityGuard blocks prayer inside full batch window even when outside test 1 window', () => {
    // Full batch guard = 23m + 30m margin = 53m. Single G guard = 5m + 30m = 35m.
    // A prayer at +50m passes G alone, but MUST block the full batch.
    const athanTimes = [{ name: 'Asr', timeMs: FIXED_NOW + 50 * 60_000 }];

    const singleG = checkBatchPrayerProximityGuard({
      selectedTestIds: [TEST_G_ID],
      athanTimes,
      now: FIXED_NOW,
    });
    assert.equal(singleG.allowed, true);

    const fullBatch = checkBatchPrayerProximityGuard({
      selectedTestIds: [...TASK10_BATCH_ORDER],
      athanTimes,
      now: FIXED_NOW,
    });
    assert.equal(fullBatch.allowed, false);
    assert.equal(fullBatch.conflictingEvent?.name, 'Asr');
  });

  test('checkBatchPrayerProximityGuard blocks enabled real custom alarm near end of batch window', () => {
    const customAlarms: AlarmConfig[] = [
      {
        id: 'real_alarm_1',
        title: 'Real Reminder',
        time: '14:50',
        enabled: true,
        days: [],
        soundType: 'beep',
      },
      {
        id: '__diag_ignored',
        title: 'Diag Alarm',
        time: '14:05',
        enabled: true,
        days: [],
        soundType: 'beep',
      },
    ];

    const check = checkBatchPrayerProximityGuard({
      selectedTestIds: [...TASK10_BATCH_ORDER],
      athanTimes: FAR_ATHAN_TIMES,
      customAlarms,
      now: FIXED_NOW,
    });
    assert.equal(check.allowed, false);
    assert.equal(check.conflictingEvent?.name, 'Real Reminder');
  });

  test('checkBatchPrayerProximityGuard allows batch when all real events are outside full window', () => {
    const check = checkBatchPrayerProximityGuard({
      selectedTestIds: [...TASK10_BATCH_ORDER],
      athanTimes: [{ name: 'Asr', timeMs: FIXED_NOW + 60 * 60_000 }],
      customAlarms: [
        {
          id: 'disabled_alarm',
          title: 'Disabled',
          time: '14:20',
          enabled: false,
          days: [],
          soundType: 'beep',
        },
      ],
      now: FIXED_NOW,
    });
    assert.equal(check.allowed, true);
  });
});

describe('Task 10 batch sequential execution & isolation', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('blocks execution without starting any test when full-window guard fails', async () => {
    let calls = 0;
    const outcome = await runTask10Batch({
      selectedTestIds: [...TASK10_BATCH_ORDER],
      athanTimes: [{ name: 'Dhuhr', timeMs: FIXED_NOW + 45 * 60_000 }],
      now: () => FIXED_NOW,
      runSingleTest: async (id) => {
        calls += 1;
        return { testId: id, verdict: 'PASS', evidenceLines: ['ok'], timestampMs: FIXED_NOW };
      },
      resetOrRestore: async () => {},
    });

    assert.equal(outcome.started, false);
    assert.equal(calls, 0);
    assert.equal(outcome.results.length, 0);
    assert.ok(outcome.blockedReason);
  });

  test('runs strictly sequentially, restores every test, and continues past FAIL, INCONCLUSIVE, and thrown errors', async () => {
    const trace: string[] = [];
    let activeCount = 0;
    let maxConcurrent = 0;
    const restoredIds: string[] = [];
    let savedSnapshots = 0;

    // Seed an existing single latest result to verify batch never deletes it
    localStorage.setItem(
      TASK10_LATEST_RESULT_STORAGE_KEY,
      JSON.stringify({
        testId: TEST_G_ID,
        verdict: 'PASS',
        evidenceLines: ['prior_saved'],
        timestampMs: FIXED_NOW - 10_000,
      })
    );

    const outcome = await runTask10Batch({
      selectedTestIds: [TEST_K_ID, TEST_G_ID, TEST_J_ID, TEST_I_ID],
      athanTimes: FAR_ATHAN_TIMES,
      now: () => FIXED_NOW,
      runSingleTest: async (id) => {
        activeCount += 1;
        maxConcurrent = Math.max(maxConcurrent, activeCount);
        trace.push(`start:${id}`);
        await new Promise((r) => setTimeout(r, 5));
        trace.push(`end:${id}`);
        activeCount -= 1;

        if (id === TEST_G_ID) {
          return { testId: id, verdict: 'FAIL', evidenceLines: ['fail_line'], timestampMs: FIXED_NOW + 1 };
        }
        if (id === TEST_I_ID) {
          throw new Error('simulated_crash_in_I');
        }
        if (id === TEST_J_ID) {
          return { testId: id, verdict: 'INCONCLUSIVE', evidenceLines: ['missing_term'], timestampMs: FIXED_NOW + 3 };
        }
        return { testId: id, verdict: 'PASS', evidenceLines: ['k_ok'], timestampMs: FIXED_NOW + 4 };
      },
      resetOrRestore: async (id) => {
        trace.push(`restore:${id}`);
        restoredIds.push(id);
        if (id === TEST_J_ID) {
          throw new Error('restore_hiccup');
        }
      },
      saveBatchResults: (records) => {
        savedSnapshots += 1;
        saveTask10BatchResults(records);
      },
    });

    assert.equal(outcome.started, true);
    assert.equal(outcome.cancelled, false);
    assert.equal(maxConcurrent, 1);
    assert.deepEqual(restoredIds, [TEST_G_ID, TEST_I_ID, TEST_J_ID, TEST_K_ID]);
    assert.deepEqual(trace, [
      `start:${TEST_G_ID}`,
      `end:${TEST_G_ID}`,
      `restore:${TEST_G_ID}`,
      `start:${TEST_I_ID}`,
      `end:${TEST_I_ID}`,
      `restore:${TEST_I_ID}`,
      `start:${TEST_J_ID}`,
      `end:${TEST_J_ID}`,
      `restore:${TEST_J_ID}`,
      `start:${TEST_K_ID}`,
      `end:${TEST_K_ID}`,
      `restore:${TEST_K_ID}`,
    ]);
    assert.equal(savedSnapshots, 4);
    assert.deepEqual(
      outcome.results.map((r) => [r.testId, r.verdict]),
      [
        [TEST_G_ID, 'FAIL'],
        [TEST_I_ID, 'INCONCLUSIVE'],
        [TEST_J_ID, 'INCONCLUSIVE'],
        [TEST_K_ID, 'PASS'],
      ]
    );
    assert.match(outcome.results[1].evidenceLines[0], /simulated_crash_in_I/);

    const persistedBatch = loadTask10BatchResults();
    assert.equal(persistedBatch.length, 4);
    assert.equal(loadTask10LatestResult()?.evidenceLines[0], 'prior_saved');
    clearTask10BatchResults();
    assert.equal(loadTask10BatchResults().length, 0);
  });

  test('stops between tests when shouldCancel returns true', async () => {
    let ran = 0;
    const outcome = await runTask10Batch({
      selectedTestIds: [...TASK10_BATCH_ORDER],
      athanTimes: FAR_ATHAN_TIMES,
      now: () => FIXED_NOW,
      shouldCancel: () => ran >= 2,
      runSingleTest: async (id) => {
        ran += 1;
        return { testId: id, verdict: 'PASS', evidenceLines: ['ok'], timestampMs: FIXED_NOW + ran };
      },
      resetOrRestore: async () => {},
    });

    assert.equal(outcome.started, true);
    assert.equal(outcome.cancelled, true);
    assert.equal(outcome.results.length, 2);
    assert.deepEqual(outcome.results.map((r) => r.testId), [TEST_G_ID, TEST_I_ID]);
  });
});

describe('formatTask10BatchSummary & DiagRunner.resetState preservation', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('formatTask10BatchSummary formats tally header and one short summary block per test', () => {
    assert.equal(formatTask10BatchSummary([]), 'batch_total: 0');

    const records: Task10ShortResultRecord[] = [
      {
        testId: TEST_G_ID,
        verdict: 'PASS',
        evidenceLines: ['coord=1', 'js=0', 'extra=2', 'ignored=3'],
        timestampMs: FIXED_NOW,
      },
      {
        testId: TEST_I_ID,
        verdict: 'FAIL',
        evidenceLines: ['gap_ms=0'],
        timestampMs: FIXED_NOW + 60_000,
      },
      {
        testId: TEST_J_ID,
        verdict: 'INCONCLUSIVE',
        evidenceLines: ['order1=no_complete'],
        timestampMs: FIXED_NOW + 120_000,
      },
    ];

    const text = formatTask10BatchSummary(records);
    assert.match(text, /^batch_total: 3 \| PASS: 1 \| FAIL: 1 \| INCONCLUSIVE: 1/);
    const blocks = text.split('\n---\n');
    assert.equal(blocks.length, 3);
    assert.match(blocks[0], /testId: task10-g-custom-coordinator/);
    assert.match(blocks[0], /verdict: PASS/);
    assert.match(blocks[0], /timestamp:/);
    assert.match(blocks[0], /1\. coord=1/);
    assert.match(blocks[0], /3\. extra=2/);
    assert.doesNotMatch(blocks[0], /ignored=3/);
    assert.match(blocks[1], /testId: task10-i-behind-athan/);
    assert.match(blocks[1], /verdict: FAIL/);
    assert.match(blocks[2], /testId: task10-j-same-minute-order/);
    assert.match(blocks[2], /verdict: INCONCLUSIVE/);
  });

  test('DiagRunner.resetState clears diag_run_state without deleting saved latest or batch results', async () => {
    const runner = new DiagRunner();
    let restoreCalls = 0;
    const origCompareAndRestore = runner.compareAndRestore.bind(runner);
    runner.compareAndRestore = async (st: DiagRunState) => {
      restoreCalls += 1;
      return origCompareAndRestore(st);
    };

    const latestRecord: Task10ShortResultRecord = {
      testId: TEST_G_ID,
      verdict: 'PASS',
      evidenceLines: ['keep_me'],
      timestampMs: FIXED_NOW,
    };
    localStorage.setItem(TASK10_LATEST_RESULT_STORAGE_KEY, JSON.stringify(latestRecord));
    localStorage.setItem(TASK10_BATCH_RESULTS_STORAGE_KEY, JSON.stringify([latestRecord]));

    const reportedDoneState: DiagRunState = {
      runId: 'run_done',
      testId: TEST_G_ID,
      startedAt: FIXED_NOW,
      phase: 'reported',
      snapshot: {},
      createdAlarmIds: [],
      cacheCleanupPending: [],
      cleanup: 'done',
      conflicts: [],
      userResponses: {},
    };
    runner.saveState(reportedDoneState);

    await runner.resetState();

    assert.equal(restoreCalls, 0);
    assert.equal(localStorage.getItem(DIAG_RUN_STATE_KEY), null);
    assert.equal(loadTask10LatestResult()?.evidenceLines[0], 'keep_me');
    assert.equal(loadTask10BatchResults().length, 1);

    // When cleanup is NOT done, resetState must still invoke compareAndRestore
    const incompleteState: DiagRunState = {
      ...reportedDoneState,
      runId: 'run_incomplete',
      cleanup: 'failed',
    };
    runner.saveState(incompleteState);
    await runner.resetState();

    assert.equal(restoreCalls, 1);
    assert.equal(localStorage.getItem(DIAG_RUN_STATE_KEY), null);
  });
});
