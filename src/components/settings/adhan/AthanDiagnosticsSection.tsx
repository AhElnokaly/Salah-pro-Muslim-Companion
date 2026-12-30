/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Activity,
  RefreshCw,
  CheckCircle2,
  XCircle,
  FileAudio,
  Info,
  Clock,
  AlertTriangle,
  Battery,
  BellRing,
  ShieldAlert,
  ListOrdered,
  Copy,
  Check,
  FileText,
  ScrollText,
  FlaskConical,
  Play,
  Square,
  CheckSquare,
  Volume2,
  VolumeX,
  HelpCircle,
} from 'lucide-react';
import { resolveMuezzinId } from '../../../utils/muezzinResolver';
import {
  getNativeAthanFiles,
  getLastAthanPlay,
  getAlarmDiagnostics,
  getNativeEventLog,
  getRingDiagnosticLog,
  getRingCoordinatorEnabled,
  setRingCoordinatorEnabled,
  LastAthanPlayRecord,
  AlarmDiagnosticsResult,
  NativeLogEvent,
  RingDiagnosticEvent,
  groupScheduledAlarmsByType,
} from '../../../services/athanAlarmPlugin';
import { toArabicNumbers } from '../../../utils/hijri';
import { diagRunnerInstance, getCollectableBannerMessage } from '../../../diagnostics/tests/diagRunner';
import { TEST_A_SPEC } from '../../../diagnostics/tests/specs/testA_previewSource';
import { TEST_B_SPEC } from '../../../diagnostics/tests/specs/testB_khushuCustomAlarm';
import { TEST_E_SPEC } from '../../../diagnostics/tests/specs/testE_khushuRestoreSafety';
import { TEST_F_SPEC } from '../../../diagnostics/tests/specs/testF_khushuAutoRestore';
import { TEST_G_SPEC } from '../../../diagnostics/tests/specs/testG_customAlarmCoordinator';
import { TEST_H_SPEC } from '../../../diagnostics/tests/specs/testH_customAlarmNotifStop';
import { TEST_I_SPEC } from '../../../diagnostics/tests/specs/testI_customAlarmBehindAthan';
import { TEST_J_SPEC } from '../../../diagnostics/tests/specs/testJ_sameMinuteListOrder';
import { TEST_K_SPEC } from '../../../diagnostics/tests/specs/testK_customAlarmAutoKhushu';
import { TEST_L_SPEC } from '../../../diagnostics/tests/specs/testL_asrAutoKhushuScenario';
import { TEST_M_SPEC } from '../../../diagnostics/tests/specs/testM_lockedScreenGap';
import { TEST_N_SPEC } from '../../../diagnostics/tests/specs/testN_stopOverlayAndNotif';
import {
  clampEvidenceLines,
  formatTask10ShortResultSummary,
  isTask10TestId,
  loadTask10LatestResult,
  saveTask10LatestResult,
  Task10ShortResultRecord,
} from '../../../diagnostics/tests/specs/task10DiagHelpers';
import {
  estimateBatchPlan,
  formatTask10BatchSummary,
  loadTask10BatchResults,
  runTask10Batch,
  TASK10_BATCH_META,
  TASK10_BATCH_ORDER,
  Task10BatchProgress,
  Task10BatchTestId,
} from '../../../diagnostics/tests/specs/task10BatchRunner';
import { DiagRunState, DiagResult } from '../../../diagnostics/tests/diagTypes';
import { safeGetJSON } from '../../../utils/storage';
import { AlarmConfig, AppSettings } from '../../../types';
import { KhushuMode, OverlapSuiteStatusResult, OverlapTestId } from '../../../services/khushuModePlugin';
import {
  formatOverlapNotificationSummary,
  formatOverlapSuiteReport,
  getUnselectedOverlapTestIds,
  OVERLAP_SUITE_LABELS,
  previewOverlapSuiteSlots,
  T2_COVERAGE_NOTE,
  T4_DND_LABEL,
} from '../../../diagnostics/tests/specs/overlapSuite';
import { StorageFacade } from '../../../domain/storage/StorageFacade';
import { resolveAthanTimes } from '../../../diagnostics/resolveAthanTimes';
import {
  detectDoubleRing,
  formatDoubleRingReport,
  RING_DIAG_LOG_FETCH_LIMIT,
  RingHandoffPair,
  RingSuspiciousPair,
} from '../../../diagnostics/ringDoubleDetector';
import { APP_VERSION } from '../../../version';
import { formatScheduleFailureLine } from '../../../diagnostics/scheduleFailureFormatter';

interface NativeFileInfo {
  path: string;
  exists: boolean;
  sizeBytes: number;
}

const PRAYERS_LIST = [
  { key: 'fajr', label: 'الفجر', prayerName: 'Fajr' },
  { key: 'dhuhr', label: 'الظهر', prayerName: 'Dhuhr' },
  { key: 'asr', label: 'العصر', prayerName: 'Asr' },
  { key: 'maghrib', label: 'المغرب', prayerName: 'Maghrib' },
  { key: 'isha', label: 'العشاء', prayerName: 'Isha' },
  { key: 'general', label: 'العام (الافتراضي)', prayerName: 'general' },
];

export type FireEventIconKind = 'check' | 'warning' | 'error';

export interface FireEventPresentation {
  label: string;
  exportLabel: string;
  badgeClass: string;
  icon: FireEventIconKind;
}

export function getFireEventPresentation(decision?: string): FireEventPresentation {
  switch (decision) {
    case 'played':
      return {
        label: 'تم التشغيل',
        exportLabel: 'تم التشغيل (PLAYED)',
        badgeClass: 'text-accent-text bg-accent/10',
        icon: 'check',
      };
    case 'ring_enqueued':
      return {
        label: 'تم التمرير للمنسق',
        exportLabel: 'تم التمرير للمنسق (RING_ENQUEUED)',
        badgeClass: 'text-info bg-info/10',
        icon: 'check',
      };
    case 'ring_enqueue_failed':
      return {
        label: 'فشل المنسق، رجع للمسار القديم',
        exportLabel: 'فشل المنسق، رجع للمسار القديم (RING_ENQUEUE_FAILED)',
        badgeClass: 'text-gold-text bg-gold/10',
        icon: 'warning',
      };
    case 'skipped':
    default:
      return {
        label: 'تم التخطي',
        exportLabel: 'تم التخطي (SKIPPED)',
        badgeClass: 'text-danger bg-danger/10',
        icon: 'error',
      };
  }
}

export async function toggleRingCoordinatorAndReschedule(
  currentEnabled: boolean
): Promise<boolean> {
  const next = await setRingCoordinatorEnabled(!currentEnabled);
  if (
    next !== currentEnabled &&
    typeof window !== 'undefined' &&
    typeof window.dispatchEvent === 'function'
  ) {
    const evt =
      typeof CustomEvent === 'function'
        ? new CustomEvent('khushu-settings-changed')
        : new Event('khushu-settings-changed');
    window.dispatchEvent(evt);
  }
  return next;
}

export interface AthanDiagnosticsSectionProps {
  setToastMessage?: (msg: string | null) => void;
  showDoubleRingDetector?: boolean;
}

