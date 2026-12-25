/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { PrayerName, PrayerStatus } from '../../types';
import { logPrayerStatus } from './logPrayerStatus';
import type { PrayerStatusLogState } from './types';

export interface WidgetPrayerSyncEvent {
  eventId?: string;
  dateKey: string;
  prayerKey: string;
  status: string;
  timestamp: number;
}

export interface ReconcileWidgetPrayerEventsOptions {
  todayStr: string;
  gender?: 'male' | 'female';
  hijriOffset?: number;
  appliedEventIds?: Iterable<string>;
}

export interface ReconcileWidgetPrayerEventsResult {
  nextState: PrayerStatusLogState;
  changed: boolean;
  prayerLogsChanged: boolean;
  pendingQadaChanged: boolean;
  ackIds: string[];
  nextAppliedEventIds: string[];
}

const VALID_OBLIGATORY_MAP: Record<string, PrayerName> = {
  fajr: 'Fajr',
  dhuhr: 'Dhuhr',
  jumuah: 'Dhuhr',
  asr: 'Asr',
  maghrib: 'Maghrib',
  isha: 'Isha',
};

const PROTECTED_FROM_WIDGET_MARK = new Set<PrayerStatus>(['B', 'D', 'E']);
const MAX_APPLIED_EVENT_IDS = 200;

/**
 * Computes a deterministic key matching Kotlin's WidgetRenderHelper.eventIdForPendingItem
 * so legacy queued events without an eventId can still be deduplicated and acknowledged.
 */
export function resolveWidgetEventId(ev: WidgetPrayerSyncEvent): string {
  const explicit = typeof ev.eventId === 'string' ? ev.eventId.trim() : '';
  if (explicit) return explicit;
  return `legacy:${ev.dateKey}:${ev.prayerKey}:${ev.status}:${ev.timestamp}`;
}

export function reconcileWidgetPrayerEvents(
  currentState: PrayerStatusLogState,
  events: WidgetPrayerSyncEvent[],
  options: ReconcileWidgetPrayerEventsOptions
): ReconcileWidgetPrayerEventsResult {
  const appliedList: string[] = Array.from(options.appliedEventIds || []);
  const appliedSet = new Set<string>(appliedList);

  if (!events || events.length === 0) {
    return {
      nextState: currentState,
      changed: false,
      prayerLogsChanged: false,
      pendingQadaChanged: false,
      ackIds: [],
      nextAppliedEventIds: appliedList,
    };
  }

  // Sort strictly by timestamp ascending while preserving original order for equal timestamps
  const ordered = events
    .map((event, index) => ({ event, index }))
    .sort((a, b) => {
      const ta = Number.isFinite(a.event.timestamp) ? a.event.timestamp : 0;
      const tb = Number.isFinite(b.event.timestamp) ? b.event.timestamp : 0;
      return ta !== tb ? ta - tb : a.index - b.index;
    });

  let workingState: PrayerStatusLogState = currentState;
  let prayerLogsChanged = false;
  let pendingQadaChanged = false;
  const ackIds: string[] = [];

  const markProcessed = (id: string) => {
    if (!ackIds.includes(id)) {
      ackIds.push(id);
    }
    if (!appliedSet.has(id)) {
      appliedSet.add(id);
      appliedList.push(id);
    }
  };

  for (const { event } of ordered) {
    const id = resolveWidgetEventId(event);

    // Idempotent duplicate check: applying the same event twice changes nothing
    if (appliedSet.has(id)) {
      if (!ackIds.includes(id)) ackIds.push(id);
      continue;
    }

    const prayer = VALID_OBLIGATORY_MAP[(event.prayerKey || '').toLowerCase()];
    if (!prayer || !event.dateKey) {
      markProcessed(id);
      continue;
    }

    const isMark = event.status === 'A';
    const isUnmark = event.status === 'not_yet';
    if (!isMark && !isUnmark) {
      markProcessed(id);
      continue;
    }

    const existingLog = workingState.prayerLogs[event.dateKey]?.[prayer];
    const existingStatus: PrayerStatus = existingLog?.status ?? 'not_yet';
    const existingTimestamp = typeof existingLog?.timestamp === 'number' ? existingLog.timestamp : undefined;
    const eventTimestamp = Number.isFinite(event.timestamp) ? event.timestamp : 0;

    if (isMark) {
      // Rule: A widget "mark" must never downgrade an existing B/D/E status.
      if (PROTECTED_FROM_WIDGET_MARK.has(existingStatus)) {
        markProcessed(id);
        continue;
      }
      // If already marked A/done, keep existing log intact unless an orphaned qada entry needs clearing.
      const hasOrphanedQada = workingState.pendingQadaPrayers.some(
        (q) => q.date === event.dateKey && q.prayerName === prayer
      );
      if ((existingStatus === 'A' || existingStatus === 'done') && !hasOrphanedQada) {
        markProcessed(id);
        continue;
      }
    } else if (isUnmark) {
      // Rule: An "unmark" must not erase a status that was set later in the app.
      if (existingTimestamp !== undefined && existingTimestamp > eventTimestamp) {
        markProcessed(id);
        continue;
      }
      // Already unmarked — no-op.
      if (existingStatus === 'not_yet') {
        markProcessed(id);
        continue;
      }
    }

    const res = logPrayerStatus(workingState, event.dateKey, {
      prayer,
      status: isMark ? 'A' : 'not_yet',
      gender: options.gender,
      hijriOffset: options.hijriOffset,
      todayStr: options.todayStr,
      timestamp: eventTimestamp,
    });

    if (res.ok) {
      if (res.state.prayerLogs !== workingState.prayerLogs) {
        prayerLogsChanged = true;
      }
      if (res.state.pendingQadaPrayers !== workingState.pendingQadaPrayers) {
        pendingQadaChanged = true;
      }
      workingState = res.state;
      markProcessed(id);
    } else if (res.reason === 'invalid_date') {
      // Drop malformed date entries so they do not clog the pending queue forever.
      markProcessed(id);
    }
    // Note: if rejected with 'future_date' (e.g. temporary clock skew), leave unacked to retry later.
  }

  const trimmedAppliedIds =
    appliedList.length > MAX_APPLIED_EVENT_IDS
      ? appliedList.slice(appliedList.length - MAX_APPLIED_EVENT_IDS)
      : appliedList;

  return {
    nextState: workingState,
    changed: prayerLogsChanged || pendingQadaChanged,
    prayerLogsChanged,
    pendingQadaChanged,
    ackIds,
    nextAppliedEventIds: trimmedAppliedIds,
  };
}

