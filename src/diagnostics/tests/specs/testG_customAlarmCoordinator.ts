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
  isJsAudioEventInWindow,
  parseDetailsKV,
  prependSyntheticAlarms,
  PureEvalOutcome,
  readTask10EvalPreconditions,
  resolveFutureMinuteTargetMs,
  sortEventsChronological,
} from './task10DiagHelpers';

export const TEST_G_ID = 'task10-g-custom-coordinator';

export interface EvaluateTestGInput {
  testsDevMode: boolean;
  ringCoordinatorEnabled: boolean;
  blockedReason?: string;
  baseAlarmId: string;
  expectedNativeKey: string;
  windowStartMs: number;
  windowEndMs?: number;
  ringLogs: RingDiagnosticEvent[];
}

export function evaluateTestGLogs(input: EvaluateTestGInput): PureEvalOutcome {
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

  const coordStarts = alarmEvents.filter((e) => e.stage === 'ring_coord_start');
  const coordCompletes = alarmEvents.filter((e) => e.stage === 'ring_coord_complete');
  const mpStarts = alarmEvents.filter((e) => e.stage === 'native_mp_start');
  const notifPosts = alarmEvents.filter((e) => e.stage === 'custom_notif_post');
  const errors = alarmEvents.filter(
    (e) =>
      e.stage === 'ring_coord_error' ||
      e.stage === 'ring_enqueue_fallback' ||
      e.stage === 'native_mp_error' ||
      e.stage === 'ring_fallback_to_legacy'
  );
  const receiverEvents = alarmEvents.filter((e) => e.stage === 'receiver_on_receive');

  const jsAudioEvents = sortEventsChronological(
    input.ringLogs.filter((evt) =>
      isJsAudioEventInWindow(evt, {
        baseAlarmId: input.baseAlarmId,
        expectedNativeKey: input.expectedNativeKey,
        windowStartMs: input.windowStartMs,
        windowEndMs: input.windowEndMs,
      })
    )
  );

  const silentNotifPosts = notifPosts.filter((e) => {
    const kv = parseDetailsKV(e.details);
    return kv.silent === 'true' && kv.channelId === 'salah_custom_alarms_silent';
  });
  const audibleNotifPosts = notifPosts.filter((e) => {
    const kv = parseDetailsKV(e.details);
    return kv.silent === 'false' || (kv.channelId && kv.channelId !== 'salah_custom_alarms_silent');
  });

  const lines = clampEvidenceLines(
    [
      `coord_start=${coordStarts.length}, coord_complete=${coordCompletes.length}, native_mp_start=${mpStarts.length}`,
      `custom_notif_post silent=${silentNotifPosts.length} (audible=${audibleNotifPosts.length})`,
      `js_audio_events=${jsAudioEvents.length}, errors=${errors.length}`,
    ],
    'لم تتوفر أحداث كافية'
  );

  const evidenceList = alarmEvents.slice(0, 6).map((evt) => ({
    alarmId: evt.alarmId,
    timestampMs: evt.timeMs ?? input.windowStartMs,
    evidence: (evt.stage === 'native_mp_start' ? 'PLAYBACK_STARTED' : 'ALARM_RECEIVED') as 'PLAYBACK_STARTED' | 'ALARM_RECEIVED',
    details: `${evt.stage}: ${evt.details || ''}`,
  }));

  if (jsAudioEvents.length > 0) {
    return {
      verdict: 'FAIL',
      reason: 'تم رصد تشغيل صوت من JS أثناء تفعيل RingCoordinator.',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (audibleNotifPosts.length > 0) {
    return {
      verdict: 'FAIL',
      reason: 'إشعار المنبه المخصص لم يُنشر على القناة الصامتة.',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (errors.length > 0) {
    return {
      verdict: 'FAIL',
      reason: `سُجل خطأ أو ارتداد للمسار الكلاسيكي أثناء تشغيل المنبه (${errors[0].stage}).`,
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (coordStarts.length > 1 || mpStarts.length > 1) {
    return {
      verdict: 'FAIL',
      reason: 'تم رصد أكثر من بدء تشغيل لنفس المنبه (رنين مكرر).',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (receiverEvents.length === 0 && coordStarts.length === 0 && mpStarts.length === 0) {
    return {
      verdict: 'INCONCLUSIVE',
      reason: 'لم يصل المنبه المجدول إلى المستقبل (receiver_on_receive=0).',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (
    coordStarts.length === 1 &&
    coordCompletes.length === 1 &&
    mpStarts.length === 1 &&
    silentNotifPosts.length >= 1 &&
    jsAudioEvents.length === 0
  ) {
    return {
      verdict: 'PASS',
      reason: 'مرّ المنبه المخصص بالكامل عبر RingCoordinator مرة واحدة بإشعار صامت دون صوت JS.',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  return {
    verdict: 'INCONCLUSIVE',
    reason: 'الأحداث المسجلة غير مكتملة للحكم الحاسم؛ راجع الأدلة.',
    evidenceLines: lines,
    expectedVsActual: [],
    evidenceList,
  };
}

export const TEST_G_SPEC: DiagTestSpec = {
  id: TEST_G_ID,
  title: 'Test G: منبه مخصص عبر RingCoordinator',
  fixRef: 'Task10',
  mode: 'timed',
  guardDurationMinutes: 5,
  touchesKeys: ['salah_custom_alarms'],

  setup: async (ctx: DiagContext) => {
    ctx.logAction('Setting up Test G (custom alarm via RingCoordinator)');
    await checkTask10SetupPreconditions(ctx);
  },

  schedule: async (ctx: DiagContext) => {
    const now = ctx.state.startedAt;
    const targetMs = resolveFutureMinuteTargetMs(now, 2);
    const { timeStr, fireDate, dayOfWeek } = formatLocalClockAndDate(targetMs);
    const alarmId = `${DIAG_ALARM_PREFIX}${ctx.runId}_g`;
    const expectedNativeKey = buildCustomAlarmNativeKey({ alarmId, timeMs: targetMs });

    const alarm: AlarmConfig = {
      id: alarmId,
      title: 'اختبار G (منبه عبر المنسق)',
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

    const collectAt = targetMs + 25_000;
    const expiresAt = collectAt + 15 * 60_000;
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
    const baseAlarmId = ctx.state.partialResults?.baseAlarmId || `${DIAG_ALARM_PREFIX}${ctx.runId}_g`;
    const expectedNativeKey = ctx.state.partialResults?.expectedNativeKey || baseAlarmId;

    if (!preconditions.testsDevMode || !preconditions.ringCoordinatorEnabled) {
      const outcome = evaluateTestGLogs({
        testsDevMode: preconditions.testsDevMode,
        ringCoordinatorEnabled: preconditions.ringCoordinatorEnabled,
        blockedReason: preconditions.blockedReason,
        baseAlarmId,
        expectedNativeKey,
        windowStartMs: ctx.state.startedAt,
        windowEndMs: collectedAt,
        ringLogs: [],
      });
      return buildTask10DiagResult({ ctx, testId: TEST_G_ID, title: TEST_G_SPEC.title, collectedAt, outcome });
    }

    const { ringLogs } = await fetchTask10Logs();
    const outcome = evaluateTestGLogs({
      testsDevMode: true,
      ringCoordinatorEnabled: true,
      baseAlarmId,
      expectedNativeKey,
      windowStartMs: ctx.state.startedAt,
      windowEndMs: collectedAt,
      ringLogs,
    });
    return buildTask10DiagResult({ ctx, testId: TEST_G_ID, title: TEST_G_SPEC.title, collectedAt, outcome });
  },
};
