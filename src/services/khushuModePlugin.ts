/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { registerPlugin } from '@capacitor/core';
import { safeGetJSON, safeSetJSON } from '../utils/storage';

export type KhushuModeType = 'silent' | 'dnd';

export interface KhushuStatusResult {
  active: boolean;
  mode: KhushuModeType;
  durationMinutes: number;
  remainingSeconds: number;
  hasPermission: boolean;
  activatedAt?: number;
  endAtMs?: number;
  hasPendingRestoreAlarm?: boolean;
  pendingManualRestore?: boolean;
  ringerMode?: number;
  interruptionFilter?: number;
}

export interface KhushuDeactivateResult {
  active: boolean;
  executed?: boolean;
  verified?: boolean;
  ringerMode?: number;
  interruptionFilter?: number;
  requestedRinger?: number;
  requestedFilter?: number;
  pendingManualRestore?: boolean;
  ringerStatus?: string;
  filterStatus?: string;
  reason?: string;
}

export type OverlapTestId = 'T1' | 'T2' | 'T3' | 'T4';
export type OverlapVerdict = 'PASS' | 'FAIL' | 'BLOCKED' | 'INVALID';

export interface OverlapSuiteSnapshot {
  ringerMode: number;
  interruptionFilter: number;
  ringerLabel?: string;
  filterLabel?: string;
  ringVolume?: number;
  ringMaxVolume?: number;
  ringMuted?: boolean;
}

export interface OverlapSuiteBoundSlot {
  prayerSlotKey: string;
  prayerToken: string;
  prayerName: string;
  athanKey: string;
  athanTimeMs: number;
  alarmKey: string;
  alarmName: string;
  alarmTimeMs: number;
  alarmDurationMinutes: number;
  alarmKhushuMode: string;
  alarmSoundType: string;
  alarmNotifyMode: string;
}

export interface OverlapSuiteActivationRecord {
  source: string;
  timeMs: number;
  mode: string;
  durationMinutes: number;
  savedOriginalRinger: number | null;
  savedOriginalFilter: number | null;
  ringerUntouchedForDnd?: boolean;
  result: string;
  ringerAfter?: number;
  filterAfter?: number;
  ringVolume?: number;
  ringMaxVolume?: number;
  ringMuted?: boolean;
}

export interface OverlapSuiteRestoreRecord {
  timeMs: number;
  source: string;
  beforeRinger: number;
  beforeFilter: number;
  afterRinger: number;
  afterFilter: number;
  verified: boolean;
  executed: boolean;
}

export interface OverlapSuiteFilterSample {
  timeMs: number;
  ringerMode: number;
  interruptionFilter: number;
  source: string;
  ringVolume?: number;
  ringMaxVolume?: number;
  ringMuted?: boolean;
}

export interface OverlapSuiteCleanupRecord {
  executedRealRestore?: boolean;
  forcedPreTestState?: boolean;
  dndPermissionGranted?: boolean;
  preTestRinger?: number;
  preTestFilter?: number;
  afterRinger?: number;
  afterFilter?: number;
  afterRingVolume?: number;
  afterRingMaxVolume?: number;
  afterRingMuted?: boolean;
  isActiveCleared?: boolean;
  pendingAlarmCleared?: boolean;
  matchesPreTest?: boolean;
  timeMs?: number;
  errors?: string[];
}

export interface OverlapSuiteExpectedVsActualItem {
  parameter: string;
  expected: string | number;
  actual: string | number;
  match: boolean;
}

export interface OverlapSuiteTestRecord {
  suiteId: string;
  testId: OverlapTestId;
  verdict: OverlapVerdict;
  brokenConditions: string[];
  summary: string;
  commitHash: string;
  recordedAtMs: number;
  startedAt?: number;
  slot?: OverlapSuiteBoundSlot | null;
  preTestSnapshot?: OverlapSuiteSnapshot | null;
  preFirstActivationSnapshot?: OverlapSuiteSnapshot | null;
  finalRingerMode?: number;
  finalInterruptionFilter?: number;
  expectedFirstEndMs?: number;
  expectedSecondEndMs?: number;
  laterEndMs?: number;
  athanStartMs?: number;
  athanCompleteMs?: number;
  athanStopMs?: number;
  athanStopReason?: string;
  athanStopSource?: string;
  activations?: OverlapSuiteActivationRecord[];
  restores?: OverlapSuiteRestoreRecord[];
  filterSamples?: OverlapSuiteFilterSample[];
  expectedVsActual?: OverlapSuiteExpectedVsActualItem[];
  cleanup?: OverlapSuiteCleanupRecord;
  dndSourceLabel?: string;
  coverageNote?: string;
  durationWarning?: string;
}