export const AthanDiagnosticsSection: React.FC<AthanDiagnosticsSectionProps> = ({
  setToastMessage,
  showDoubleRingDetector = false,
}) => {
  const [loading, setLoading] = useState(false);
  const [nativeFiles, setNativeFiles] = useState<Record<string, NativeFileInfo>>({});
  const [lastPlay, setLastPlay] = useState<LastAthanPlayRecord | null>(null);
  const [diagnostics, setDiagnostics] = useState<AlarmDiagnosticsResult | null>(null);
  const [nativeLogs, setNativeLogs] = useState<NativeLogEvent[]>([]);
  const [ringDiagLogs, setRingDiagLogs] = useState<RingDiagnosticEvent[]>([]);
  const [isDndGranted, setIsDndGranted] = useState<boolean | null>(null);
  const [copiedType, setCopiedType] = useState<'none' | 'all' | 'events' | 'nativeLogs' | 'ringDiag' | 'doubleRing' | 'task10Result' | 'task10Batch' | 'overlapSuite'>('none');
  const [ringCoordinatorEnabled, setRingCoordinatorEnabledState] = useState<boolean>(false);
  const [ringCoordinatorBusy, setRingCoordinatorBusy] = useState<boolean>(false);
  const [latestTask10Result, setLatestTask10Result] = useState<Task10ShortResultRecord | null>(() => loadTask10LatestResult());
  const [selectedBatchIds, setSelectedBatchIds] = useState<Task10BatchTestId[]>(() => [...TASK10_BATCH_ORDER]);
  const [batchRunning, setBatchRunning] = useState<boolean>(false);
  const [batchProgress, setBatchProgress] = useState<Task10BatchProgress | null>(null);
  const [batchError, setBatchError] = useState<string | null>(null);
  const [batchResults, setBatchResults] = useState<Task10ShortResultRecord[]>(() => loadTask10BatchResults());
  const [overlapStatus, setOverlapStatus] = useState<OverlapSuiteStatusResult | null>(null);
  const [overlapBusy, setOverlapBusy] = useState<boolean>(false);
  const [overlapError, setOverlapError] = useState<string | null>(null);

  const fetchDiagnostics = useCallback(async () => {
    setLoading(true);
    try {
      const [files, playRecord, diag, logs, ringLogs, dndPerm, coordinatorEnabled, overlapRes] = await Promise.all([
        getNativeAthanFiles(),
        getLastAthanPlay(),
        getAlarmDiagnostics(),
        getNativeEventLog(100),
        getRingDiagnosticLog(RING_DIAG_LOG_FETCH_LIMIT),
        KhushuMode.checkPermission().catch(() => null),
        getRingCoordinatorEnabled(),
        KhushuMode.getOverlapSuiteStatus().catch(() => null),
      ]);

      const dndStatus = (dndPerm && typeof dndPerm.granted === 'boolean') ? dndPerm.granted : null;

      if (files) {
        setNativeFiles(files);
      }
      setLastPlay(playRecord);
      setIsDndGranted(dndStatus);
      setRingCoordinatorEnabledState(Boolean(coordinatorEnabled));
      if (overlapRes) {
        setOverlapStatus(overlapRes);
      }
      if (ringLogs) {
        setRingDiagLogs(ringLogs);
      }
      if (diag) {
        setDiagnostics(diag);
        if (diag.nativeEvents && diag.nativeEvents.length > 0) {
          setNativeLogs(diag.nativeEvents);
        } else if (logs) {
          setNativeLogs(logs);
        }
      } else if (logs) {
        setNativeLogs(logs);
      }
    } catch (err) {
      console.warn('[AthanDiagnostics] Error fetching diagnostics:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDiagnostics();
  }, [fetchDiagnostics]);

  useEffect(() => {
    if (!overlapStatus?.running) return;
    const id = setInterval(() => {
      KhushuMode.getOverlapSuiteStatus()
        .then((res) => {
          if (isMountedRef.current && res) {
            setOverlapStatus(res);
          }
        })
        .catch(() => {});
    }, 10_000);
    return () => clearInterval(id);
  }, [overlapStatus?.running]);

  const overlapSlotPreviews = useMemo(
    () => previewOverlapSuiteSlots(diagnostics?.savedAlarms || []),
    [diagnostics?.savedAlarms]
  );

  const handleStartOverlapSuite = async (testId?: OverlapTestId) => {
    setOverlapError(null);
    setOverlapBusy(true);
    try {
      const payload = testId
        ? { commitHash: APP_VERSION.commitHash, testId }
        : { commitHash: APP_VERSION.commitHash };
      const res = await KhushuMode.startOverlapSuite(payload);
      if (!res.started) {
        setOverlapError(res.error || 'تعذر بدء مجموعة اختبارات تداخل الخشوع.');
      } else {
        setToastMessage?.(
          testId
            ? `بدأ اختبار تداخل الخشوع المنفرد (${testId}).`
            : 'بدأت مجموعة اختبارات تداخل الخشوع (T1–T4).'
        );
      }
      const nextStatus = await KhushuMode.getOverlapSuiteStatus().catch(() => null);
      if (nextStatus) setOverlapStatus(nextStatus);
    } catch (err: any) {
      setOverlapError(err?.message || 'تعذر بدء مجموعة اختبارات تداخل الخشوع.');
    } finally {
      setOverlapBusy(false);
    }
  };

  const handleCancelOverlapSuite = async () => {
    setOverlapError(null);
    setOverlapBusy(true);
    try {
      await KhushuMode.cancelOverlapSuite({ reason: 'cancelled_by_user' });
      const nextStatus = await KhushuMode.getOverlapSuiteStatus().catch(() => null);
      if (nextStatus) setOverlapStatus(nextStatus);
      setToastMessage?.('تم إيقاف مجموعة التداخل واستعادة الحالة الأصلية.');
    } catch (err: any) {
      setOverlapError(err?.message || 'تعذر إلغاء مجموعة التداخل.');
    } finally {
      setOverlapBusy(false);
    }
  };

  const handleClearOverlapResults = async () => {
    setOverlapError(null);
    setOverlapBusy(true);
    try {
      const res = await KhushuMode.clearOverlapSuiteResults();
      if (!res.cleared) {
        setOverlapError(res.error || 'لا يمكن مسح النتائج أثناء تشغيل المجموعة.');
      }
      const nextStatus = await KhushuMode.getOverlapSuiteStatus().catch(() => null);
      if (nextStatus) setOverlapStatus(nextStatus);
    } catch (err: any) {
      setOverlapError(err?.message || 'تعذر مسح نتائج مجموعة التداخل.');
    } finally {
      setOverlapBusy(false);
    }
  };

  const [testsDevMode, setTestsDevMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('salah_diag_tests_enabled') === 'true';
    } catch {
      return false;
    }
  });
  const [runnerState, setRunnerState] = useState<DiagRunState | null>(() => diagRunnerInstance.getCurrentState());
  const [hearingAnswers, setHearingAnswers] = useState<{ controlHeard: boolean | null; testHeard: boolean | null }>({
    controlHeard: null,
    testHeard: null,
  });
  const [isActionBusy, setIsActionBusy] = useState(false);
  const [guardError, setGuardError] = useState<string | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState<number | null>(null);

  const isMountedRef = useRef<boolean>(true);
  const autoEvalRunIdRef = useRef<string | null>(null);
  const manualKhushuTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const waitTickIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const batchActiveRef = useRef<boolean>(false);
  const batchCancelRef = useRef<boolean>(false);

  const clearRunnerTimers = useCallback(() => {
    if (manualKhushuTimerRef.current) {
      clearTimeout(manualKhushuTimerRef.current);
      manualKhushuTimerRef.current = null;
    }
    if (waitTickIntervalRef.current) {
      clearInterval(waitTickIntervalRef.current);
      waitTickIntervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    diagRunnerInstance.registerSpec(TEST_A_SPEC);
    diagRunnerInstance.registerSpec(TEST_B_SPEC);
    diagRunnerInstance.registerSpec(TEST_E_SPEC);
    diagRunnerInstance.registerSpec(TEST_F_SPEC);
    diagRunnerInstance.registerSpec(TEST_G_SPEC);
    diagRunnerInstance.registerSpec(TEST_H_SPEC);
    diagRunnerInstance.registerSpec(TEST_I_SPEC);
    diagRunnerInstance.registerSpec(TEST_J_SPEC);
    diagRunnerInstance.registerSpec(TEST_K_SPEC);
    diagRunnerInstance.registerSpec(TEST_L_SPEC);
    diagRunnerInstance.registerSpec(TEST_M_SPEC);
    diagRunnerInstance.registerSpec(TEST_N_SPEC);
    diagRunnerInstance.checkAndResumeOnAppStartup();

    const unsubscribe = diagRunnerInstance.subscribe((st) => {
      setRunnerState(st ? { ...st } : null);
      if (st?.phase === 'reported' && st.result && isTask10TestId(st.result.testId)) {
        const saved = saveTask10LatestResult(st.result);
        if (saved) setLatestTask10Result(saved);
      }
      if (!st || st.phase === 'reported' || st.phase === 'cancelled') {
        autoEvalRunIdRef.current = null;
      }
    });
    return () => {
      isMountedRef.current = false;
      clearRunnerTimers();
      unsubscribe();
    };
  }, [clearRunnerTimers]);

  useEffect(() => {
    if (batchActiveRef.current) return;
    if (!runnerState || runnerState.phase !== 'collectable') return;
    if (!isTask10TestId(runnerState.testId)) return;
    const spec = diagRunnerInstance.getSpec(runnerState.testId);
    if (!spec || (spec.userSteps && spec.userSteps.length > 0)) return;
    if (autoEvalRunIdRef.current === runnerState.runId) return;

    autoEvalRunIdRef.current = runnerState.runId;
    setIsActionBusy(true);
    diagRunnerInstance
      .submitUserAction()
      .then(() => {
        if (isMountedRef.current) fetchDiagnostics();
      })
      .catch((err: any) => {
        if (isMountedRef.current) setGuardError(err?.message || 'فشل تقييم الاختبار.');
      })
      .finally(() => {
        if (isMountedRef.current) setIsActionBusy(false);
      });
  }, [runnerState?.phase, runnerState?.testId, runnerState?.runId, fetchDiagnostics]);

  useEffect(() => {
    if (!runnerState || runnerState.phase !== 'waiting') return;
    if (runnerState.testId !== TEST_K_SPEC.id) return;
    const partial = runnerState.partialResults;
    if (!partial || partial.manualKhushuActivated || partial.manualKhushuAttempted || !partial.manualKhushuAtMs) return;

    const triggerManualKhushuStep = async () => {
      const current = diagRunnerInstance.getCurrentState();
      if (!current || current.phase !== 'waiting' || current.testId !== TEST_K_SPEC.id) return;
      if (current.partialResults?.manualKhushuActivated || current.partialResults?.manualKhushuAttempted) return;

      let manualKhushuActivated = false;
      let manualKhushuError: string | undefined;

      try {
        await KhushuMode.deactivate();
        const postDeactivateStatus = await KhushuMode.getStatus();
        if (postDeactivateStatus.active) {
          manualKhushuError = 'deactivate_left_khushu_active';
        } else {
          const actRes = await KhushuMode.activate({
            mode: 'silent',
            durationMinutes: 2,
            origin: 'manual',
          });
          if (actRes?.alreadyActive) {
            manualKhushuError = 'activate_returned_already_active';
          } else if (!actRes?.active) {
            manualKhushuError = 'activate_returned_inactive';
          } else {
            manualKhushuActivated = true;
          }
        }
      } catch (err: any) {
        manualKhushuError = err?.message ? String(err.message) : 'manual_khushu_step_failed';
        console.warn('[TestK] Manual Khushu transition failed:', err);
      }

      const latest = diagRunnerInstance.getCurrentState();
      if (latest && latest.runId === current.runId) {
        diagRunnerInstance.saveState({
          ...latest,
          partialResults: {
            ...(latest.partialResults || {}),
            manualKhushuAttempted: true,
            manualKhushuActivated,
            manualKhushuError: manualKhushuError ?? null,
          },
        });
      }
    };

    const delayMs = partial.manualKhushuAtMs - Date.now();
    if (delayMs <= 0) {
      void triggerManualKhushuStep();
      return;
    }

    if (manualKhushuTimerRef.current) {
      clearTimeout(manualKhushuTimerRef.current);
    }
    const timer = setTimeout(() => {
      manualKhushuTimerRef.current = null;
      void triggerManualKhushuStep();
    }, delayMs);
    manualKhushuTimerRef.current = timer;

    return () => {
      if (manualKhushuTimerRef.current === timer) {
        clearTimeout(timer);
        manualKhushuTimerRef.current = null;
      }
    };
  }, [
    runnerState?.phase,
    runnerState?.testId,
    runnerState?.runId,
    runnerState?.partialResults?.manualKhushuAtMs,
    runnerState?.partialResults?.manualKhushuActivated,
    runnerState?.partialResults?.manualKhushuAttempted,
  ]);

  useEffect(() => {
    if (runnerState?.phase !== 'waiting' || !runnerState.collectAt) {
      setSecondsRemaining(null);
      if (waitTickIntervalRef.current) {
        clearInterval(waitTickIntervalRef.current);
        waitTickIntervalRef.current = null;
      }
      return;
    }

    const collectAtMs = runnerState.collectAt;
    const tick = () => {
      const rem = Math.max(0, Math.ceil((collectAtMs - Date.now()) / 1000));
      setSecondsRemaining(rem);
      if (rem === 0) {
        diagRunnerInstance.checkAndResumeOnAppStartup();
      }
    };

    tick();
    const interval = setInterval(tick, 1000);
    waitTickIntervalRef.current = interval;
    return () => {
      if (waitTickIntervalRef.current === interval) {
        clearInterval(interval);
        waitTickIntervalRef.current = null;
      }
    };
  }, [runnerState?.phase, runnerState?.collectAt]);

  const toggleDevMode = () => {
    const next = !testsDevMode;
    setTestsDevMode(next);
    try {
      localStorage.setItem('salah_diag_tests_enabled', String(next));
    } catch (_e) {}
  };

  const handleStartTest = async (specId: string) => {
    setGuardError(null);
    setHearingAnswers({ controlHeard: null, testHeard: null });
    setIsActionBusy(true);
    try {
      const spec = diagRunnerInstance.getSpec(specId);
      if (!spec) {
        setGuardError('الاختبار غير مسجل في النظام.');
        return;
      }

      const storedSettings = StorageFacade.getSettings<AppSettings | null>(null);
      const athanTimes = resolveAthanTimes(diagnostics, storedSettings, new Date());
      const customAlarms = safeGetJSON<AlarmConfig[]>('salah_custom_alarms', []);

      const res = await diagRunnerInstance.startTest(spec, {
        athanTimes,
        customAlarms,
      });

      if (!res.success) {
        setGuardError(res.error || 'فشل بدء الاختبار بسبب حماية الصلاة أو خطأ في التهيئة.');
      } else if (res.state?.phase === 'reported') {
        fetchDiagnostics();
      }
    } catch (err: any) {
      setGuardError(err?.message || 'حدث خطأ غير متوقع أثناء تشغيل الاختبار.');
    } finally {
      setIsActionBusy(false);
    }
  };

  const handleSubmitHearing = async () => {
    if (hearingAnswers.controlHeard === null || hearingAnswers.testHeard === null) {
      setGuardError('يرجى تحديد إجابة السماع لكلا المنبهين قبل الاعتماد.');
      return;
    }
    setIsActionBusy(true);
    try {
      await diagRunnerInstance.submitUserAction({
        hearing_check: {
          controlHeard: hearingAnswers.controlHeard,
          testHeard: hearingAnswers.testHeard,
        },
      });
      fetchDiagnostics();
    } catch (err: any) {
      setGuardError(err?.message || 'فشل إرسال نتائج السماع.');
    } finally {
      setIsActionBusy(false);
    }
  };

  const handleCancelTest = async () => {
    setIsActionBusy(true);
    try {
      await diagRunnerInstance.cancelTest('إلغاء يدوي من واجهة المستخدم');
      setHearingAnswers({ controlHeard: null, testHeard: null });
      fetchDiagnostics();
    } finally {
      setIsActionBusy(false);
    }
  };

  const handleResetTest = useCallback(async () => {
    clearRunnerTimers();
    autoEvalRunIdRef.current = null;
    setIsActionBusy(false);
    setGuardError(null);
    setSecondsRemaining(null);
    setHearingAnswers({ controlHeard: null, testHeard: null });
    await diagRunnerInstance.resetState();
    fetchDiagnostics();
  }, [clearRunnerTimers, fetchDiagnostics]);

  const batchPlan = useMemo(() => estimateBatchPlan(selectedBatchIds), [selectedBatchIds]);

  const toggleBatchSelection = (id: Task10BatchTestId) => {
    setSelectedBatchIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setBatchError(null);
  };

  const handleCancelBatch = async () => {
    batchCancelRef.current = true;
    clearRunnerTimers();
    await diagRunnerInstance.cancelTest('إلغاء يدوي لمجموعة الاختبارات');
  };

  const handleStartBatch = async () => {
    if (batchRunning || isActionBusy) return;
    setBatchError(null);
    setGuardError(null);

    const existing = diagRunnerInstance.getCurrentState();
    if (existing && existing.phase !== 'reported' && existing.phase !== 'cancelled') {
      setBatchError('يوجد اختبار قيد التشغيل حالياً؛ انتظر انتهاءه أو ألغِه قبل تشغيل المجموعة.');
      return;
    }
    if (existing) {
      await handleResetTest();
    }

    const storedSettings = StorageFacade.getSettings<AppSettings | null>(null);
    const athanTimes = resolveAthanTimes(diagnostics, storedSettings, new Date());
    const customAlarms = safeGetJSON<AlarmConfig[]>('salah_custom_alarms', []);

    batchActiveRef.current = true;
    batchCancelRef.current = false;
    setBatchRunning(true);
    setBatchProgress(null);
    setBatchResults([]);

    try {
      const outcome = await runTask10Batch({
        selectedTestIds: selectedBatchIds,
        athanTimes,
        customAlarms,
        shouldCancel: () => batchCancelRef.current,
        onProgress: (prog) => {
          if (!isMountedRef.current) return;
          setBatchProgress(prog);
          setBatchResults(prog.resultsSoFar);
        },
        runSingleTest: async (testId) => {
          const spec = diagRunnerInstance.getSpec(testId);
          if (!spec) {
            throw new Error(`الاختبار غير مسجل: ${testId}`);
          }

          const startRes = await diagRunnerInstance.startTest(spec, {
            athanTimes,
            customAlarms,
          });
          if (!startRes.success) {
            return {
              testId,
              verdict: 'INCONCLUSIVE',
              evidenceLines: clampEvidenceLines(
                [`start_blocked=${startRes.error || 'unknown'}`],
                'verdict=INCONCLUSIVE'
              ),
              timestampMs: Date.now(),
            };
          }

          if (startRes.state?.phase === 'reported' && startRes.state.result) {
            const res = startRes.state.result;
            return {
              testId: res.testId,
              verdict: res.verdict,
              evidenceLines: clampEvidenceLines(res.evidenceLines || [], res.reason || `verdict=${res.verdict}`),
              timestampMs: res.collectedAt || Date.now(),
            };
          }

          const meta = TASK10_BATCH_META[testId];
          const maxWaitMs = (meta.guardMinutes + 2) * 60_000;
          const waitStart = Date.now();
          let current = diagRunnerInstance.getCurrentState();

          while (
            current &&
            (current.phase === 'waiting' || current.phase === 'armed' || current.phase === 'running')
          ) {
            if (batchCancelRef.current) {
              return {
                testId,
                verdict: 'INCONCLUSIVE',
                evidenceLines: ['cancelled_by_user'],
                timestampMs: Date.now(),
              };
            }
            if (Date.now() - waitStart > maxWaitMs) {
              return {
                testId,
                verdict: 'INCONCLUSIVE',
                evidenceLines: [`batch_wait_timeout_ms=${maxWaitMs}`],
                timestampMs: Date.now(),
              };
            }
            await new Promise((resolve) => setTimeout(resolve, 1000));
            diagRunnerInstance.checkAndResumeOnAppStartup();
            current = diagRunnerInstance.getCurrentState();
          }

          if (current?.phase === 'reported' && current.result) {
            const res = current.result;
            return {
              testId: res.testId,
              verdict: res.verdict,
              evidenceLines: clampEvidenceLines(res.evidenceLines || [], res.reason || `verdict=${res.verdict}`),
              timestampMs: res.collectedAt || Date.now(),
            };
          }

          if (!current || current.phase === 'cancelled') {
            return {
              testId,
              verdict: 'INCONCLUSIVE',
              evidenceLines: [current?.result?.reason || 'test_cancelled'],
              timestampMs: Date.now(),
            };
          }

          const evalResult = await diagRunnerInstance.submitUserAction();
          if (!evalResult) {
            return {
              testId,
              verdict: 'INCONCLUSIVE',
              evidenceLines: ['eval_returned_null'],
              timestampMs: Date.now(),
            };
          }

          return {
            testId: evalResult.testId,
            verdict: evalResult.verdict,
            evidenceLines: clampEvidenceLines(
              evalResult.evidenceLines || [],
              evalResult.reason || `verdict=${evalResult.verdict}`
            ),
            timestampMs: evalResult.collectedAt || Date.now(),
          };
        },
        resetOrRestore: async () => {
          clearRunnerTimers();
          autoEvalRunIdRef.current = null;
          await diagRunnerInstance.resetState();
        },
      });

      if (!outcome.started) {
        setBatchError(outcome.blockedReason || 'تعذر بدء المجموعة بسبب حماية أوقات الصلاة.');
      } else if (isMountedRef.current) {
        setBatchResults(outcome.results);
      }
    } catch (err: any) {
      if (isMountedRef.current) {
        setBatchError(err?.message || 'حدث خطأ غير متوقع أثناء تشغيل المجموعة.');
      }
    } finally {
      batchActiveRef.current = false;
      batchCancelRef.current = false;
      clearRunnerTimers();
      if (isMountedRef.current) {
        setBatchRunning(false);
        setBatchProgress(null);
        setIsActionBusy(false);
        fetchDiagnostics();
      }
    }
  };

  const handleToggleRingCoordinator = async () => {
    setRingCoordinatorBusy(true);
    try {
      const next = await toggleRingCoordinatorAndReschedule(ringCoordinatorEnabled);
      setRingCoordinatorEnabledState(next);
      setToastMessage?.(
        next ? 'تم تفعيل Ring Coordinator للأذان' : 'تم إيقاف Ring Coordinator (الوضع الكلاسيكي)'
      );
    } finally {
      setRingCoordinatorBusy(false);
    }
  };

  const formatSize = (bytes: number): string => {
    if (!bytes || bytes <= 0) return '٠ بايت';
    if (bytes >= 1024 * 1024) {
      return `${toArabicNumbers((bytes / (1024 * 1024)).toFixed(2))} ميجابايت`;
    }
    return `${toArabicNumbers(Math.round(bytes / 1024))} كيلوبايت`;
  };

  const formatSource = (source?: string): string => {
    switch (source) {
      case 'per-prayer':
        return 'مخصص لكل صلاة (per-prayer)';
      case 'fajr':
        return 'أذان الفجر (fajr)';
      case 'general':
        return 'المؤذن العام (general)';
      case 'raw':
        return 'الملف الافتراضي المدمج (raw)';
      default:
        return source || 'غير محدد';
    }
  };

  const formatTimestamp = (ms?: number): string => {
    if (!ms || ms <= 0) return 'غير متوفر';
    try {
      const d = new Date(ms);
      return toArabicNumbers(
        d.toLocaleTimeString('ar-EG', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: true,
        }) + ' - ' + d.toLocaleDateString('ar-EG', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })
      );
    } catch (_e) {
      return String(ms);
    }
  };

  const formatStandbyBucket = (bucket?: number): string => {
    switch (bucket) {
      case 10:
        return 'النشط (Active - 10)';
      case 20:
        return 'مجموعة العمل (Working Set - 20)';
      case 30:
        return 'متكرر (Frequent - 30)';
      case 40:
        return 'نادر (Rare - 40)';
      case 45:
        return 'مقيّد بشدة (Restricted - 45)';
      default:
        return bucket !== undefined && bucket >= 0 ? `فئة (${bucket})` : 'غير محدد / قياسي';
    }
  };

  const hasBatteryOrExactAlarmIssue = Boolean(
    diagnostics &&
    (!diagnostics.isIgnoringBatteryOptimizations || !diagnostics.canScheduleExactAlarms)
  );

  const copyToClipboard = async (text: string, type: 'all' | 'events' | 'nativeLogs' | 'ringDiag' | 'doubleRing' | 'task10Result' | 'task10Batch' | 'overlapSuite') => {
    let success = false;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        success = true;
      }
    } catch (_e) {
      success = false;
    }

    if (!success && typeof document !== 'undefined') {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        ta.style.top = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        success = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch (_e2) {
        success = false;
      }
    }

    if (success) {
      setCopiedType(type);
      if (setToastMessage) {
        setToastMessage(
          type === 'all'
            ? 'تم نسخ تقرير التشخيص الشامل بنجاح'
            : type === 'events'
            ? 'تم نسخ سجل إطلاق التنبيهات بنجاح'
            : type === 'ringDiag'
            ? 'تم نسخ سجل قياس الرنين المزدوج بنجاح'
            : type === 'doubleRing'
            ? 'تم نسخ تقرير كاشف الرنين المزدوج بنجاح'
            : type === 'task10Result'
            ? 'تم نسخ نتيجة الفحص المختصرة بنجاح'
            : type === 'task10Batch'
            ? 'تم نسخ ملخص نتائج المجموعة بنجاح'
            : 'تم نسخ سجل الأحداث الأصلية بنجاح'
        );
      }
      if (!batchActiveRef.current && (type === 'task10Result' || type === 'all')) {
        const curState = diagRunnerInstance.getCurrentState();
        if (curState && (curState.phase === 'reported' || curState.phase === 'cancelled')) {
          void handleResetTest();
        }
      }
      setTimeout(() => setCopiedType('none'), 3000);
    }
  };

  const doubleRingReport = useMemo(() => detectDoubleRing(ringDiagLogs), [ringDiagLogs]);

  const getEventBadgeClass = (eventName: string): string => {
    switch (eventName) {
      case 'reconcile':
      case 'service_start':
        return 'bg-accent/10 text-accent-text border-accent/25';
      case 'fire_received':
      case 'package_replaced':
        return 'bg-info/10 text-info border-info/25';
      case 'service_stop':
        return 'bg-surface-raised text-text-secondary border-line';
      case 'boot_restore':
      case 'khushu_attempt':
        return 'bg-info/10 text-info border-info/25';
      case 'khushu_result':
      case 'alarm_cancel':
        return 'bg-gold/10 text-gold-text border-gold/25';
      case 'schedule_failed':
        return 'bg-danger/10 text-danger border-danger/25';
      default:
        return 'bg-surface-raised text-text-secondary border-line';
    }
  };

  const generateNativeLogsText = (): string => {
    const list = (diagnostics?.nativeEvents && diagnostics.nativeEvents.length > 0)
      ? diagnostics.nativeEvents
      : nativeLogs;
    if (!list || list.length === 0) {
      return 'سجل الأحداث الأصلية للنظام (Native Event Log): لا توجد أحداث مسجلة بعد.';
    }
    const lines = [
      `=== سجل الأحداث الأصلية للنظام (Native Event Log - Ring Buffer) ===`,
      `تاريخ الاستخراج: ${new Date().toLocaleString('ar-EG')}`,
      `إجمالي الأحداث المسجلة: ${list.length}`,
      `--------------------------------------------------`,
    ];
    list.forEach((evt, idx) => {
      const timeStr = formatTimestamp(evt.timestampMs);
      lines.push(
        `[${idx + 1}] ${timeStr} | الحدث: ${evt.event}`,
        `   التفاصيل: ${evt.details || '—'}`
      );
      if (evt.error) {
        lines.push(`   الخطأ: ${evt.error}`);
      }
      lines.push(`--------------------------------------------------`);
    });
    return lines.join('\n');
  };

  const generateRingDiagLogsText = (): string => {
    if (!ringDiagLogs || ringDiagLogs.length === 0) {
      return 'سجل قياس الرنين المزدوج (Commit 0b): لا توجد أحداث مسجلة بعد.';
    }
    const lines = [
      `=== سجل قياس الرنين المزدوج (Commit 0b - Ring Diag Log) ===`,
      `تاريخ الاستخراج: ${new Date().toLocaleString('ar-EG')}`,
      `إجمالي الأحداث المسجلة: ${ringDiagLogs.length}`,
      `--------------------------------------------------`,
    ];
    ringDiagLogs.forEach((evt, idx) => {
      const timeStr = formatTimestamp(evt.timeMs);
      lines.push(
        `[${idx + 1}] ${timeStr} (${evt.timeMs ?? 0}) | ${evt.source} | ${evt.alarmType} | ${evt.alarmId} | ${evt.stage}`,
        `   التفاصيل: ${evt.details || '—'}`,
        `--------------------------------------------------`
      );
    });
    return lines.join('\n');
  };

  const generateEventsText = (): string => {
    if (!diagnostics?.fireEvents || diagnostics.fireEvents.length === 0) {
      return 'سجل إطلاق التنبيهات (Fire Events): لا توجد أحداث مسجلة بعد.';
    }
    const lines = [
      `=== سجل إطلاق تنبيهات الأذان (Athan Fire Events Log) ===`,
      `تاريخ الاستخراج: ${new Date().toLocaleString('ar-EG')}`,
      `إجمالي الأحداث المسجلة: ${diagnostics.fireEvents.length}`,
      `--------------------------------------------------`,
    ];
    diagnostics.fireEvents.forEach((evt, idx) => {
      const timeStr = formatTimestamp(evt.timestampMs);
      const decisionArabic = getFireEventPresentation(evt.decision).exportLabel;
      lines.push(
        `[${idx + 1}] ${timeStr} | صلاة: ${evt.prayerName || evt.prayerKey} (النوع: ${evt.alarmType})`,
        `   القرار: ${decisionArabic}`,
        `   السبب: ${evt.reason}`,
        `--------------------------------------------------`
      );
    });
    return lines.join('\n');
  };

  const generateFullReportText = (): string => {
    const lines = [
      `==================================================`,
      `تقرير تشخيص أذان هِمَّتِي الشامل (Hemmaty Athan Diagnostics)`,
      `الإصدار: v${APP_VERSION.version} (بناء ${APP_VERSION.buildNumber}) | الـ Commit: ${APP_VERSION.commitHash}`,
      `التاريخ والوقت: ${new Date().toLocaleString('ar-EG')} (${new Date().toISOString()})`,
      `==================================================`,
      ``,
      `[1] حالة النظام والبطارية (Device & Battery Health):`,
      `• استثناء تحسين استهلاك البطارية: ${diagnostics?.isIgnoringBatteryOptimizations ? 'مستثنى (آمن - Unrestricted)' : 'غير مستثنى (معرض للتجميد والسكون - Optimized)'}`,
      `• إذن المنبهات الدقيقة: ${diagnostics?.canScheduleExactAlarms ? 'ممنوح (Granted)' : 'مفقود (Denied)'}`,
      `• صلاحية عدم الإزعاج (DND): ${isDndGranted === true ? 'ممنوحة' : isDndGranted === false ? 'غير ممنوحة' : 'غير معروف'}`,
      `• فئة الاستعداد للتطبيق: ${formatStandbyBucket(diagnostics?.standbyBucket)}`,
      `• أقرب منبه AlarmClock مسجل بالنظام: ${diagnostics?.nextAlarmClockMs ? formatTimestamp(diagnostics.nextAlarmClockMs) : 'لا يوجد منبه AlarmClock مسجل'}`,
      `• ${formatScheduleFailureLine(diagnostics?.lastReconcileFailedCount, diagnostics?.lastReconcileFailedSample, diagnostics?.lastReconcileAtMs)}`,
      ``,
      `[2] سجل إطلاق التنبيهات الأخيرة (Fire Events Log - ${diagnostics?.fireEvents?.length || 0} حدث):`,
    ];

    if (diagnostics?.fireEvents && diagnostics.fireEvents.length > 0) {
      diagnostics.fireEvents.forEach((evt, idx) => {
        lines.push(
          `  ${idx + 1}. [${formatTimestamp(evt.timestampMs)}] ${evt.prayerName || evt.prayerKey} (${evt.alarmType}) - القرار: ${evt.decision} - السبب: ${evt.reason}`
        );
      });
    } else {
      lines.push(`  (لم يتم تسجيل أي حدث إطلاق بعد)`);
    }

    const alarmCounts = groupScheduledAlarmsByType(diagnostics?.savedAlarms);
    lines.push(
      ``,
      `[3] المسجل في التطبيق (ليس بالضرورة مسجلًا في النظام) - الإجمالي: ${alarmCounts.total} منبه:`,
      `• أذان (athan): ${alarmCounts.athan}`,
      `• تنبيه مسبق (prealert): ${alarmCounts.prealert}`,
      `• تنبيه بعدي (postalert): ${alarmCounts.postalert}`,
      `• خشوع (khushu): ${alarmCounts.khushu}`,
      `• منبه مخصص (custom): ${alarmCounts.custom}`,
      `• أخرى (other): ${alarmCounts.other}`,
      ``,
      `تفاصيل التنبيهات المسجلة في التطبيق (عينة من أول 15 منبه):`
    );

    if (diagnostics?.savedAlarms && diagnostics.savedAlarms.length > 0) {
      diagnostics.savedAlarms.slice(0, 15).forEach((alarm, idx) => {
        lines.push(
          `  ${idx + 1}. ${alarm.prayerName || alarm.prayerKey} (${alarm.alarmType}) - الوقت: ${formatTimestamp(alarm.timeMs)} - الرمز: ${alarm.requestCode} - نشط: ${alarm.isCurrentlyScheduled ? 'نعم' : 'مخزن'}`
        );
      });
    } else {
      lines.push(`  (لا توجد منبهات مسجلة حالياً)`);
    }

    lines.push(
      ``,
      `[4] سجل آخر أذان تم تشغيله:`,
      `• الصلاة: ${lastPlay?.prayer || 'غير متوفر'}`,
      `• المصدر: ${formatSource(lastPlay?.source)}`,
      `• المقطع: ${lastPlay?.track || 'غير متوفر'}`,
      `• الوقت: ${formatTimestamp(lastPlay?.timestampMs)}`,
      ``,
      `[5] سجل الأحداث الأصلية للنظام (Native Event Log - Ring Buffer):`
    );

    const list = (diagnostics?.nativeEvents && diagnostics.nativeEvents.length > 0)
      ? diagnostics.nativeEvents
      : nativeLogs;

    const latestReconcile = list.find((e) => e.event === 'reconcile');
    const piMissingMatch = latestReconcile?.details?.match(/pi_missing_before=([^, ]+)/);
    if (piMissingMatch) {
      lines.push(
        `• فقد PendingIntent قبل إعادة التسجيل (pi_missing_before — proxy أحادي الاتجاه: missing = ضايع أكيد، present = غير مؤكد، الإثبات الفعلي dumpsys alarm، و0/0 عند الـ boot متوقع): ${piMissingMatch[1]}`
      );
    }

    if (list.length > 0) {
      list.forEach((evt, idx) => {
        lines.push(
          `  ${idx + 1}. [${formatTimestamp(evt.timestampMs)}] ${evt.event} - ${evt.details}${evt.error ? ` - الخطأ: ${evt.error}` : ''}`
        );
      });
    } else {
      lines.push(`  (لم يتم تسجيل أي حدث أصلي بعد)`);
    }

    lines.push(
      ``,
      `[6] حالة ملفات المؤذنين المخزنة لكل صلاة:`
    );

    PRAYERS_LIST.forEach(({ key, label, prayerName }) => {
      const selectedId = prayerName === 'general' ? resolveMuezzinId('Dhuhr') : resolveMuezzinId(prayerName);
      const nativeInfo = nativeFiles[key];
      const exists = nativeInfo?.exists ? 'متوفر' : 'غير متوفر';
      const size = formatSize(nativeInfo?.sizeBytes || 0);
      const path = nativeInfo?.path || 'لا يوجد';
      lines.push(`• ${label}: معرف المؤذن: ${selectedId} | الحالة: ${exists} (${size}) | المسار: ${path}`);
    });

    lines.push(
      ``,
      `[7] سجل قياس الرنين المزدوج (Commit 0b - Ring Diag Log - آخر ${ringDiagLogs.length} حدث):`
    );

    if (ringDiagLogs.length > 0) {
      ringDiagLogs.forEach((evt, idx) => {
        lines.push(
          `  ${idx + 1}. [${formatTimestamp(evt.timeMs)} | ${evt.timeMs ?? 0}] ${evt.source} | ${evt.alarmType} | ${evt.alarmId} | ${evt.stage}${evt.details ? ` | ${evt.details}` : ''}`
        );
      });
    } else {
      lines.push(`  (لم يتم تسجيل أي حدث قياس رنين بعد)`);
    }

    lines.push(
      ``,
      `[8] نتائج مجموعة اختبارات تداخل الخشوع (Overlap Suite T1–T4):`,
      formatOverlapSuiteReport(overlapStatus?.results || [], overlapStatus?.state || null),
      ``,
      `==================================================`
    );

    return lines.join('\n');
  };

  return (
    <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-5 transition-colors duration-300">
      <div className="flex flex-wrap items-center justify-between border-b border-line pb-3 gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <Activity className="w-5 h-5 text-accent-text shrink-0" />
          <h3 className="text-sm font-black text-text-primary">
            تشخيص ملفات الأذان والنظام الأصلي (Athan Diagnostics)
          </h3>
          <span className="text-[10px] px-2 py-0.5 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-secondary font-bold font-mono tabular-nums">
            v{APP_VERSION.version} ({APP_VERSION.commitHash})
          </span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => copyToClipboard(generateFullReportText(), 'all')}
            className="min-h-10 flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-accent hover:bg-accent/90 rounded-[var(--radius-row)] transition-colors cursor-pointer whitespace-nowrap"
            title="نسخ تقرير التشخيص بالكامل بما فيه سجل الأحداث وحالة البطارية"
          >
            {copiedType === 'all' ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>تم نسخ التقرير</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>نسخ التقرير</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={toggleDevMode}
            className={`min-h-10 flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-[var(--radius-row)] border transition-colors cursor-pointer whitespace-nowrap ${
              testsDevMode
                ? 'bg-gold/15 text-gold-text border-gold/40'
                : 'bg-surface-raised border-line text-text-secondary hover:text-text-primary'
            }`}
            title="تفعيل أو إخفاء أدوات فحص التشخيص الميداني"
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>{testsDevMode ? 'وضع الفحص نشط' : 'أدوات الفحص'}</span>
          </button>

          <button
            type="button"
            onClick={fetchDiagnostics}
            disabled={loading}
            className="min-h-10 flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-accent-text bg-accent/10 border border-accent/25 hover:bg-accent/15 rounded-[var(--radius-row)] transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
            title="تحديث بيانات التشخيص"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>تحديث</span>
          </button>
        </div>
      </div>

      {/* Active Diagnostic Test Running Banner */}
      {runnerState && (runnerState.phase === 'waiting' || runnerState.phase === 'running' || runnerState.phase === 'collectable') && (
        <div className="p-4 bg-danger/10 border border-danger/35 rounded-[var(--radius-row)] space-y-3 text-danger">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 font-black text-sm flex-1 min-w-[200px]">
              <FlaskConical className="w-5 h-5 text-danger shrink-0" />
              <span className="leading-snug text-text-primary">فحص تشخيصي قيد التشغيل: {diagRunnerInstance.getSpec(runnerState.testId)?.title || runnerState.testId}</span>
            </div>
            <button
              type="button"
              onClick={handleCancelTest}
              disabled={isActionBusy}
              className="min-h-10 shrink-0 px-3 py-1.5 bg-danger hover:bg-danger/90 text-white font-bold text-xs rounded-[var(--radius-row)] transition cursor-pointer whitespace-nowrap"
            >
              إلغاء الاختبار وفك الحجز
            </button>
          </div>
          <div className="text-xs space-y-1">
            {runnerState.phase === 'waiting' && (
              <p className="font-bold flex items-center gap-1.5 text-danger tabular-nums">
                <Clock className="w-4 h-4 animate-spin shrink-0" />
                <span>متبقي على إطلاق المنبهات وسؤال السماع: {secondsRemaining !== null ? `${toArabicNumbers(secondsRemaining)} ثانية` : '...'}</span>
              </p>
            )}
            {runnerState.phase === 'running' && (
              <p className="font-bold flex items-center gap-1.5 text-danger">
                <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
                <span>جاري معالجة خطوات الفحص وتهيئة البيئة...</span>
              </p>
            )}
            {runnerState.phase === 'collectable' && (
              <p className="font-black text-accent-text">
                {getCollectableBannerMessage(runnerState.testId)}
              </p>
            )}
            <p className="text-[11px] text-text-secondary">
              ملاحظة: المنبهات الأصلية وإعدادات الخشوع محفوظة في نسخة احتياطية آمنة (Snapshot) وستتم استعادتها تلقائياً عند انتهاء الفحص أو إلغائه.
            </p>
          </div>
        </div>
      )}

      {guardError && (
        <div className="p-3 bg-gold/10 border border-gold/35 rounded-[var(--radius-row)] flex items-start justify-between gap-3 text-xs text-text-primary">
          <div className="flex items-start gap-2 font-bold flex-1 min-w-0">
            <AlertTriangle className="w-4 h-4 text-gold-text shrink-0 mt-0.5" />
            <span className="leading-relaxed">{guardError}</span>
          </div>
          <button
            type="button"
            onClick={() => setGuardError(null)}
            className="shrink-0 px-2.5 py-1 bg-gold/15 hover:bg-gold/25 text-gold-text rounded-lg font-bold text-[11px] cursor-pointer transition"
          >
            إغلاق
          </button>
        </div>
      )}

      {/* 0.5 In-App Diagnostics Test Framework (Dev Mode) */}
      {(testsDevMode || runnerState) && (
        <div className="bg-surface-raised p-4 rounded-[var(--radius-card)] border border-line space-y-4">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-accent-text shrink-0" />
              <div>
                <h4 className="text-xs font-black text-text-primary">
                  إطار الاختبارات التشخيصية الميدانية (Diagnostics Test Framework)
                </h4>
                <p className="text-[11px] text-text-muted">
                  فحص دقيق ومباشر على الجهاز للتأكد من سلوك المنبهات والخشوع وعزل التخزين المؤقت.
                </p>
              </div>
            </div>
            <span className="text-[10px] font-mono font-bold bg-info/10 text-info border border-info/25 px-2 py-0.5 rounded-md">
              Dev Mode
            </span>
          </div>

          {/* Test Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Test A Card */}
            <div className="p-3 rounded-[var(--radius-row)] border border-line bg-surface-card space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-text-primary">
                  Test A: عزل مصدر المعاينة (Fix 1a)
                </span>
                <span className="text-[10px] text-text-muted">فوري (Instant)</span>
              </div>
              <p className="text-[11px] text-text-secondary leading-relaxed">
                يتحقق من مسارات الصوت (محلي / بعيد / افتراضي) عبر مسارين مستقلين للتأكد من عدم تلويث التخزين المؤقت للأذان.
              </p>
              <button
                type="button"
                onClick={() => handleStartTest('fix1a-preview-source')}
                disabled={isActionBusy || (!!runnerState && runnerState.phase !== 'reported' && runnerState.phase !== 'cancelled')}
                className="w-full min-h-10 py-1.5 px-3 bg-info hover:bg-info/90 disabled:opacity-40 text-white font-bold text-xs rounded-[var(--radius-row)] transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>تشغيل Test A (فحص المعاينة)</span>
              </button>
            </div>

            {/* Test B Card */}
            <div className="p-3 rounded-[var(--radius-row)] border border-line bg-surface-card space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-text-primary">
                  Test B: منبهات الخشوع المخصصة (B3)
                </span>
                <span className="text-[10px] text-gold-text font-bold">مجدول (~24 دقيقة)</span>
              </div>
              <p className="text-[11px] text-text-secondary leading-relaxed">
                يجدول منبهين متتاليين (عادي بعد 3د، وأثناء الخشوع بعد 6د)، ويتحقق من كتم الثاني وسجلات النظام عند د24.
              </p>
              <p className="text-[10px] text-gold-text bg-gold/10 p-1.5 rounded-lg border border-gold/25">
                تنبيه للمستخدم: استمع للمنبهين وتذكّر بدقة ما سمعته للإجابة على سؤالي التحقق عند فتح الاستبيان بعد انتهاء فترة الفحص (~24 دقيقة).
              </p>
              <button
                type="button"
                onClick={() => handleStartTest('b3-khushu-custom-alarm')}
                disabled={isActionBusy || (!!runnerState && runnerState.phase !== 'reported' && runnerState.phase !== 'cancelled')}
                className="w-full min-h-10 py-1.5 px-3 bg-gold hover:bg-gold/90 disabled:opacity-40 text-white font-bold text-xs rounded-[var(--radius-row)] transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>تشغيل Test B (فحص الخشوع - ~24 دقيقة)</span>
              </button>
            </div>

            {/* Test E Card */}
            <div className="p-3 rounded-[var(--radius-row)] border border-line bg-surface-card space-y-2 md:col-span-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-text-primary flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-accent-text" />
                  <span>Test E: فحص سلامة المعاملات والاستعادة (B1 Safety)</span>
                </span>
                <span className="text-[10px] text-accent-text font-bold">فوري (Instant ~5 ثوانٍ)</span>
              </div>
              <p className="text-[11px] text-text-secondary leading-relaxed">
                يتحقق من: 1) خط الأساس (NORMAL)، 2) الجدولة أولاً قبل الكتم، 3) حارس التكرار وعدم تمديد المؤقت، 4) استعادة رنين الهاتف وفلتر الإشعارات بالكامل، 5) توثيق أحداث التيليمتري (KHUSHU_RESTORE_SCHEDULED و KHUSHU_RESTORED).
              </p>
              <button
                type="button"
                onClick={() => handleStartTest('test-e-khushu-restore-safety')}
                disabled={isActionBusy || (!!runnerState && runnerState.phase !== 'reported' && runnerState.phase !== 'cancelled')}
                className="w-full min-h-10 py-1.5 px-3 bg-accent hover:bg-accent/90 disabled:opacity-40 text-white font-bold text-xs rounded-[var(--radius-row)] transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>تشغيل Test E (فحص أمان الاستعادة والمعاملات)</span>
              </button>
            </div>

            {/* Test F Card */}
            <div className="p-3 rounded-[var(--radius-row)] border border-line bg-surface-card space-y-2 md:col-span-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-text-primary flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-accent-text" />
                  <span>Test F: فحص الاستعادة التلقائية بالمنبه (source=alarm)</span>
                </span>
                <span className="text-[10px] text-accent-text font-bold">آلي (~1–2 دقيقة)</span>
              </div>
              <p className="text-[11px] text-text-secondary leading-relaxed">
                يفعّل الخشوع لأقصر مدة (1 دقيقة) ويتحقق من الكتم (ringerMode != 2) وجدولة منبه الاستعادة، ثم ينتظر الاستعادة التلقائية بالمنبه نفسه (KHUSHU_RESTORED مع source=alarm) دون استدعاء deactivate أو expired_heal، ويتأكد من عودة الرنين والفلتر وزوال المنبه المعلّق.
              </p>
              <p className="text-[10px] text-gold-text bg-gold/10 p-1.5 rounded-lg border border-gold/25">
                تنبيه مهم: يُشغَّل هذا الاختبار من تبويب «تشخيص الأذان» (activeTab) لا من نافذة المودال لتفادي تداخل polling الخلفية في Dashboard.
              </p>
              <button
                type="button"
                onClick={() => handleStartTest('test-f-khushu-auto-restore')}
                disabled={isActionBusy || (!!runnerState && runnerState.phase !== 'reported' && runnerState.phase !== 'cancelled')}
                className="w-full min-h-10 py-1.5 px-3 bg-accent hover:bg-accent/90 disabled:opacity-40 text-white font-bold text-xs rounded-[var(--radius-row)] transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>تشغيل Test F (فحص الاستعادة التلقائية بالمنبه)</span>
              </button>
            </div>

            {/* Ring Coordinator Feature Flag Toggle (Task 10 / Commit 4a-1) */}
            <div className="p-3 rounded-[var(--radius-row)] border border-line bg-surface-card space-y-2 md:col-span-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="font-bold text-xs text-text-primary">
                  Ring Coordinator: {ringCoordinatorEnabled ? 'مفعّل' : 'متوقف'}
                </span>
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                    ringCoordinatorEnabled
                      ? 'bg-accent/15 text-accent-text'
                      : 'bg-surface-raised text-text-muted'
                  }`}
                >
                  {ringCoordinatorEnabled ? 'ON' : 'OFF'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleToggleRingCoordinator}
                disabled={ringCoordinatorBusy}
                className={`w-full min-h-9 py-1.5 px-3 disabled:opacity-40 text-white font-bold text-xs rounded-[var(--radius-row)] transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  ringCoordinatorEnabled
                    ? 'bg-danger hover:bg-danger/90'
                    : 'bg-accent hover:bg-accent/90'
                }`}
              >
                <span>
                  {ringCoordinatorEnabled
                    ? 'إيقاف Ring Coordinator'
                    : 'تفعيل Ring Coordinator'}
                </span>
              </button>
            </div>

            {/* Ready-made Task 10 Device Tests (G–K) - visible only in testsDevMode */}
            {testsDevMode && (
              <div className="p-3 rounded-[var(--radius-row)] border border-line bg-surface-card space-y-3 md:col-span-2">
                <div className="flex items-center justify-between flex-wrap gap-2 border-b border-line pb-2">
                  <div>
                    <h5 className="text-xs font-black text-text-primary">
                      اختبارات RingCoordinator الجاهزة على الجهاز (G–N)
                    </h5>
                    <p className="text-[11px] text-text-muted">
                      تعمل فقط مع تفعيل Ring Coordinator وتعيد نتيجة مختصرة (PASS / FAIL / INCONCLUSIVE) مع استعادة المنبهات تلقائياً.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {latestTask10Result && (
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-surface-raised border border-line text-text-secondary">
                        {latestTask10Result.testId.replace('task10-', '').split('-')[0].toUpperCase()}: {latestTask10Result.verdict}
                      </span>
                    )}
                    <button
                      type="button"
                      disabled={!latestTask10Result}
                      onClick={() => {
                        if (!latestTask10Result) return;
                        copyToClipboard(formatTask10ShortResultSummary(latestTask10Result), 'task10Result');
                      }}
                      className="min-h-9 flex items-center gap-1.5 px-3 py-1.5 bg-accent hover:bg-accent/90 disabled:opacity-40 text-white font-bold text-xs rounded-[var(--radius-row)] transition cursor-pointer whitespace-nowrap"
                    >
                      {copiedType === 'task10Result' ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>نسخ النتيجة</span>
                        </>
                      )}
                    </button>
                    {runnerState && (runnerState.phase === 'reported' || runnerState.phase === 'cancelled') && (
                      <button
                        type="button"
                        onClick={handleResetTest}
                        className="min-h-9 px-3 py-1.5 bg-surface-raised border border-line text-text-primary hover:bg-surface-card font-bold text-xs rounded-[var(--radius-row)] transition cursor-pointer whitespace-nowrap"
                      >
                        جاهز للاختبار التالي
                      </button>
                    )}
                  </div>
                </div>

                {!ringCoordinatorEnabled && (
                  <p className="text-[11px] text-gold-text bg-gold/10 p-2 rounded-lg border border-gold/25">
                    تنبيه: Ring Coordinator متوقف حالياً؛ تشغيل أي فحص G–K سيسجل INCONCLUSIVE حتى يتم تفعيله.
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {[
                    {
                      spec: TEST_G_SPEC,
                      label: 'Test G: منبه مخصص (~2د)',
                      hint: 'منبه واحد عبر المنسق + إشعار صامت بلا صوت JS',
                    },
                    {
                      spec: TEST_H_SPEC,
                      label: 'Test H: إيقاف من الإشعار',
                      hint: 'شبه يدوي: اضغط "إيقاف" في الإشعار ثم تحقق',
                    },
                    {
                      spec: TEST_I_SPEC,
                      label: 'Test I: منبه أثناء الأذان',
                      hint: 'أذان اختباري قصير يؤجل المنبه المخصص دون تداخل',
                    },
                    {
                      spec: TEST_J_SPEC,
                      label: 'Test J: نفس الدقيقة (0 و 1)',
                      hint: 'منبهان بنفس الدقيقة بالترتيب listOrder 0 ثم 1',
                    },
                    {
                      spec: TEST_K_SPEC,
                      label: 'Test K: خشوع تلقائي ويدوي',
                      hint: 'منبه مسموع يليه خشوع تلقائي + استمرار كتم اليدوي',
                    },
                    {
                      spec: TEST_L_SPEC,
                      label: 'Test L: بعد الأذان + خشوع تلقائي (~5د)',
                      hint: 'مستقل خارج المجموعة: أذان قصير + خشوع تلقائي + منبه + استعادة الصوت',
                    },
                    {
                      spec: TEST_M_SPEC,
                      label: 'Test M: الفجوة مع قفل الشاشة',
                      hint: 'صوتان نيتف متتاليان بلا مؤقتات JS؛ اقفل الشاشة فوراً ثم افتح للتقييم',
                    },
                    {
                      spec: TEST_N_SPEC,
                      label: 'Test N: إيقاف الـ overlay والإشعار',
                      hint: 'شبه يدوي: أوقف من الـ overlay ثم من الإشعار وتحقق من عدم وجود replay',
                    },
                  ].map(({ spec, label, hint }) => (
                    <div
                      key={spec.id}
                      className="p-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised space-y-2 flex flex-col justify-between"
                    >
                      <div>
                        <span className="font-bold text-xs text-text-primary block">{label}</span>
                        <span className="text-[10px] text-text-muted leading-snug block mt-0.5">{hint}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleStartTest(spec.id)}
                        disabled={
                          batchRunning ||
                          isActionBusy ||
                          (!!runnerState && runnerState.phase !== 'reported' && runnerState.phase !== 'cancelled')
                        }
                        className="w-full min-h-9 py-1.5 px-2.5 bg-info hover:bg-info/90 disabled:opacity-40 text-white font-bold text-[11px] rounded-[var(--radius-row)] transition flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-3 h-3" />
                        <span>تشغيل {label.split(':')[0]}</span>
                      </button>
                    </div>
                  ))}
                </div>

                {/* Batch Run Mode ("تشغيل مجموعة") for G, I, J, K */}
                <div className="p-3 rounded-[var(--radius-row)] border border-line bg-surface-raised space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h6 className="text-xs font-black text-text-primary">
                        تشغيل مجموعة (G، I، J، K) بالتتابع
                      </h6>
                      <p className="text-[10px] text-text-muted">
                        الوقت التقديري الإجمالي: {toArabicNumbers(batchPlan.totalEstimatedMinutes)} دقيقة
                        {' '}(نافذة الحماية: {toArabicNumbers(batchPlan.totalGuardMinutes)} دقيقة + 30د قبل/بعد)
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={batchResults.length === 0}
                      onClick={() => copyToClipboard(formatTask10BatchSummary(batchResults), 'task10Batch')}
                      className="min-h-8 flex items-center gap-1.5 px-2.5 py-1 bg-accent hover:bg-accent/90 disabled:opacity-40 text-white font-bold text-[11px] rounded-lg transition cursor-pointer whitespace-nowrap"
                    >
                      {copiedType === 'task10Batch' ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>تم نسخ المجموعة</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>نسخ كل النتائج</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {TASK10_BATCH_ORDER.map((id) => {
                      const meta = TASK10_BATCH_META[id];
                      const checked = selectedBatchIds.includes(id);
                      return (
                        <label
                          key={id}
                          className={`p-2 rounded-lg border text-[11px] flex items-start gap-2 cursor-pointer transition ${
                            checked
                              ? 'border-info/50 bg-info/10'
                              : 'border-line bg-surface-card'
                          } ${batchRunning ? 'opacity-60 pointer-events-none' : ''}`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={batchRunning}
                            onChange={() => toggleBatchSelection(id)}
                            className="mt-0.5 accent-accent shrink-0"
                          />
                          <div className="min-w-0 space-y-0.5">
                            <span className="font-bold text-text-primary block">
                              {meta.shortLabel} (~{toArabicNumbers(meta.estimatedMinutes)}د)
                            </span>
                            <span
                              className={`block text-[10px] leading-tight ${
                                meta.needsAppOpen ? 'text-gold-text font-bold' : 'text-text-muted'
                              }`}
                            >
                              {meta.needsAppOpen ? 'يبقى التطبيق مفتوحاً' : 'يمكن قفل الهاتف'}
                            </span>
                          </div>
                        </label>
                      );
                    })}
                  </div>

                  {batchPlan.appOpenWarning && (
                    <p
                      className={`text-[10px] p-2 rounded-lg border leading-relaxed ${
                        batchPlan.requiresAppOpenIds.length > 0
                          ? 'text-gold-text bg-gold/10 border-gold/25'
                          : 'text-text-secondary bg-surface-card border-line'
                      }`}
                    >
                      {batchPlan.appOpenWarning}
                    </p>
                  )}

                  {batchError && (
                    <p className="text-[11px] font-bold text-danger bg-danger/10 border border-danger/25 p-2 rounded-lg">
                      {batchError}
                    </p>
                  )}

                  {batchRunning && batchProgress && (
                    <div className="p-2 rounded-lg bg-info/10 border border-info/30 text-[11px] font-bold text-text-primary flex items-center gap-2">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-info shrink-0" />
                      <span>
                        جارٍ تشغيل {TASK10_BATCH_META[batchProgress.currentTestId].title} ({toArabicNumbers(batchProgress.index)} من {toArabicNumbers(batchProgress.total)})
                      </span>
                    </div>
                  )}

                  {batchResults.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {batchResults.map((r, idx) => (
                        <span
                          key={`${r.testId}-${idx}`}
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                            r.verdict === 'PASS' || r.verdict === 'SUPPORTS_HYPOTHESIS'
                              ? 'bg-accent/10 text-accent-text border-accent/25'
                              : r.verdict === 'FAIL' || r.verdict === 'REFUTED'
                              ? 'bg-danger/10 text-danger border-danger/25'
                              : 'bg-gold/10 text-gold-text border-gold/25'
                          }`}
                        >
                          {r.testId.replace('task10-', '').split('-')[0].toUpperCase()}: {r.verdict}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    {!batchRunning ? (
                      <button
                        type="button"
                        onClick={handleStartBatch}
                        disabled={
                          selectedBatchIds.length === 0 ||
                          isActionBusy ||
                          (!!runnerState && runnerState.phase !== 'reported' && runnerState.phase !== 'cancelled')
                        }
                        className="flex-1 min-h-9 py-1.5 px-3 bg-info hover:bg-info/90 disabled:opacity-40 text-white font-bold text-xs rounded-[var(--radius-row)] transition flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>
                          تشغيل مجموعة ({toArabicNumbers(batchPlan.orderedIds.length)}) — ~{toArabicNumbers(batchPlan.totalEstimatedMinutes)}د
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleCancelBatch}
                        className="flex-1 min-h-9 py-1.5 px-3 bg-danger hover:bg-danger/90 text-white font-bold text-xs rounded-[var(--radius-row)] transition flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Square className="w-3.5 h-3.5" />
                        <span>إيقاف المجموعة</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Khushu Overlap Suite (T1-T4) - visible only in testsDevMode */}
            {testsDevMode && (
              <div className="p-3 rounded-[var(--radius-row)] border border-line bg-surface-card space-y-3 md:col-span-2">
                <div className="flex items-center justify-between flex-wrap gap-2 border-b border-line pb-2">
                  <div>
                    <h5 className="text-xs font-black text-text-primary">
                      مجموعة اختبارات تداخل الخشوع (Overlap Suite: T1–T4)
                    </h5>
                    <p className="text-[11px] text-text-muted leading-relaxed">
                      تعمل على مواقيت الأذان الحقيقية ومنبهات الخشوع التلقائي الموجودة (1–30 دقيقة بعد الأذان) دون تعديل منبهاتك. تُحفظ الحالة والنتائج في تخزين أصلي مستقل وتعمل حتى عند إغلاق التطبيق أو قفل الشاشة.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      disabled={overlapBusy}
                      onClick={() =>
                        copyToClipboard(
                          formatOverlapSuiteReport(overlapStatus?.results || [], overlapStatus?.state || null),
                          'overlapSuite'
                        )
                      }
                      className="min-h-9 flex items-center gap-1.5 px-3 py-1.5 bg-surface-raised hover:bg-line/40 border border-line text-text-primary font-bold text-xs rounded-[var(--radius-row)] transition cursor-pointer whitespace-nowrap disabled:opacity-40"
                    >
                      {copiedType === 'overlapSuite' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-accent-text" />
                          <span>تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>نسخ تقرير التداخل</span>
                        </>
                      )}
                    </button>
                    {!overlapStatus?.running && (overlapStatus?.results?.length || 0) > 0 && (
                      <button
                        type="button"
                        disabled={overlapBusy}
                        onClick={handleClearOverlapResults}
                        className="min-h-9 px-3 py-1.5 bg-surface-raised hover:bg-line/40 border border-line text-text-secondary font-bold text-xs rounded-[var(--radius-row)] transition cursor-pointer whitespace-nowrap disabled:opacity-40"
                      >
                        مسح النتائج
                      </button>
                    )}
                  </div>
                </div>

                <div className="text-[11px] text-text-secondary bg-surface-raised/60 border border-line rounded-[var(--radius-row)] p-2.5 space-y-1">
                  <div>
                    <span className="font-bold">T4:</span> يفعّل التطبيق DND بنفسه (<span className="font-mono">{T4_DND_LABEL}</span>) ويحتفظ بلقطتين (قبل الاختبار للتنظيف، وقبل أول تفعيل للحكم).
                  </div>
                  <div>
                    <span className="font-bold">T2:</span> {T2_COVERAGE_NOTE}
                  </div>
                </div>

                {overlapError && (
                  <div className="text-[11px] text-danger bg-danger/10 border border-danger/30 rounded-[var(--radius-row)] p-2">
                    {overlapError}
                  </div>
                )}

                {/* Read-only slot preview before starting */}
                {!overlapStatus?.running && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {overlapSlotPreviews.map((p) => (
                      <div
                        key={p.testId}
                        className="p-2 rounded-[var(--radius-row)] border border-line bg-surface-raised/40 text-[11px] flex flex-col justify-between gap-1.5"
                      >
                        <div className="space-y-0.5">
                          <div className="font-bold text-text-primary">
                            {OVERLAP_SUITE_LABELS[p.testId].title}
                          </div>
                          {p.blockedReason ? (
                            <div className="text-gold-text">BLOCKED: {p.blockedReason}</div>
                          ) : (
                            <div className="text-text-secondary">
                              {p.prayerName} ← {p.alarmName} ({p.alarmDurationMinutes}د)
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          disabled={overlapBusy || batchRunning || (!!runnerState && runnerState.phase !== 'reported' && runnerState.phase !== 'cancelled')}
                          onClick={() => handleStartOverlapSuite(p.testId)}
                          className="self-start min-h-7 py-1 px-2 border border-accent/40 bg-accent/10 hover:bg-accent/20 disabled:opacity-40 text-accent-text font-bold text-[10px] rounded-[var(--radius-row)] transition flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-3 h-3" />
                          <span>تشغيل {p.testId} فقط</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Live status when running or summary when finished */}
                {overlapStatus?.state && (() => {
                  const unselectedOverlapIds = getUnselectedOverlapTestIds(overlapStatus.state);
                  const isSingleRun =
                    overlapStatus.state.queue?.length === 1;
                  return (
                    <div className="p-2.5 rounded-[var(--radius-row)] border border-line bg-surface-raised/60 text-[11px] space-y-1">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <span className="font-bold text-text-primary">
                          الحالة: <span className="font-mono">{overlapStatus.state.status}</span>
                          {isSingleRun && (
                            <span className="mr-2 text-text-secondary">
                              (نطاق التشغيل: {overlapStatus.state.queue[0]} فقط)
                            </span>
                          )}
                        </span>
                        {overlapStatus.state.verdicts?.length > 0 && (
                          <span className="font-bold text-accent-text">
                            {formatOverlapNotificationSummary(
                              overlapStatus.state.verdicts,
                              unselectedOverlapIds.length
                            )}
                          </span>
                        )}
                      </div>
                      {unselectedOverlapIds.length > 0 && (
                        <div className="text-text-secondary">
                          لم يُنفَّذ (غير محدد):{' '}
                          <span className="font-mono">{unselectedOverlapIds.join(', ')}</span>
                        </div>
                      )}
                      {overlapStatus.state.activeTest && (
                        <div className="text-text-secondary">
                          قيد التنفيذ: <span className="font-mono font-bold">{overlapStatus.state.activeTest.testId}</span> ({overlapStatus.state.activeTest.phase})
                          {overlapStatus.state.activeTest.slot ? ` — ${overlapStatus.state.activeTest.slot.prayerName} ← ${overlapStatus.state.activeTest.slot.alarmName}` : ''}
                        </div>
                      )}
                      {overlapStatus.state.stopReason && (
                        <div className="text-danger">سبب التوقف: {overlapStatus.state.stopReason}</div>
                      )}
                    </div>
                  );
                })()}

                {/* Action button */}
                <div className="flex items-center gap-2">
                  {!overlapStatus?.running ? (
                    <button
                      type="button"
                      disabled={overlapBusy || batchRunning || (!!runnerState && runnerState.phase !== 'reported' && runnerState.phase !== 'cancelled')}
                      onClick={() => handleStartOverlapSuite()}
                      className="flex-1 min-h-9 py-1.5 px-3 bg-accent hover:bg-accent/90 disabled:opacity-40 text-white font-bold text-xs rounded-[var(--radius-row)] transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>بدء مجموعة اختبارات تداخل الخشوع (T1–T4)</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={overlapBusy}
                      onClick={handleCancelOverlapSuite}
                      className="flex-1 min-h-9 py-1.5 px-3 bg-danger hover:bg-danger/90 disabled:opacity-40 text-white font-bold text-xs rounded-[var(--radius-row)] transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Square className="w-3.5 h-3.5" />
                      <span>إلغاء المجموعة واستعادة الحالة الأصلية</span>
                    </button>
                  )}
                </div>

                {/* Recorded results (dedicated native storage) */}
                {overlapStatus?.results && overlapStatus.results.length > 0 && (
                  <div className="space-y-1.5 pt-1 border-t border-line">
                    <div className="text-[11px] font-bold text-text-secondary">
                      النتائج المحفوظة ({toArabicNumbers(overlapStatus.results.length)}):
                    </div>
                    <div className="space-y-1.5 max-h-60 overflow-y-auto">
                      {overlapStatus.results.map((rec, idx) => {
                        const badgeClass =
                          rec.verdict === 'PASS'
                            ? 'text-accent-text bg-accent/10 border-accent/30'
                            : rec.verdict === 'FAIL'
                            ? 'text-danger bg-danger/10 border-danger/30'
                            : 'text-gold-text bg-gold/10 border-gold/30';
                        return (
                          <div
                            key={`${rec.suiteId}_${rec.testId}_${idx}`}
                            className="p-2 rounded-[var(--radius-row)] border border-line bg-surface-raised/40 text-[11px] space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <span className="font-bold font-mono text-text-primary">{rec.testId}</span>
                              <span className={`px-2 py-0.5 rounded border font-mono font-bold text-[10px] ${badgeClass}`}>
                                {rec.verdict}
                              </span>
                            </div>
                            {rec.brokenConditions && rec.brokenConditions.length > 0 && (
                              <div className="text-danger font-mono text-[10px] break-all">
                                {rec.brokenConditions.join(' | ')}
                              </div>
                            )}
                            {rec.summary && (
                              <div className="text-text-secondary text-[10px]">{rec.summary}</div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Interactive Semi-Manual UI for Test H (Stop from Notification) */}
          {(runnerState?.phase === 'waiting' || runnerState?.phase === 'collectable') &&
            runnerState.testId === TEST_H_SPEC.id && (
              <div className="p-4 bg-info/10 border border-info/30 rounded-[var(--radius-row)] space-y-3">
                <div className="flex items-center gap-2">
                  <BellRing className="w-4 h-4 text-info shrink-0" />
                  <h5 className="text-xs font-black text-text-primary">
                    خطوة Test H شبه اليدوية: اضغط &quot;إيقاف&quot; على الإشعار
                  </h5>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">
                  عند رنين المنبه وظهور إشعار المنبه المخصص، افتح لوحة الإشعارات واضغط على زر &quot;إيقاف&quot; داخل الإشعار، ثم اضغط الزر أدناه للتحقق من النتيجة.
                </p>
                <button
                  type="button"
                  onClick={async () => {
                    setIsActionBusy(true);
                    try {
                      await diagRunnerInstance.submitUserAction({
                        notif_stop_check: { confirmed: true },
                      });
                      fetchDiagnostics();
                    } catch (err: any) {
                      setGuardError(err?.message || 'فشل التحقق من نتيجة إيقاف الإشعار.');
                    } finally {
                      setIsActionBusy(false);
                    }
                  }}
                  disabled={isActionBusy}
                  className="w-full min-h-10 py-2 px-4 bg-info hover:bg-info/90 disabled:opacity-50 text-white font-black text-xs rounded-[var(--radius-row)] transition cursor-pointer"
                >
                  قمت بالضغط على &quot;إيقاف&quot; — فحص النتيجة الآن
                </button>
              </div>
            )}

          {/* Interactive Instructions for Test M (Locked Screen Gap) */}
          {(runnerState?.phase === 'waiting' || runnerState?.phase === 'collectable') &&
            runnerState.testId === TEST_M_SPEC.id && (
              <div className="p-4 bg-info/10 border border-info/30 rounded-[var(--radius-row)] space-y-3">
                <div className="flex items-center gap-2">
                  <BellRing className="w-4 h-4 text-info shrink-0" />
                  <h5 className="text-xs font-black text-text-primary">
                    Test M: اقفل شاشة الهاتف الآن وانتظر ~30 ثانية
                  </h5>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">
                  تم إدراج صوتين قصيرين نيتف بالتتابع داخل RingCoordinator. اقفل الشاشة فوراً، وبعد ~30 ثانية افتح التطبيق ليُقاس الفارق من ring_coord_complete إلى ring_coord_start التالي (المقبول ≤ 3500ms).
                </p>
                <button
                  type="button"
                  onClick={async () => {
                    setIsActionBusy(true);
                    try {
                      await diagRunnerInstance.submitUserAction({
                        lock_screen_step: { confirmed: true },
                      });
                      fetchDiagnostics();
                    } catch (err: any) {
                      setGuardError(err?.message || 'فشل تقييم Test M.');
                    } finally {
                      setIsActionBusy(false);
                    }
                  }}
                  disabled={isActionBusy}
                  className="w-full min-h-10 py-2 px-4 bg-info hover:bg-info/90 disabled:opacity-50 text-white font-black text-xs rounded-[var(--radius-row)] transition cursor-pointer"
                >
                  عدت بعد فتح الشاشة — فحص نتيجة Test M الآن
                </button>
              </div>
            )}

          {/* Interactive Semi-Manual UI for Test N (Overlay + Notification Stop, No Replay) */}
          {(runnerState?.phase === 'waiting' || runnerState?.phase === 'collectable') &&
            runnerState.testId === TEST_N_SPEC.id && (
              <div className="p-4 bg-info/10 border border-info/30 rounded-[var(--radius-row)] space-y-3">
                <div className="flex items-center gap-2">
                  <BellRing className="w-4 h-4 text-info shrink-0" />
                  <h5 className="text-xs font-black text-text-primary">
                    Test N: خطوتان يدويتان لإيقاف الصوت دون إعادة تشغيل
                  </h5>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">
                  1) أوقف الأذان الاختباري الحالي من الـ overlay. 2) عند رنين المنبه المخصص بعد دقيقتين، اضغط &quot;إيقاف&quot; من الإشعار. ثم اضغط الزر أدناه للتحقق من عدم وجود replay.
                </p>
                <button
                  type="button"
                  onClick={async () => {
                    setIsActionBusy(true);
                    try {
                      await diagRunnerInstance.submitUserAction({
                        overlay_and_notif_stop_check: { confirmed: true },
                      });
                      fetchDiagnostics();
                    } catch (err: any) {
                      setGuardError(err?.message || 'فشل التحقق من نتيجة Test N.');
                    } finally {
                      setIsActionBusy(false);
                    }
                  }}
                  disabled={isActionBusy}
                  className="w-full min-h-10 py-2 px-4 bg-info hover:bg-info/90 disabled:opacity-50 text-white font-black text-xs rounded-[var(--radius-row)] transition cursor-pointer"
                >
                  أكملت الإيقاف من الـ overlay والإشعار — فحص الآن
                </button>
              </div>
            )}

          {/* Interactive UI for Test A (Offline Fallback Step) */}
          {runnerState?.phase === 'collectable' && runnerState.testId === 'fix1a-preview-source' && (
            <div className="p-4 bg-info/10 border border-info/30 rounded-[var(--radius-row)] space-y-3">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-4 h-4 text-info shrink-0" />
                <h5 className="text-xs font-black text-text-primary">
                  فحص التراجع بدون اتصال (Test A: Offline Fallback Verification):
                </h5>
              </div>
              <p className="text-xs text-text-secondary leading-relaxed">
                اكتملت المرحلة الأولى (فحص الصوت المدمج والصوت عبر الإنترنت أثناء الاتصال). الآن يرجى قطع اتصال الإنترنت على الهاتف (إيقاف الواي فاي وبيانات الهاتف)، ثم الضغط على الزر أدناه لإجراء المرحلة الثانية (فحص التراجع للصوت الافتراضي ومسار التخزين المحلي بدون اتصال).
              </p>
              <button
                type="button"
                onClick={async () => {
                  setIsActionBusy(true);
                  try {
                    await diagRunnerInstance.submitUserAction({
                      step_offline: { confirmed: true },
                    });
                    fetchDiagnostics();
                  } catch (err: any) {
                    setGuardError(err?.message || 'فشل إرسال تأكيد عدم الاتصال.');
                  } finally {
                    setIsActionBusy(false);
                  }
                }}
                disabled={isActionBusy}
                className="w-full min-h-10 py-2 px-4 bg-info hover:bg-info/90 disabled:opacity-50 text-white font-black text-xs rounded-[var(--radius-row)] transition cursor-pointer"
              >
                تأكيد إيقاف الاتصال وإتمام الفحص
              </button>
            </div>
          )}

          {/* Interactive Hearing Questionnaire for Test B */}
          {runnerState?.phase === 'collectable' && runnerState.testId === 'b3-khushu-custom-alarm' && (
            <div className="p-4 bg-gold/10 border border-gold/30 rounded-[var(--radius-row)] space-y-3">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-gold-text shrink-0" />
                <h5 className="text-xs font-black text-text-primary">
                  سؤال التحقق الميداني من السماع (User Hearing Verification):
                </h5>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="bg-surface-card p-3 rounded-[var(--radius-row)] border border-line space-y-1.5">
                  <span className="font-bold text-text-primary block">
                    1. هل سمعت صوت المنبه الأول (المنبه العادي - Control Alarm)؟
                  </span>
                  <div className="flex items-center gap-x-4 gap-y-2 flex-wrap">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="controlHeard"
                        checked={hearingAnswers.controlHeard === true}
                        onChange={() => setHearingAnswers((prev) => ({ ...prev, controlHeard: true }))}
                        className="accent-accent"
                      />
                      <span className="text-text-secondary">نعم (سمعت الصوت)</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="controlHeard"
                        checked={hearingAnswers.controlHeard === false}
                        onChange={() => setHearingAnswers((prev) => ({ ...prev, controlHeard: false }))}
                        className="accent-accent"
                      />
                      <span className="text-text-secondary">لا (لم يصدر صوت)</span>
                    </label>
                  </div>
                </div>

                <div className="bg-surface-card p-3 rounded-[var(--radius-row)] border border-line space-y-1.5">
                  <span className="font-bold text-text-primary block">
                    2. هل سمعت صوت المنبه الثاني (المنبه أثناء الخشوع - Test Alarm)؟
                  </span>
                  <div className="flex items-center gap-x-4 gap-y-2 flex-wrap">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="testHeard"
                        checked={hearingAnswers.testHeard === false}
                        onChange={() => setHearingAnswers((prev) => ({ ...prev, testHeard: false }))}
                        className="accent-accent"
                      />
                      <span className="text-text-secondary inline-flex items-center gap-1">
                        <span>لا (تم كتم الصوت بنجاح)</span>
                        <Check className="w-3.5 h-3.5 text-accent-text" />
                      </span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="testHeard"
                        checked={hearingAnswers.testHeard === true}
                        onChange={() => setHearingAnswers((prev) => ({ ...prev, testHeard: true }))}
                        className="accent-accent"
                      />
                      <span className="text-text-secondary inline-flex items-center gap-1">
                        <span>نعم (رن المنبه أثناء الخشوع)</span>
                        <XCircle className="w-3.5 h-3.5 text-danger" />
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {(hearingAnswers.controlHeard === null || hearingAnswers.testHeard === null) && (
                <p className="text-[11px] text-gold-text font-bold text-center">
                  يرجى تحديد الإجابة لكلا السؤالين أعلاه لتفعيل زر الاعتماد.
                </p>
              )}

              <button
                type="button"
                onClick={handleSubmitHearing}
                disabled={isActionBusy || hearingAnswers.controlHeard === null || hearingAnswers.testHeard === null}
                className="w-full min-h-10 py-2 px-4 bg-accent hover:bg-accent/90 disabled:opacity-40 text-white font-black text-xs rounded-[var(--radius-row)] transition cursor-pointer"
              >
                اعتماد الملاحظات وتوليد التقرير النهائي
              </button>
            </div>
          )}

          {/* Report Presentation */}
          {runnerState?.phase === 'reported' && runnerState.result && (
            <div className="p-4 bg-surface-card border border-line rounded-[var(--radius-row)] space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-black text-xs shrink-0 border ${
                    runnerState.result.verdict === 'PASS' || runnerState.result.verdict === 'SUPPORTS_HYPOTHESIS'
                      ? 'bg-accent/10 text-accent-text border-accent/25'
                      : runnerState.result.verdict === 'FAIL' || runnerState.result.verdict === 'REFUTED'
                      ? 'bg-danger/10 text-danger border-danger/25'
                      : 'bg-gold/10 text-gold-text border-gold/25'
                  }`}
                >
                  {(runnerState.result.verdict === 'PASS' || runnerState.result.verdict === 'SUPPORTS_HYPOTHESIS') && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  {(runnerState.result.verdict === 'FAIL' || runnerState.result.verdict === 'REFUTED') && <XCircle className="w-4 h-4 shrink-0" />}
                  {runnerState.result.verdict === 'INCONCLUSIVE' && <AlertTriangle className="w-4 h-4 shrink-0" />}
                  <span>{runnerState.result.verdict}</span>
                </span>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      copyToClipboard(runnerState.result?.markdownReport || '', 'all');
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-accent hover:bg-accent/90 text-white font-bold text-xs rounded-lg transition cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>نسخ التقرير</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetTest}
                    className="px-3 py-1.5 bg-surface-raised border border-line text-text-secondary hover:text-text-primary font-bold text-xs rounded-lg transition cursor-pointer"
                  >
                    جاهز للاختبار التالي
                  </button>
                </div>
              </div>

              {runnerState.result.reason && (
                <div className="p-3 bg-surface-raised border border-line rounded-[var(--radius-row)]">
                  <p className="text-xs font-bold text-text-primary leading-relaxed text-right">
                    {runnerState.result.reason}
                  </p>
                </div>
              )}

              <div className="p-3 bg-surface-page border border-line text-text-primary rounded-lg text-[11px] font-mono whitespace-pre-wrap max-h-60 overflow-y-auto dir-ltr text-left">
                {runnerState.result.markdownReport}
              </div>
            </div>
          )}

          {/* Cancelled Banner */}
          {runnerState?.phase === 'cancelled' && (
            <div className="p-3 bg-surface-card border border-line rounded-[var(--radius-row)] flex items-start justify-between gap-3 text-xs text-text-secondary">
              <div className="flex items-start gap-2 flex-1 min-w-0">
                <Info className="w-4 h-4 text-text-muted shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  {runnerState.result?.reason || 'تم إلغاء الاختبار واستعادة الإعدادات الأصلية بنجاح.'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleResetTest}
                className="shrink-0 px-2.5 py-1 bg-surface-raised border border-line text-text-primary font-bold rounded-lg transition cursor-pointer"
              >
                جاهز للاختبار التالي
              </button>
            </div>
          )}
        </div>
      )}

      {/* 0. Visible Warning for Battery Optimization & Exact Alarms */}
      {hasBatteryOrExactAlarmIssue && (
        <div className="p-4 bg-gold/10 border border-gold/30 rounded-[var(--radius-row)] space-y-2 text-text-primary text-xs leading-relaxed">
          <div className="flex items-center gap-2 font-black text-sm text-gold-text">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>تنبيه هام لأجهزة سامسونج وأندرويد الحديثة</span>
          </div>
          <p className="text-text-secondary">
            {!diagnostics?.isIgnoringBatteryOptimizations && (
              <span className="block font-bold">
                • تحسين استهلاك البطارية (Battery Optimization) مفعّل للتطبيق. قد تقوم واجهة سامسونج (OneUI) بوضع التطبيق في السكون التام (Sleeping Apps) وتجميد مواقيت الأذان عند قفل الشاشة لعدة ساعات.
              </span>
            )}
            {!diagnostics?.canScheduleExactAlarms && (
              <span className="block font-bold">
                • إذن المنبهات الدقيقة (Exact Alarms) غير ممنوح. لن يتمكن النظام من إطلاق الأذان في الوقت المحدد بدقة.
              </span>
            )}
          </p>
          <p className="text-[11px] text-text-muted">
            يرجى ضبط استهلاك البطارية على &quot;غير مقيّد&quot; (Unrestricted) في إعدادات التطبيق لضمان استيقاظ منبه الأذان في موعده دائماً.
          </p>
        </div>
      )}

      {/* 1. Device System & Battery Status */}
      {diagnostics && (
        <div className="bg-surface-raised p-4 rounded-[var(--radius-row)] border border-line space-y-2.5">
          <h4 className="text-xs font-black text-text-primary flex items-center gap-1.5">
            <Battery className="w-4 h-4 text-accent-text" />
            <span>حالة قيود النظام والبطارية (Device & Battery Health):</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-[var(--radius-row)] bg-surface-card border border-line">
              <span className="text-text-secondary font-bold">استثناء تحسين البطارية:</span>
              <span className={`inline-flex items-center gap-1 font-black px-2 py-0.5 rounded-md text-[11px] ${
                diagnostics.isIgnoringBatteryOptimizations
                  ? 'text-accent-text bg-accent/10'
                  : 'text-gold-text bg-gold/10'
              }`}>
                {diagnostics.isIgnoringBatteryOptimizations ? (
                  <>
                    <Check className="w-3 h-3 shrink-0" />
                    <span>مستثنى (آمن)</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3 h-3 shrink-0" />
                    <span>غير مستثنى (معرض للتجميد)</span>
                  </>
                )}
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-[var(--radius-row)] bg-surface-card border border-line">
              <span className="text-text-secondary font-bold">إذن المنبهات الدقيقة:</span>
              <span className={`inline-flex items-center gap-1 font-black px-2 py-0.5 rounded-md text-[11px] ${
                diagnostics.canScheduleExactAlarms
                  ? 'text-accent-text bg-accent/10'
                  : 'text-danger bg-danger/10'
              }`}>
                {diagnostics.canScheduleExactAlarms ? (
                  <>
                    <Check className="w-3 h-3 shrink-0" />
                    <span>ممنوح</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-3 h-3 shrink-0" />
                    <span>مفقود</span>
                  </>
                )}
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-[var(--radius-row)] bg-surface-card border border-line">
              <span className="text-text-secondary font-bold">صلاحية عدم الإزعاج (DND):</span>
              <span className={`inline-flex items-center gap-1 font-black px-2 py-0.5 rounded-md text-[11px] ${
                isDndGranted === true
                  ? 'text-accent-text bg-accent/10'
                  : isDndGranted === false
                  ? 'text-gold-text bg-gold/10'
                  : 'text-text-secondary bg-surface-raised'
              }`}>
                {isDndGranted === true ? (
                  <>
                    <Check className="w-3 h-3 shrink-0" />
                    <span>ممنوحة</span>
                  </>
                ) : isDndGranted === false ? (
                  <>
                    <AlertTriangle className="w-3 h-3 shrink-0" />
                    <span>غير ممنوحة</span>
                  </>
                ) : (
                  <>
                    <HelpCircle className="w-3 h-3 shrink-0" />
                    <span>غير معروف</span>
                  </>
                )}
              </span>
            </div>

            <div className="flex items-center justify-between flex-wrap sm:flex-nowrap gap-1.5 p-2.5 rounded-[var(--radius-row)] bg-surface-card border border-line">
              <span className="text-text-secondary font-bold text-[11px] sm:text-xs">فئة الاستعداد (Standby Bucket):</span>
              <span className="font-mono font-bold text-text-primary text-[11px] shrink-0">
                {formatStandbyBucket(diagnostics.standbyBucket)}
              </span>
            </div>

            <div className="flex items-center justify-between flex-wrap sm:flex-nowrap gap-1.5 p-2.5 rounded-[var(--radius-row)] bg-surface-card border border-line">
              <span className="text-text-secondary font-bold text-[11px] sm:text-xs">أقرب منبه مسجل بالنظام (AlarmClock):</span>
              <span className="font-mono font-bold text-info text-[11px] shrink-0 tabular-nums">
                {diagnostics.nextAlarmClockMs > 0 ? formatTimestamp(diagnostics.nextAlarmClockMs) : 'لا يوجد منبه AlarmClock مسجل'}
              </span>
            </div>
            <div className="flex items-center justify-between flex-wrap sm:flex-nowrap gap-1.5 p-2.5 rounded-[var(--radius-row)] bg-surface-card border border-line sm:col-span-2">
              <span className="text-text-secondary font-bold text-[11px] sm:text-xs">
                حالة تسجيل آخر مصالحة:
              </span>
              <span
                className={`font-mono font-bold px-2 py-0.5 rounded-md text-[11px] break-all ${
                  (diagnostics.lastReconcileFailedCount ?? 0) > 0
                    ? 'text-danger bg-danger/10'
                    : 'text-text-primary bg-surface-raised'
                }`}
              >
                {formatScheduleFailureLine(
                  diagnostics.lastReconcileFailedCount,
                  diagnostics.lastReconcileFailedSample,
                  diagnostics.lastReconcileAtMs
                )}
              </span>
            </div>

            {(() => {
              const list = diagnostics.nativeEvents || nativeLogs;
              const latestReconcile = list.find((e) => e.event === 'reconcile');
              const piMatch = latestReconcile?.details?.match(/pi_missing_before=([^, ]+)/);
              if (!piMatch) return null;
              const val = piMatch[1];
              const [missingPart] = val.split('/');
              const hasMissing = Number(missingPart) > 0;
              return (
                <div className="flex items-center justify-between flex-wrap sm:flex-nowrap gap-1.5 p-2.5 rounded-[var(--radius-row)] bg-surface-card border border-line sm:col-span-2">
                  <span className="text-text-secondary font-bold text-[11px] sm:text-xs">
                    فقد PendingIntent قبل إعادة التسجيل (proxy أحادي الاتجاه):
                  </span>
                  <span
                    className={`font-mono font-bold px-2 py-0.5 rounded-md text-[11px] shrink-0 ${
                      hasMissing
                        ? 'text-gold-text bg-gold/10'
                        : 'text-text-primary bg-surface-raised'
                    }`}
                    title="missing = ضايع أكيد، present = غير مؤكد (الإثبات الفعلي dumpsys alarm)، 0/0 عند الـ boot متوقع"
                  >
                    {val} (missing=ضايع أكيد، present=غير مؤكد)
                  </span>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* 2. Registered Alarms Grouped by Type - المسجل في التطبيق (ليس بالضرورة مسجلًا في النظام) */}
      {diagnostics && diagnostics.savedAlarms && (
        <div className="bg-surface-raised p-4 rounded-[var(--radius-row)] border border-line space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black text-text-primary flex items-center gap-1.5">
              <ListOrdered className="w-4 h-4 text-info" />
              <span>المسجل في التطبيق (ليس بالضرورة مسجلًا في النظام)</span>
            </h4>
            <span className="text-[11px] font-bold text-text-muted tabular-nums">
              الإجمالي: {toArabicNumbers(groupScheduledAlarmsByType(diagnostics.savedAlarms).total)}
            </span>
          </div>

          {(() => {
            const counts = groupScheduledAlarmsByType(diagnostics.savedAlarms);
            return (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                <div className="p-2 rounded-[var(--radius-row)] bg-surface-card border border-line flex items-center justify-between">
                  <span className="text-text-secondary font-bold">أذان (athan)</span>
                  <span className="font-mono font-black text-text-primary tabular-nums">{toArabicNumbers(counts.athan)}</span>
                </div>
                <div className="p-2 rounded-[var(--radius-row)] bg-surface-card border border-line flex items-center justify-between">
                  <span className="text-text-secondary font-bold">مسبق (prealert)</span>
                  <span className="font-mono font-black text-text-primary tabular-nums">{toArabicNumbers(counts.prealert)}</span>
                </div>
                <div className="p-2 rounded-[var(--radius-row)] bg-surface-card border border-line flex items-center justify-between">
                  <span className="text-text-secondary font-bold">بعدي (postalert)</span>
                  <span className="font-mono font-black text-text-primary tabular-nums">{toArabicNumbers(counts.postalert)}</span>
                </div>
                <div className="p-2 rounded-[var(--radius-row)] bg-surface-card border border-line flex items-center justify-between">
                  <span className="text-text-secondary font-bold">خشوع (khushu)</span>
                  <span className="font-mono font-black text-text-primary tabular-nums">{toArabicNumbers(counts.khushu)}</span>
                </div>
                <div className="p-2 rounded-[var(--radius-row)] bg-surface-card border border-line flex items-center justify-between">
                  <span className="text-text-secondary font-bold">مخصص (custom)</span>
                  <span className="font-mono font-black text-text-primary tabular-nums">{toArabicNumbers(counts.custom)}</span>
                </div>
                <div className="p-2 rounded-[var(--radius-row)] bg-surface-card border border-line flex items-center justify-between">
                  <span className="text-text-secondary font-bold">أخرى (other)</span>
                  <span className="font-mono font-black text-text-primary tabular-nums">{toArabicNumbers(counts.other)}</span>
                </div>
              </div>
            );
          })()}

          {diagnostics.savedAlarms.length > 0 ? (
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 pt-1 border-t border-line">
              <div className="text-[10px] font-bold text-text-muted pb-0.5">عينة من التنبيهات المجدولة بالتطبيق:</div>
              {diagnostics.savedAlarms.slice(0, 10).map((alarm, idx) => (
                <div
                  key={`${alarm.requestCode}_${idx}`}
                  className="p-2 rounded-[var(--radius-row)] bg-surface-card border border-line flex items-center justify-between text-[11px]"
                >
                  <div className="space-x-2 space-x-reverse flex items-center">
                    <span className="font-black text-text-primary">
                      {alarm.prayerName || alarm.prayerKey}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-info/10 text-info font-bold">
                      {alarm.alarmType}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-text-muted text-[10px] tabular-nums">
                      {formatTimestamp(alarm.timeMs)}
                    </span>
                    {alarm.isCurrentlyScheduled ? (
                      <span className="inline-flex items-center gap-0.5 text-accent-text text-[10px] font-bold">
                        <Check className="w-3 h-3" />
                        <span>نشط</span>
                      </span>
                    ) : (
                      <span className="text-text-muted text-[10px]">مخزن</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-3 bg-surface-card border border-line rounded-[var(--radius-row)] text-text-muted text-xs">
              لا توجد تنبيهات مجدولة مسجلة حالياً في الذاكرة.
            </div>
          )}
        </div>
      )}

      {/* 3. Last N Fire Events Log (from AthanAlarmReceiver) */}
      {diagnostics && diagnostics.fireEvents && (
        <div className="bg-surface-raised p-4 rounded-[var(--radius-row)] border border-line space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black text-text-primary flex items-center gap-1.5">
              <BellRing className="w-4 h-4 text-gold-text" />
              <span>سجل إطلاق التنبيهات الأخير (Athan Fire Events Log):</span>
            </h4>
            <button
              type="button"
              onClick={() => copyToClipboard(generateEventsText(), 'events')}
              className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-info bg-info/10 border border-info/25 hover:bg-info/15 rounded-lg transition-colors cursor-pointer"
              title="نسخ سجل أحداث إطلاق التنبيهات فقط"
            >
              {copiedType === 'events' ? (
                <>
                  <Check className="w-3 h-3 text-accent-text" />
                  <span className="text-accent-text">تم النسخ</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>نسخ الأحداث</span>
                </>
              )}
            </button>
          </div>

          {diagnostics.fireEvents.length > 0 ? (
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {diagnostics.fireEvents.map((evt, idx) => {
                const presentation = getFireEventPresentation(evt.decision);
                return (
                  <div
                    key={`${evt.timestampMs}_${idx}`}
                    className="p-2.5 rounded-[var(--radius-row)] bg-surface-card border border-line space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="font-black text-text-primary">
                          {evt.prayerName || evt.prayerKey}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface-raised border border-line font-mono text-text-secondary">
                          {evt.alarmType}
                        </span>
                      </div>
                      <span className={`inline-flex items-center gap-1 text-[11px] font-black px-2 py-0.5 rounded-md ${presentation.badgeClass}`}>
                        {presentation.icon === 'check' ? (
                          <Check className="w-3 h-3" />
                        ) : presentation.icon === 'warning' ? (
                          <AlertTriangle className="w-3 h-3" />
                        ) : (
                          <XCircle className="w-3 h-3" />
                        )}
                        <span>{presentation.label}</span>
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-text-muted">
                      <span className="font-mono tabular-nums">{formatTimestamp(evt.timestampMs)}</span>
                      <span className="font-mono truncate max-w-[200px]" title={evt.reason}>
                        السبب: {evt.reason}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-3 bg-surface-card border border-line rounded-[var(--radius-row)] text-text-muted text-xs">
              لم يتم رصد أي إطلاق تنبيه من قِبل AthanAlarmReceiver حتى الآن في هذا السجل.
            </div>
          )}
        </div>
      )}

      {/* 4. Native Event Log (Ring Buffer - last 100 events) */}
      <div className="bg-surface-raised p-4 rounded-[var(--radius-row)] border border-line space-y-2.5">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-black text-text-primary flex items-center gap-1.5">
            <ScrollText className="w-4 h-4 text-accent-text" />
            <span>
              سجل أحداث النظام الأصلي (Native Event Log - Ring Buffer):
            </span>
          </h4>
          <button
            type="button"
            onClick={() => copyToClipboard(generateNativeLogsText(), 'nativeLogs')}
            className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-accent-text bg-accent/10 border border-accent/25 hover:bg-accent/15 rounded-lg transition-colors cursor-pointer"
            title="نسخ سجل أحداث النظام الأصلي"
          >
            {copiedType === 'nativeLogs' ? (
              <>
                <Check className="w-3 h-3 text-accent-text" />
                <span className="text-accent-text">تم النسخ</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>نسخ السجل</span>
              </>
            )}
          </button>
        </div>

        {((diagnostics?.nativeEvents && diagnostics.nativeEvents.length > 0) || nativeLogs.length > 0) ? (
          <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
            {((diagnostics?.nativeEvents && diagnostics.nativeEvents.length > 0) ? diagnostics.nativeEvents : nativeLogs).map((evt, idx) => {
              return (
                <div
                  key={`${evt.timestampMs}_${idx}`}
                  className="p-2.5 rounded-[var(--radius-row)] bg-surface-card border border-line space-y-1 text-xs"
                >
                  <div className="flex items-center justify-between flex-wrap gap-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-bold border ${getEventBadgeClass(evt.event)}`}>
                        {evt.event}
                      </span>
                      {evt.event === 'reconcile' && (() => {
                        const m = evt.details?.match(/pi_missing_before=([^, ]+)/);
                        if (!m) return null;
                        const val = m[1];
                        const [missingPart] = val.split('/');
                        const hasMissing = Number(missingPart) > 0;
                        return (
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border ${
                              hasMissing
                                ? 'bg-gold/10 text-gold-text border-gold/30'
                                : 'bg-surface-raised text-text-secondary border-line'
                            }`}
                            title="proxy أحادي الاتجاه قبل إعادة التسجيل: missing = ضايع أكيد، present = غير مؤكد، 0/0 عند الـ boot متوقع"
                          >
                            pi_missing_before: {val}
                          </span>
                        );
                      })()}
                    </div>
                    <span className="font-mono text-[10px] text-text-muted tabular-nums">
                      {formatTimestamp(evt.timestampMs)}
                    </span>
                  </div>

                  {evt.details && (
                    <div className="text-[11px] font-mono text-text-secondary break-all bg-surface-raised p-1.5 rounded-lg border border-line">
                      {evt.details}
                    </div>
                  )}

                  {evt.error && (
                    <div className="text-[10px] font-mono text-danger bg-danger/10 p-1.5 rounded-lg border border-danger/25 break-all flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 shrink-0 text-danger" />
                      <span>{evt.error}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-3 bg-surface-card border border-line rounded-[var(--radius-row)] text-text-muted text-xs">
            لم يتم تسجيل أي حدث في السجل الأصلي حتى الآن (يتم التسجيل تلقائياً عند المطابقة وإطلاق التنبيهات والخدمة والاستعادة).
          </div>
        )}
      </div>

      {/* 4b. Commit 0b Ring Diagnostic Log (Separate Ring Buffer) */}
      <div className="bg-surface-raised p-4 rounded-[var(--radius-row)] border border-line space-y-2.5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h4 className="text-xs font-black text-text-primary flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-info shrink-0" />
            <span>
              سجل قياس الرنين المزدوج (Commit 0b - Ring Diag Log):
            </span>
          </h4>
          <button
            type="button"
            onClick={() => copyToClipboard(generateRingDiagLogsText(), 'ringDiag')}
            className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-info bg-info/10 border border-info/25 hover:bg-info/15 rounded-lg transition-colors cursor-pointer"
            title="نسخ سجل قياس الرنين المزدوج"
          >
            {copiedType === 'ringDiag' ? (
              <>
                <Check className="w-3 h-3 text-info" />
                <span className="text-info">تم النسخ</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>نسخ سجل الرنين</span>
              </>
            )}
          </button>
        </div>

        {ringDiagLogs.length > 0 ? (
          <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
            {ringDiagLogs.map((evt, idx) => (
              <div
                key={`${evt.timeMs ?? 0}_${idx}`}
                className="p-2.5 rounded-[var(--radius-row)] bg-surface-card border border-line space-y-1 text-xs"
              >
                <div className="flex items-center justify-between flex-wrap gap-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-bold border ${
                        evt.source === 'NATIVE'
                          ? 'bg-accent/10 text-accent-text border-accent/25'
                          : 'bg-info/10 text-info border-info/25'
                      }`}
                    >
                      {evt.source}
                    </span>
                    <span className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-surface-raised border border-line text-text-secondary">
                      {evt.alarmType}
                    </span>
                    <span className="font-mono text-[11px] font-bold text-text-primary">
                      {evt.stage}
                    </span>
                    {evt.alarmId && (
                      <span className="font-mono text-[10px] text-info">
                        ({evt.alarmId})
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-[10px] text-text-muted tabular-nums">
                    {formatTimestamp(evt.timeMs)}
                  </span>
                </div>

                {evt.details && (
                  <div className="text-[11px] font-mono text-text-secondary break-all bg-surface-raised p-1.5 rounded-lg border border-line">
                    {evt.details}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="p-3 bg-surface-card border border-line rounded-[var(--radius-row)] text-text-muted text-xs">
            لم يتم تسجيل أي حدث قياس رنين حتى الآن (يُسجل تلقائياً في مخزن مستقل عند إطلاق الأذان أو المنبه من JS وNative).
          </div>
        )}
      </div>

      {/* 4c. TASK10 / D1: Read-Only Double-Ring Detector Card (Tab only, never inside Modal) */}
      {showDoubleRingDetector && (
        <div className="bg-surface-raised p-4 rounded-[var(--radius-row)] border border-line space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <BellRing className="w-4 h-4 text-info shrink-0" />
              <h4 className="text-xs font-black text-text-primary">
                كاشف الرنين المزدوج (TASK10 / D1 — قراءة فقط)
              </h4>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-surface-card border border-line text-text-secondary font-bold font-mono tabular-nums">
                v{APP_VERSION.version} ({APP_VERSION.commitHash})
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                copyToClipboard(
                  formatDoubleRingReport(doubleRingReport, {
                    version: APP_VERSION.version,
                    commitHash: APP_VERSION.commitHash,
                    formatTime: formatTimestamp,
                  }),
                  'doubleRing'
                )
              }
              className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-info bg-info/10 border border-info/25 hover:bg-info/15 rounded-lg transition-colors cursor-pointer"
              title="نسخ تقرير كاشف الرنين المزدوج"
            >
              {copiedType === 'doubleRing' ? (
                <>
                  <Check className="w-3 h-3 text-accent-text" />
                  <span className="text-accent-text">تم النسخ</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>نسخ تقرير الكاشف</span>
                </>
              )}
            </button>
          </div>

          <div
            className={`p-3 rounded-[var(--radius-row)] border text-xs flex items-center justify-between flex-wrap gap-2 ${
              doubleRingReport.verdict === 'DUPLICATE_START'
                ? 'bg-danger/10 border-danger/30 text-danger'
                : doubleRingReport.verdict === 'POSSIBLE_OVERLAP'
                ? 'bg-gold/10 border-gold/30 text-gold-text'
                : doubleRingReport.verdict === 'NONE_FOUND'
                ? 'bg-accent/10 border-accent/30 text-accent-text'
                : 'bg-surface-card border-line text-text-secondary'
            }`}
          >
            <div className="flex items-center gap-2 flex-wrap font-black">
              <span>الحكم:</span>
              <span className="font-mono">{doubleRingReport.verdict}</span>
              {doubleRingReport.isEstimated && (
                <span className="px-2 py-0.5 rounded-md bg-gold/15 text-gold-text text-[10px] font-bold">
                  {doubleRingReport.possibleOverlaps.some((p) => p.estimatedSource === 'track_history')
                    ? 'تقديري (estimated from track history)'
                    : 'تقديري'}
                </span>
              )}
            </div>
            <span className="text-[11px] font-medium">
              {doubleRingReport.verdict === 'INSUFFICIENT_DATA'
                ? 'بيانات غير كافية (أقل من 3 أحداث صوت مسموعة — لا يُعد نجاحًا)'
                : doubleRingReport.verdict === 'NONE_FOUND'
                ? 'لم يُرصد تكرار أو تداخل صوتي ضمن النافذة'
                : doubleRingReport.verdict === 'DUPLICATE_START'
                ? `تكرار مؤكد (ثقة عالية): ${toArabicNumbers(doubleRingReport.duplicateStarts.length)} حالة`
                : `تداخل محتمل (ثقة متوسطة): ${toArabicNumbers(doubleRingReport.possibleOverlaps.length)} حالة`}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-[11px]">
            <div className="p-2 rounded-[var(--radius-row)] bg-surface-card border border-line">
              <div className="text-text-muted">الأحداث المقروءة</div>
              <div className="font-black font-mono text-text-primary tabular-nums">
                {toArabicNumbers(doubleRingReport.totalEventsRead)} / {toArabicNumbers(RING_DIAG_LOG_FETCH_LIMIT)}
              </div>
            </div>
            <div className="p-2 rounded-[var(--radius-row)] bg-surface-card border border-line">
              <div className="text-text-muted">أحداث بدء الصوت</div>
              <div className="font-black font-mono text-text-primary tabular-nums">
                {toArabicNumbers(doubleRingReport.audibleEventsCount)} (mp: {toArabicNumbers(doubleRingReport.nativeMpStartCount)})
              </div>
            </div>
            <div className="p-2 rounded-[var(--radius-row)] bg-surface-card border border-line">
              <div className="text-text-muted">بدايات من غير نهاية</div>
              <div className={`font-black font-mono tabular-nums ${doubleRingReport.startsWithoutEndCount > 0 ? 'text-gold-text' : 'text-accent-text'}`}>
                {toArabicNumbers(doubleRingReport.startsWithoutEndCount)}
              </div>
            </div>
            <div className="p-2 rounded-[var(--radius-row)] bg-surface-card border border-line">
              <div className="text-text-muted">غير قابل للتحقق (unverifiable)</div>
              <div className={`font-black font-mono tabular-nums ${doubleRingReport.unverifiableCount > 0 ? 'text-text-primary' : 'text-accent-text'}`}>
                {toArabicNumbers(doubleRingReport.unverifiableCount)}
              </div>
            </div>
            <div className="p-2 rounded-[var(--radius-row)] bg-surface-card border border-line">
              <div className="text-text-muted">الحالات المشبوهة</div>
              <div className="font-black font-mono text-text-primary tabular-nums">
                {toArabicNumbers(doubleRingReport.duplicateStarts.length + doubleRingReport.possibleOverlaps.length)}
              </div>
            </div>
            <div className="p-2 rounded-[var(--radius-row)] bg-surface-card border border-line">
              <div className="text-text-muted">تسليم/إعادة (handoffs)</div>
              <div className="font-black font-mono text-info tabular-nums">
                {toArabicNumbers(doubleRingReport.handoffs.length)}
              </div>
            </div>
          </div>

          <div className="text-[11px] text-text-muted flex flex-wrap gap-x-4 gap-y-1 bg-surface-card border border-line px-3 py-2 rounded-[var(--radius-row)]">
            <span>أول حدث: <strong className="text-text-primary font-mono tabular-nums">{formatTimestamp(doubleRingReport.firstEventTimeMs ?? undefined)}</strong></span>
            <span>آخر حدث: <strong className="text-text-primary font-mono tabular-nums">{formatTimestamp(doubleRingReport.lastEventTimeMs ?? undefined)}</strong></span>
          </div>

          {(doubleRingReport.duplicateStarts.length > 0 || doubleRingReport.possibleOverlaps.length > 0 || doubleRingReport.handoffs.length > 0) && (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {([...doubleRingReport.duplicateStarts, ...doubleRingReport.possibleOverlaps, ...doubleRingReport.handoffs] as Array<RingSuspiciousPair | RingHandoffPair>).map((pair, idx) => (
                <div
                  key={`${pair.kind}_${pair.first.timeMs}_${pair.second.timeMs}_${idx}`}
                  className="p-2.5 rounded-[var(--radius-row)] bg-surface-card border border-line space-y-1.5 text-[11px]"
                >
                  <div className="flex items-center justify-between flex-wrap gap-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-bold ${
                          pair.kind === 'DUPLICATE_START'
                            ? 'bg-danger/10 text-danger'
                            : pair.kind === 'POSSIBLE_OVERLAP'
                            ? 'bg-gold/10 text-gold-text'
                            : 'bg-info/10 text-info'
                        }`}
                      >
                        {pair.kind === 'HANDOFF' ? 'HANDOFF (تسليم/إعادة)' : pair.kind}
                      </span>
                      {pair.kind !== 'HANDOFF' && pair.isEstimated && (
                        <span className="px-1.5 py-0.5 rounded-md bg-gold/15 text-gold-text text-[10px] font-bold">
                          {pair.estimatedSource === 'track_history'
                            ? 'estimated from track history'
                            : 'تقديري'}
                        </span>
                      )}
                      <span className="font-mono text-[10px] text-text-muted">
                        {pair.reason}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] font-bold text-text-secondary tabular-nums">
                      {pair.kind === 'HANDOFF'
                        ? `فاصل التسليم: ${pair.handoffGapMs >= 0 ? '+' : ''}${pair.handoffGapMs}ms`
                        : `الفرق: ${(pair.deltaMs / 1000).toFixed(1)}ث`}
                    </span>
                  </div>

                  {[pair.first, pair.second].map((side, sideIdx) => (
                    <div
                      key={`${sideIdx}_${side.timeMs}_${side.stage}`}
                      className="p-1.5 rounded-lg bg-surface-raised border border-line font-mono text-[10px] text-text-secondary break-all"
                    >
                      [{sideIdx + 1}] {formatTimestamp(side.timeMs)} | {side.source} | {side.alarmType} | prayerKey={side.prayerKey || '—'} | stage={side.stage} | track={side.track || '—'} | playId={side.playId || '—'}
                      {side.endTimeMs ? ` | end=${side.endStage}` : ''}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 5. Per-Prayer Native Files Status */}
      <div className="space-y-3">
        <h4 className="text-xs font-black text-text-primary flex items-center gap-1.5">
          <FileAudio className="w-4 h-4 text-accent-text" />
          <span>حالة الملفات لكل صلاة (مكتبة النظام الأصلي):</span>
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {PRAYERS_LIST.map(({ key, label, prayerName }) => {
            const selectedId = prayerName === 'general'
              ? resolveMuezzinId('Dhuhr')
              : resolveMuezzinId(prayerName);
            const nativeInfo = nativeFiles[key];
            const exists = nativeInfo?.exists ?? false;
            const size = nativeInfo?.sizeBytes ?? 0;
            const path = nativeInfo?.path || '';

            return (
              <div
                key={key}
                className="bg-surface-raised p-3 rounded-[var(--radius-row)] border border-line text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between font-bold">
                  <span className="text-text-primary font-black">{label}</span>
                  <span className="flex items-center gap-1">
                    {exists ? (
                      <span className="inline-flex items-center gap-1 text-accent-text bg-accent/10 px-2 py-0.5 rounded-md font-black text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        متوفر
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-gold-text bg-gold/10 px-2 py-0.5 rounded-md font-black text-[11px]">
                        <XCircle className="w-3.5 h-3.5" />
                        غير مخزن محلياً
                      </span>
                    )}
                  </span>
                </div>

                <div className="text-[11px] text-text-secondary space-y-1 font-mono">
                  <div className="truncate">
                    <span className="text-text-muted font-sans">معرف المؤذن: </span>
                    <span className="text-info font-bold">{selectedId}</span>
                  </div>
                  <div>
                    <span className="text-text-muted font-sans">الحجم: </span>
                    <span className="font-bold tabular-nums">{formatSize(size)}</span>
                  </div>
                  {path && (
                    <div className="truncate text-[10px] text-text-muted dir-ltr text-right" title={path}>
                      {path}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Last-Played Athan Record */}
      <div className="bg-surface-raised p-4 rounded-[var(--radius-row)] border border-line space-y-2">
        <h4 className="text-xs font-black text-text-primary flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-accent-text" />
          <span>سجل آخر أذان تم تشغيله (Last Played Track):</span>
        </h4>

        {lastPlay && lastPlay.hasRecord ? (
          <div className="space-y-1.5 text-xs text-text-secondary">
            <div className="flex items-center justify-between">
              <span className="text-text-muted">الصلاة المستهدفة:</span>
              <span className="font-black text-text-primary">{lastPlay.prayer}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-muted">مصدر الصوت المستخدم:</span>
              <span className="font-bold text-info">{formatSource(lastPlay.source)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-muted">المقطع / الملف:</span>
              <span className="font-mono text-[11px] font-bold text-text-primary">{lastPlay.track || 'غير معروف'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-muted">وقت التشغيل:</span>
              <span className="font-mono text-[11px] tabular-nums">{formatTimestamp(lastPlay.timestampMs)}</span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 p-3 bg-surface-card border border-line rounded-[var(--radius-row)] text-text-muted text-xs font-bold">
            <Info className="w-4 h-4 shrink-0" />
            <span>لم يتم تسجيل أي تشغيل أذان حتى الآن (سيتم التوثيق تلقائياً عند حلول وقت الصلاة وتشغيل الخدمة).</span>
          </div>
        )}
      </div>
    </div>
  );
};
