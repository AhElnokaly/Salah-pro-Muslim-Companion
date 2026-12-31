/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  buildCustomAlarmNativeKey,
  enqueueTestAthanForDiagnostics,
  NativeLogEvent,
  RingDiagnosticEvent,
} from '../../../services/athanAlarmPlugin';
import { KhushuMode } from '../../../services/khushuModePlugin';
import { AlarmConfig } from '../../../types';
import { DIAG_ALARM_PREFIX, DiagContext, DiagResult, DiagTestSpec } from '../diagTypes';
import {
  buildTask10DiagResult,
  checkTask10SetupPreconditions,
  clampEvidenceLines,
  fetchTask10Logs,
  filterRingEventsForAlarm,
  formatLocalClockAndDate,
  matchesAlarmKey,
  parseDetailsKV,
  prependSyntheticAlarms,
  PureEvalOutcome,
  readTask10EvalPreconditions,
  resolveFutureMinuteTargetMs,
  sortEventsChronological,
} from './task10DiagHelpers';

export const TEST_L_ID = 'task10-l-asr-auto-khushu';

export interface EvaluateTestLInput {
  testsDevMode: boolean;
  ringCoordinatorEnabled: boolean;
  blockedReason?: string;
  athanKey: string;
  postAlarmBaseId: string;
  postAlarmExpectedKey: string;
  baselineRingerMode?: number;
  baselineInterruptionFilter?: number;
  postRingerMode?: number;
  postInterruptionFilter?: number;
  postKhushuActive?: boolean;
  windowStartMs: number;
  windowEndMs?: number;
  ringLogs: RingDiagnosticEvent[];
  nativeLogs: NativeLogEvent[];
}

