/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  buildCustomAlarmNativeKey,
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

export const TEST_K_ID = 'task10-k-auto-khushu';

export interface EvaluateTestKInput {
  testsDevMode: boolean;
  ringCoordinatorEnabled: boolean;
  blockedReason?: string;
  autoBaseAlarmId: string;
  autoExpectedNativeKey: string;
  manualMuteBaseAlarmId: string;
  manualMuteExpectedNativeKey: string;
  manualKhushuActivated?: boolean;
  manualKhushuError?: string;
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

export function evaluateTestKLogs(input: EvaluateTestKInput): PureEvalOutcome {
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

  const autoRingEvents = filterRingEventsForAlarm(input.ringLogs, {
    baseAlarmId: input.autoBaseAlarmId,
    expectedNativeKey: input.autoExpectedNativeKey,
    windowStartMs: input.windowStartMs,
    windowEndMs: input.windowEndMs,
  });

  const manualRingEvents = filterRingEventsForAlarm(input.ringLogs, {
    baseAlarmId: input.manualMuteBaseAlarmId,
    expectedNativeKey: input.manualMuteExpectedNativeKey,
    windowStartMs: input.windowStartMs,
    windowEndMs: input.windowEndMs,
  });

  const autoMpStart = autoRingEvents.find((e) => e.stage === 'native_mp_start');
  const autoMpComplete = autoRingEvents.find((e) => e.stage === 'native_mp_complete');
  const autoNotifPost = autoRingEvents.find((e) => e.stage === 'custom_notif_post');

  const nativeWindowEvents = sortEventsChronological(
    input.nativeLogs.filter((evt) => {
      const ts = evt.timestampMs || 0;
      return ts >= input.windowStartMs && ts <= (input.windowEndMs ?? Number.MAX_SAFE_INTEGER);
    })
  );

  const autoKhushuResult = nativeWindowEvents.find((evt) => {
    if (evt.event !== 'khushu_result' && evt.event !== 'KHUSHU_ACTIVATED') return false;
    const kv = parseDetailsKV(evt.details);
    return (
      matchesAlarmKey(kv.sourceKey || kv.prayerKey, input.autoExpectedNativeKey, input.autoBaseAlarmId) ||
      (evt.details || '').includes(input.autoBaseAlarmId)
    );
  });

  const autoKhushuOrigin = autoKhushuResult
    ? parseDetailsKV(autoKhushuResult.details).origin || 'native_deferred_custom_alarm'
    : 'none';

  const manualNotifPost = manualRingEvents.find((e) => e.stage === 'custom_notif_post');
  const manualNotifKV = parseDetailsKV(manualNotifPost?.details);
  const manualCoordStarts = manualRingEvents.filter((e) => e.stage === 'ring_coord_start');
  const manualMpStarts = manualRingEvents.filter((e) => e.stage === 'native_mp_start');
  const manualHasAudibleStart = manualCoordStarts.length > 0 || manualMpStarts.length > 0;
  const manualIsMuted =
    manualNotifPost !== undefined &&
    manualNotifKV.silent === 'true' &&
    manualNotifKV.coordinator === 'false' &&
    manualNotifKV.channelId === 'salah_custom_alarms_silent' &&
    !manualHasAudibleStart;

  const autoMpEndMs = autoMpComplete?.timeMs ?? 0;
  const khushuActMs = autoKhushuResult?.timestampMs ?? 0;
  const startedAfterAudioEnd = Boolean(autoMpStart && autoMpComplete && autoKhushuResult && khushuActMs >= autoMpEndMs);

  const expectedRinger = typeof input.baselineRingerMode === 'number' ? input.baselineRingerMode : 2;
  const expectedFilter = typeof input.baselineInterruptionFilter === 'number' ? input.baselineInterruptionFilter : 1;
  const ringerNotRestored = typeof input.postRingerMode === 'number' && input.postRingerMode !== expectedRinger;
  const filterNotRestored =
    typeof input.postInterruptionFilter === 'number' && input.postInterruptionFilter !== expectedFilter;
  const khushuStillActive = input.postKhushuActive === true;

  const lines = clampEvidenceLines(
    [
      `auto_alarm: mp_start=${autoMpStart ? 'yes' : 'no'}, mp_complete=${autoMpComplete ? 'yes' : 'no'}, coord=${parseDetailsKV(autoNotifPost?.details).coordinator || 'unknown'}`,
      `auto_khushu: origin=${autoKhushuOrigin}, after_audio_end=${startedAfterAudioEnd ? 'yes' : 'no'}, restore_ringer=${input.postRingerMode ?? 'unknown'}(exp:${expectedRinger}), restore_filter=${input.postInterruptionFilter ?? 'unknown'}(exp:${expectedFilter})`,
      `manual_khushu_mute: notif_silent=${manualNotifKV.silent || 'none'}, coordinator=${manualNotifKV.coordinator || 'none'}, coord_starts=${manualCoordStarts.length}, mp_starts=${manualMpStarts.length}, manual_activated=${input.manualKhushuActivated === undefined ? 'unknown' : input.manualKhushuActivated ? 'yes' : 'no'}, isKhushuActive=${manualNotifKV.isKhushuActive || 'none'}, khushuOrigin=${manualNotifKV.khushuOrigin || 'none'}, persistedOrigin=${manualNotifKV.persistedOrigin || 'none'}, policyReason=${manualNotifKV.policyReason || 'none'}`,
    ],
    'لم تتوفر أحداث كافية'
  );

  const evidenceList = [...autoRingEvents.slice(0, 3), ...manualRingEvents.slice(0, 3)].map((evt) => ({
    alarmId: evt.alarmId,
    timestampMs: evt.timeMs ?? input.windowStartMs,
    evidence: (evt.stage === 'native_mp_start' ? 'PLAYBACK_STARTED' : 'ALARM_RECEIVED') as 'PLAYBACK_STARTED' | 'ALARM_RECEIVED',
    details: `${evt.stage}: ${evt.details || ''}`,
  }));

  if (autoKhushuResult && autoMpComplete && khushuActMs < autoMpEndMs) {
    return {
      verdict: 'FAIL',
      reason: 'بدأ وضع الخشوع التلقائي قبل انتهاء صوت المنبه المخصص.',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (input.manualKhushuActivated === false) {
    const errSuffix = input.manualKhushuError ? ` (${input.manualKhushuError})` : '';
    return {
      verdict: 'INCONCLUSIVE',
      reason: `تعذر تفعيل جلسة الخشوع اليدوية بدلاً من الجلسة التلقائية لاختبار الكتم${errSuffix}.`,
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (manualHasAudibleStart || manualNotifKV.coordinator === 'true' || manualNotifKV.silent === 'false') {
    return {
      verdict: 'FAIL',
      reason: 'لم يتم كتم المنبه المخصص أثناء الخشوع اليدوي (manual origin).',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (!autoMpStart || !autoMpComplete || !autoKhushuResult || !manualNotifPost) {
    return {
      verdict: 'INCONCLUSIVE',
      reason: 'أحداث منبه الخشوع التلقائي أو منبه الكتم أثناء الخشوع اليدوي غير مكتملة.',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (ringerNotRestored || filterNotRestored || khushuStillActive) {
    return {
      verdict: 'FAIL',
      reason: `لم ترجع حالة الصوت أو الفلتر بعد الاختبار (ringerMode=${input.postRingerMode ?? 'unknown'}, interruptionFilter=${input.postInterruptionFilter ?? 'unknown'}, active=${input.postKhushuActive}).`,
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  if (startedAfterAudioEnd && manualIsMuted) {
    return {
      verdict: 'PASS',
      reason: 'رنّ المنبه المخصص بصوت كامل ثم بدأ الخشوع التلقائي بعد انتهائه، وبقي المنبه مكتوماً أثناء الخشوع اليدوي، وعادت حالة الصوت/الفلتر.',
      evidenceLines: lines,
      expectedVsActual: [],
      evidenceList,
    };
  }

  return {
    verdict: 'INCONCLUSIVE',
    reason: 'تعذر حسم جميع شروط الخشوع التلقائي واليدوي؛ راجع الأدلة.',
    evidenceLines: lines,
    expectedVsActual: [],
    evidenceList,
  };
}

export const TEST_K_SPEC: DiagTestSpec = {
  id: TEST_K_ID,
  title: 'Test K: الخشوع التلقائي بعد المنبه وكتم اليدوي',
  fixRef: 'Task10',
  mode: 'timed',
  guardDurationMinutes: 8,
  touchesKeys: ['salah_custom_alarms', 'hemmaty_khushu_settings_v2'],

  setup: async (ctx: DiagContext) => {
    ctx.logAction('Setting up Test K (auto Khushu after custom alarm + manual Khushu mute)');
    const pre = await checkTask10SetupPreconditions(ctx);
    if (!pre.allowed) return;

    let status = await KhushuMode.getStatus().catch(() => null);
    if (status?.active) {
      await KhushuMode.deactivate().catch(() => {});
      status = await KhushuMode.getStatus().catch(() => null);
      if (status?.active) {
        ctx.updateState((s) => ({
          ...s,
          partialResults: {
            ...(s.partialResults || {}),
            blockedVerdictReason: 'يوجد جلسة خشوع نشطة تعذر إنهاؤها تلقائياً قبل بدء Test K؛ أوقفها ثم أعد الاختبار.',
          },
        }));
        return;
      }
    }
    if (typeof status?.ringerMode === 'number' && status.ringerMode !== 2) {
      ctx.updateState((s) => ({
        ...s,
        partialResults: {
          ...(s.partialResults || {}),
          blockedVerdictReason: `وضع رنين الهاتف (${status.ringerMode}) ليس عادياً (NORMAL=2) قبل بدء الاختبار.`,
        },
      }));
      return;
    }
    ctx.updateState((s) => ({
      ...s,
      partialResults: {
        ...(s.partialResults || {}),
        baselineRingerMode: typeof status?.ringerMode === 'number' ? status.ringerMode : 2,
        baselineInterruptionFilter:
          typeof status?.interruptionFilter === 'number' ? status.interruptionFilter : 1,
      },
    }));
  },

  schedule: async (ctx: DiagContext) => {
    const now = ctx.state.startedAt;
    const t1Ms = resolveFutureMinuteTargetMs(now, 2);
    const t2Ms = t1Ms + 3 * 60_000; // 3 minutes later: 1m auto-Khushu finishes around T1+75s

    const d1 = formatLocalClockAndDate(t1Ms);
    const d2 = formatLocalClockAndDate(t2Ms);

    const autoAlarmId = `${DIAG_ALARM_PREFIX}${ctx.runId}_k_auto`;
    const manualAlarmId = `${DIAG_ALARM_PREFIX}${ctx.runId}_k_manual`;
    const autoExpectedKey = buildCustomAlarmNativeKey({ alarmId: autoAlarmId, timeMs: t1Ms });
    const manualExpectedKey = buildCustomAlarmNativeKey({ alarmId: manualAlarmId, timeMs: t2Ms });

    const autoAlarm: AlarmConfig = {
      id: autoAlarmId,
      title: 'اختبار K1 (خشوع تلقائي بعد المنبه)',
      type: 'fixed',
      time: d1.timeStr,
      enabled: true,
      soundType: 'istighfar',
      notifyMode: 'both',
      autoKhushu: true,
      khushuDurationMinutes: 1,
      oneShot: true,
      fireDate: d1.fireDate,
      days: [d1.dayOfWeek],
    };

    const manualMuteAlarm: AlarmConfig = {
      id: manualAlarmId,
      title: 'اختبار K2 (مكتوم أثناء الخشوع اليدوي)',
      type: 'fixed',
      time: d2.timeStr,
      enabled: true,
      soundType: 'istighfar',
      notifyMode: 'both',
      autoKhushu: false,
      oneShot: true,
      fireDate: d2.fireDate,
      days: [d2.dayOfWeek],
    };

    const collectAt = t2Ms + 25_000;
    const expiresAt = collectAt + 15 * 60_000;
    const manualKhushuAtMs = t1Ms + 105_000; // End any auto-Khushu and enable manual Khushu safely before T2

    const createdAlarmIds = prependSyntheticAlarms({
      ctx,
      alarms: [autoAlarm, manualMuteAlarm],
      collectAt,
      expiresAt,
      extraPartialResults: {
        autoBaseAlarmId: autoAlarmId,
        autoExpectedNativeKey: autoExpectedKey,
        manualMuteBaseAlarmId: manualAlarmId,
        manualMuteExpectedNativeKey: manualExpectedKey,
        k1TimeMs: t1Ms,
        k2TimeMs: t2Ms,
        manualKhushuAtMs,
        manualKhushuActivated: false,
      },
    });

    return { createdAlarmIds, collectAt, expiresAt };
  },

  evaluate: async (ctx: DiagContext): Promise<DiagResult> => {
    const collectedAt = Date.now();
    const preconditions = await readTask10EvalPreconditions(ctx);
    const autoBaseAlarmId = ctx.state.partialResults?.autoBaseAlarmId || `${DIAG_ALARM_PREFIX}${ctx.runId}_k_auto`;
    const autoExpectedNativeKey = ctx.state.partialResults?.autoExpectedNativeKey || autoBaseAlarmId;
    const manualMuteBaseAlarmId = ctx.state.partialResults?.manualMuteBaseAlarmId || `${DIAG_ALARM_PREFIX}${ctx.runId}_k_manual`;
    const manualMuteExpectedNativeKey = ctx.state.partialResults?.manualMuteExpectedNativeKey || manualMuteBaseAlarmId;
    const manualKhushuActivated = Boolean(ctx.state.partialResults?.manualKhushuActivated);
    const manualKhushuError = typeof ctx.state.partialResults?.manualKhushuError === 'string'
      ? ctx.state.partialResults.manualKhushuError
      : undefined;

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
        const outcome = evaluateTestKLogs({
          testsDevMode: preconditions.testsDevMode,
          ringCoordinatorEnabled: preconditions.ringCoordinatorEnabled,
          blockedReason: preconditions.blockedReason,
          autoBaseAlarmId,
          autoExpectedNativeKey,
          manualMuteBaseAlarmId,
          manualMuteExpectedNativeKey,
          manualKhushuActivated,
          manualKhushuError,
          baselineRingerMode,
          baselineInterruptionFilter,
          windowStartMs: ctx.state.startedAt,
          windowEndMs: collectedAt,
          ringLogs: [],
          nativeLogs: [],
        });
        return buildTask10DiagResult({ ctx, testId: TEST_K_ID, title: TEST_K_SPEC.title, collectedAt, outcome });
      }

      await KhushuMode.deactivate().catch(() => {});
      const [{ ringLogs, nativeLogs }, postStatus] = await Promise.all([
        fetchTask10Logs(),
        KhushuMode.getStatus().catch(() => null),
      ]);
      const outcome = evaluateTestKLogs({
        testsDevMode: true,
        ringCoordinatorEnabled: true,
        autoBaseAlarmId,
        autoExpectedNativeKey,
        manualMuteBaseAlarmId,
        manualMuteExpectedNativeKey,
        manualKhushuActivated,
        manualKhushuError,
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
      return buildTask10DiagResult({ ctx, testId: TEST_K_ID, title: TEST_K_SPEC.title, collectedAt, outcome });
    } finally {
      await KhushuMode.deactivate().catch(() => {});
    }
  },
};
