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
} from './task10DiagHelpers';

export const TEST_I_ID = 'task10-i-behind-athan';

export interface EvaluateTestIInput {
  testsDevMode: boolean;
  ringCoordinatorEnabled: boolean;
  blockedReason?: string;
  athanKey: string;
  customBaseAlarmId: string;
  customExpectedNativeKey: string;
  windowStartMs: number;
  windowEndMs?: number;
  ringLogs: RingDiagnosticEvent[];
}

export function evaluateTestILogs(input: EvaluateTestIInput): PureEvalOutcome {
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

  const athanEvents = filterRingEventsForAlarm(input.ringLogs, {
    baseAlarmId: input.athanKey,
    expectedNativeKey: input.athanKey,
    windowStartMs: input.windowStartMs,
    windowEndMs: input.windowEndMs,
  });

  const customEvents = filterRingEventsForAlarm(input.ringLogs, {
    baseAlarmId: input.customBaseAlarmId,
    expectedNativeKey: input.customExpectedNativeKey,
    windowStartMs: input.windowStartMs,
    windowEndMs: input.windowEndMs,
  });

  const athanStart = athanEvents.find((e) => e.stage === 'native_mp_start');
  const athanComplete = athanEvents.find((e) => e.stage === 'native_mp_complete');
  const athanCoordComplete = athanEvents.find((e) => e.stage === 'ring_coord_complete');

  const customDefer = customEvents.find((e) => {
    if (e.stage !== 'ring_coord_defer') return false;
    return parseDetailsKV(e.details).reason === 'queued_behind_athan';
  });
  const customSkip = customEvents.find((e) => e.stage === 'ring_coord_skip');
  const customCoordStart = customEvents.find((e) => e.stage === 'ring_coord_start');
  const customMpStart = customEvents.find((e) => e.stage === 'native_mp_start');
  const customMpComplete = customEvents.find((e) => e.stage === 'native_mp_complete');

  const athanEndTime = athanComplete?.timeMs ?? athanCoordComplete?.timeMs ?? 0;
  const customStartTime = customMpStart?.timeMs ?? customCoordStart?.timeMs ?? 0;
  const gapMs = athanComplete && customMpStart ? (customMpStart.timeMs ?? 0) - (athanComplete.timeMs ?? 0) : null;
  const timerGapMs =
    athanCoordComplete && customCoordStart
      ? (customCoordStart.timeMs ?? 0) - (athanCoordComplete.timeMs ?? 0)
      : null;
  const startLatencyMs =
    customCoordStart && customMpStart
      ? (customMpStart.timeMs ?? 0) - (customCoordStart.timeMs ?? 0)
      : null;

  const lines = clampEvidenceLines(
    [
      `athan_mp=${athanStart ? 'started' : 'missing'}->${athanComplete ? 'completed' : 'missing'}, custom_defer=${customDefer ? 'queued_behind_athan' : 'none'}`,
      `custom_mp=${customMpStart ? 'started' : 'missing'}->${customMpComplete ? 'completed' : 'missing'}, skip=${customSkip ? 'yes' : 'no'}`,
      `gap_ms=${gapMs !== null ? gapMs : 'unknown'} (timer_gap_ms=${timerGapMs !== null ? timerGapMs : 'unknown'}, start_latency_ms=${startLatencyMs !== null ? startLatencyMs : 'unknown'}, athanEnd=${athanEndTime}, customStart=${customStartTime})`,
    ],
    'لم تتوفر أحداث كافية'
  );

  const evidenceList = [...athanEvents.slice(0, 3), ...customEvents.slice(0, 3)].map((evt) => ({
    alarmId: evt.alarmId,
    timestampMs: evt.timeMs ?? input.windowStartMs,
    evidence: (evt.stage === 'native_mp_start' ? 'PLAYBACK_STARTED' : 'ALARM_RECEIVED') as 'PLAYBACK_STARTED' | 'ALARM_RECEIVED',
    details: `${evt.stage}: ${evt.details || ''}`,
  }));

  if (customSkip) {
    return {
      verdict: 'FAIL',
      reason: `تم تجاهل المنبه المخصص (${parseDetailsKV(customSkip.details).reason || 'skipped'}) بدلاً من تأجيله خلف الأذان.`,
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (athanEndTime > 0 && customStartTime > 0 && customStartTime < athanEndTime) {
    return {
      verdict: 'FAIL',
      reason: 'حدث تداخل: بدأ المنبه المخصص قبل انتهاء صوت الأذان الاختباري.',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (!athanStart || !athanComplete || !customMpStart || !customMpComplete) {
    return {
      verdict: 'INCONCLUSIVE',
      reason: 'أحداث الأذان الاختباري أو المنبه المخصص غير مكتملة.',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (!customDefer) {
    return {
      verdict: 'FAIL',
      reason: 'بدأ المنبهان دون تسجيل التأجيل المتوقع (queued_behind_athan).',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (customStartTime >= athanEndTime && (gapMs === null || gapMs >= 1500)) {
    return {
      verdict: 'PASS',
      reason: 'تم تأجيل المنبه المخصص خلف الأذان الاختباري ثم تشغيله بعد انتهاء الأذان دون تداخل.',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  return {
    verdict: 'FAIL',
    reason: 'الفاصل الزمني أو ترتيب الانتهاء والبدء بين الأذان والمنبه المخصص غير مطابق للفاصل الآمن.',
    evidenceLines: lines,
    expectedVsActual: [],
    evidenceList,
  };
}

export const TEST_I_SPEC: DiagTestSpec = {
  id: TEST_I_ID,
  title: 'Test I: منبه مخصص أثناء تشغيل أذان',
  fixRef: 'Task10',
  mode: 'timed',
  guardDurationMinutes: 5,
  touchesKeys: ['salah_custom_alarms'],

  setup: async (ctx: DiagContext) => {
    ctx.logAction('Setting up Test I (custom alarm queued behind test athan)');
    await checkTask10SetupPreconditions(ctx);
  },

  schedule: async (ctx: DiagContext) => {
    const now = ctx.state.startedAt;
    const nextMin = (Math.floor(now / 60_000) + 1) * 60_000;
    const customFireMs = nextMin - now >= 20_000 ? nextMin : nextMin + 60_000;
    const { timeStr, fireDate, dayOfWeek } = formatLocalClockAndDate(customFireMs);

    const customBaseAlarmId = `${DIAG_ALARM_PREFIX}${ctx.runId}_i`;
    const customExpectedNativeKey = buildCustomAlarmNativeKey({
      alarmId: customBaseAlarmId,
      timeMs: customFireMs,
    });
    const athanKey = `${DIAG_ALARM_PREFIX}test_athan_${ctx.runId}`;

    // Start short test athan (~52s clip) 15s before custom alarm fires so it is mid-playback when custom arrives
    const athanDelayMs = Math.max(0, customFireMs - now - 15_000);
    const enqueueRes = await enqueueTestAthanForDiagnostics({
      testsDevMode: true,
      soundRawName: 'reminder',
      prayerKey: athanKey,
      title: 'أذان اختباري (Test I)',
      delayMs: athanDelayMs,
    });
    if (!enqueueRes.enqueued) {
      throw new Error('تعذر جدولة الأذان الاختباري عبر enqueueTestAthanForDiagnostics.');
    }

    const customAlarm: AlarmConfig = {
      id: customBaseAlarmId,
      title: 'اختبار I (مؤجل خلف الأذان)',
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

    // reminder (~52s) ends ~37s after customFireMs, plus 2s gap + 7s istighfar (~46s) -> collect at +65s
    const collectAt = customFireMs + 65_000;
    const expiresAt = collectAt + 10 * 60_000;

    const createdAlarmIds = prependSyntheticAlarms({
      ctx,
      alarms: [customAlarm],
      collectAt,
      expiresAt,
      extraPartialResults: {
        athanKey,
        baseAlarmId: customBaseAlarmId,
        expectedNativeKey: customExpectedNativeKey,
        customFireMs,
      },
    });

    return { createdAlarmIds, collectAt, expiresAt };
  },

  evaluate: async (ctx: DiagContext): Promise<DiagResult> => {
    const collectedAt = Date.now();
    const preconditions = await readTask10EvalPreconditions(ctx);
    const athanKey = ctx.state.partialResults?.athanKey || `${DIAG_ALARM_PREFIX}test_athan_${ctx.runId}`;
    const customBaseAlarmId = ctx.state.partialResults?.baseAlarmId || `${DIAG_ALARM_PREFIX}${ctx.runId}_i`;
    const customExpectedNativeKey = ctx.state.partialResults?.expectedNativeKey || customBaseAlarmId;

    if (!preconditions.testsDevMode || !preconditions.ringCoordinatorEnabled) {
      const outcome = evaluateTestILogs({
        testsDevMode: preconditions.testsDevMode,
        ringCoordinatorEnabled: preconditions.ringCoordinatorEnabled,
        blockedReason: preconditions.blockedReason,
        athanKey,
        customBaseAlarmId,
        customExpectedNativeKey,
        windowStartMs: ctx.state.startedAt,
        windowEndMs: collectedAt,
        ringLogs: [],
      });
      return buildTask10DiagResult({ ctx, testId: TEST_I_ID, title: TEST_I_SPEC.title, collectedAt, outcome });
    }

    const { ringLogs } = await fetchTask10Logs();
    const outcome = evaluateTestILogs({
      testsDevMode: true,
      ringCoordinatorEnabled: true,
      athanKey,
      customBaseAlarmId,
      customExpectedNativeKey,
      windowStartMs: ctx.state.startedAt,
      windowEndMs: collectedAt,
      ringLogs,
    });
    return buildTask10DiagResult({ ctx, testId: TEST_I_ID, title: TEST_I_SPEC.title, collectedAt, outcome });
  },
};
