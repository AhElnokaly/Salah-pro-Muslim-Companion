/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AlarmConfig } from '../../../types';
import { safeGetJSON, safeRemoveItem, safeSetJSON } from '../../../utils/storage';
import { checkPrayerProximityGuard, PrayerGuardCheckResult } from '../diagRunner';
import {
  clampEvidenceLines,
  formatTask10ShortResultSummary,
  isTask10TestId,
  Task10ShortResultRecord,
} from './task10DiagHelpers';
import { TEST_G_ID } from './testG_customAlarmCoordinator';
import { TEST_I_ID } from './testI_customAlarmBehindAthan';
import { TEST_J_ID } from './testJ_sameMinuteListOrder';
import { TEST_K_ID } from './testK_customAlarmAutoKhushu';

export const TASK10_BATCH_RESULTS_STORAGE_KEY = 'salah_task10_batch_results';

export const TASK10_BATCH_ORDER = [
  TEST_G_ID,
  TEST_I_ID,
  TEST_J_ID,
  TEST_K_ID,
] as const;

export type Task10BatchTestId = (typeof TASK10_BATCH_ORDER)[number];

export interface Task10BatchTestMeta {
  id: Task10BatchTestId;
  shortLabel: 'G' | 'I' | 'J' | 'K';
  title: string;
  estimatedMinutes: number;
  guardMinutes: number;
  needsAppOpen: boolean;
  lockNote: string;
}

export const TASK10_BATCH_META: Record<Task10BatchTestId, Task10BatchTestMeta> = {
  [TEST_G_ID]: {
    id: TEST_G_ID,
    shortLabel: 'G',
    title: 'Test G: منبه مخصص',
    estimatedMinutes: 3,
    guardMinutes: 5,
    needsAppOpen: false,
    lockNote: 'مجدول عبر AlarmManager؛ يمكن قفل الهاتف والتقييم لاحقاً.',
  },
  [TEST_I_ID]: {
    id: TEST_I_ID,
    shortLabel: 'I',
    title: 'Test I: منبه أثناء الأذان',
    estimatedMinutes: 3,
    guardMinutes: 5,
    needsAppOpen: true,
    lockNote: 'الأذان الاختباري يُجدول بمؤقت داخل التطبيق (postDelayed)؛ أبقِ التطبيق مفتوحاً.',
  },
  [TEST_J_ID]: {
    id: TEST_J_ID,
    shortLabel: 'J',
    title: 'Test J: نفس الدقيقة (0 و 1)',
    estimatedMinutes: 4,
    guardMinutes: 5,
    needsAppOpen: false,
    lockNote: 'مجدول عبر AlarmManager؛ يمكن قفل الهاتف والتقييم لاحقاً.',
  },
  [TEST_K_ID]: {
    id: TEST_K_ID,
    shortLabel: 'K',
    title: 'Test K: خشوع تلقائي ويدوي',
    estimatedMinutes: 6,
    guardMinutes: 8,
    needsAppOpen: true,
    lockNote: 'خطوة الخشوع اليدوي تعمل بمؤقت JS داخل الشاشة؛ يجب بقاء التطبيق مفتوحاً.',
  },
};

export interface Task10BatchPlan {
  orderedIds: Task10BatchTestId[];
  totalEstimatedMinutes: number;
  totalGuardMinutes: number;
  requiresAppOpenIds: Task10BatchTestId[];
  canLockIds: Task10BatchTestId[];
  appOpenWarning: string | null;
}

export interface Task10BatchProgress {
  index: number;
  total: number;
  currentTestId: Task10BatchTestId;
  resultsSoFar: Task10ShortResultRecord[];
}

export interface RunTask10BatchResult {
  started: boolean;
  blockedReason?: string;
  cancelled: boolean;
  results: Task10ShortResultRecord[];
  plan: Task10BatchPlan;
}

export function estimateBatchPlan(selectedTestIds: string[]): Task10BatchPlan {
  const selectedSet = new Set(selectedTestIds);
  const orderedIds = TASK10_BATCH_ORDER.filter((id) => selectedSet.has(id));

  let totalEstimatedMinutes = 0;
  let totalGuardMinutes = 0;
  const requiresAppOpenIds: Task10BatchTestId[] = [];
  const canLockIds: Task10BatchTestId[] = [];

  for (const id of orderedIds) {
    const meta = TASK10_BATCH_META[id];
    totalEstimatedMinutes += meta.estimatedMinutes;
    totalGuardMinutes += meta.guardMinutes;
    if (meta.needsAppOpen) {
      requiresAppOpenIds.push(id);
    } else {
      canLockIds.push(id);
    }
  }

  let appOpenWarning: string | null = null;
  if (requiresAppOpenIds.length > 0) {
    const openLabels = requiresAppOpenIds.map((id) => TASK10_BATCH_META[id].shortLabel).join('، ');
    const lockLabels = canLockIds.map((id) => TASK10_BATCH_META[id].shortLabel).join('، ');
    appOpenWarning = lockLabels
      ? `الاختبارات (${openLabels}) تتطلب بقاء التطبيق مفتوحاً أثناء تشغيل المجموعة. أما (${lockLabels}) فيمكن جدولتها منفردة وقفل الهاتف ثم تقييمها لاحقاً.`
      : `الاختبارات المختارة (${openLabels}) تتطلب بقاء التطبيق مفتوحاً طوال مدة التشغيل.`;
  } else if (canLockIds.length > 0) {
    const lockLabels = canLockIds.map((id) => TASK10_BATCH_META[id].shortLabel).join('، ');
    appOpenWarning = `الاختبارات المختارة (${lockLabels}) لا تتطلب مؤقتات JS داخل الشاشة ويمكن جدولتها منفردة وقفل الهاتف ثم تقييمها لاحقاً.`;
  }

  return {
    orderedIds,
    totalEstimatedMinutes,
    totalGuardMinutes,
    requiresAppOpenIds,
    canLockIds,
    appOpenWarning,
  };
}

