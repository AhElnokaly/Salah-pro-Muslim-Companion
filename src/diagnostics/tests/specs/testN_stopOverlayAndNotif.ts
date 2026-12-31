/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  buildCustomAlarmNativeKey,
  enqueueTestAthanForDiagnostics,
  RingDiagnosticEvent,
} from '../../../services/athanAlarmPlugin';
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

export const TEST_N_ID = 'task10-n-stop-no-replay';

export interface EvaluateTestNInput {
  testsDevMode: boolean;
  ringCoordinatorEnabled: boolean;
  blockedReason?: string;
  overlayKey: string;
  notifBaseId: string;
  notifExpectedKey: string;
  windowStartMs: number;
  windowEndMs?: number;
  ringLogs: RingDiagnosticEvent[];
}

function isStartStage(stage: string): boolean {
  return stage === 'ring_coord_start' || stage === 'native_mp_start';
}

function countReplayStartsAfter(events: RingDiagnosticEvent[], stopTimeMs: number): number {
  return events.filter((e) => isStartStage(e.stage) && (e.timeMs ?? 0) > stopTimeMs).length;
}

export function evaluateTestNLogs(input: EvaluateTestNInput): PureEvalOutcome {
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
  const overlayEvents = filterRingEventsForAlarm(input.ringLogs, {
    baseAlarmId: input.overlayKey,
    expectedNativeKey: input.overlayKey,
    windowStartMs: input.windowStartMs,
    windowEndMs: endMs,
  });
  const notifEvents = filterRingEventsForAlarm(input.ringLogs, {
    baseAlarmId: input.notifBaseId,
    expectedNativeKey: input.notifExpectedKey,
    windowStartMs: input.windowStartMs,
    windowEndMs: endMs,
  });

  const overlayStopEvt = overlayEvents.find((e) => {
    if (e.stage !== 'ring_coord_complete' && e.stage !== 'native_mp_stop') return false;
    const reason = parseDetailsKV(e.details).reason || '';
    return reason === 'user_stop' || reason === 'user_stop_custom';
  });
  const overlayReplayCount = overlayStopEvt?.timeMs
    ? countReplayStartsAfter(overlayEvents, overlayStopEvt.timeMs)
    : 0;

  const notifActionEvt = notifEvents.find(
    (e) => e.stage === 'custom_notif_stop' && parseDetailsKV(e.details).reason === 'user_stop_notification'
  );
  const notifStopEvt = notifEvents.find((e) => {
    if (e.stage !== 'ring_coord_complete' && e.stage !== 'native_mp_stop') return false;
    return parseDetailsKV(e.details).reason === 'user_stop_notification';
  });
  const notifReplayCount = notifStopEvt?.timeMs
    ? countReplayStartsAfter(notifEvents, notifStopEvt.timeMs)
    : notifActionEvt?.timeMs
    ? countReplayStartsAfter(notifEvents, notifActionEvt.timeMs)
    : 0;

  const totalReplays = overlayReplayCount + notifReplayCount;
  const lines = clampEvidenceLines(
    [
      `overlay_stop=${overlayStopEvt ? 'yes' : 'no'}, overlay_replay=${overlayReplayCount}`,
      `notif_stop=${notifActionEvt && notifStopEvt ? 'yes' : 'no'}, notif_replay=${notifReplayCount}`,
      `total_replays=${totalReplays}, overlay_evts=${overlayEvents.length}, notif_evts=${notifEvents.length}`,
    ],
    'لم تتوفر أحداث كافية'
  );

  const evidenceList = [...overlayEvents.slice(0, 3), ...notifEvents.slice(0, 3)].map((evt) => ({
    alarmId: evt.alarmId,
    timestampMs: evt.timeMs ?? input.windowStartMs,
    evidence: (isStartStage(evt.stage) ? 'PLAYBACK_STARTED' : 'ALARM_RECEIVED') as
      | 'PLAYBACK_STARTED'
      | 'ALARM_RECEIVED',
    details: `${evt.stage}: ${evt.details || ''}`,
  }));

  if (totalReplays > 0) {
    return {
      verdict: 'FAIL',
      reason: `رُصدت إعادة تشغيل (replay) بعد الإيقاف: overlay=${overlayReplayCount}, notif=${notifReplayCount}.`,
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (!overlayStopEvt || !notifActionEvt || !notifStopEvt) {
    return {
      verdict: 'INCONCLUSIVE',
      reason: 'خطوات الإيقاف اليدوي غير مكتملة: أوقف من الـ overlay ومن إشعار "إيقاف" ثم أعد التحقق.',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  return {
    verdict: 'PASS',
    reason: 'توقف الصوت من الـ overlay ومن زر "إيقاف" في الإشعار دون أي إعادة تشغيل بعد الإيقاف.',
    evidenceLines: lines,
    expectedVsActual: [],
    evidenceList,
  };
}

export const TEST_N_SPEC: DiagTestSpec = {
  id: TEST_N_ID,
  title: 'Test N: إيقاف من الـ overlay والإشعار (بلا replay)',
  fixRef: 'Task10',
  mode: 'timed',
  guardDurationMinutes: 5,
  touchesKeys: ['salah_custom_alarms'],

  userSteps: [
    {
      id: 'overlay_and_notif_stop_check',
      title: '1) أوقف الأذان الاختباري من شاشة التشغيل، 2) أوقف المنبه المخصص من الإشعار',
      description:
        'الخطوة 1: عند بدء الأذان الاختباري فوراً، اضغط إيقاف من الـ overlay. الخطوة 2: بعد دقيقة~دقيقتين عند رنين المنبه المخصص، افتح لوحة الإشعارات واضغط زر "إيقاف"، ثم اضغط زر التحقق.',
      actionType: 'prompt_confirm',
    },
  ],

  setup: async (ctx: DiagContext) => {
    ctx.logAction('Setting up Test N (overlay stop + notification stop with zero replay)');
    await checkTask10SetupPreconditions(ctx);
  },

  schedule: async (ctx: DiagContext) => {
    const now = ctx.state.startedAt;
    const overlayKey = `${DIAG_ALARM_PREFIX}n_overlay_${ctx.runId}`;
    const targetMs = resolveFutureMinuteTargetMs(now, 2);
    const { timeStr, fireDate, dayOfWeek } = formatLocalClockAndDate(targetMs);
    const notifBaseId = `${DIAG_ALARM_PREFIX}${ctx.runId}_n_notif`;
    const notifExpectedKey = buildCustomAlarmNativeKey({ alarmId: notifBaseId, timeMs: targetMs });

    const enqueueRes = await enqueueTestAthanForDiagnostics({
      testsDevMode: true,
      soundRawName: 'reminder',
      prayerKey: overlayKey,
      title: 'اختبار N — أوقف من شاشة الأذان',
      delayMs: 0,
    });
    if (!enqueueRes.enqueued) {
      throw new Error('تعذر بدء الأذان الاختباري لاختبار Test N.');
    }

    const notifAlarm: AlarmConfig = {
      id: notifBaseId,
      title: 'اختبار N — أوقف من الإشعار',
      type: 'fixed',
      time: timeStr,
      enabled: true,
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
      alarms: [notifAlarm],
      collectAt,
      expiresAt,
      extraPartialResults: {
        overlayKey,
        notifBaseId,
        notifExpectedKey,
        targetMs,
      },
    });

    return { createdAlarmIds, collectAt, expiresAt };
  },

  evaluate: async (ctx: DiagContext): Promise<DiagResult> => {
    const collectedAt = Date.now();
    const preconditions = await readTask10EvalPreconditions(ctx);
    const overlayKey = ctx.state.partialResults?.overlayKey || `${DIAG_ALARM_PREFIX}n_overlay_${ctx.runId}`;
    const notifBaseId = ctx.state.partialResults?.notifBaseId || `${DIAG_ALARM_PREFIX}${ctx.runId}_n_notif`;
    const notifExpectedKey = ctx.state.partialResults?.notifExpectedKey || notifBaseId;

    if (!preconditions.testsDevMode || !preconditions.ringCoordinatorEnabled || preconditions.blockedReason) {
      const outcome = evaluateTestNLogs({
        testsDevMode: preconditions.testsDevMode,
        ringCoordinatorEnabled: preconditions.ringCoordinatorEnabled,
        blockedReason: preconditions.blockedReason,
        overlayKey,
        notifBaseId,
        notifExpectedKey,
        windowStartMs: ctx.state.startedAt,
        windowEndMs: collectedAt,
        ringLogs: [],
      });
      return buildTask10DiagResult({ ctx, testId: TEST_N_ID, title: TEST_N_SPEC.title, collectedAt, outcome });
    }

    const { ringLogs } = await fetchTask10Logs();
    const outcome = evaluateTestNLogs({
      testsDevMode: true,
      ringCoordinatorEnabled: true,
      overlayKey,
      notifBaseId,
      notifExpectedKey,
      windowStartMs: ctx.state.startedAt,
      windowEndMs: collectedAt,
      ringLogs,
    });
    return buildTask10DiagResult({ ctx, testId: TEST_N_ID, title: TEST_N_SPEC.title, collectedAt, outcome });
  },
};
