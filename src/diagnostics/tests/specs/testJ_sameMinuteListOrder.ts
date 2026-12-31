/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { buildCustomAlarmNativeKey, RingDiagnosticEvent } from '../../../services/athanAlarmPlugin';
import { AlarmConfig } from '../../../types';
import { DIAG_ALARM_PREFIX, DiagContext, DiagResult, DiagTestSpec } from '../diagTypes';
import {
  buildTask10DiagResult,
  checkTask10SetupPreconditions,
  clampEvidenceLines,
  fetchTask10Logs,
  filterRingEventsForAlarm,
  formatLocalClockAndDate,
  parseDetailsKV,
  prependSyntheticAlarms,
  PureEvalOutcome,
  readTask10EvalPreconditions,
  resolveFutureMinuteTargetMs,
} from './task10DiagHelpers';

export const TEST_J_ID = 'task10-j-same-minute-order';
export const TEST_J_COLLECT_AFTER_MS = 50_000;
export const TEST_J_INITIAL_WAIT_MS = 12_000;
export const TEST_J_GAP_AFTER_MS = 2_000;
export const TEST_J_ORDER1_ESTIMATE_MS = 8_000;
export const TEST_J_DYNAMIC_MARGIN_MS = 25_000;
export const TEST_J_WAIT_FOR_COMPLETION_TIMEOUT_MS = 45_000;
export const TEST_J_WAIT_POLL_INTERVAL_MS = 2_000;

export function computeTestJDynamicTimeoutMs(params?: {
  order0ElapsedMs?: number;
  order1EstimateMs?: number;
  gapAfterMs?: number;
  marginMs?: number;
}): number {
  const order0Elapsed = Math.max(0, params?.order0ElapsedMs ?? 8_000);
  const order1Estimate = Math.max(0, params?.order1EstimateMs ?? TEST_J_ORDER1_ESTIMATE_MS);
  const gapAfter = Math.max(0, params?.gapAfterMs ?? TEST_J_GAP_AFTER_MS);
  const margin = Math.max(0, params?.marginMs ?? TEST_J_DYNAMIC_MARGIN_MS);
  return order0Elapsed + gapAfter + order1Estimate + margin;
}

const TEST_J_TERMINAL_STAGES = new Set([
  'native_mp_complete',
  'ring_coord_complete',
  'native_mp_error',
  'native_mp_stop',
  'ring_coord_timeout',
  'ring_coord_skip',
]);

function hasTerminalEvent(events: RingDiagnosticEvent[]): boolean {
  return events.some((e) => TEST_J_TERMINAL_STAGES.has(e.stage));
}

function describeMissingTerminal(
  label: string,
  events: RingDiagnosticEvent[],
  startEvt: RingDiagnosticEvent | undefined,
  completeEvt: RingDiagnosticEvent | undefined,
  nowMs?: number
): { kind: 'complete' | 'error' | 'timeout' | 'stopped' | 'still_playing' | 'never_started'; detail: string } {
  if (completeEvt) return { kind: 'complete', detail: `${label}: completed` };

  const mpErr = events.find((e) => e.stage === 'native_mp_error');
  if (mpErr) {
    const r = parseDetailsKV(mpErr.details).reason || mpErr.details || 'unknown';
    return { kind: 'error', detail: `${label}: native_mp_error (${r})` };
  }

  const coordTimeout = events.find((e) => e.stage === 'ring_coord_timeout');
  if (coordTimeout) {
    const r = parseDetailsKV(coordTimeout.details).reason || 'safety_timeout';
    return { kind: 'timeout', detail: `${label}: ring_coord_timeout (${r})` };
  }

  const mpStop = events.find((e) => e.stage === 'native_mp_stop');
  if (mpStop) {
    const r = parseDetailsKV(mpStop.details).reason || 'stopped';
    return { kind: 'stopped', detail: `${label}: native_mp_stop (${r})` };
  }

  if (startEvt) {
    const elapsedSuffix =
      nowMs && startEvt.timeMs ? ` after ${Math.max(0, nowMs - startEvt.timeMs)}ms` : '';
    return { kind: 'still_playing', detail: `${label}: still_playing (no complete event${elapsedSuffix})` };
  }

  return { kind: 'never_started', detail: `${label}: never_started (no native_mp_start event)` };
}

