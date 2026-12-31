/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * NOTE (Classification): TS_SPEC_MIRROR
 * This module mirrors the pure decision logic specified for Android Kotlin
 * (CustomAlarmKhushuDecision.kt). It tests the algorithm specification in TypeScript,
 * NOT the live Android Kotlin runtime.
 */

export interface CustomAlarmKhushuInput {
  autoKhushu: boolean;
  soundType: string;
  notifyMode: string;
  measuredDurationMs: number | null; // null or <= 0 indicates failure/unmeasured
  isKhushuAlreadyActive?: boolean;
  isSnooze?: boolean;
}

export interface CustomAlarmKhushuResult {
  shouldScheduleKhushu: boolean;
  isImmediate: boolean;
  delayMs: number;
  isEstimated: boolean;
  logEvent: 'NO_KHUSHU_SCHEDULED' | 'KHUSHU_ALREADY_ACTIVE' | 'KHUSHU_ACTIVATED' | 'KHUSHU_DEFERRED' | 'AUDIO_ERROR';
  reason: string;
}

export type OverlapResolution =
  | 'PROCEED_NORMAL'
  | 'MAINTAIN_PENDING_A'
  | 'PREEMPT_IMMEDIATE_B'
  | 'RESCHEDULE_FOR_B';

export const FALLBACK_ERROR_DELAY_MS = 5000;
/**
 * Experimental heuristic: 4000ms buffer assumed to absorb audio focus acquisition
 * and media pipeline startup latency before Khushu mutes or silences the device.
 */
export const AUDIO_BUFFER_MARGIN_MS = 4000;
export const SAFETY_MARGIN_MS = AUDIO_BUFFER_MARGIN_MS;

export function isSnoozeAlarmKey(prayerKey: string): boolean {
  const clean = (prayerKey || '').trim();
  return clean.startsWith('custom_snooze_') || clean.startsWith('snooze_');
}

export function evaluateCustomAlarmKhushuDecision(input: CustomAlarmKhushuInput): CustomAlarmKhushuResult {
  if (!input.autoKhushu) {
    return {
      shouldScheduleKhushu: false,
      isImmediate: false,
      delayMs: 0,
      isEstimated: false,
      logEvent: 'NO_KHUSHU_SCHEDULED',
      reason: 'auto_khushu_disabled',
    };
  }

  // Item 5: A snoozed alarm must never extend an already-active Khushu session.
  if (input.isSnooze && input.isKhushuAlreadyActive) {
    return {
      shouldScheduleKhushu: false,
      isImmediate: false,
      delayMs: 0,
      isEstimated: false,
      logEvent: 'KHUSHU_ALREADY_ACTIVE',
      reason: 'snooze_does_not_extend_active_khushu',
    };
  }

  const isOverlapExtend = Boolean(input.isKhushuAlreadyActive);

  const cleanSound = (input.soundType || '').toLowerCase().trim();
  const isSilentOrVibrate = cleanSound === 'silent' || cleanSound === 'vibrate';
  const isNotificationOnly = (input.notifyMode || '').toLowerCase().trim() === 'notification';

  if (isSilentOrVibrate || isNotificationOnly) {
    const baseReason = isSilentOrVibrate ? 'silent_or_vibrate_sound' : 'notification_only_mode';
    return {
      shouldScheduleKhushu: true,
      isImmediate: true,
      delayMs: 0,
      isEstimated: false,
      logEvent: 'KHUSHU_ACTIVATED',
      reason: isOverlapExtend ? `extend_active_${baseReason}` : baseReason,
    };
  }

  const duration = input.measuredDurationMs;
  if (duration === null || duration === undefined || duration <= 0) {
    return {
      shouldScheduleKhushu: true,
      isImmediate: false,
      delayMs: FALLBACK_ERROR_DELAY_MS,
      isEstimated: true,
      logEvent: 'AUDIO_ERROR',
      reason: isOverlapExtend
        ? 'extend_active_duration_unmeasured_fallback_5s'
        : 'duration_unmeasured_fallback_5s',
    };
  }

  const delay = duration + AUDIO_BUFFER_MARGIN_MS;
  return {
    shouldScheduleKhushu: true,
    isImmediate: false,
    delayMs: delay,
    isEstimated: true,
    logEvent: 'KHUSHU_DEFERRED',
    reason: isOverlapExtend
      ? 'extend_active_awaiting_sound_completion'
      : 'awaiting_sound_completion',
  };
}

export function resolveAlarmOverlap(
  hasPendingDeferredA: boolean,
  incomingAlarmB: CustomAlarmKhushuInput
): OverlapResolution {
  if (!hasPendingDeferredA) {
    return 'PROCEED_NORMAL';
  }

  if (!incomingAlarmB.autoKhushu || (incomingAlarmB.isSnooze && incomingAlarmB.isKhushuAlreadyActive)) {
    return 'MAINTAIN_PENDING_A';
  }

  const cleanSound = (incomingAlarmB.soundType || '').toLowerCase().trim();
  const isBImmediate =
    cleanSound === 'silent' ||
    cleanSound === 'vibrate' ||
    (incomingAlarmB.notifyMode || '').toLowerCase().trim() === 'notification';

  if (isBImmediate) {
    return 'PREEMPT_IMMEDIATE_B';
  }

  return 'RESCHEDULE_FOR_B';
}
