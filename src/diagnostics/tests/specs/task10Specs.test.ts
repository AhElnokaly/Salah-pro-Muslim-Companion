/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCustomAlarmNativeKey,
  NativeLogEvent,
  RingDiagnosticEvent,
  setAthanPluginBridgeForTesting,
} from '../../../services/athanAlarmPlugin';
import { setKhushuPluginBridgeForTesting } from '../../../services/khushuModePlugin';
import { AlarmConfig } from '../../../types';
import { safeGetJSON, safeSetJSON } from '../../../utils/storage';
import { DiagRunner } from '../diagRunner';
import {
  clearTask10LatestResult,
  formatTask10ShortResultSummary,
  loadTask10LatestResult,
} from './task10DiagHelpers';
import { evaluateTestGLogs, TEST_G_SPEC } from './testG_customAlarmCoordinator';
import { evaluateTestHLogs, TEST_H_SPEC } from './testH_customAlarmNotifStop';
import { evaluateTestILogs, TEST_I_SPEC } from './testI_customAlarmBehindAthan';
import {
  computeTestJDynamicTimeoutMs,
  evaluateTestJLogs,
  TEST_J_SPEC,
  waitForTestJCompletion,
} from './testJ_sameMinuteListOrder';
import { evaluateTestKLogs, TEST_K_ID, TEST_K_SPEC } from './testK_customAlarmAutoKhushu';
import { evaluateTestLLogs, TEST_L_ID, TEST_L_SPEC } from './testL_asrAutoKhushuScenario';
import { evaluateTestMLogs, TEST_M_GAP_THRESHOLD_MS, TEST_M_ID, TEST_M_SPEC } from './testM_lockedScreenGap';
import { evaluateTestNLogs, TEST_N_ID, TEST_N_SPEC } from './testN_stopOverlayAndNotif';
import { TASK10_BATCH_ORDER } from './task10BatchRunner';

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

function ev(
  partial: Omit<RingDiagnosticEvent, 'alarmType'> & { alarmType?: string }
): RingDiagnosticEvent {
  return {
    alarmType: partial.alarmType ?? 'custom',
    ...partial,
  };
}

function assertEvidenceRange(lines: string[]) {
  assert.ok(lines.length >= 1 && lines.length <= 3, `Expected 1..3 evidence lines, got ${lines.length}`);
}