export function checkBatchPrayerProximityGuard(params: {
  selectedTestIds: string[];
  athanTimes?: Array<{ name: string; timeMs: number }>;
  customAlarms?: AlarmConfig[];
  now?: number;
}): PrayerGuardCheckResult & { plan: Task10BatchPlan } {
  const plan = estimateBatchPlan(params.selectedTestIds);
  if (plan.orderedIds.length === 0) {
    return {
      allowed: false,
      reason: 'يرجى اختيار اختبار واحد على الأقل لتشغيل المجموعة.',
      plan,
    };
  }

  const guard = checkPrayerProximityGuard({
    athanTimes: params.athanTimes,
    customAlarms: params.customAlarms,
    testDurationMinutes: plan.totalGuardMinutes,
    now: params.now,
  });

  return { ...guard, plan };
}

export function saveTask10BatchResults(records: Task10ShortResultRecord[]): void {
  const normalized = records.map((r) => ({
    testId: r.testId,
    verdict: r.verdict,
    evidenceLines: clampEvidenceLines(r.evidenceLines || [], `verdict=${r.verdict}`),
    timestampMs: r.timestampMs || Date.now(),
  }));
  safeSetJSON(TASK10_BATCH_RESULTS_STORAGE_KEY, normalized);
}

export function loadTask10BatchResults(): Task10ShortResultRecord[] {
  const stored = safeGetJSON<Task10ShortResultRecord[]>(TASK10_BATCH_RESULTS_STORAGE_KEY, []);
  if (!Array.isArray(stored)) return [];
  return stored
    .filter((r) => r && isTask10TestId(r.testId))
    .map((r) => ({
      testId: r.testId,
      verdict: r.verdict,
      evidenceLines: clampEvidenceLines(r.evidenceLines || [], `verdict=${r.verdict}`),
      timestampMs: r.timestampMs || 0,
    }));
}

export function clearTask10BatchResults(): void {
  safeRemoveItem(TASK10_BATCH_RESULTS_STORAGE_KEY);
}

export function formatTask10BatchSummary(records: Task10ShortResultRecord[]): string {
  if (!records || records.length === 0) {
    return 'batch_total: 0';
  }

  let passCount = 0;
  let failCount = 0;
  let inconclusiveCount = 0;

  for (const r of records) {
    if (r.verdict === 'PASS' || r.verdict === 'SUPPORTS_HYPOTHESIS') {
      passCount += 1;
    } else if (r.verdict === 'FAIL' || r.verdict === 'REFUTED') {
      failCount += 1;
    } else {
      inconclusiveCount += 1;
    }
  }

  const header = `batch_total: ${records.length} | PASS: ${passCount} | FAIL: ${failCount} | INCONCLUSIVE: ${inconclusiveCount}`;
  const blocks = records.map((r) => formatTask10ShortResultSummary(r));
  return `${header}\n\n${blocks.join('\n---\n')}`;
}

export interface RunTask10BatchParams {
  selectedTestIds: string[];
  athanTimes?: Array<{ name: string; timeMs: number }>;
  customAlarms?: AlarmConfig[];
  now?: () => number;
  runSingleTest: (testId: Task10BatchTestId) => Promise<Task10ShortResultRecord>;
  resetOrRestore: (testId: Task10BatchTestId) => Promise<void>;
  onProgress?: (progress: Task10BatchProgress) => void;
  shouldCancel?: () => boolean;
  saveBatchResults?: (records: Task10ShortResultRecord[]) => void;
}

export async function runTask10Batch(
  params: RunTask10BatchParams
): Promise<RunTask10BatchResult> {
  const nowFn = params.now ?? (() => Date.now());
  const saveFn = params.saveBatchResults ?? saveTask10BatchResults;

  const guard = checkBatchPrayerProximityGuard({
    selectedTestIds: params.selectedTestIds,
    athanTimes: params.athanTimes,
    customAlarms: params.customAlarms,
    now: nowFn(),
  });

  if (!guard.allowed) {
    return {
      started: false,
      blockedReason: guard.reason,
      cancelled: false,
      results: [],
      plan: guard.plan,
    };
  }

  const results: Task10ShortResultRecord[] = [];
  let cancelled = false;

  for (let i = 0; i < guard.plan.orderedIds.length; i++) {
    if (params.shouldCancel?.()) {
      cancelled = true;
      break;
    }

    const testId = guard.plan.orderedIds[i];
    params.onProgress?.({
      index: i + 1,
      total: guard.plan.orderedIds.length,
      currentTestId: testId,
      resultsSoFar: [...results],
    });

    let record: Task10ShortResultRecord;
    try {
      record = await params.runSingleTest(testId);
    } catch (err: any) {
      const msg = err?.message ? String(err.message) : 'batch_test_error';
      record = {
        testId,
        verdict: 'INCONCLUSIVE',
        evidenceLines: clampEvidenceLines([`error=${msg}`], `verdict=INCONCLUSIVE`),
        timestampMs: nowFn(),
      };
    } finally {
      try {
        await params.resetOrRestore(testId);
      } catch (restoreErr: any) {
        console.warn(`[Task10Batch] restore error after ${testId}:`, restoreErr);
      }
    }

    results.push(record);
    saveFn(results);
  }

  return {
    started: true,
    cancelled,
    results,
    plan: guard.plan,
  };
}