export interface WaitForTestJCompletionParams {
  alarm0BaseId: string;
  alarm0ExpectedNativeKey: string;
  alarm1BaseId: string;
  alarm1ExpectedNativeKey: string;
  windowStartMs: number;
  maxWaitMs?: number;
  pollIntervalMs?: number;
  fetchLogs?: () => Promise<{ ringLogs: RingDiagnosticEvent[] }>;
  sleep?: (ms: number) => Promise<void>;
  now?: () => number;
}

export async function waitForTestJCompletion(
  params: WaitForTestJCompletionParams
): Promise<{ ringLogs: RingDiagnosticEvent[]; collectedAt: number; waitedMs: number }> {
  const fetchLogs = params.fetchLogs ?? fetchTask10Logs;
  const sleep = params.sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));
  const now = params.now ?? (() => Date.now());
  const maxWaitMs = params.maxWaitMs ?? TEST_J_WAIT_FOR_COMPLETION_TIMEOUT_MS;
  const pollIntervalMs = params.pollIntervalMs ?? TEST_J_WAIT_POLL_INTERVAL_MS;

  const startWaitMs = now();
  const deadlineMs = startWaitMs + Math.max(0, maxWaitMs);

  let collectedAt = startWaitMs;
  let { ringLogs } = await fetchLogs();

  while (true) {
    const events0 = filterRingEventsForAlarm(ringLogs, {
      baseAlarmId: params.alarm0BaseId,
      expectedNativeKey: params.alarm0ExpectedNativeKey,
      windowStartMs: params.windowStartMs,
      windowEndMs: collectedAt,
    });
    const events1 = filterRingEventsForAlarm(ringLogs, {
      baseAlarmId: params.alarm1BaseId,
      expectedNativeKey: params.alarm1ExpectedNativeKey,
      windowStartMs: params.windowStartMs,
      windowEndMs: collectedAt,
    });

    if (hasTerminalEvent(events0) && hasTerminalEvent(events1)) {
      break;
    }

    const currentNow = now();
    if (currentNow >= deadlineMs) {
      collectedAt = currentNow;
      break;
    }

    const delayMs = Math.min(pollIntervalMs, Math.max(0, deadlineMs - currentNow));
    await sleep(delayMs);
    collectedAt = now();
    ({ ringLogs } = await fetchLogs());
  }

  return {
    ringLogs,
    collectedAt,
    waitedMs: Math.max(0, collectedAt - startWaitMs),
  };
}

export interface EvaluateTestJInput {
  testsDevMode: boolean;
  ringCoordinatorEnabled: boolean;
  blockedReason?: string;
  alarm0BaseId: string;
  alarm0ExpectedNativeKey: string;
  alarm1BaseId: string;
  alarm1ExpectedNativeKey: string;
  windowStartMs: number;
  windowEndMs?: number;
  ringLogs: RingDiagnosticEvent[];
}

