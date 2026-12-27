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
}
