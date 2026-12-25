/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  getNativeEventLog,
  getRingCoordinatorEnabled,
  getRingDiagnosticLog,
  NativeLogEvent,
  RingDiagnosticEvent,
} from '../../../services/athanAlarmPlugin';
import { AlarmConfig } from '../../../types';
import { safeGetJSON, safeRemoveItem, safeSetJSON } from '../../../utils/storage';
import {
  DiagContext,
  DiagEvidenceItem,
  DiagExpectedVsActualItem,
  DiagResult,
  DiagVerdict,
  isDiagAlarmId,
} from '../diagTypes';
import { APP_VERSION } from '../../../version';

export const TASK10_TEST_IDS = new Set<string>([
  'task10-g-custom-coordinator',
  'task10-h-notif-stop',
  'task10-i-behind-athan',
  'task10-j-same-minute-order',
  'task10-k-auto-khushu',
  'task10-l-asr-auto-khushu',
  'task10-m-locked-gap',
  'task10-n-stop-no-replay',
]);

export const TASK10_LATEST_RESULT_STORAGE_KEY = 'salah_task10_latest_result';

export const JS_AUDIO_PLAYBACK_STAGES = new Set<string>([
  'custom_play_sound',
  'html_audio_play',
  'dhikr_play_speech',
]);

export interface Task10ShortResultRecord {
  testId: string;
  verdict: DiagVerdict;
  evidenceLines: string[];
  timestampMs: number;
}

export interface PureEvalOutcome {
  verdict: DiagVerdict;
  reason: string;
  evidenceLines: string[];
  expectedVsActual: DiagExpectedVsActualItem[];
  evidenceList: DiagEvidenceItem[];
}

export function isTask10TestId(testId?: string | null): boolean {
  return typeof testId === 'string' && TASK10_TEST_IDS.has(testId);
}

export function isDiagnosticsDevModeEnabled(): boolean {
  try {
    if (typeof localStorage === 'undefined') return false;
    return localStorage.getItem('salah_diag_tests_enabled') === 'true';
  } catch {
    return false;
  }
}

export function clampEvidenceLines(lines: string[], fallback: string): string[] {
  const cleaned = lines
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line.length > 0);
  if (cleaned.length === 0) {
    return [fallback];
  }
  return cleaned.slice(0, 3);
}

export function saveTask10LatestResult(result: DiagResult): Task10ShortResultRecord | null {
  if (!isTask10TestId(result.testId)) return null;
  const fallback = result.reason || `verdict=${result.verdict}`;
  const evidenceLines = clampEvidenceLines(result.evidenceLines || [], fallback);
  const record: Task10ShortResultRecord = {
    testId: result.testId,
    verdict: result.verdict,
    evidenceLines,
    timestampMs: result.collectedAt || Date.now(),
  };
  safeSetJSON(TASK10_LATEST_RESULT_STORAGE_KEY, record);
  return record;
}

export function loadTask10LatestResult(): Task10ShortResultRecord | null {
  const stored = safeGetJSON<Task10ShortResultRecord | null>(TASK10_LATEST_RESULT_STORAGE_KEY, null);
  if (!stored || !isTask10TestId(stored.testId)) return null;
  return {
    testId: stored.testId,
    verdict: stored.verdict,
    evidenceLines: clampEvidenceLines(stored.evidenceLines || [], `verdict=${stored.verdict}`),
    timestampMs: stored.timestampMs || 0,
  };
}

export function clearTask10LatestResult(): void {
  safeRemoveItem(TASK10_LATEST_RESULT_STORAGE_KEY);
}

export function formatTask10ShortResultSummary(record: Task10ShortResultRecord): string {
  const ts = record.timestampMs > 0 ? new Date(record.timestampMs) : new Date();
  const isoStr = Number.isNaN(ts.getTime()) ? String(record.timestampMs) : ts.toISOString();
  const localTimeStr = Number.isNaN(ts.getTime())
    ? String(record.timestampMs)
    : ts.toLocaleTimeString('en-GB', { hour12: false });
  const lines = clampEvidenceLines(record.evidenceLines, `verdict=${record.verdict}`);

  return [
    `testId: ${record.testId}`,
    `verdict: ${record.verdict}`,
    `timestamp: ${isoStr} (${localTimeStr})`,
    'evidence:',
    ...lines.map((line, i) => `${i + 1}. ${line}`),
  ].join('\n');
}

