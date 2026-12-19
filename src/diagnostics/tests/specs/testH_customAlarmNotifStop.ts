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

export const TEST_H_ID = 'task10-h-notif-stop';

export interface EvaluateTestHInput {
  testsDevMode: boolean;
  ringCoordinatorEnabled: boolean;
  blockedReason?: string;
  baseAlarmId: string;
  expectedNativeKey: string;
  windowStartMs: number;
  windowEndMs?: number;
  ringLogs: RingDiagnosticEvent[];
}

export function evaluateTestHLogs(input: EvaluateTestHInput): PureEvalOutcome {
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

  const alarmEvents = filterRingEventsForAlarm(input.ringLogs, {
    baseAlarmId: input.baseAlarmId,
    expectedNativeKey: input.expectedNativeKey,
    windowStartMs: input.windowStartMs,
    windowEndMs: input.windowEndMs,
  });

  const startEvt = alarmEvents.find((e) => e.stage === 'ring_coord_start' || e.stage === 'native_mp_start');
  const stopActionEvt = alarmEvents.find((e) => {
    if (e.stage !== 'custom_notif_stop') return false;
    return parseDetailsKV(e.details).reason === 'user_stop_notification';
  });
  const anyStopActionEvt = alarmEvents.find((e) => e.stage === 'custom_notif_stop');
  const coordCompleteEvt = alarmEvents.find((e) => e.stage === 'ring_coord_complete');
  const mpStopEvt = alarmEvents.find((e) => e.stage === 'native_mp_stop');
  const mpCompleteEvt = alarmEvents.find((e) => e.stage === 'native_mp_complete');

  const coordReason = coordCompleteEvt ? parseDetailsKV(coordCompleteEvt.details).reason : 'none';
  const mpStopReason = mpStopEvt ? parseDetailsKV(mpStopEvt.details).reason : 'none';
  const stopReason = stopActionEvt ? 'user_stop_notification' : anyStopActionEvt ? parseDetailsKV(anyStopActionEvt.details).reason : 'none';

  const lines = clampEvidenceLines(
    [
      `custom_notif_stop=${stopActionEvt ? 'yes' : 'no'} (reason=${stopReason})`,
      `ring_coord_complete=${coordCompleteEvt ? coordReason : 'none'}, native_mp_stop=${mpStopEvt ? mpStopReason : 'none'}`,
      `ring_started=${startEvt ? 'yes' : 'no'}, natural_mp_complete=${mpCompleteEvt ? 'yes' : 'no'}`,
    ],
    'لم تتوفر أحداث كافية'
  );

  const evidenceList = alarmEvents.slice(0, 6).map((evt) => ({
    alarmId: evt.alarmId,
    timestampMs: evt.timeMs ?? input.windowStartMs,
    evidence: (evt.stage === 'native_mp_start' ? 'PLAYBACK_STARTED' : 'ALARM_RECEIVED') as 'PLAYBACK_STARTED' | 'ALARM_RECEIVED',
    details: `${evt.stage}: ${evt.details || ''}`,
  }));

  if (!startEvt && !anyStopActionEvt) {
    return {
      verdict: 'INCONCLUSIVE',
      reason: 'لم يبدأ المنبه أو لم يصل بعد.',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (!stopActionEvt) {
    return {
      verdict: 'INCONCLUSIVE',
      reason: 'لم يُرصد ضغط زر "إيقاف" في الإشعار (custom_notif_stop with reason=user_stop_notification).',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  const endedAsStopped =
    coordReason === 'user_stop_notification' || mpStopReason === 'user_stop_notification';

  if (endedAsStopped && !mpCompleteEvt) {
    return {
      verdict: 'PASS',
      reason: 'تم الضغط على "إيقاف" في الإشعار وانتهى الرنين فوراً بسبب user_stop_notification.',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (mpCompleteEvt && !endedAsStopped) {
    return {
      verdict: 'FAIL',
      reason: 'رُصد ضغط زر "إيقاف" ولكن التشغيل لم يتوقف بـ user_stop_notification واكتمل طبيعياً.',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (coordCompleteEvt && coordReason !== 'user_stop_notification' && mpStopReason !== 'user_stop_notification') {
    return {
      verdict: 'FAIL',
      reason: `انتهى الرنين بسبب غير متوقع (${coordReason}) بعد ضغط زر الإيقاف.`,
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  return {
    verdict: 'INCONCLUSIVE',
    reason: 'رُصد ضغط زر الإيقاف لكن سجل الإيقاف النهائي غير مكتمل؛ انتظر لحظة وأعد التحقق.',
    evidenceLines: lines,
    expectedVsActual: [],
    evidenceList,
  };
}

export const TEST_H_SPEC: DiagTestSpec = {
  id: TEST_H_ID,
  title: 'Test H: إيقاف المنبه من الإشعار (شبه يدوي)',
  fixRef: 'Task10',
  mode: 'timed',
  guardDurationMinutes: 5,
  touchesKeys: ['salah_custom_alarms'],

  userSteps: [
    {
      id: 'notif_stop_check',
      title: 'اضغط "إيقاف" على إشعار المنبه',
      description: 'عند ظهور إشعار المنبه المخصص وصوته، اضغط على زر "إيقاف" في الإشعار ثم اضغط التحقق أدناه.',
      actionType: 'prompt_confirm',
    },
  ],

  setup: async (ctx: DiagContext) => {
    ctx.logAction('Setting up Test H (stop custom alarm from notification)');
    await checkTask10SetupPreconditions(ctx);
  },

  schedule: async (ctx: DiagContext) => {
    const now = ctx.state.startedAt;
    const targetMs = resolveFutureMinuteTargetMs(now, 2);
    const { timeStr, fireDate, dayOfWeek } = formatLocalClockAndDate(targetMs);
    const alarmId = `${DIAG_ALARM_PREFIX}${ctx.runId}_h`;
    const expectedNativeKey = buildCustomAlarmNativeKey({ alarmId, timeMs: targetMs });

    const alarm: AlarmConfig = {
      id: alarmId,
      title: 'اختبار H — اضغط إيقاف على الإشعار',
      type: 'fixed',
      time: timeStr,
      enabled: true,
      // reminder (~52s) gives the user plenty of time to tap "إيقاف" while ringing
      soundType: 'reminder',
      notifyMode: 'both',
      autoKhushu: false,
      oneShot: true,
      fireDate,
      days: [dayOfWeek],
    };

    const collectAt = targetMs + 60_000;
    const expiresAt = collectAt + 10 * 60_000;
    const createdAlarmIds = prependSyntheticAlarms({
      ctx,
      alarms: [alarm],
      collectAt,
      expiresAt,
      extraPartialResults: {
        baseAlarmId: alarmId,
        expectedNativeKey,
        targetMs,
      },
    });

    return { createdAlarmIds, collectAt, expiresAt };
  },

  evaluate: async (ctx: DiagContext): Promise<DiagResult> => {
    const collectedAt = Date.now();
    const preconditions = await readTask10EvalPreconditions(ctx);
    const baseAlarmId = ctx.state.partialResults?.baseAlarmId || `${DIAG_ALARM_PREFIX}${ctx.runId}_h`;
    const expectedNativeKey = ctx.state.partialResults?.expectedNativeKey || baseAlarmId;

    if (!preconditions.testsDevMode || !preconditions.ringCoordinatorEnabled) {
      const outcome = evaluateTestHLogs({
        testsDevMode: preconditions.testsDevMode,
        ringCoordinatorEnabled: preconditions.ringCoordinatorEnabled,
        blockedReason: preconditions.blockedReason,
        baseAlarmId,
        expectedNativeKey,
        windowStartMs: ctx.state.startedAt,
        windowEndMs: collectedAt,
        ringLogs: [],
      });
      return buildTask10DiagResult({ ctx, testId: TEST_H_ID, title: TEST_H_SPEC.title, collectedAt, outcome });
    }

    const { ringLogs } = await fetchTask10Logs();
    const outcome = evaluateTestHLogs({
      testsDevMode: true,
      ringCoordinatorEnabled: true,
      baseAlarmId,
      expectedNativeKey,
      windowStartMs: ctx.state.startedAt,
      windowEndMs: collectedAt,
      ringLogs,
    });
    return buildTask10DiagResult({ ctx, testId: TEST_H_ID, title: TEST_H_SPEC.title, collectedAt, outcome });
  },
};