describe('Task 10 Device Diagnostic Specs (G-K)', () => {
  beforeEach(() => {
    (globalThis as any).localStorage.clear();
    clearTask10LatestResult();
    setAthanPluginBridgeForTesting(null);
    setKhushuPluginBridgeForTesting(null);
  });

  afterEach(() => {
    setAthanPluginBridgeForTesting(null);
    setKhushuPluginBridgeForTesting(null);
  });

  describe('Test G: evaluateTestGLogs', () => {
    const baseAlarmId = 'diag_run1_g';
    const expectedNativeKey = buildCustomAlarmNativeKey({ alarmId: baseAlarmId, timeMs: FIXED_NOW + 120_000 });
    const windowStartMs = FIXED_NOW;

    test('PASS when coordinator runs once, mp starts once, silent notif posted, and 0 JS audio events', () => {
      const ringLogs: RingDiagnosticEvent[] = [
        ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmId: expectedNativeKey, stage: 'receiver_on_receive' }),
        ev({
          timeMs: windowStartMs + 1010,
          source: 'NATIVE',
          alarmId: expectedNativeKey,
          stage: 'custom_notif_post',
          details: 'silent=true,channelId=salah_custom_alarms_silent',
        }),
        ev({ timeMs: windowStartMs + 1020, source: 'NATIVE', alarmId: expectedNativeKey, stage: 'ring_coord_start' }),
        ev({ timeMs: windowStartMs + 1050, source: 'NATIVE', alarmId: expectedNativeKey, stage: 'native_mp_start' }),
        ev({ timeMs: windowStartMs + 8050, source: 'NATIVE', alarmId: expectedNativeKey, stage: 'native_mp_complete' }),
        ev({
          timeMs: windowStartMs + 8060,
          source: 'NATIVE',
          alarmId: expectedNativeKey,
          stage: 'ring_coord_complete',
          details: 'reason=natural_complete',
        }),
        // Scheduler dispatch trace without JS playback must NOT fail Test G
        ev({ timeMs: windowStartMs + 1005, source: 'JS', alarmId: baseAlarmId, stage: 'custom_dispatch_audible' }),
      ];

      const res = evaluateTestGLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        baseAlarmId,
        expectedNativeKey,
        windowStartMs,
        ringLogs,
      });

      assert.equal(res.verdict, 'PASS');
      assertEvidenceRange(res.evidenceLines);
    });

    test('FAIL when JS custom_play_sound fires in window', () => {
      const ringLogs: RingDiagnosticEvent[] = [
        ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmId: expectedNativeKey, stage: 'receiver_on_receive' }),
        ev({ timeMs: windowStartMs + 1010, source: 'NATIVE', alarmId: expectedNativeKey, stage: 'custom_notif_post', details: 'silent=true,channelId=salah_custom_alarms_silent' }),
        ev({ timeMs: windowStartMs + 1020, source: 'NATIVE', alarmId: expectedNativeKey, stage: 'ring_coord_start' }),
        ev({ timeMs: windowStartMs + 1050, source: 'NATIVE', alarmId: expectedNativeKey, stage: 'native_mp_start' }),
        ev({ timeMs: windowStartMs + 1100, source: 'JS', alarmId: baseAlarmId, stage: 'custom_play_sound' }),
        ev({ timeMs: windowStartMs + 8060, source: 'NATIVE', alarmId: expectedNativeKey, stage: 'ring_coord_complete' }),
      ];

      const res = evaluateTestGLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        baseAlarmId,
        expectedNativeKey,
        windowStartMs,
        ringLogs,
      });

      assert.equal(res.verdict, 'FAIL');
      assertEvidenceRange(res.evidenceLines);
    });

    test('FAIL when notification is audible or duplicate ring_coord_start occurs', () => {
      const nonSilentRes = evaluateTestGLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        baseAlarmId,
        expectedNativeKey,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 1010, source: 'NATIVE', alarmId: expectedNativeKey, stage: 'custom_notif_post', details: 'silent=false,channelId=salah_custom_alarms_v2' }),
        ],
      });
      assert.equal(nonSilentRes.verdict, 'FAIL');

      const duplicateRes = evaluateTestGLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        baseAlarmId,
        expectedNativeKey,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 1010, source: 'NATIVE', alarmId: expectedNativeKey, stage: 'custom_notif_post', details: 'silent=true,channelId=salah_custom_alarms_silent' }),
          ev({ timeMs: windowStartMs + 1020, source: 'NATIVE', alarmId: expectedNativeKey, stage: 'ring_coord_start' }),
          ev({ timeMs: windowStartMs + 1030, source: 'NATIVE', alarmId: expectedNativeKey, stage: 'ring_coord_start' }),
        ],
      });
      assert.equal(duplicateRes.verdict, 'FAIL');
    });

    test('INCONCLUSIVE when flag OFF, testsDevMode OFF, or no receiver event arrived', () => {
      const flagOff = evaluateTestGLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: false,
        baseAlarmId,
        expectedNativeKey,
        windowStartMs,
        ringLogs: [],
      });
      assert.equal(flagOff.verdict, 'INCONCLUSIVE');
      assert.match(flagOff.reason, /flag OFF/);
      assertEvidenceRange(flagOff.evidenceLines);

      const noReceiver = evaluateTestGLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        baseAlarmId,
        expectedNativeKey,
        windowStartMs,
        ringLogs: [],
      });
      assert.equal(noReceiver.verdict, 'INCONCLUSIVE');
      assertEvidenceRange(noReceiver.evidenceLines);
    });
  });

  describe('Test H: evaluateTestHLogs', () => {
    const baseAlarmId = 'diag_run1_h';
    const expectedNativeKey = buildCustomAlarmNativeKey({ alarmId: baseAlarmId, timeMs: FIXED_NOW + 120_000 });
    const windowStartMs = FIXED_NOW;

    test('PASS when custom_notif_stop and stop completion carry user_stop_notification', () => {
      const ringLogs: RingDiagnosticEvent[] = [
        ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmId: expectedNativeKey, stage: 'ring_coord_start' }),
        ev({ timeMs: windowStartMs + 1020, source: 'NATIVE', alarmId: expectedNativeKey, stage: 'native_mp_start' }),
        ev({
          timeMs: windowStartMs + 4500,
          source: 'NATIVE',
          alarmId: expectedNativeKey,
          stage: 'custom_notif_stop',
          details: 'reason=user_stop_notification,requestCode=123',
        }),
        ev({
          timeMs: windowStartMs + 4520,
          source: 'NATIVE',
          alarmId: expectedNativeKey,
          stage: 'native_mp_stop',
          details: 'reason=user_stop_notification',
        }),
        ev({
          timeMs: windowStartMs + 4530,
          source: 'NATIVE',
          alarmId: expectedNativeKey,
          stage: 'ring_coord_complete',
          details: 'reason=user_stop_notification',
        }),
      ];

      const res = evaluateTestHLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        baseAlarmId,
        expectedNativeKey,
        windowStartMs,
        ringLogs,
      });

      assert.equal(res.verdict, 'PASS');
      assertEvidenceRange(res.evidenceLines);
    });

    test('FAIL when user clicked stop but audio completed naturally without user_stop_notification stop', () => {
      const ringLogs: RingDiagnosticEvent[] = [
        ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmId: expectedNativeKey, stage: 'ring_coord_start' }),
        ev({ timeMs: windowStartMs + 1020, source: 'NATIVE', alarmId: expectedNativeKey, stage: 'native_mp_start' }),
        ev({
          timeMs: windowStartMs + 4500,
          source: 'NATIVE',
          alarmId: expectedNativeKey,
          stage: 'custom_notif_stop',
          details: 'reason=user_stop_notification',
        }),
        ev({ timeMs: windowStartMs + 53_000, source: 'NATIVE', alarmId: expectedNativeKey, stage: 'native_mp_complete' }),
      ];

      const res = evaluateTestHLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        baseAlarmId,
        expectedNativeKey,
        windowStartMs,
        ringLogs,
      });

      assert.equal(res.verdict, 'FAIL');
      assertEvidenceRange(res.evidenceLines);
    });

    test('INCONCLUSIVE when stop button was never tapped or flag OFF', () => {
      const noTap = evaluateTestHLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        baseAlarmId,
        expectedNativeKey,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmId: expectedNativeKey, stage: 'native_mp_start' }),
        ],
      });
      assert.equal(noTap.verdict, 'INCONCLUSIVE');

      const flagOff = evaluateTestHLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: false,
        baseAlarmId,
        expectedNativeKey,
        windowStartMs,
        ringLogs: [],
      });
      assert.equal(flagOff.verdict, 'INCONCLUSIVE');
    });
  });

  describe('Test I: evaluateTestILogs', () => {
    const athanKey = 'diag_test_athan_run1';
    const customBaseAlarmId = 'diag_run1_i';
    const customExpectedNativeKey = buildCustomAlarmNativeKey({ alarmId: customBaseAlarmId, timeMs: FIXED_NOW + 60_000 });
    const windowStartMs = FIXED_NOW;

    test('PASS when custom alarm defers behind athan and starts >= 1500ms after athan completes', () => {
      const ringLogs: RingDiagnosticEvent[] = [
        ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmType: 'athan', alarmId: athanKey, stage: 'native_mp_start' }),
        ev({
          timeMs: windowStartMs + 15_000,
          source: 'NATIVE',
          alarmId: customExpectedNativeKey,
          stage: 'ring_coord_defer',
          details: 'reason=queued_behind_athan',
        }),
        ev({ timeMs: windowStartMs + 53_000, source: 'NATIVE', alarmType: 'athan', alarmId: athanKey, stage: 'native_mp_complete' }),
        ev({ timeMs: windowStartMs + 53_010, source: 'NATIVE', alarmType: 'athan', alarmId: athanKey, stage: 'ring_coord_complete' }),
        ev({ timeMs: windowStartMs + 55_050, source: 'NATIVE', alarmId: customExpectedNativeKey, stage: 'ring_coord_start' }),
        ev({ timeMs: windowStartMs + 55_100, source: 'NATIVE', alarmId: customExpectedNativeKey, stage: 'native_mp_start' }),
        ev({ timeMs: windowStartMs + 62_100, source: 'NATIVE', alarmId: customExpectedNativeKey, stage: 'native_mp_complete' }),
      ];

      const res = evaluateTestILogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        athanKey,
        customBaseAlarmId,
        customExpectedNativeKey,
        windowStartMs,
        ringLogs,
      });

      assert.equal(res.verdict, 'PASS');
      assert.match(res.evidenceLines[2], /gap_ms=2100/);
      assert.match(res.evidenceLines[2], /timer_gap_ms=2040/);
      assert.match(res.evidenceLines[2], /start_latency_ms=50/);
      assertEvidenceRange(res.evidenceLines);
    });

    test('FAIL when custom alarm overlaps athan or is skipped', () => {
      const overlapRes = evaluateTestILogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        athanKey,
        customBaseAlarmId,
        customExpectedNativeKey,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmType: 'athan', alarmId: athanKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 15_000, source: 'NATIVE', alarmId: customExpectedNativeKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 53_000, source: 'NATIVE', alarmType: 'athan', alarmId: athanKey, stage: 'native_mp_complete' }),
          ev({ timeMs: windowStartMs + 22_000, source: 'NATIVE', alarmId: customExpectedNativeKey, stage: 'native_mp_complete' }),
        ],
      });
      assert.equal(overlapRes.verdict, 'FAIL');

      const skipRes = evaluateTestILogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        athanKey,
        customBaseAlarmId,
        customExpectedNativeKey,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 15_000, source: 'NATIVE', alarmId: customExpectedNativeKey, stage: 'ring_coord_skip', details: 'reason=busy' }),
        ],
      });
      assert.equal(skipRes.verdict, 'FAIL');
    });

    test('INCONCLUSIVE when logs incomplete or flag OFF', () => {
      const incomplete = evaluateTestILogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        athanKey,
        customBaseAlarmId,
        customExpectedNativeKey,
        windowStartMs,
        ringLogs: [ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmType: 'athan', alarmId: athanKey, stage: 'native_mp_start' })],
      });
      assert.equal(incomplete.verdict, 'INCONCLUSIVE');

      const flagOff = evaluateTestILogs({
        testsDevMode: true,
        ringCoordinatorEnabled: false,
        athanKey,
        customBaseAlarmId,
        customExpectedNativeKey,
        windowStartMs,
        ringLogs: [],
      });
      assert.equal(flagOff.verdict, 'INCONCLUSIVE');
    });
  });

  describe('Test J: evaluateTestJLogs', () => {
    const alarm0BaseId = 'diag_run1_j0';
    const alarm1BaseId = 'diag_run1_j1';
    const alarm0ExpectedNativeKey = buildCustomAlarmNativeKey({ alarmId: alarm0BaseId, timeMs: FIXED_NOW + 120_000 });
    const alarm1ExpectedNativeKey = buildCustomAlarmNativeKey({ alarmId: alarm1BaseId, timeMs: FIXED_NOW + 120_000 });
    const windowStartMs = FIXED_NOW;

    test('PASS when listOrder=0 starts and completes before listOrder=1 starts', () => {
      const ringLogs: RingDiagnosticEvent[] = [
        ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'ring_coord_start' }),
        ev({ timeMs: windowStartMs + 1020, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'native_mp_start' }),
        ev({ timeMs: windowStartMs + 8020, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'native_mp_complete' }),
        ev({ timeMs: windowStartMs + 8030, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'ring_coord_complete' }),
        ev({ timeMs: windowStartMs + 10_040, source: 'NATIVE', alarmId: alarm1ExpectedNativeKey, stage: 'ring_coord_start' }),
        ev({ timeMs: windowStartMs + 10_060, source: 'NATIVE', alarmId: alarm1ExpectedNativeKey, stage: 'native_mp_start' }),
        ev({ timeMs: windowStartMs + 17_060, source: 'NATIVE', alarmId: alarm1ExpectedNativeKey, stage: 'native_mp_complete' }),
      ];

      const res = evaluateTestJLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        alarm0BaseId,
        alarm0ExpectedNativeKey,
        alarm1BaseId,
        alarm1ExpectedNativeKey,
        windowStartMs,
        ringLogs,
      });

      assert.equal(res.verdict, 'PASS');
      assertEvidenceRange(res.evidenceLines);
    });

    test('FAIL when listOrder=1 rings before listOrder=0 or overlaps', () => {
      const reversedRes = evaluateTestJLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        alarm0BaseId,
        alarm0ExpectedNativeKey,
        alarm1BaseId,
        alarm1ExpectedNativeKey,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmId: alarm1ExpectedNativeKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 8000, source: 'NATIVE', alarmId: alarm1ExpectedNativeKey, stage: 'native_mp_complete' }),
          ev({ timeMs: windowStartMs + 10_000, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 17_000, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'native_mp_complete' }),
        ],
      });
      assert.equal(reversedRes.verdict, 'FAIL');

      const overlapRes = evaluateTestJLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        alarm0BaseId,
        alarm0ExpectedNativeKey,
        alarm1BaseId,
        alarm1ExpectedNativeKey,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 3000, source: 'NATIVE', alarmId: alarm1ExpectedNativeKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 8000, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'native_mp_complete' }),
          ev({ timeMs: windowStartMs + 10_000, source: 'NATIVE', alarmId: alarm1ExpectedNativeKey, stage: 'native_mp_complete' }),
        ],
      });
      assert.equal(overlapRes.verdict, 'FAIL');
    });

    test('INCONCLUSIVE when missing events or flag OFF, reporting real reason for still_playing, never_started, stopped, error, timeout', () => {
      const incomplete = evaluateTestJLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        alarm0BaseId,
        alarm0ExpectedNativeKey,
        alarm1BaseId,
        alarm1ExpectedNativeKey,
        windowStartMs,
        ringLogs: [ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'native_mp_start' })],
      });
      assert.equal(incomplete.verdict, 'INCONCLUSIVE');
      assert.match(incomplete.reason, /still_playing/);
      assert.match(incomplete.reason, /never_started/);

      const stopped = evaluateTestJLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        alarm0BaseId,
        alarm0ExpectedNativeKey,
        alarm1BaseId,
        alarm1ExpectedNativeKey,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 8000, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'native_mp_complete' }),
          ev({ timeMs: windowStartMs + 24_000, source: 'NATIVE', alarmId: alarm1ExpectedNativeKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 26_000, source: 'NATIVE', alarmId: alarm1ExpectedNativeKey, stage: 'native_mp_stop', details: 'reason=user_stop' }),
        ],
      });
      assert.equal(stopped.verdict, 'INCONCLUSIVE');
      assert.match(stopped.reason, /native_mp_stop/);
      assert.match(stopped.reason, /user_stop/);

      const mpErr = evaluateTestJLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        alarm0BaseId,
        alarm0ExpectedNativeKey,
        alarm1BaseId,
        alarm1ExpectedNativeKey,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 8000, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'native_mp_complete' }),
          ev({ timeMs: windowStartMs + 24_000, source: 'NATIVE', alarmId: alarm1ExpectedNativeKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 24_500, source: 'NATIVE', alarmId: alarm1ExpectedNativeKey, stage: 'native_mp_error', details: 'reason=mp_error_1_-1004' }),
        ],
      });
      assert.equal(mpErr.verdict, 'FAIL');
      assert.match(mpErr.reason, /native_mp_error/);
      assert.match(mpErr.reason, /mp_error_1_-1004/);
      assert.match(mpErr.evidenceLines[2], /gap_ms=16000/);

      const timeout = evaluateTestJLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        alarm0BaseId,
        alarm0ExpectedNativeKey,
        alarm1BaseId,
        alarm1ExpectedNativeKey,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 8000, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'native_mp_complete' }),
          ev({ timeMs: windowStartMs + 24_000, source: 'NATIVE', alarmId: alarm1ExpectedNativeKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 114_000, source: 'NATIVE', alarmId: alarm1ExpectedNativeKey, stage: 'ring_coord_timeout', details: 'reason=safety_timeout' }),
        ],
      });
      assert.equal(timeout.verdict, 'FAIL');
      assert.match(timeout.reason, /ring_coord_timeout/);
    });

    test('waitForTestJCompletion polls until order1 emits complete and stops at timeout if missing', async () => {
      let fakeNow = windowStartMs + 30_000;
      let calls = 0;
      const baseEvents: RingDiagnosticEvent[] = [
        ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'native_mp_start' }),
        ev({ timeMs: windowStartMs + 8000, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'native_mp_complete' }),
        ev({ timeMs: windowStartMs + 24_000, source: 'NATIVE', alarmId: alarm1ExpectedNativeKey, stage: 'native_mp_start' }),
      ];

      const completedWait = await waitForTestJCompletion({
        alarm0BaseId,
        alarm0ExpectedNativeKey,
        alarm1BaseId,
        alarm1ExpectedNativeKey,
        windowStartMs,
        maxWaitMs: 10_000,
        pollIntervalMs: 2_000,
        now: () => fakeNow,
        sleep: async (ms) => {
          fakeNow += ms;
        },
        fetchLogs: async () => {
          calls += 1;
          if (calls >= 3) {
            return {
              ringLogs: [
                ...baseEvents,
                ev({ timeMs: fakeNow - 200, source: 'NATIVE', alarmId: alarm1ExpectedNativeKey, stage: 'native_mp_complete' }),
              ],
            };
          }
          return { ringLogs: baseEvents };
        },
      });
      assert.equal(calls, 3);
      assert.equal(completedWait.waitedMs, 4_000);
      assert.ok(completedWait.ringLogs.some((e) => e.alarmId === alarm1ExpectedNativeKey && e.stage === 'native_mp_complete'));

      let timeoutNow = windowStartMs + 30_000;
      let timeoutCalls = 0;
      const timedOut = await waitForTestJCompletion({
        alarm0BaseId,
        alarm0ExpectedNativeKey,
        alarm1BaseId,
        alarm1ExpectedNativeKey,
        windowStartMs,
        maxWaitMs: 5_000,
        pollIntervalMs: 2_000,
        now: () => timeoutNow,
        sleep: async (ms) => {
          timeoutNow += ms;
        },
        fetchLogs: async () => {
          timeoutCalls += 1;
          return { ringLogs: baseEvents };
        },
      });
      assert.equal(timeoutCalls, 4);
      assert.equal(timedOut.waitedMs, 5_000);
    });

    test('dynamic wait uses GAP_AFTER_MS + margin and completes on ring_coord_complete for order1', async () => {
      const dynamicTimeout = computeTestJDynamicTimeoutMs({
        order0ElapsedMs: 12_000,
        order1EstimateMs: 8_000,
        gapAfterMs: 2_000,
        marginMs: 15_000,
      });
      assert.equal(dynamicTimeout, 37_000);

      let fakeNow = windowStartMs + 15_000;
      let calls = 0;
      const lateWait = await waitForTestJCompletion({
        alarm0BaseId,
        alarm0ExpectedNativeKey,
        alarm1BaseId,
        alarm1ExpectedNativeKey,
        windowStartMs,
        maxWaitMs: dynamicTimeout,
        pollIntervalMs: 2_000,
        now: () => fakeNow,
        sleep: async (ms) => {
          fakeNow += ms;
        },
        fetchLogs: async () => {
          calls += 1;
          if (calls === 1) {
            return {
              ringLogs: [
                ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'ring_coord_start' }),
                ev({ timeMs: windowStartMs + 8000, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'ring_coord_complete' }),
              ],
            };
          }
          return {
            ringLogs: [
              ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'ring_coord_start' }),
              ev({ timeMs: windowStartMs + 8000, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'ring_coord_complete' }),
              ev({ timeMs: windowStartMs + 10_200, source: 'NATIVE', alarmId: alarm1ExpectedNativeKey, stage: 'ring_coord_start' }),
              ev({ timeMs: fakeNow - 200, source: 'NATIVE', alarmId: alarm1ExpectedNativeKey, stage: 'ring_coord_complete' }),
            ],
          };
        },
      });
      assert.equal(calls, 2);
      assert.equal(lateWait.waitedMs, 2_000);
    });

    test('handles late, missing, and out-of-order events accurately', () => {
      // Out-of-order: order1 started before order0 -> FAIL
      const outOfOrder = evaluateTestJLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        alarm0BaseId,
        alarm0ExpectedNativeKey,
        alarm1BaseId,
        alarm1ExpectedNativeKey,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 2000, source: 'NATIVE', alarmId: alarm1ExpectedNativeKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 9000, source: 'NATIVE', alarmId: alarm1ExpectedNativeKey, stage: 'native_mp_complete' }),
          ev({ timeMs: windowStartMs + 10000, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 17000, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'native_mp_complete' }),
        ],
      });
      assert.equal(outOfOrder.verdict, 'FAIL');

      // Missing order1 start/complete -> INCONCLUSIVE
      const missingOrder1 = evaluateTestJLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        alarm0BaseId,
        alarm0ExpectedNativeKey,
        alarm1BaseId,
        alarm1ExpectedNativeKey,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 8000, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'native_mp_complete' }),
        ],
      });
      assert.equal(missingOrder1.verdict, 'INCONCLUSIVE');

      // Late completion arriving well past 50s still passes when strictly ordered and non-overlapping
      const latePass = evaluateTestJLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        alarm0BaseId,
        alarm0ExpectedNativeKey,
        alarm1BaseId,
        alarm1ExpectedNativeKey,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'ring_coord_start' }),
          ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 25_000, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'native_mp_complete' }),
          ev({ timeMs: windowStartMs + 25_010, source: 'NATIVE', alarmId: alarm0ExpectedNativeKey, stage: 'ring_coord_complete' }),
          ev({ timeMs: windowStartMs + 60_000, source: 'NATIVE', alarmId: alarm1ExpectedNativeKey, stage: 'ring_coord_start' }),
          ev({ timeMs: windowStartMs + 60_050, source: 'NATIVE', alarmId: alarm1ExpectedNativeKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 68_000, source: 'NATIVE', alarmId: alarm1ExpectedNativeKey, stage: 'native_mp_complete' }),
          ev({ timeMs: windowStartMs + 68_010, source: 'NATIVE', alarmId: alarm1ExpectedNativeKey, stage: 'ring_coord_complete' }),
        ],
      });
      assert.equal(latePass.verdict, 'PASS');
    });
  });

  describe('Test K: evaluateTestKLogs', () => {
    const autoBaseAlarmId = 'diag_run1_k_auto';
    const autoExpectedNativeKey = buildCustomAlarmNativeKey({ alarmId: autoBaseAlarmId, timeMs: FIXED_NOW + 120_000 });
    const manualMuteBaseAlarmId = 'diag_run1_k_manual';
    const manualMuteExpectedNativeKey = buildCustomAlarmNativeKey({ alarmId: manualMuteBaseAlarmId, timeMs: FIXED_NOW + 300_000 });
    const windowStartMs = FIXED_NOW;

    test('PASS when K1 rings audibly, auto Khushu activates after audio end, and K2 is muted under manual Khushu', () => {
      const ringLogs: RingDiagnosticEvent[] = [
        ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmId: autoExpectedNativeKey, stage: 'custom_notif_post', details: 'silent=true,coordinator=true,channelId=salah_custom_alarms_silent' }),
        ev({ timeMs: windowStartMs + 1020, source: 'NATIVE', alarmId: autoExpectedNativeKey, stage: 'native_mp_start' }),
        ev({ timeMs: windowStartMs + 8020, source: 'NATIVE', alarmId: autoExpectedNativeKey, stage: 'native_mp_complete' }),
        ev({ timeMs: windowStartMs + 180_000, source: 'NATIVE', alarmId: manualMuteExpectedNativeKey, stage: 'custom_notif_post', details: 'silent=true,coordinator=false,channelId=salah_custom_alarms_silent' }),
      ];
      const nativeLogs: NativeLogEvent[] = [
        {
          timestampMs: windowStartMs + 12_050,
          event: 'khushu_result',
          details: `origin=native_deferred_custom_alarm,sourceKey=${autoExpectedNativeKey}`,
        },
      ];

      const res = evaluateTestKLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        autoBaseAlarmId,
        autoExpectedNativeKey,
        manualMuteBaseAlarmId,
        manualMuteExpectedNativeKey,
        manualKhushuActivated: true,
        windowStartMs,
        ringLogs,
        nativeLogs,
      });

      assert.equal(res.verdict, 'PASS');
      assertEvidenceRange(res.evidenceLines);
    });

    test('FAIL when auto Khushu triggers before audio end or manual-origin Khushu rings audibly', () => {
      const earlyKhushu = evaluateTestKLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        autoBaseAlarmId,
        autoExpectedNativeKey,
        manualMuteBaseAlarmId,
        manualMuteExpectedNativeKey,
        manualKhushuActivated: true,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 1020, source: 'NATIVE', alarmId: autoExpectedNativeKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 8020, source: 'NATIVE', alarmId: autoExpectedNativeKey, stage: 'native_mp_complete' }),
        ],
        nativeLogs: [
          {
            timestampMs: windowStartMs + 4000,
            event: 'khushu_result',
            details: `origin=native_deferred_custom_alarm,sourceKey=${autoExpectedNativeKey}`,
          },
        ],
      });
      assert.equal(earlyKhushu.verdict, 'FAIL');

      const manualNotMuted = evaluateTestKLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        autoBaseAlarmId,
        autoExpectedNativeKey,
        manualMuteBaseAlarmId,
        manualMuteExpectedNativeKey,
        manualKhushuActivated: true,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 1020, source: 'NATIVE', alarmId: autoExpectedNativeKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 8020, source: 'NATIVE', alarmId: autoExpectedNativeKey, stage: 'native_mp_complete' }),
          ev({ timeMs: windowStartMs + 180_000, source: 'NATIVE', alarmId: manualMuteExpectedNativeKey, stage: 'custom_notif_post', details: 'silent=false,coordinator=true,channelId=salah_custom_alarms_v2' }),
          ev({ timeMs: windowStartMs + 180_050, source: 'NATIVE', alarmId: manualMuteExpectedNativeKey, stage: 'native_mp_start' }),
        ],
        nativeLogs: [
          {
            timestampMs: windowStartMs + 12_050,
            event: 'khushu_result',
            details: `origin=native_deferred_custom_alarm,sourceKey=${autoExpectedNativeKey}`,
          },
        ],
      });
      assert.equal(manualNotMuted.verdict, 'FAIL');
    });

    test('surfaces isKhushuActive, khushuOrigin, persistedOrigin, and policyReason from K2 custom_notif_post', () => {
      const res = evaluateTestKLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        autoBaseAlarmId,
        autoExpectedNativeKey,
        manualMuteBaseAlarmId,
        manualMuteExpectedNativeKey,
        manualKhushuActivated: true,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 1020, source: 'NATIVE', alarmId: autoExpectedNativeKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 8020, source: 'NATIVE', alarmId: autoExpectedNativeKey, stage: 'native_mp_complete' }),
          ev({
            timeMs: windowStartMs + 180_000,
            source: 'NATIVE',
            alarmId: manualMuteExpectedNativeKey,
            stage: 'custom_notif_post',
            details: 'silent=false,coordinator=true,channelId=salah_custom_alarms_istighfar,isKhushuActive=true,khushuOrigin=native_deferred_custom_alarm,persistedOrigin=native_deferred_custom_alarm,policyReason=khushu_overridden_by_custom_alarm',
          }),
          ev({ timeMs: windowStartMs + 180_010, source: 'NATIVE', alarmId: manualMuteExpectedNativeKey, stage: 'ring_coord_start' }),
          ev({ timeMs: windowStartMs + 180_050, source: 'NATIVE', alarmId: manualMuteExpectedNativeKey, stage: 'native_mp_start' }),
        ],
        nativeLogs: [
          {
            timestampMs: windowStartMs + 12_050,
            event: 'khushu_result',
            details: `origin=native_deferred_custom_alarm,sourceKey=${autoExpectedNativeKey}`,
          },
        ],
      });

      assert.equal(res.verdict, 'FAIL');
      assert.match(res.evidenceLines[2], /coord_starts=1/);
      assert.match(res.evidenceLines[2], /mp_starts=1/);
      assert.match(res.evidenceLines[2], /manual_activated=yes/);
      assert.match(res.evidenceLines[2], /isKhushuActive=true/);
      assert.match(res.evidenceLines[2], /khushuOrigin=native_deferred_custom_alarm/);
      assert.match(res.evidenceLines[2], /persistedOrigin=native_deferred_custom_alarm/);
      assert.match(res.evidenceLines[2], /policyReason=khushu_overridden_by_custom_alarm/);
    });

    test('INCONCLUSIVE when manual Khushu was not activated even if K2 played audibly, and surfaces manualKhushuError', () => {
      const noManualWithAudible = evaluateTestKLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        autoBaseAlarmId,
        autoExpectedNativeKey,
        manualMuteBaseAlarmId,
        manualMuteExpectedNativeKey,
        manualKhushuActivated: false,
        manualKhushuError: 'activate_returned_already_active',
        windowStartMs,
        ringLogs: [
          ev({
            timeMs: windowStartMs + 180_000,
            source: 'NATIVE',
            alarmId: manualMuteExpectedNativeKey,
            stage: 'custom_notif_post',
            details: 'silent=false,coordinator=true,isKhushuActive=true,khushuOrigin=native_deferred_custom_alarm,persistedOrigin=native_deferred_custom_alarm',
          }),
          ev({ timeMs: windowStartMs + 180_010, source: 'NATIVE', alarmId: manualMuteExpectedNativeKey, stage: 'ring_coord_start' }),
          ev({ timeMs: windowStartMs + 180_050, source: 'NATIVE', alarmId: manualMuteExpectedNativeKey, stage: 'native_mp_start' }),
        ],
        nativeLogs: [],
      });
      assert.equal(noManualWithAudible.verdict, 'INCONCLUSIVE');
      assert.match(noManualWithAudible.reason, /activate_returned_already_active/);
      assert.match(noManualWithAudible.evidenceLines[2], /manual_activated=no/);
      assert.match(noManualWithAudible.evidenceLines[2], /coord_starts=1/);
      assert.match(noManualWithAudible.evidenceLines[2], /mp_starts=1/);

      const noManual = evaluateTestKLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        autoBaseAlarmId,
        autoExpectedNativeKey,
        manualMuteBaseAlarmId,
        manualMuteExpectedNativeKey,
        manualKhushuActivated: false,
        windowStartMs,
        ringLogs: [],
        nativeLogs: [],
      });
      assert.equal(noManual.verdict, 'INCONCLUSIVE');

      const flagOff = evaluateTestKLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: false,
        autoBaseAlarmId,
        autoExpectedNativeKey,
        manualMuteBaseAlarmId,
        manualMuteExpectedNativeKey,
        windowStartMs,
        ringLogs: [],
        nativeLogs: [],
      });
      assert.equal(flagOff.verdict, 'INCONCLUSIVE');
    });
  });

  describe('Test L: evaluateTestLLogs (standalone R11)', () => {
    const athanKey = 'diag_test_l_athan_run1';
    const postAlarmBaseId = 'diag_run1_l_post';
    const postAlarmExpectedKey = buildCustomAlarmNativeKey({ alarmId: postAlarmBaseId, timeMs: FIXED_NOW + 120_000 });
    const windowStartMs = FIXED_NOW;

    test('Test L is standalone and excluded from TASK10_BATCH_ORDER', () => {
      assert.equal((TASK10_BATCH_ORDER as readonly string[]).includes(TEST_L_ID), false);
      assert.equal(TEST_L_SPEC.id, TEST_L_ID);
    });

    test('PASS when post-athan alarm rings audibly, auto Khushu starts/continues, and ringerMode/filter restore', () => {
      const res = evaluateTestLLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        athanKey,
        postAlarmBaseId,
        postAlarmExpectedKey,
        baselineRingerMode: 2,
        baselineInterruptionFilter: 1,
        postRingerMode: 2,
        postInterruptionFilter: 1,
        postKhushuActive: false,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmType: 'athan', alarmId: athanKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 8000, source: 'NATIVE', alarmType: 'athan', alarmId: athanKey, stage: 'native_mp_complete' }),
          ev({ timeMs: windowStartMs + 12_000, source: 'NATIVE', alarmId: postAlarmExpectedKey, stage: 'custom_notif_post', details: 'silent=true,coordinator=true' }),
          ev({ timeMs: windowStartMs + 12_050, source: 'NATIVE', alarmId: postAlarmExpectedKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 19_050, source: 'NATIVE', alarmId: postAlarmExpectedKey, stage: 'native_mp_complete' }),
        ],
        nativeLogs: [
          { timestampMs: windowStartMs + 20_000, event: 'KHUSHU_ACTIVATED', details: `origin=native_deferred_custom_alarm,sourceKey=${postAlarmExpectedKey}` },
          { timestampMs: windowStartMs + 85_000, event: 'KHUSHU_RESTORED', details: 'reason=timer_expired' },
        ],
      });
      assert.equal(res.verdict, 'PASS');
      assertEvidenceRange(res.evidenceLines);
    });

    test('FAIL when post-athan alarm is muted during auto Khushu or ringerMode/filter fail to restore', () => {
      const muted = evaluateTestLLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        athanKey,
        postAlarmBaseId,
        postAlarmExpectedKey,
        baselineRingerMode: 2,
        baselineInterruptionFilter: 1,
        postRingerMode: 2,
        postInterruptionFilter: 1,
        postKhushuActive: false,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmType: 'athan', alarmId: athanKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 8000, source: 'NATIVE', alarmType: 'athan', alarmId: athanKey, stage: 'native_mp_complete' }),
          ev({ timeMs: windowStartMs + 12_000, source: 'NATIVE', alarmId: postAlarmExpectedKey, stage: 'custom_notif_post', details: 'silent=true,coordinator=false,policyReason=khushu_manual_muted' }),
        ],
        nativeLogs: [
          { timestampMs: windowStartMs + 20_000, event: 'KHUSHU_ACTIVATED', details: `origin=auto,sourceKey=${postAlarmExpectedKey}` },
          { timestampMs: windowStartMs + 85_000, event: 'KHUSHU_RESTORED', details: 'reason=timer_expired' },
        ],
      });
      assert.equal(muted.verdict, 'FAIL');

      const notRestored = evaluateTestLLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        athanKey,
        postAlarmBaseId,
        postAlarmExpectedKey,
        baselineRingerMode: 2,
        baselineInterruptionFilter: 1,
        postRingerMode: 0,
        postInterruptionFilter: 4,
        postKhushuActive: false,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmType: 'athan', alarmId: athanKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 8000, source: 'NATIVE', alarmType: 'athan', alarmId: athanKey, stage: 'native_mp_complete' }),
          ev({ timeMs: windowStartMs + 12_000, source: 'NATIVE', alarmId: postAlarmExpectedKey, stage: 'custom_notif_post', details: 'silent=true,coordinator=true' }),
          ev({ timeMs: windowStartMs + 12_050, source: 'NATIVE', alarmId: postAlarmExpectedKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 19_050, source: 'NATIVE', alarmId: postAlarmExpectedKey, stage: 'native_mp_complete' }),
        ],
        nativeLogs: [
          { timestampMs: windowStartMs + 20_000, event: 'KHUSHU_ACTIVATED', details: `origin=native_deferred_custom_alarm,sourceKey=${postAlarmExpectedKey}` },
        ],
      });
      assert.equal(notRestored.verdict, 'FAIL');
    });
  });

  describe('Test K: post-test ringerMode and interruptionFilter restoration', () => {
    const autoBaseAlarmId = 'diag_run1_k_auto';
    const autoExpectedNativeKey = buildCustomAlarmNativeKey({ alarmId: autoBaseAlarmId, timeMs: FIXED_NOW + 120_000 });
    const manualMuteBaseAlarmId = 'diag_run1_k_manual';
    const manualMuteExpectedNativeKey = buildCustomAlarmNativeKey({ alarmId: manualMuteBaseAlarmId, timeMs: FIXED_NOW + 300_000 });
    const windowStartMs = FIXED_NOW;

    test('FAIL when ringerMode or interruptionFilter do not restore after Test K', () => {
      const res = evaluateTestKLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        autoBaseAlarmId,
        autoExpectedNativeKey,
        manualMuteBaseAlarmId,
        manualMuteExpectedNativeKey,
        manualKhushuActivated: true,
        baselineRingerMode: 2,
        baselineInterruptionFilter: 1,
        postRingerMode: 0,
        postInterruptionFilter: 4,
        postKhushuActive: false,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmId: autoExpectedNativeKey, stage: 'custom_notif_post', details: 'silent=true,coordinator=true,channelId=salah_custom_alarms_silent' }),
          ev({ timeMs: windowStartMs + 1020, source: 'NATIVE', alarmId: autoExpectedNativeKey, stage: 'native_mp_start' }),
          ev({ timeMs: windowStartMs + 8020, source: 'NATIVE', alarmId: autoExpectedNativeKey, stage: 'native_mp_complete' }),
          ev({ timeMs: windowStartMs + 180_000, source: 'NATIVE', alarmId: manualMuteExpectedNativeKey, stage: 'custom_notif_post', details: 'silent=true,coordinator=false,channelId=salah_custom_alarms_silent' }),
        ],
        nativeLogs: [
          {
            timestampMs: windowStartMs + 12_050,
            event: 'khushu_result',
            details: `origin=native_deferred_custom_alarm,sourceKey=${autoExpectedNativeKey}`,
          },
        ],
      });
      assert.equal(res.verdict, 'FAIL');
      assert.match(res.reason, /ringerMode|interruptionFilter|الصوت/);
    });
  });

  describe('Test M: evaluateTestMLogs (locked-screen gap)', () => {
    const firstKey = 'diag_test_m1_run1';
    const secondKey = 'diag_test_m2_run1';
    const windowStartMs = FIXED_NOW;

    test('PASS when gap from ring_coord_complete to next ring_coord_start <= 3500ms and surfaces wake lock events', () => {
      assert.equal(TEST_M_GAP_THRESHOLD_MS, 3500);
      assert.equal(TEST_M_SPEC.id, TEST_M_ID);
      const res = evaluateTestMLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        firstKey,
        secondKey,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 100, source: 'NATIVE', alarmType: 'wakelock', alarmId: 'coordinator_wl', stage: 'ring_wl_acquire', details: 'action=acquire,reason=enqueue:athan,elapsedRealtimeMs=5000,wallTimeMs=100' }),
          ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmType: 'athan', alarmId: firstKey, stage: 'ring_coord_start' }),
          ev({ timeMs: windowStartMs + 8200, source: 'NATIVE', alarmType: 'athan', alarmId: firstKey, stage: 'ring_coord_complete' }),
          ev({ timeMs: windowStartMs + 10_300, source: 'NATIVE', alarmType: 'athan', alarmId: secondKey, stage: 'ring_coord_start' }),
          ev({ timeMs: windowStartMs + 17_500, source: 'NATIVE', alarmType: 'athan', alarmId: secondKey, stage: 'ring_coord_complete' }),
        ],
      });
      assert.equal(res.verdict, 'PASS');
      assert.match(res.evidenceLines.join(' '), /gap_ms=2100/);
      assert.match(res.evidenceLines.join(' '), /wl_events=1/);
    });

    test('FAIL when gap exceeds 3500ms and INCONCLUSIVE when events are missing', () => {
      const tooSlow = evaluateTestMLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        firstKey,
        secondKey,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmType: 'athan', alarmId: firstKey, stage: 'ring_coord_start' }),
          ev({ timeMs: windowStartMs + 8200, source: 'NATIVE', alarmType: 'athan', alarmId: firstKey, stage: 'ring_coord_complete' }),
          ev({ timeMs: windowStartMs + 17_800, source: 'NATIVE', alarmType: 'athan', alarmId: secondKey, stage: 'ring_coord_start' }),
          ev({ timeMs: windowStartMs + 25_000, source: 'NATIVE', alarmType: 'athan', alarmId: secondKey, stage: 'ring_coord_complete' }),
        ],
      });
      assert.equal(tooSlow.verdict, 'FAIL');
      assert.match(tooSlow.evidenceLines.join(' '), /gap_ms=9600/);

      const missing = evaluateTestMLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        firstKey,
        secondKey,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmType: 'athan', alarmId: firstKey, stage: 'ring_coord_start' }),
        ],
      });
      assert.equal(missing.verdict, 'INCONCLUSIVE');
    });
  });

  describe('Test N: evaluateTestNLogs (overlay + notification stop, no replay)', () => {
    const overlayKey = 'diag_test_n_overlay_run1';
    const notifBaseId = 'diag_run1_n_notif';
    const notifExpectedKey = buildCustomAlarmNativeKey({ alarmId: notifBaseId, timeMs: FIXED_NOW + 120_000 });
    const windowStartMs = FIXED_NOW;

    test('PASS when both overlay and notification stop cleanly with zero replay starts after stop', () => {
      assert.equal(TEST_N_SPEC.id, TEST_N_ID);
      const res = evaluateTestNLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        overlayKey,
        notifBaseId,
        notifExpectedKey,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmType: 'athan', alarmId: overlayKey, stage: 'ring_coord_start' }),
          ev({ timeMs: windowStartMs + 3000, source: 'NATIVE', alarmType: 'athan', alarmId: overlayKey, stage: 'native_mp_stop', details: 'reason=user_stop' }),
          ev({ timeMs: windowStartMs + 3020, source: 'NATIVE', alarmType: 'athan', alarmId: overlayKey, stage: 'ring_coord_complete', details: 'reason=user_stop' }),
          ev({ timeMs: windowStartMs + 120_000, source: 'NATIVE', alarmId: notifExpectedKey, stage: 'ring_coord_start' }),
          ev({ timeMs: windowStartMs + 124_000, source: 'NATIVE', alarmId: notifExpectedKey, stage: 'custom_notif_stop', details: 'reason=user_stop_notification' }),
          ev({ timeMs: windowStartMs + 124_020, source: 'NATIVE', alarmId: notifExpectedKey, stage: 'ring_coord_complete', details: 'reason=user_stop_notification' }),
        ],
      });
      assert.equal(res.verdict, 'PASS');
      assertEvidenceRange(res.evidenceLines);
    });

    test('FAIL on replay start after stop and INCONCLUSIVE when user steps incomplete', () => {
      const replay = evaluateTestNLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        overlayKey,
        notifBaseId,
        notifExpectedKey,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmType: 'athan', alarmId: overlayKey, stage: 'ring_coord_start' }),
          ev({ timeMs: windowStartMs + 3000, source: 'NATIVE', alarmType: 'athan', alarmId: overlayKey, stage: 'ring_coord_complete', details: 'reason=user_stop' }),
          ev({ timeMs: windowStartMs + 4500, source: 'NATIVE', alarmType: 'athan', alarmId: overlayKey, stage: 'ring_coord_start' }),
          ev({ timeMs: windowStartMs + 120_000, source: 'NATIVE', alarmId: notifExpectedKey, stage: 'ring_coord_start' }),
          ev({ timeMs: windowStartMs + 124_000, source: 'NATIVE', alarmId: notifExpectedKey, stage: 'custom_notif_stop', details: 'reason=user_stop_notification' }),
          ev({ timeMs: windowStartMs + 124_020, source: 'NATIVE', alarmId: notifExpectedKey, stage: 'ring_coord_complete', details: 'reason=user_stop_notification' }),
        ],
      });
      assert.equal(replay.verdict, 'FAIL');
      assert.match(replay.reason, /replay|إعادة تشغيل/);

      const incomplete = evaluateTestNLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        overlayKey,
        notifBaseId,
        notifExpectedKey,
        windowStartMs,
        ringLogs: [
          ev({ timeMs: windowStartMs + 1000, source: 'NATIVE', alarmType: 'athan', alarmId: overlayKey, stage: 'ring_coord_start' }),
          ev({ timeMs: windowStartMs + 3000, source: 'NATIVE', alarmType: 'athan', alarmId: overlayKey, stage: 'ring_coord_complete', details: 'reason=user_stop' }),
        ],
      });
      assert.equal(incomplete.verdict, 'INCONCLUSIVE');
    });
  });

  describe('DiagRunner integration, guards, restoration, and short result summary', () => {
    test('flag OFF produces immediate INCONCLUSIVE verdict without mutating salah_custom_alarms', async () => {
      localStorage.setItem('salah_diag_tests_enabled', 'true');
      const userAlarm: AlarmConfig = {
        id: 'user_alarm_1',
        title: 'منبه مستخدم',
        type: 'fixed',
        time: '06:00',
        enabled: true,
        soundType: 'istighfar',
        notifyMode: 'both',
        autoKhushu: false,
        days: [1, 2, 3],
      };
      safeSetJSON('salah_custom_alarms', [userAlarm]);

      setAthanPluginBridgeForTesting({
        getRingCoordinatorEnabled: async () => ({ enabled: false }),
      });

      const runner = new DiagRunner();
      const res = await runner.startTest(TEST_G_SPEC, {
        athanTimes: FAR_ATHAN_TIMES,
        customAlarms: [userAlarm],
        now: FIXED_NOW,
      });

      assert.equal(res.success, true);
      assert.equal(res.state?.phase, 'reported');
      assert.equal(res.state?.result?.verdict, 'INCONCLUSIVE');
      assert.match(res.state?.result?.reason || '', /flag OFF/);
      assert.deepEqual(safeGetJSON<AlarmConfig[]>('salah_custom_alarms', []), [userAlarm]);
    });

    test('testsDevMode=false rejects startTest and leaves alarms intact', async () => {
      localStorage.removeItem('salah_diag_tests_enabled');
      const runner = new DiagRunner();
      const res = await runner.startTest(TEST_G_SPEC, {
        athanTimes: FAR_ATHAN_TIMES,
        customAlarms: [],
        now: FIXED_NOW,
      });

      assert.equal(res.success, false);
      assert.match(res.error || '', /testsDevMode/);
      assert.equal(runner.getCurrentState(), null);
    });

    test('checkPrayerProximityGuard blocks near prayer when starting Task 10 tests', async () => {
      localStorage.setItem('salah_diag_tests_enabled', 'true');
      setAthanPluginBridgeForTesting({
        getRingCoordinatorEnabled: async () => ({ enabled: true }),
      });

      const runner = new DiagRunner();
      const nearPrayerTimes = [{ name: 'Asr', timeMs: FIXED_NOW + 3 * 60_000 }];
      const res = await runner.startTest(TEST_H_SPEC, {
        athanTimes: nearPrayerTimes,
        customAlarms: [],
        now: FIXED_NOW,
      });

      assert.equal(res.success, false);
      assert.match(res.error || '', /Asr|صلاة/);
    });

    test('Test J prepends synthetic alarms so listOrder is 0 and 1, then cancelTest restores existing alarms', async () => {
      localStorage.setItem('salah_diag_tests_enabled', 'true');
      const cancelledIds: string[] = [];
      setAthanPluginBridgeForTesting({
        getRingCoordinatorEnabled: async () => ({ enabled: true }),
        cancelAlarm: async (opts) => {
          if (opts.alarmId) cancelledIds.push(opts.alarmId);
          return { cancelled: true };
        },
      });

      const userAlarm: AlarmConfig = {
        id: 'user_existing_1',
        title: 'منبه سابق',
        type: 'fixed',
        time: '05:30',
        enabled: true,
        soundType: 'istighfar',
        notifyMode: 'both',
        autoKhushu: false,
        days: [0, 1, 2, 3, 4, 5, 6],
      };
      safeSetJSON('salah_custom_alarms', [userAlarm]);

      const runner = new DiagRunner();
      const res = await runner.startTest(TEST_J_SPEC, {
        athanTimes: FAR_ATHAN_TIMES,
        customAlarms: [userAlarm],
        now: FIXED_NOW,
      });

      assert.equal(res.success, true);
      assert.equal(res.state?.phase, 'waiting');
      const scheduledList = safeGetJSON<AlarmConfig[]>('salah_custom_alarms', []);
      assert.equal(scheduledList.length, 3);
      assert.ok(scheduledList[0].id.endsWith('_j0'));
      assert.ok(scheduledList[1].id.endsWith('_j1'));
      assert.equal(scheduledList[2].id, 'user_existing_1');
      assert.equal(scheduledList[0].time, scheduledList[1].time);

      await runner.cancelTest('test cleanup');
      const restored = safeGetJSON<AlarmConfig[]>('salah_custom_alarms', []);
      assert.deepEqual(restored, [userAlarm]);
      assert.ok(cancelledIds.some((id) => id.endsWith('_j0')));
      assert.ok(cancelledIds.some((id) => id.endsWith('_j1')));
    });

    test('Test I calls enqueueTestAthanForDiagnostics and cancelTest calls stopAthan', async () => {
      localStorage.setItem('salah_diag_tests_enabled', 'true');
      let enqueuedCalled = false;
      let stoppedAthan = false;
      setAthanPluginBridgeForTesting({
        getRingCoordinatorEnabled: async () => ({ enabled: true }),
        enqueueTestAthanForDiagnostics: async (opts) => {
          enqueuedCalled = true;
          assert.equal(opts.testsDevMode, true);
          return { enqueued: true, prayerKey: opts.prayerKey };
        },
        stopAthan: async () => {
          stoppedAthan = true;
          return { stopped: true };
        },
        cancelAlarm: async () => ({ cancelled: true }),
      });

      const runner = new DiagRunner();
      const res = await runner.startTest(TEST_I_SPEC, {
        athanTimes: FAR_ATHAN_TIMES,
        customAlarms: [],
        now: FIXED_NOW,
      });

      assert.equal(res.success, true);
      assert.equal(enqueuedCalled, true);

      await runner.cancelTest('stop test i');
      assert.equal(stoppedAthan, true);
    });

    test('Test K blocks with INCONCLUSIVE when Khushu is already active, and summary formatter prints concise output', async () => {
      localStorage.setItem('salah_diag_tests_enabled', 'true');
      setAthanPluginBridgeForTesting({
        getRingCoordinatorEnabled: async () => ({ enabled: true }),
        cancelAlarm: async () => ({ cancelled: true }),
      });
      setKhushuPluginBridgeForTesting({
        getStatus: async () => ({
          active: true,
          mode: 'silent',
          durationMinutes: 10,
          remainingSeconds: 500,
          hasPermission: true,
          ringerMode: 0,
        }),
        deactivate: async () => ({ active: false }),
      });

      const runner = new DiagRunner();
      const res = await runner.startTest(TEST_K_SPEC, {
        athanTimes: FAR_ATHAN_TIMES,
        customAlarms: [],
        now: FIXED_NOW,
      });

      assert.equal(res.success, true);
      assert.equal(res.state?.phase, 'reported');
      assert.equal(res.state?.result?.verdict, 'INCONCLUSIVE');
      assert.equal(res.state?.result?.testId, TEST_K_ID);

      const latest = loadTask10LatestResult();
      assert.ok(latest);
      assert.equal(latest.testId, TEST_K_ID);
      assert.equal(latest.verdict, 'INCONCLUSIVE');

      const summary = formatTask10ShortResultSummary(latest);
      assert.match(summary, new RegExp(`testId: ${TEST_K_ID}`));
      assert.match(summary, /verdict: INCONCLUSIVE/);
      assert.match(summary, /timestamp:/);
      assert.match(summary, /evidence:\n1\./);
    });

    test('Test K setup deactivates prior active Khushu session and proceeds when deactivation succeeds', async () => {
      localStorage.setItem('salah_diag_tests_enabled', 'true');
      let khushuActive = true;
      let deactivateCalls = 0;
      setAthanPluginBridgeForTesting({
        getRingCoordinatorEnabled: async () => ({ enabled: true }),
        cancelAlarm: async () => ({ cancelled: true }),
      });
      setKhushuPluginBridgeForTesting({
        getStatus: async () => ({
          active: khushuActive,
          mode: 'silent',
          durationMinutes: 10,
          remainingSeconds: khushuActive ? 500 : 0,
          hasPermission: true,
          ringerMode: khushuActive ? 0 : 2,
          interruptionFilter: khushuActive ? 4 : 1,
        }),
        deactivate: async () => {
          deactivateCalls += 1;
          khushuActive = false;
          return { active: false };
        },
      });

      const runner = new DiagRunner();
      const res = await runner.startTest(TEST_K_SPEC, {
        athanTimes: FAR_ATHAN_TIMES,
        customAlarms: [],
        now: FIXED_NOW,
      });

      assert.equal(deactivateCalls, 1);
      assert.equal(res.success, true);
      assert.equal(res.state?.phase, 'waiting');
      await runner.cancelTest('cleanup');
    });
  });
});