export function resolveFutureMinuteTargetMs(nowMs: number, minutesAhead: number = 2): number {
  return (Math.floor(nowMs / 60_000) + minutesAhead) * 60_000;
}

export function formatLocalClockAndDate(targetMs: number): {
  timeStr: string;
  fireDate: string;
  dayOfWeek: number;
} {
  const d = new Date(targetMs);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return {
    timeStr: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
    fireDate: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    dayOfWeek: d.getDay(),
  };
}

export function prependSyntheticAlarms(params: {
  ctx: DiagContext;
  alarms: AlarmConfig[];
  collectAt: number;
  expiresAt: number;
  extraPartialResults?: Record<string, any>;
}): string[] {
  const { ctx, alarms, collectAt, expiresAt, extraPartialResults } = params;
  const createdIds = alarms.map((a) => a.id);
  const currentAlarms = safeGetJSON<AlarmConfig[]>('salah_custom_alarms', []);
  const updated = [
    ...alarms,
    ...currentAlarms.filter((a) => !isDiagAlarmId(a.id)),
  ];

  ctx.updateState((s) => ({
    ...s,
    phase: 'waiting',
    createdAlarmIds: createdIds,
    collectAt,
    expiresAt,
    partialResults: {
      ...(s.partialResults || {}),
      ...(extraPartialResults || {}),
    },
    snapshot: {
      ...s.snapshot,
      salah_custom_alarms: {
        ...(s.snapshot?.salah_custom_alarms || { original: currentAlarms, hash: '', testVal: null }),
        testVal: updated,
      },
    },
  }));

  safeSetJSON('salah_custom_alarms', updated);

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('custom-alarms-changed', { detail: updated }));
  }

  return createdIds;
}

export async function checkTask10SetupPreconditions(ctx: DiagContext): Promise<{ allowed: boolean }> {
  if (!isDiagnosticsDevModeEnabled()) {
    throw new Error('يجب تفعيل وضع الفحص (testsDevMode) لتشغيل اختبارات Task 10.');
  }

  const ringCoordinatorEnabled = await getRingCoordinatorEnabled().catch(() => false);
  if (!ringCoordinatorEnabled) {
    const blockedReason = 'ميزة RingCoordinator متوقفة (flag OFF)؛ فعّلها ثم أعد الاختبار.';
    ctx.updateState((s) => ({
      ...s,
      partialResults: {
        ...(s.partialResults || {}),
        blockedVerdictReason: blockedReason,
        ringCoordinatorEnabled: false,
      },
    }));
    return { allowed: false };
  }

  ctx.updateState((s) => ({
    ...s,
    partialResults: {
      ...(s.partialResults || {}),
      ringCoordinatorEnabled: true,
    },
  }));
  return { allowed: true };
}

export async function readTask10EvalPreconditions(ctx: DiagContext): Promise<{
  testsDevMode: boolean;
  ringCoordinatorEnabled: boolean;
  blockedReason?: string;
}> {
  const testsDevMode = isDiagnosticsDevModeEnabled();
  if (!testsDevMode) {
    return {
      testsDevMode: false,
      ringCoordinatorEnabled: false,
      blockedReason: 'وضع الفحص (testsDevMode) غير مفعّل.',
    };
  }

  const blocked = ctx.state.partialResults?.blockedVerdictReason;
  if (typeof blocked === 'string' && blocked.trim().length > 0) {
    return {
      testsDevMode: true,
      ringCoordinatorEnabled: false,
      blockedReason: blocked,
    };
  }

  const enabled = await getRingCoordinatorEnabled().catch(() => false);
  if (!enabled) {
    return {
      testsDevMode: true,
      ringCoordinatorEnabled: false,
      blockedReason: 'ميزة RingCoordinator متوقفة (flag OFF)؛ فعّلها ثم أعد الاختبار.',
    };
  }

  return {
    testsDevMode: true,
    ringCoordinatorEnabled: true,
  };
}

export async function fetchTask10Logs(): Promise<{
  ringLogs: RingDiagnosticEvent[];
  nativeLogs: NativeLogEvent[];
}> {
  const [ringLogs, nativeLogs] = await Promise.all([
    getRingDiagnosticLog(300).catch(() => [] as RingDiagnosticEvent[]),
    getNativeEventLog(150).catch(() => [] as NativeLogEvent[]),
  ]);
  return {
    ringLogs: Array.isArray(ringLogs) ? ringLogs : [],
    nativeLogs: Array.isArray(nativeLogs) ? nativeLogs : [],
  };
}

