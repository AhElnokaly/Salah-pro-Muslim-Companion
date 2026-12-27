package com.salahpro.app.plugins

/**
 * Pure decision logic for custom alarm Khushu activation and timing.
 * Free of Android Context dependencies for direct JVM testing and Kotlin static verification.
 *
 * NOTE (Architecture):
 * Unified audio player interface is deferred to Task 10 (RingCoordinator).
 * R12a handles decision logic for the notification-channel estimated delay path without competing players.
 */
object CustomAlarmKhushuDecision {

    data class DecisionInput(
        val autoKhushu: Boolean,
        val soundType: String,
        val notifyMode: String,
        val measuredDurationMs: Long?, // null or <= 0 indicates failure/unmeasured
        val isKhushuAlreadyActive: Boolean = false,
        val alarmManagerExactAllowed: Boolean = true,
        val isSnooze: Boolean = false
    )

    data class DecisionResult(
        val shouldScheduleKhushu: Boolean,
        val isImmediate: Boolean,
        val delayMs: Long,
        val isEstimated: Boolean,
        val logEvent: String,
        val reason: String
    )

    const val FALLBACK_ERROR_DELAY_MS = 5000L
    /**
     * Experimental heuristic: 4000ms buffer assumed to absorb audio focus acquisition
     * and media pipeline startup latency before Khushu mutes or silences the device.
     */
    const val AUDIO_BUFFER_MARGIN_MS = 4000L
    const val SAFETY_MARGIN_MS = AUDIO_BUFFER_MARGIN_MS // backward compatibility alias

    fun isSnoozeAlarmKey(prayerKey: String): Boolean {
        val clean = prayerKey.trim()
        return clean.startsWith("custom_snooze_") || clean.startsWith("snooze_")
    }

    fun evaluate(input: DecisionInput): DecisionResult {
        if (!input.autoKhushu) {
            return DecisionResult(
                shouldScheduleKhushu = false,
                isImmediate = false,
                delayMs = 0L,
                isEstimated = false,
                logEvent = "NO_KHUSHU_SCHEDULED",
                reason = "auto_khushu_disabled"
            )
        }

        // Item 5: A snoozed alarm must never extend an already-active Khushu session.
        if (input.isSnooze && input.isKhushuAlreadyActive) {
            return DecisionResult(
                shouldScheduleKhushu = false,
                isImmediate = false,
                delayMs = 0L,
                isEstimated = false,
                logEvent = "KHUSHU_ALREADY_ACTIVE",
                reason = "snooze_does_not_extend_active_khushu"
            )
        }

        val isOverlapExtend = input.isKhushuAlreadyActive

        val cleanSound = input.soundType.lowercase().trim()
        val isSilentOrVibrate = cleanSound == "silent" || cleanSound == "vibrate"
        val isNotificationOnly = input.notifyMode.lowercase().trim() == "notification"

        if (isSilentOrVibrate || isNotificationOnly) {
            val baseReason = if (isSilentOrVibrate) "silent_or_vibrate_sound" else "notification_only_mode"
            return DecisionResult(
                shouldScheduleKhushu = true,
                isImmediate = true,
                delayMs = 0L,
                isEstimated = false,
                logEvent = "KHUSHU_ACTIVATED",
                reason = if (isOverlapExtend) "extend_active_$baseReason" else baseReason
            )
        }

        // Audible sound path
        val duration = input.measuredDurationMs
        if (duration == null || duration <= 0L) {
            return DecisionResult(
                shouldScheduleKhushu = true,
                isImmediate = false,
                delayMs = FALLBACK_ERROR_DELAY_MS,
                isEstimated = true,
                logEvent = "AUDIO_ERROR",
                reason = if (isOverlapExtend) "extend_active_duration_unmeasured_fallback_5s" else "duration_unmeasured_fallback_5s"
            )
        }

        val delay = duration + AUDIO_BUFFER_MARGIN_MS
        return DecisionResult(
            shouldScheduleKhushu = true,
            isImmediate = false,
            delayMs = delay,
            isEstimated = true,
            logEvent = "KHUSHU_DEFERRED",
            reason = if (isOverlapExtend) "extend_active_awaiting_sound_completion" else "awaiting_sound_completion"
        )
    }

    /**
     * Resolves preemption when a new custom alarm (B) arrives while a previous alarm (A) has a pending deferred Khushu.
     */
    fun resolveOverlap(
        hasPendingDeferredA: Boolean,
        incomingAlarmB: DecisionInput
    ): OverlapResolution {
        if (!hasPendingDeferredA) {
            return OverlapResolution.PROCEED_NORMAL
        }

        if (!incomingAlarmB.autoKhushu || (incomingAlarmB.isSnooze && incomingAlarmB.isKhushuAlreadyActive)) {
            // Incoming alarm B does not touch Khushu (or is a snooze during an active session); maintain Alarm A's deferred Khushu
            return OverlapResolution.MAINTAIN_PENDING_A
        }

        val cleanSound = incomingAlarmB.soundType.lowercase().trim()
        val isBImmediate = cleanSound == "silent" || cleanSound == "vibrate" || incomingAlarmB.notifyMode.lowercase().trim() == "notification"

        return if (isBImmediate) {
            // Alarm B is immediate: cancel A's pending delay and activate immediately
            OverlapResolution.PREEMPT_IMMEDIATE_B
        } else {
            // Alarm B has its own audio: reschedule deferred delay for Alarm B
            OverlapResolution.RESCHEDULE_FOR_B
        }
    }

    enum class OverlapResolution {
        PROCEED_NORMAL,
        MAINTAIN_PENDING_A,
        PREEMPT_IMMEDIATE_B,
        RESCHEDULE_FOR_B
    }
}
