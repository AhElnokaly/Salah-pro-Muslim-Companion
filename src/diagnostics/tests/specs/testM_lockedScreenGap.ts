/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  enqueueTestAthanForDiagnostics,
  RingDiagnosticEvent,
} from '../../../services/athanAlarmPlugin';
import { DIAG_ALARM_PREFIX, DiagContext, DiagResult, DiagTestSpec } from '../diagTypes';
import {
  buildTask10DiagResult,
  checkTask10SetupPreconditions,
  clampEvidenceLines,
  fetchTask10Logs,
  filterRingEventsForAlarm,
  PureEvalOutcome,
  readTask10EvalPreconditions,
} from './task10DiagHelpers';

export const TEST_M_ID = 'task10-m-locked-gap';
export const TEST_M_GAP_THRESHOLD_MS = 3_500;

export interface EvaluateTestMInput {
  testsDevMode: boolean;
  ringCoordinatorEnabled: boolean;
  blockedReason?: string;
  firstKey: string;
  secondKey: string;
  windowStartMs: number;
  windowEndMs?: number;
  ringLogs: RingDiagnosticEvent[];
}

export function evaluateTestMLogs(input: EvaluateTestMInput): PureEvalOutcome {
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

  if (input.blockedReason) {
    return {
      verdict: 'INCONCLUSIVE',
      reason: input.blockedReason,
      evidenceLines: clampEvidenceLines([input.blockedReason], input.blockedReason),
      expectedVsActual: [],
      evidenceList: [],
    };
  }

  const endMs = input.windowEndMs ?? Number.MAX_SAFE_INTEGER;
  const firstEvents = filterRingEventsForAlarm(input.ringLogs, {
    baseAlarmId: input.firstKey,
    expectedNativeKey: input.firstKey,
    windowStartMs: input.windowStartMs,
    windowEndMs: endMs,
  });
  const secondEvents = filterRingEventsForAlarm(input.ringLogs, {
    baseAlarmId: input.secondKey,
    expectedNativeKey: input.secondKey,
    windowStartMs: input.windowStartMs,
    windowEndMs: endMs,
  });

  const wlEvents = input.ringLogs.filter((e) => {
    const ts = e.timeMs ?? 0;
    return ts >= input.windowStartMs && ts <= endMs && e.stage.startsWith('ring_wl_');
  });

  const firstStart = firstEvents.find((e) => e.stage === 'ring_coord_start');
  const firstComplete = firstEvents.find((e) => e.stage === 'ring_coord_complete');
  const secondStart = secondEvents.find((e) => e.stage === 'ring_coord_start');
  const secondComplete = secondEvents.find((e) => e.stage === 'ring_coord_complete');

  const gapMs =
    firstComplete?.timeMs !== undefined && secondStart?.timeMs !== undefined
      ? secondStart.timeMs - firstComplete.timeMs
      : null;

  const wlStages = wlEvents.map((e) => e.stage.replace('ring_wl_', '')).join('->') || 'none';
  const lines = clampEvidenceLines(
    [
      `m1: start=${firstStart?.timeMs ?? 'none'}, complete=${firstComplete?.timeMs ?? 'none'}`,
      `m2: start=${secondStart?.timeMs ?? 'none'}, complete=${secondComplete?.timeMs ?? 'none'}`,
      `gap_ms=${gapMs !== null ? gapMs : 'unknown'} (limit=${TEST_M_GAP_THRESHOLD_MS}), wl_events=${wlEvents.length} (${wlStages})`,
    ],
    'لم تتوفر أحداث كافية'
  );

  const evidenceList = [...firstEvents.slice(0, 2), ...secondEvents.slice(0, 2), ...wlEvents.slice(0, 2)].map(
    (evt) => ({
      alarmId: evt.alarmId,
      timestampMs: evt.timeMs ?? input.windowStartMs,
      evidence: (evt.stage === 'ring_coord_start' ? 'PLAYBACK_STARTED' : 'ALARM_RECEIVED') as
        | 'PLAYBACK_STARTED'
        | 'ALARM_RECEIVED',
      details: `${evt.stage}: ${evt.details || ''}`,
    })
  );

  if (gapMs === null) {
    return {
      verdict: 'INCONCLUSIVE',
      reason: 'لم تكتمل أحداث ring_coord_complete للصوت الأول أو ring_coord_start للصوت الثاني.',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (gapMs < 0) {
    return {
      verdict: 'FAIL',
      reason: `حدث تداخل: بدأ الصوت الثاني قبل ring_coord_complete للأول (${gapMs}ms).`,
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (gapMs <= TEST_M_GAP_THRESHOLD_MS) {
    return {
      verdict: 'PASS',
      reason: `الفجوة بين الصوتين أثناء قفل الشاشة = ${gapMs}ms (ضمن حد ${TEST_M_GAP_THRESHOLD_MS}ms).`,
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  return {
    verdict: 'FAIL',
    reason: `الفجوة بين الصوتين أثناء قفل الشاشة = ${gapMs}ms وتتجاوز الحد المسموح (${TEST_M_GAP_THRESHOLD_MS}ms).`,
    evidenceLines: lines,
    expectedVsActual: [],
    evidenceList,
  };
}

export const TEST_M_SPEC: DiagTestSpec = {
  id: TEST_M_ID,
  title: 'Test M: قياس الفجوة بين صوتين مع قفل الشاشة',
  fixRef: 'Task10',
  mode: 'timed',
  guardDurationMinutes: 3,
  touchesKeys: [],

  userSteps: [
    {
      id: 'lock_screen_step',
      title: 'اقفل الشاشة فوراً بعد البدء',
      description: 'فور بدء الصوت الأول اقفل شاشة الهاتف وانتظر ~30 ثانية حتى ينتهي الصوتان، ثم افتح التطبيق للتقييم من سجل الـ ring.',
      actionType: 'prompt_confirm',
    },
  ],

  setup: async (ctx: DiagContext) => {
    ctx.logAction('Setting up Test M (native back-to-back enqueue for locked-screen gap measurement)');
    await checkTask10SetupPreconditions(ctx);
  },

  schedule: async (ctx: DiagContext) => {
    const now = ctx.state.startedAt;
    const firstKey = `${DIAG_ALARM_PREFIX}m1_${ctx.runId}`;
    const secondKey = `${DIAG_ALARM_PREFIX}m2_${ctx.runId}`;

    // Native immediate enqueue (delayMs=0) for both items so playback relies zero on JS timers during lock.
    const r1 = await enqueueTestAthanForDiagnostics({
      testsDevMode: true,
      soundRawName: 'istighfar',
      prayerKey: firstKey,
      title: 'اختبار M — صوت 1',
      delayMs: 0,
    });
    if (!r1.enqueued) {
      throw new Error('تعذر جدولة الصوت الأول لاختبار Test M.');
    }

    const r2 = await enqueueTestAthanForDiagnostics({
      testsDevMode: true,
      soundRawName: 'istighfar',
      prayerKey: secondKey,
      title: 'اختبار M — صوت 2',
      delayMs: 0,
    });
    if (!r2.enqueued) {
      throw new Error('تعذر جدولة الصوت الثاني لاختبار Test M.');
    }

    // 2 x ~7.2s + 2s nominal gap + buffer -> ready to collect after 30s (or on unlock)
    const collectAt = now + 30_000;
    const expiresAt = now + 15 * 60_000;

    ctx.updateState((s) => ({
      ...s,
      phase: 'waiting',
      createdAlarmIds: [],
      collectAt,
      expiresAt,
      partialResults: {
        ...(s.partialResults || {}),
        firstKey,
        secondKey,
      },
    }));

    return { createdAlarmIds: [], collectAt, expiresAt };
  },

  evaluate: async (ctx: DiagContext): Promise<DiagResult> => {
    const collectedAt = Date.now();
    const preconditions = await readTask10EvalPreconditions(ctx);
    const firstKey = ctx.state.partialResults?.firstKey || `${DIAG_ALARM_PREFIX}m1_${ctx.runId}`;
    const secondKey = ctx.state.partialResults?.secondKey || `${DIAG_ALARM_PREFIX}m2_${ctx.runId}`;

    if (!preconditions.testsDevMode || !preconditions.ringCoordinatorEnabled || preconditions.blockedReason) {
      const outcome = evaluateTestMLogs({
        testsDevMode: preconditions.testsDevMode,
        ringCoordinatorEnabled: preconditions.ringCoordinatorEnabled,
        blockedReason: preconditions.blockedReason,
        firstKey,
        secondKey,
        windowStartMs: ctx.state.startedAt,
        windowEndMs: collectedAt,
        ringLogs: [],
      });
      return buildTask10DiagResult({ ctx, testId: TEST_M_ID, title: TEST_M_SPEC.title, collectedAt, outcome });
    }

    const { ringLogs } = await fetchTask10Logs();
    const outcome = evaluateTestMLogs({
      testsDevMode: true,
      ringCoordinatorEnabled: true,
      firstKey,
      secondKey,
      windowStartMs: ctx.state.startedAt,
      windowEndMs: collectedAt,
      ringLogs,
    });
    return buildTask10DiagResult({ ctx, testId: TEST_M_ID, title: TEST_M_SPEC.title, collectedAt, outcome });
  },
};
