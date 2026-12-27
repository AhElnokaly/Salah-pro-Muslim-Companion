package com.salahpro.app.plugins

/**
 * Pure decision logic for scheduling Khushu restore alarms across Android versions.
 * Independent of Android framework classes for deterministic JVM unit testing.
 */
enum class RestoreScheduleMethod {
    EXACT_AND_ALLOW_WHILE_IDLE,
    FALLBACK_INEXACT_ALLOW_WHILE_IDLE
}

data class RestoreScheduleDecision(
    val method: RestoreScheduleMethod,
    val isExact: Boolean
)

object KhushuRestoreDecision {
    /**
     * Determine restore alarm method based on SDK version and exact alarm capability.
     * On Android 12+ (API 31+), if exact alarms cannot be scheduled,
     * falls back safely to inexact wake-up alarm to avoid SecurityException.
     */
    fun decideRestoreMethod(sdkInt: Int, canScheduleExact: Boolean): RestoreScheduleDecision {
        return if (sdkInt >= 31) {
            if (canScheduleExact) {
                RestoreScheduleDecision(
                    method = RestoreScheduleMethod.EXACT_AND_ALLOW_WHILE_IDLE,
                    isExact = true
                )
            } else {
                RestoreScheduleDecision(
                    method = RestoreScheduleMethod.FALLBACK_INEXACT_ALLOW_WHILE_IDLE,
                    isExact = false
                )
            }
        } else {
            RestoreScheduleDecision(
                method = RestoreScheduleMethod.EXACT_AND_ALLOW_WHILE_IDLE,
                isExact = true
            )
        }
    }

    /**
     * Decision #3: Active DND filters (PRIORITY=2, NONE=3, ALARMS=4).
     * When any of these is active at first activation, Khushu must NOT mutate ringerMode
     * on activation, rollback, or restore.
     */
    const val INTERRUPTION_FILTER_UNKNOWN = 0
    const val INTERRUPTION_FILTER_ALL = 1
    const val INTERRUPTION_FILTER_PRIORITY = 2
    const val INTERRUPTION_FILTER_NONE = 3
    const val INTERRUPTION_FILTER_ALARMS = 4

    fun isDndActiveFilter(filter: Int): Boolean {
        return filter == INTERRUPTION_FILTER_PRIORITY ||
            filter == INTERRUPTION_FILTER_NONE ||
            filter == INTERRUPTION_FILTER_ALARMS
    }

    fun shouldSkipRingerMutationForActiveDnd(initialFilter: Int): Boolean {
        return isDndActiveFilter(initialFilter)
    }

    /**
     * Only tighten to INTERRUPTION_FILTER_ALARMS(4) from UNKNOWN(0), ALL(1), or PRIORITY(2).
     * Never weaken NONE(3) to ALARMS(4).
     */
    fun shouldTightenFilterForDnd(currentFilter: Int): Boolean {
        return currentFilter == INTERRUPTION_FILTER_UNKNOWN ||
            currentFilter == INTERRUPTION_FILTER_ALL ||
            currentFilter == INTERRUPTION_FILTER_PRIORITY
    }

    fun isRestoreStateMatched(
        requestedRinger: Int,
        requestedFilter: Int,
        actualRinger: Int,
        actualFilter: Int,
        dndAccess: Boolean,
        sdkInt: Int,
        ringerUntouchedForDnd: Boolean = false
    ): Boolean {
        if (!ringerUntouchedForDnd && actualRinger != requestedRinger) return false
        if (sdkInt >= 23 && dndAccess && actualFilter != requestedFilter) {
            return false
        }
        return true
    }

    /**
     * Item 1 & Item 2 & Problem 2: Manual cancel, bounded alarm retries, and boot pending recovery
     * always retry a pending failed restore.
     */
    fun shouldAllowPendingRestore(source: String, explicitAllowPendingRestore: Boolean): Boolean {
        return explicitAllowPendingRestore ||
            source == "manual" ||
            source == "alarm_retry" ||
            source == "boot_pending"
    }

    /**
     * Problem 1: Resolve which original audio snapshot a new activation must use.
     * When pendingManualRestore=true (a prior restore failed and was never completed),
     * preserve the prior original snapshot and ringerUntouchedForDnd flag instead of
     * overwriting them with the currently muted device state.
     */
    data class SnapshotForActivation(
        val originalRinger: Int,
        val originalFilter: Int,
        val ringerUntouchedForDnd: Boolean,
        val preservedFromPendingRestore: Boolean
    )

    fun resolveSnapshotForActivation(
        hasPendingManualRestore: Boolean,
        savedOriginalRinger: Int,
        savedOriginalFilter: Int,
        savedRingerUntouchedForDnd: Boolean,
        liveRinger: Int,
        liveFilter: Int,
        liveSkipRingerMutation: Boolean
    ): SnapshotForActivation {
        return if (hasPendingManualRestore) {
            SnapshotForActivation(
                originalRinger = savedOriginalRinger,
                originalFilter = savedOriginalFilter,
                ringerUntouchedForDnd = savedRingerUntouchedForDnd,
                preservedFromPendingRestore = true
            )
        } else {
            SnapshotForActivation(
                originalRinger = liveRinger,
                originalFilter = liveFilter,
                ringerUntouchedForDnd = liveSkipRingerMutation,
                preservedFromPendingRestore = false
            )
        }
    }

    /**
     * Item 2: Bounded retry schedule after FGS start failure and failed direct fallback restore.
     * Returns null once max retries have been exhausted.
     */
    private val RESTORE_RETRY_BACKOFF_MS = longArrayOf(60_000L, 180_000L, 600_000L)

    const val MAX_RESTORE_RETRIES = 3

    fun decideRetryBackoffMs(attemptCount: Int): Long? {
        if (attemptCount < 0 || attemptCount >= RESTORE_RETRY_BACKOFF_MS.size) {
            return null
        }
        return RESTORE_RETRY_BACKOFF_MS[attemptCount]
    }

    /**
     * Item 3 & Problem 2: Boot action when Khushu was active OR had a pending manual restore before reboot/update.
     */
    enum class BootKhushuAction {
        NONE,
        RESCHEDULED,
        RESTORE_NOW_EXPIRED,
        RESTORE_NOW_SCHEDULE_FAILED,
        RESTORE_NOW_PENDING_AFTER_BOOT
    }

    fun decideBootAction(
        isActive: Boolean,
        endAtMs: Long,
        nowMs: Long,
        rescheduleSucceeded: Boolean,
        hasPendingManualRestore: Boolean = false
    ): BootKhushuAction {
        if (!isActive) {
            return if (hasPendingManualRestore) {
                BootKhushuAction.RESTORE_NOW_PENDING_AFTER_BOOT
            } else {
                BootKhushuAction.NONE
            }
        }
        if (endAtMs <= nowMs) return BootKhushuAction.RESTORE_NOW_EXPIRED
        return if (rescheduleSucceeded) {
            BootKhushuAction.RESCHEDULED
        } else {
            BootKhushuAction.RESTORE_NOW_SCHEDULE_FAILED
        }
    }

    /**
     * Item 4: DND mode upgrade is verified only when the read-back filter is ALARMS(4) or NONE(3).
     */
    fun isDndFilterSatisfied(actualFilter: Int): Boolean {
        return actualFilter == INTERRUPTION_FILTER_ALARMS ||
            actualFilter == INTERRUPTION_FILTER_NONE
    }
}