export function evaluateTestJLogs(input: EvaluateTestJInput): PureEvalOutcome {
  if (!input.testsDevMode) {
    const reason = input.blockedReason || 'وضع الفحص (testsDevMode) غير مفعّل.';
    return {
      verdict: 'INCONCLUSIVE',
      reason,
      evidenceLines: clampEvidenceLines(['testsDevMode=false'], reason),
      expectedVsActual: [],
      evidenceList: [],
    };
  }

  if (!input.ringCoordinatorEnabled) {
    const reason = input.blockedReason || 'ميزة RingCoordinator متوقفة (flag OFF)؛ فعّلها ثم أعد الاختبار.';
    return {
      verdict: 'INCONCLUSIVE',
      reason,
      evidenceLines: clampEvidenceLines(['ringCoordinatorEnabled=false'], reason),
      expectedVsActual: [],
      evidenceList: [],
    };
  }

  const events0 = filterRingEventsForAlarm(input.ringLogs, {
    baseAlarmId: input.alarm0BaseId,
    expectedNativeKey: input.alarm0ExpectedNativeKey,
    windowStartMs: input.windowStartMs,
    windowEndMs: input.windowEndMs,
  });
  const events1 = filterRingEventsForAlarm(input.ringLogs, {
    baseAlarmId: input.alarm1BaseId,
    expectedNativeKey: input.alarm1ExpectedNativeKey,
    windowStartMs: input.windowStartMs,
    windowEndMs: input.windowEndMs,
  });

  const start0 = events0.find((e) => e.stage === 'native_mp_start');
  const complete0 = events0.find((e) => e.stage === 'native_mp_complete');
  const coordStart0 = events0.find((e) => e.stage === 'ring_coord_start');
  const coordComplete0 = events0.find((e) => e.stage === 'ring_coord_complete');

  const start1 = events1.find((e) => e.stage === 'native_mp_start');
  const complete1 = events1.find((e) => e.stage === 'native_mp_complete');
  const coordStart1 = events1.find((e) => e.stage === 'ring_coord_start');
  const coordComplete1 = events1.find((e) => e.stage === 'ring_coord_complete');

  const skips = [...events0, ...events1].filter((e) => e.stage === 'ring_coord_skip');
  const end0Time = complete0?.timeMs ?? coordComplete0?.timeMs ?? 0;
  const start0Time = start0?.timeMs ?? coordStart0?.timeMs ?? 0;
  const start1Time = start1?.timeMs ?? coordStart1?.timeMs ?? 0;
  const gapMs = complete0 && start1 ? (start1.timeMs ?? 0) - (complete0.timeMs ?? 0) : null;
  const timerGapMs =
    coordComplete0 && coordStart1
      ? (coordStart1.timeMs ?? 0) - (coordComplete0.timeMs ?? 0)
      : null;
  const startLatencyMs =
    coordStart1 && start1
      ? (start1.timeMs ?? 0) - (coordStart1.timeMs ?? 0)
      : null;

  const status0 = describeMissingTerminal('order0', events0, start0 ?? coordStart0, complete0 ?? coordComplete0, input.windowEndMs);
  const status1 = describeMissingTerminal('order1', events1, start1 ?? coordStart1, complete1 ?? coordComplete1, input.windowEndMs);

  const lines = clampEvidenceLines(
    [
      `order0: start=${start0Time || 'none'}, complete=${end0Time || 'none'}${status0.kind !== 'complete' ? `, state=${status0.kind}` : ''}`,
      `order1: start=${start1Time || 'none'}, complete=${complete1?.timeMs ?? coordComplete1?.timeMs ?? 'none'}${status1.kind !== 'complete' ? `, state=${status1.kind}` : ''}`,
      `sequential=${end0Time > 0 && start1Time >= end0Time ? 'yes' : 'no'}, skips=${skips.length}, gap_ms=${gapMs !== null ? gapMs : 'unknown'}, timer_gap_ms=${timerGapMs !== null ? timerGapMs : 'unknown'}, start_latency_ms=${startLatencyMs !== null ? startLatencyMs : 'unknown'}`,
    ],
    'لم تتوفر أحداث كافية'
  );

  const evidenceList = [...events0.slice(0, 3), ...events1.slice(0, 3)].map((evt) => ({
    alarmId: evt.alarmId,
    timestampMs: evt.timeMs ?? input.windowStartMs,
    evidence: (evt.stage === 'native_mp_start' ? 'PLAYBACK_STARTED' : 'ALARM_RECEIVED') as 'PLAYBACK_STARTED' | 'ALARM_RECEIVED',
    details: `${evt.stage}: ${evt.details || ''}`,
  }));

  if (skips.length > 0) {
    return {
      verdict: 'FAIL',
      reason: 'تم إسقاط أحد المنبهين بدلاً من تشغيلهما بالتتابع.',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (start0Time > 0 && start1Time > 0 && start1Time < start0Time) {
    return {
      verdict: 'FAIL',
      reason: 'اختلال الترتيب: بدأ المنبه listOrder=1 قبل المنبه listOrder=0.',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (end0Time > 0 && start1Time > 0 && start1Time < end0Time) {
    return {
      verdict: 'FAIL',
      reason: 'حدث تداخل: بدأ المنبه الثاني قبل اكتمال الأول.',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (!start0 || !complete0 || !start1 || !complete1) {
    const issues = [status0, status1].filter((s) => s.kind !== 'complete');
    const detailSummary = issues.map((s) => s.detail).join('; ');
    const hasFailure = issues.some((s) => s.kind === 'error' || s.kind === 'timeout');
    return {
      verdict: hasFailure ? 'FAIL' : 'INCONCLUSIVE',
      reason: `أحد المنبهين لم يكتمل تسجيل انتهائه: ${detailSummary || 'incomplete'}.`,
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (
    start0Time < start1Time &&
    end0Time <= start1Time &&
    events0.filter((e) => e.stage === 'native_mp_start').length === 1 &&
    events1.filter((e) => e.stage === 'native_mp_start').length === 1
  ) {
    return {
      verdict: 'PASS',
      reason: 'رنّ المنبهان في نفس الدقيقة بترتيب listOrder (0 ثم 1) واحداً تلو الآخر دون تداخل.',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  return {
    verdict: 'FAIL',
    reason: 'تسلسل أو عدد مرات التشغيل لا يطابق المطلوب.',
    evidenceLines: lines,
    expectedVsActual: [],
    evidenceList,
  };
}

export const TEST_J_SPEC: DiagTestSpec = {
  id: TEST_J_ID,
  title: 'Test J: منبهان في نفس الدقيقة (listOrder 0 و 1)',
  fixRef: 'Task10',
  mode: 'timed',
  guardDurationMinutes: 5,
  touchesKeys: ['salah_custom_alarms'],

  setup: async (ctx: DiagContext) => {
    ctx.logAction('Setting up Test J (two same-minute custom alarms listOrder 0 and 1)');
    await checkTask10SetupPreconditions(ctx);
  },

  schedule: async (ctx: DiagContext) => {
    const now = ctx.state.startedAt;
    const targetMs = resolveFutureMinuteTargetMs(now, 2);
    const { timeStr, fireDate, dayOfWeek } = formatLocalClockAndDate(targetMs);

    const alarm0Id = `${DIAG_ALARM_PREFIX}${ctx.runId}_j0`;
    const alarm1Id = `${DIAG_ALARM_PREFIX}${ctx.runId}_j1`;
    const alarm0Key = buildCustomAlarmNativeKey({ alarmId: alarm0Id, timeMs: targetMs });
    const alarm1Key = buildCustomAlarmNativeKey({ alarmId: alarm1Id, timeMs: targetMs });

    const alarm0: AlarmConfig = {
      id: alarm0Id,
      title: 'اختبار J — ترتيب 0',
      type: 'fixed',
      time: timeStr,
      enabled: true,
      soundType: 'istighfar',
      notifyMode: 'both',
      autoKhushu: false,
      oneShot: true,
      fireDate,
      days: [dayOfWeek],
    };

    const alarm1: AlarmConfig = {
      id: alarm1Id,
      title: 'اختبار J — ترتيب 1',
      type: 'fixed',
      time: timeStr,
      enabled: true,
      soundType: 'istighfar',
      notifyMode: 'both',
      autoKhushu: false,
      oneShot: true,
      fireDate,
      days: [dayOfWeek],
    };

    // Wake shortly after order0 begins/completes and dynamically wait for order1's
    // ring_coord_complete or native_mp_complete (+GAP_AFTER_MS + margin) instead of relying on a fixed 50s window.
    const collectAt = targetMs + TEST_J_INITIAL_WAIT_MS;
    const expiresAt = collectAt + 15 * 60_000;

    // Prepending [alarm0, alarm1] guarantees array indices (listOrder) are 0 and 1
    const createdAlarmIds = prependSyntheticAlarms({
      ctx,
      alarms: [alarm0, alarm1],
      collectAt,
      expiresAt,
      extraPartialResults: {
        alarm0BaseId: alarm0Id,
        alarm0ExpectedNativeKey: alarm0Key,
        alarm1BaseId: alarm1Id,
        alarm1ExpectedNativeKey: alarm1Key,
        targetMs,
      },
    });

    return { createdAlarmIds, collectAt, expiresAt };
  },

  evaluate: async (ctx: DiagContext): Promise<DiagResult> => {
    const initialCollectedAt = Date.now();
    const preconditions = await readTask10EvalPreconditions(ctx);
    const alarm0BaseId = ctx.state.partialResults?.alarm0BaseId || `${DIAG_ALARM_PREFIX}${ctx.runId}_j0`;
    const alarm0ExpectedNativeKey = ctx.state.partialResults?.alarm0ExpectedNativeKey || alarm0BaseId;
    const alarm1BaseId = ctx.state.partialResults?.alarm1BaseId || `${DIAG_ALARM_PREFIX}${ctx.runId}_j1`;
    const alarm1ExpectedNativeKey = ctx.state.partialResults?.alarm1ExpectedNativeKey || alarm1BaseId;

    if (!preconditions.testsDevMode || !preconditions.ringCoordinatorEnabled) {
      const outcome = evaluateTestJLogs({
        testsDevMode: preconditions.testsDevMode,
        ringCoordinatorEnabled: preconditions.ringCoordinatorEnabled,
        blockedReason: preconditions.blockedReason,
        alarm0BaseId,
        alarm0ExpectedNativeKey,
        alarm1BaseId,
        alarm1ExpectedNativeKey,
        windowStartMs: ctx.state.startedAt,
        windowEndMs: initialCollectedAt,
        ringLogs: [],
      });
      return buildTask10DiagResult({ ctx, testId: TEST_J_ID, title: TEST_J_SPEC.title, collectedAt: initialCollectedAt, outcome });
    }

    const dynamicMaxWaitMs = computeTestJDynamicTimeoutMs({
      order0ElapsedMs: 12_000,
      order1EstimateMs: TEST_J_ORDER1_ESTIMATE_MS,
      gapAfterMs: TEST_J_GAP_AFTER_MS,
      marginMs: TEST_J_DYNAMIC_MARGIN_MS,
    });
    const { ringLogs, collectedAt } = await waitForTestJCompletion({
      alarm0BaseId,
      alarm0ExpectedNativeKey,
      alarm1BaseId,
      alarm1ExpectedNativeKey,
      windowStartMs: ctx.state.startedAt,
      maxWaitMs: dynamicMaxWaitMs,
    });
    const outcome = evaluateTestJLogs({
      testsDevMode: true,
      ringCoordinatorEnabled: true,
      alarm0BaseId,
      alarm0ExpectedNativeKey,
      alarm1BaseId,
      alarm1ExpectedNativeKey,
      windowStartMs: ctx.state.startedAt,
      windowEndMs: collectedAt,
      ringLogs,
    });
    return buildTask10DiagResult({ ctx, testId: TEST_J_ID, title: TEST_J_SPEC.title, collectedAt, outcome });
  },
};