export interface OverlapSuiteActiveTest {
  testId: OverlapTestId;
  phase: string;
  startedAt: number;
  slot?: OverlapSuiteBoundSlot | null;
  manualScheduledAtMs?: number;
  setDndScheduledAtMs?: number;
  expectedFirstEndMs?: number;
  expectedSecondEndMs?: number;
  laterEndMs?: number;
  durationWarning?: string;
  dndSourceLabel?: string;
  coverageNote?: string;
  callDetected?: boolean;
  callDetectedReason?: string;
}

export interface OverlapSuiteState {
  suiteId: string;
  status: 'RUNNING' | 'COMPLETED' | 'CANCELLED' | string;
  commitHash: string;
  startedAt: number;
  finishedAt?: number;
  currentIndex: number;
  queue: OverlapTestId[];
  selectedTestId?: OverlapTestId | null;
  usedPrayerSlotKeys?: string[];
  verdicts: OverlapVerdict[];
  stopReason?: string | null;
  callDetectionMode?: string;
  activeTest?: OverlapSuiteActiveTest | null;
  cancelCleanup?: OverlapSuiteCleanupRecord;
}

export interface OverlapSuiteStatusResult {
  running: boolean;
  state: OverlapSuiteState | null;
  results: OverlapSuiteTestRecord[];
}

export interface OverlapSuiteStartResult {
  started: boolean;
  suiteId?: string;
  state?: OverlapSuiteState;
  error?: string;
}

export interface OverlapSuiteCancelResult {
  cancelled: boolean;
  cleanup?: OverlapSuiteCleanupRecord;
}

export interface KhushuModePluginInterface {
  checkPermission(): Promise<{ granted: boolean }>;
  requestPermission(): Promise<{ requested: boolean }>;
  activate(options: { mode: KhushuModeType; durationMinutes: number; origin?: string }): Promise<{
    active: boolean;
    mode: KhushuModeType;
    durationMinutes: number;
    endAtMs?: number;
    alreadyActive?: boolean;
    extended?: boolean;
  }>;
  deactivate(): Promise<KhushuDeactivateResult>;
  getStatus(): Promise<KhushuStatusResult>;
  startOverlapSuite(options?: { commitHash?: string; testId?: OverlapTestId }): Promise<OverlapSuiteStartResult>;
  cancelOverlapSuite(options?: { reason?: string }): Promise<OverlapSuiteCancelResult>;
  getOverlapSuiteStatus(): Promise<OverlapSuiteStatusResult>;
  clearOverlapSuiteResults(): Promise<{ cleared: boolean; error?: string }>;
}

let khushuPluginBridgeForTesting: Partial<KhushuModePluginInterface> | null = null;
export function setKhushuPluginBridgeForTesting(bridge: Partial<KhushuModePluginInterface> | null): void {
  khushuPluginBridgeForTesting = bridge;
}

// Fallback implementation for web preview environments
class KhushuModeWebFallback implements KhushuModePluginInterface {
  private STORAGE_KEY = 'hemmaty_khushu_web_state';

  private getState(): {
    active: boolean;
    mode: KhushuModeType;
    durationMinutes: number;
    activatedAt: number;
  } {
    return safeGetJSON(this.STORAGE_KEY, {
      active: false,
      mode: 'silent' as KhushuModeType,
      durationMinutes: 30,
      activatedAt: 0,
    });
  }

  async checkPermission(): Promise<{ granted: boolean }> {
    if (khushuPluginBridgeForTesting?.checkPermission) {
      return khushuPluginBridgeForTesting.checkPermission();
    }
    return { granted: true };
  }

  async requestPermission(): Promise<{ requested: boolean }> {
    if (khushuPluginBridgeForTesting?.requestPermission) {
      return khushuPluginBridgeForTesting.requestPermission();
    }
    return { requested: true };
  }