export interface SyncAndAckDeps extends ReconcileWidgetPrayerEventsOptions {
  savePrayerLogs: (logs: PrayerStatusLogState['prayerLogs']) => Promise<boolean>;
  saveQadaLedger: (ledger: PrayerStatusLogState['pendingQadaPrayers']) => Promise<boolean>;
  saveAppliedEventIds: (ids: string[]) => void;
  ackWidgetPrayerLogs: (eventIds: string[]) => Promise<unknown>;
}

export interface SyncAndAckResult {
  reconciled: ReconcileWidgetPrayerEventsResult;
  saveConfirmed: boolean;
  acked: boolean;
}

export async function syncAndAckWidgetPrayerEvents(
  currentState: PrayerStatusLogState,
  events: WidgetPrayerSyncEvent[],
  deps: SyncAndAckDeps
): Promise<SyncAndAckResult> {
  const reconciled = reconcileWidgetPrayerEvents(currentState, events, {
    todayStr: deps.todayStr,
    gender: deps.gender,
    hijriOffset: deps.hijriOffset,
    appliedEventIds: deps.appliedEventIds,
  });

  let saveConfirmed = true;
  if (reconciled.prayerLogsChanged) {
    saveConfirmed = await deps.savePrayerLogs(reconciled.nextState.prayerLogs);
  }
  if (saveConfirmed && reconciled.pendingQadaChanged) {
    saveConfirmed = await deps.saveQadaLedger(reconciled.nextState.pendingQadaPrayers);
  }

  let acked = false;
  if (saveConfirmed) {
    deps.saveAppliedEventIds(reconciled.nextAppliedEventIds);
    if (reconciled.ackIds.length > 0) {
      await deps.ackWidgetPrayerLogs(reconciled.ackIds);
      acked = true;
    }
  }

  return { reconciled, saveConfirmed, acked };
}
