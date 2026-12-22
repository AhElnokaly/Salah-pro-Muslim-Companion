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

/**
 * Pure decision plan describing which OS calls are needed to restore device audio state.
 */
data class RestoreStepPlan(
    val shouldSetInterruptionFilter: Boolean,
    val shouldSkipFilterNoDnd: Boolean,
    val shouldSetRingerMode: Boolean
)

object KhushuRestoreDecision {
    private const val DEFAULT_RINGER_MODE_NORMAL = 2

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
     * Decide whether interruption filter and ringer mode should be written on restore.
     * Avoids redundant setInterruptionFilter calls when the current filter already matches
     * (e.g. mode=silent sessions), and surfaces missing DND permission when a change is needed.
     */
    fun planRestoreSteps(
        requestedFilter: Int,
        currentFilter: Int,
        hasDndPermission: Boolean,
        supportsInterruptionFilter: Boolean = true
    ): RestoreStepPlan {
        val filterDiffers = supportsInterruptionFilter && currentFilter != requestedFilter
        return RestoreStepPlan(
            shouldSetInterruptionFilter = filterDiffers && hasDndPermission,
            shouldSkipFilterNoDnd = filterDiffers && !hasDndPermission,
            shouldSetRingerMode = true
        )
    }

    /**
     * Decide whether a saved stream volume (ring/notification) should be explicitly restored.
     * Only restores when returning to normal ringer mode, a positive volume was captured,
     * and the stream is currently zeroed or muted.
     */
    fun shouldRestoreStreamVolume(
        requestedRinger: Int,
        savedVolume: Int,
        currentVolume: Int,
        isMuted: Boolean,
        normalRingerMode: Int = DEFAULT_RINGER_MODE_NORMAL
    ): Boolean {
        return requestedRinger == normalRingerMode &&
            savedVolume > 0 &&
            (currentVolume == 0 || isMuted)
    }

    /**
     * Verify actual read-back device state against the requested restore targets.
     * Skips interruption filter mismatch checks when DND permission is unavailable
     * so verify/retry logic doesn't attempt impossible writes.
     */
    fun isRestoreVerified(
        requestedRinger: Int,
        requestedFilter: Int,
        actualRinger: Int,
        actualFilter: Int,
        hasDndPermission: Boolean,
        supportsInterruptionFilter: Boolean = true,
        savedRingVol: Int = -1,
        actualRingVol: Int = -1,
        ringMuted: Boolean = false,
        savedNotifVol: Int = -1,
        actualNotifVol: Int = -1,
        notifMuted: Boolean = false,
        normalRingerMode: Int = DEFAULT_RINGER_MODE_NORMAL
    ): Boolean {
        if (actualRinger != requestedRinger) return false
        if (supportsInterruptionFilter && hasDndPermission && actualFilter != requestedFilter) {
            return false
        }
        if (shouldRestoreStreamVolume(requestedRinger, savedRingVol, actualRingVol, ringMuted, normalRingerMode)) {
            return false
        }
        if (shouldRestoreStreamVolume(requestedRinger, savedNotifVol, actualNotifVol, notifMuted, normalRingerMode)) {
            return false
        }
        return true
    }

    /**
     * Allow a single delayed retry only when the verify alarm matches the latest restore token,
     * no new Khushu session has started, the alarm isn't stale, and verification actually failed.
     */
    fun shouldRetryRestore(
        tokenMatches: Boolean,
        isKhushuActive: Boolean,
        isWithinMaxAge: Boolean,
        isVerified: Boolean
    ): Boolean {
        return tokenMatches && !isKhushuActive && isWithinMaxAge && !isVerified
    }
}