export function parseDetailsKV(details?: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!details) return out;
  for (const part of details.split(',')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (key) out[key] = val;
  }
  return out;
}

export function sortEventsChronological<T extends { timeMs?: number; timestampMs?: number }>(events: T[]): T[] {
  return [...events].sort((a, b) => (a.timeMs ?? a.timestampMs ?? 0) - (b.timeMs ?? b.timestampMs ?? 0));
}

export function matchesAlarmKey(
  eventAlarmId: string | undefined,
  expectedNativeKey: string,
  baseAlarmId: string
): boolean {
  const clean = (eventAlarmId || '').trim();
  if (!clean) return false;
  if (expectedNativeKey && clean === expectedNativeKey) return true;
  if (baseAlarmId && clean === baseAlarmId) return true;
  if (baseAlarmId && clean.startsWith(`custom_${baseAlarmId}_`)) return true;
  if (baseAlarmId && clean.includes(baseAlarmId)) return true;
  return false;
}

export function filterRingEventsForAlarm(
  ringLogs: RingDiagnosticEvent[],
  params: {
    baseAlarmId: string;
    expectedNativeKey: string;
    windowStartMs: number;
    windowEndMs?: number;
  }
): RingDiagnosticEvent[] {
  const endMs = params.windowEndMs ?? Number.MAX_SAFE_INTEGER;
  return sortEventsChronological(
    ringLogs.filter((evt) => {
      const ts = evt.timeMs ?? 0;
      if (ts < params.windowStartMs || ts > endMs) return false;
      return matchesAlarmKey(evt.alarmId, params.expectedNativeKey, params.baseAlarmId);
    })
  );
}

export function isJsAudioEventInWindow(
  evt: RingDiagnosticEvent,
  params: {
    baseAlarmId?: string;
    expectedNativeKey?: string;
    windowStartMs: number;
    windowEndMs?: number;
    includeAthanHtmlAudio?: boolean;
  }
): boolean {
  if ((evt.source || '').trim().toUpperCase() !== 'JS') return false;
  if (!JS_AUDIO_PLAYBACK_STAGES.has((evt.stage || '').trim())) return false;
  const ts = evt.timeMs ?? 0;
  const endMs = params.windowEndMs ?? Number.MAX_SAFE_INTEGER;
  if (ts < params.windowStartMs || ts > endMs) return false;

  if (evt.stage === 'html_audio_play') {
    return Boolean(params.includeAthanHtmlAudio);
  }
  if (!params.baseAlarmId && !params.expectedNativeKey) return true;
  return matchesAlarmKey(
    evt.alarmId,
    params.expectedNativeKey || '',
    params.baseAlarmId || ''
  );
}

export function buildTask10DiagResult(params: {
  ctx: DiagContext;
  testId: string;
  title: string;
  collectedAt: number;
  outcome: PureEvalOutcome;
}): DiagResult {
  const { ctx, testId, title, collectedAt, outcome } = params;
  const lines = clampEvidenceLines(outcome.evidenceLines, outcome.reason || `verdict=${outcome.verdict}`);
  const markdownReport = [
    `# تقرير ${title}`,
    `- **المعرّف:** ${testId} (${ctx.runId})`,
    `- **النتيجة:** **${outcome.verdict}**`,
    `- **السبب:** ${outcome.reason}`,
    `- **الوقت:** ${new Date(collectedAt).toLocaleString('ar-EG')}`,
    '',
    '## الأدلة المختصرة (Evidence Lines)',
    ...lines.map((line, i) => `${i + 1}. ${line}`),
  ].join('\n');

  const result: DiagResult = {
    runId: ctx.runId,
    testId,
    fixRef: 'Task10',
    verdict: outcome.verdict,
    reason: outcome.reason,
    startedAt: ctx.state.startedAt,
    collectedAt,
    deviceInfo: { appVersion: APP_VERSION.version },
    expectedVsActual: outcome.expectedVsActual,
    evidenceList: outcome.evidenceList,
    evidenceLines: lines,
    markdownReport,
  };

  saveTask10LatestResult(result);
  return result;
}