export function evaluateTestLLogs(input: EvaluateTestLInput): PureEvalOutcome {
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

  const athanEvents = filterRingEventsForAlarm(input.ringLogs, {
    baseAlarmId: input.athanKey,
    expectedNativeKey: input.athanKey,
    windowStartMs: input.windowStartMs,
    windowEndMs: input.windowEndMs,
  });

  const postAlarmEvents = filterRingEventsForAlarm(input.ringLogs, {
    baseAlarmId: input.postAlarmBaseId,
    expectedNativeKey: input.postAlarmExpectedKey,
    windowStartMs: input.windowStartMs,
    windowEndMs: input.windowEndMs,
  });

  const athanStart = athanEvents.find((e) => e.stage === 'native_mp_start');
  const athanComplete = athanEvents.find((e) => e.stage === 'native_mp_complete');

  const postNotif = postAlarmEvents.find((e) => e.stage === 'custom_notif_post');
  const postNotifKV = parseDetailsKV(postNotif?.details);
  const postMpStart = postAlarmEvents.find((e) => e.stage === 'native_mp_start');
  const postMpComplete = postAlarmEvents.find((e) => e.stage === 'native_mp_complete');
  const postCoordStart = postAlarmEvents.find((e) => e.stage === 'ring_coord_start');
  const postWasAudible = Boolean(postMpStart || postCoordStart);
  const postWasMuted =
    postNotif !== undefined &&
    postNotifKV.coordinator === 'false' &&
    !postWasAudible;

  const nativeWindowEvents = sortEventsChronological(
    input.nativeLogs.filter((evt) => {
      const ts = evt.timestampMs || 0;
      return ts >= input.windowStartMs && ts <= (input.windowEndMs ?? Number.MAX_SAFE_INTEGER);
    })
  );

  const khushuActivatedEvt = nativeWindowEvents.find((evt) => {
    if (evt.event !== 'KHUSHU_ACTIVATED' && evt.event !== 'khushu_result') return false;
    const kv = parseDetailsKV(evt.details);
    return (
      matchesAlarmKey(kv.sourceKey || kv.prayerKey, input.postAlarmExpectedKey, input.postAlarmBaseId) ||
      (evt.details || '').includes(input.postAlarmBaseId) ||
      (kv.origin || '').includes('auto') ||
      (kv.origin || '').includes('native_deferred')
    );
  });
  const khushuRestoredEvt = nativeWindowEvents.find((evt) => evt.event === 'KHUSHU_RESTORED');

  const expectedRinger = typeof input.baselineRingerMode === 'number' ? input.baselineRingerMode : 2;
  const expectedFilter = typeof input.baselineInterruptionFilter === 'number' ? input.baselineInterruptionFilter : 1;
  const ringerMismatch = typeof input.postRingerMode === 'number' && input.postRingerMode !== expectedRinger;
  const filterMismatch = typeof input.postInterruptionFilter === 'number' && input.postInterruptionFilter !== expectedFilter;
  const restoredOk =
    input.postKhushuActive !== true &&
    !ringerMismatch &&
    !filterMismatch &&
    (Boolean(khushuRestoredEvt) || (typeof input.postRingerMode === 'number' && typeof input.postInterruptionFilter === 'number'));

  const lines = clampEvidenceLines(
    [
      `athan: start=${athanStart ? 'yes' : 'no'}, complete=${athanComplete ? 'yes' : 'no'}`,
      `post_alarm: audible=${postWasAudible ? 'yes' : 'no'}, mp_complete=${postMpComplete ? 'yes' : 'no'}, coord=${postNotifKV.coordinator || 'unknown'}, policy=${postNotifKV.policyReason || 'none'}`,
      `khushu: activated=${khushuActivatedEvt ? 'yes' : 'no'}, restored_evt=${khushuRestoredEvt ? 'yes' : 'no'}, active_after=${input.postKhushuActive === undefined ? 'unknown' : input.postKhushuActive ? 'yes' : 'no'}, ringer=${input.postRingerMode ?? 'unknown'}(exp:${expectedRinger}), filter=${input.postInterruptionFilter ?? 'unknown'}(exp:${expectedFilter})`,
    ],
    'لم تتوفر أحداث كافية'
  );

  const evidenceList = [...athanEvents.slice(0, 2), ...postAlarmEvents.slice(0, 4)].map((evt) => ({
    alarmId: evt.alarmId,
    timestampMs: evt.timeMs ?? input.windowStartMs,
    evidence: (evt.stage === 'native_mp_start' ? 'PLAYBACK_STARTED' : 'ALARM_RECEIVED') as 'PLAYBACK_STARTED' | 'ALARM_RECEIVED',
    details: `${evt.stage}: ${evt.details || ''}`,
  }));

  if (postWasMuted) {
    return {
      verdict: 'FAIL',
      reason: 'تم كتم منبه ما بعد الأذان أثناء الخشوع التلقائي بدلاً من تشغيله مسموعاً.',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (ringerMismatch || filterMismatch || input.postKhushuActive === true) {
    return {
      verdict: 'FAIL',
      reason: 'لم ترجع حالة الصوت (ringerMode / interruptionFilter) أو بقي الخشوع نشطاً بعد انتهاء الاختبار.',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (!athanStart || !postWasAudible || !khushuActivatedEvt) {
    return {
      verdict: 'INCONCLUSIVE',
      reason: 'أحداث الأذان القصير أو منبه ما بعد الأذان أو تفعيل الخشوع التلقائي غير مكتملة.',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (postWasAudible && khushuActivatedEvt && restoredOk) {
    return {
      verdict: 'PASS',
      reason: 'رنّ منبه ما بعد الأذان مسموعاً، واكتمل أو بدأ الخشوع التلقائي، وعادت حالة الصوت/الفلتر بعد الانتهاء.',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  return {
    verdict: 'INCONCLUSIVE',
    reason: 'تعذر التحقق من استعادة ringerMode/interruptionFilter بعد انتهاء الخشوع التلقائي.',
    evidenceLines: lines,
    expectedVsActual: [],
    evidenceList,
  };
}

export const TEST_L_SPEC: DiagTestSpec = {
  id: TEST_L_ID,
  title: 'Test L: أذان قصير + خشوع تلقائي + منبه بعد الأذان (~5د)',
  fixRef: 'Task10',
  mode: 'timed',
  guardDurationMinutes: 6,
  touchesKeys: ['salah_custom_alarms', 'hemmaty_khushu_settings_v2'],

  setup: async (ctx: DiagContext) => {
    ctx.logAction('Setting up standalone Test L (compressed Asr auto-Khushu + post-athan alarm)');
    const pre = await checkTask10SetupPreconditions(ctx);
    if (!pre.allowed) return;

    const status = await KhushuMode.getStatus().catch(() => null);
    if (status?.active) {
      await KhushuMode.deactivate().catch(() => {});
    }
    const cleanStatus = await KhushuMode.getStatus().catch(() => null);
    if (cleanStatus?.active) {
      ctx.updateState((s) => ({
        ...s,
        partialResults: {
          ...(s.partialResults || {}),
          blockedVerdictReason: 'يوجد جلسة خشوع نشطة تعذر إنهاؤها قبل Test L.',
        },
      }));
      return;
    }

    ctx.updateState((s) => ({
      ...s,
      partialResults: {
        ...(s.partialResults || {}),
        baselineRingerMode: typeof cleanStatus?.ringerMode === 'number' ? cleanStatus.ringerMode : 2,
        baselineInterruptionFilter:
          typeof cleanStatus?.interruptionFilter === 'number' ? cleanStatus.interruptionFilter : 1,
      },
    }));
  },

  schedule: async (ctx: DiagContext) => {
    const now = ctx.state.startedAt;
    const t1Ms = resolveFutureMinuteTargetMs(now, 2);
    const { timeStr, fireDate, dayOfWeek } = formatLocalClockAndDate(t1Ms);

    const athanKey = `${DIAG_ALARM_PREFIX}test_l_athan_${ctx.runId}`;
    const postAlarmId = `${DIAG_ALARM_PREFIX}${ctx.runId}_l_post`;
    const postAlarmExpectedKey = buildCustomAlarmNativeKey({ alarmId: postAlarmId, timeMs: t1Ms });

    // Compressed scenario: short athan (~7s clip) starts 10s before the post-athan + auto-Khushu minute
    const athanDelayMs = Math.max(0, t1Ms - now - 10_000);
    const enqueueRes = await enqueueTestAthanForDiagnostics({
      testsDevMode: true,
      soundRawName: 'istighfar',
      prayerKey: athanKey,
      title: 'أذان اختباري قصير (Test L)',
      delayMs: athanDelayMs,
    });
    if (!enqueueRes.enqueued) {
      throw new Error('تعذر جدولة الأذان القصير لاختبار Test L.');
    }

    const postAlarm: AlarmConfig = {
      id: postAlarmId,
      title: 'اختبار L — بعد الأذان (خشوع تلقائي)',
      type: 'fixed',
      time: timeStr,
      enabled: true,
      soundType: 'istighfar',
      notifyMode: 'both',
      autoKhushu: true,
      khushuDurationMinutes: 1,
      oneShot: true,
      fireDate,
      days: [dayOfWeek],
    };

    // Total ~4.5m from start: 2m to fire + 1m auto-Khushu + 90s restore margin
    const collectAt = t1Ms + 150_000;
    const expiresAt = collectAt + 10 * 60_000;

    const createdAlarmIds = prependSyntheticAlarms({
      ctx,
      alarms: [postAlarm],
      collectAt,
      expiresAt,
      extraPartialResults: {
        athanKey,
        postAlarmBaseId: postAlarmId,
        postAlarmExpectedKey,
        t1Ms,
      },
    });

    return { createdAlarmIds, collectAt, expiresAt };
  },

  evaluate: async (ctx: DiagContext): Promise<DiagResult> => {
    const collectedAt = Date.now();
    const preconditions = await readTask10EvalPreconditions(ctx);
    const athanKey = ctx.state.partialResults?.athanKey || `${DIAG_ALARM_PREFIX}test_l_athan_${ctx.runId}`;
    const postAlarmBaseId = ctx.state.partialResults?.postAlarmBaseId || `${DIAG_ALARM_PREFIX}${ctx.runId}_l_post`;
    const postAlarmExpectedKey = ctx.state.partialResults?.postAlarmExpectedKey || postAlarmBaseId;
    const baselineRingerMode =
      typeof ctx.state.partialResults?.baselineRingerMode === 'number'
        ? ctx.state.partialResults.baselineRingerMode
        : 2;
    const baselineInterruptionFilter =
      typeof ctx.state.partialResults?.baselineInterruptionFilter === 'number'
        ? ctx.state.partialResults.baselineInterruptionFilter
        : 1;

    try {
      if (!preconditions.testsDevMode || !preconditions.ringCoordinatorEnabled || preconditions.blockedReason) {
        const outcome = evaluateTestLLogs({
          testsDevMode: preconditions.testsDevMode,
          ringCoordinatorEnabled: preconditions.ringCoordinatorEnabled,
          blockedReason: preconditions.blockedReason,
          athanKey,
          postAlarmBaseId,
          postAlarmExpectedKey,
          baselineRingerMode,
          baselineInterruptionFilter,
          windowStartMs: ctx.state.startedAt,
          windowEndMs: collectedAt,
          ringLogs: [],
          nativeLogs: [],
        });
        return buildTask10DiagResult({ ctx, testId: TEST_L_ID, title: TEST_L_SPEC.title, collectedAt, outcome });
      }

      const [{ ringLogs, nativeLogs }, postStatus] = await Promise.all([
        fetchTask10Logs(),
        KhushuMode.getStatus().catch(() => null),
      ]);

      const outcome = evaluateTestLLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        athanKey,
        postAlarmBaseId,
        postAlarmExpectedKey,
        baselineRingerMode,
        baselineInterruptionFilter,
        postRingerMode: postStatus?.ringerMode,
        postInterruptionFilter: postStatus?.interruptionFilter,
        postKhushuActive: postStatus?.active,
        windowStartMs: ctx.state.startedAt,
        windowEndMs: collectedAt,
        ringLogs,
        nativeLogs,
      });
      return buildTask10DiagResult({ ctx, testId: TEST_L_ID, title: TEST_L_SPEC.title, collectedAt, outcome });
    } finally {
      await KhushuMode.deactivate().catch(() => {});
    }
  },
};