  async activate(options: { mode: KhushuModeType; durationMinutes: number; origin?: string }): Promise<{
    active: boolean;
    mode: KhushuModeType;
    durationMinutes: number;
    endAtMs?: number;
    alreadyActive?: boolean;
    extended?: boolean;
  }> {
    if (khushuPluginBridgeForTesting?.activate) {
      return khushuPluginBridgeForTesting.activate(options);
    }
    const state = this.getState();
    if (state.active && state.activatedAt > 0) {
      const endAtMs = state.activatedAt + state.durationMinutes * 60_000;
      return {
        active: true,
        mode: state.mode,
        durationMinutes: state.durationMinutes,
        endAtMs,
        alreadyActive: true,
        extended: false,
      };
    }
    const now = Date.now();
    const durationMinutes = options.durationMinutes || 30;
    const newState = {
      active: true,
      mode: options.mode || 'silent',
      durationMinutes,
      activatedAt: now,
    };
    safeSetJSON(this.STORAGE_KEY, newState);
    return {
      active: true,
      mode: newState.mode,
      durationMinutes: newState.durationMinutes,
      endAtMs: now + durationMinutes * 60_000,
      alreadyActive: false,
      extended: false,
    };
  }

  async deactivate(): Promise<KhushuDeactivateResult> {
    if (khushuPluginBridgeForTesting?.deactivate) {
      return khushuPluginBridgeForTesting.deactivate();
    }
    const state = this.getState();
    state.active = false;
    state.activatedAt = 0;
    safeSetJSON(this.STORAGE_KEY, state);
    return { active: false, executed: true, verified: true };
  }

  async getStatus(): Promise<KhushuStatusResult> {
    if (khushuPluginBridgeForTesting?.getStatus) {
      return khushuPluginBridgeForTesting.getStatus();
    }
    const state = this.getState();
    let remainingSeconds = 0;
    if (state.active && state.activatedAt > 0) {
      const elapsedMs = Date.now() - state.activatedAt;
      const totalMs = state.durationMinutes * 60 * 1000;
      const leftMs = totalMs - elapsedMs;
      remainingSeconds = leftMs > 0 ? Math.floor(leftMs / 1000) : 0;
      if (leftMs <= 0) {
        state.active = false;
        safeSetJSON(this.STORAGE_KEY, state);
      }
    }

    const isActive = state.active && remainingSeconds > 0;
    return {
      active: isActive,
      mode: state.mode,
      durationMinutes: state.durationMinutes,
      remainingSeconds,
      hasPermission: true,
      activatedAt: state.activatedAt,
      hasPendingRestoreAlarm: isActive,
      pendingManualRestore: false,
      ringerMode: isActive ? 0 : 2,
      interruptionFilter: isActive ? (state.mode === 'dnd' ? 4 : 1) : 1,
    };
  }

  async startOverlapSuite(options?: { commitHash?: string; testId?: OverlapTestId }): Promise<OverlapSuiteStartResult> {
    if (khushuPluginBridgeForTesting?.startOverlapSuite) {
      return khushuPluginBridgeForTesting.startOverlapSuite(options);
    }
    return {
      started: false,
      error: 'مجموعة اختبارات تداخل الخشوع تعمل على تطبيق أندرويد الأصلي فقط.',
    };
  }

  async cancelOverlapSuite(options?: { reason?: string }): Promise<OverlapSuiteCancelResult> {
    if (khushuPluginBridgeForTesting?.cancelOverlapSuite) {
      return khushuPluginBridgeForTesting.cancelOverlapSuite(options);
    }
    return { cancelled: true };
  }

  async getOverlapSuiteStatus(): Promise<OverlapSuiteStatusResult> {
    if (khushuPluginBridgeForTesting?.getOverlapSuiteStatus) {
      return khushuPluginBridgeForTesting.getOverlapSuiteStatus();
    }
    return { running: false, state: null, results: [] };
  }

  async clearOverlapSuiteResults(): Promise<{ cleared: boolean; error?: string }> {
    if (khushuPluginBridgeForTesting?.clearOverlapSuiteResults) {
      return khushuPluginBridgeForTesting.clearOverlapSuiteResults();
    }
    return { cleared: true };
  }
}

export const KhushuMode = registerPlugin<KhushuModePluginInterface>('KhushuMode', {
  web: () => new KhushuModeWebFallback(),
});
