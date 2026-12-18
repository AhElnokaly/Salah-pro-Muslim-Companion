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
  prependSyntheticAlarms,
  PureEvalOutcome,
  readTask10EvalPreconditions,
  resolveFutureMinuteTargetMs,
} from './task10DiagHelpers';

export const TEST_J_ID = 'task10-j-same-minute-order';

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

  const lines = clampEvidenceLines(
    [
      `order0: start=${start0Time || 'none'}, complete=${end0Time || 'none'}`,
      `order1: start=${start1Time || 'none'}, complete=${complete1?.timeMs ?? coordComplete1?.timeMs ?? 'none'}`,
      `sequential=${end0Time > 0 && start1Time >= end0Time ? 'yes' : 'no'}, skips=${skips.length}`,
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
    return {
      verdict: 'INCONCLUSIVE',
      reason: 'أحد المنبهين لم يكتمل تسجيل بدئه أو انتهائه في السجل.',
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

    // istighfar (~7s) x 2 + 2s gap = ~16s -> collect at +30s
    const collectAt = targetMs + 30_000;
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
    const collectedAt = Date.now();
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
        windowEndMs: collectedAt,
        ringLogs: [],
      });
      return buildTask10DiagResult({ ctx, testId: TEST_J_ID, title: TEST_J_SPEC.title, collectedAt, outcome });
    }

    const { ringLogs } = await fetchTask10Logs();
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
