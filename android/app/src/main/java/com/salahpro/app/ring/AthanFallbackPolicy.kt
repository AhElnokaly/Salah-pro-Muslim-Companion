package com.salahpro.app.ring

/**
 * Pure JVM-testable fallback policy for Athan pre-start failures (Task 10, Commit 4a-4).
 * Decides whether a failed RingCoordinator/RingPlaybackService Athan attempt should fall back
 * to legacy AthanForegroundService without risking double-ringing.
 */
object AthanFallbackPolicy {

    fun shouldFallbackToLegacy(
        alarmType: String,
        playbackStarted: Boolean,
        alreadyFallenBack: Boolean,
        isSilentOrNotificationOnly: Boolean = false
    ): Boolean {
        if (playbackStarted || alreadyFallenBack || isSilentOrNotificationOnly) return false
        return when (RingPriority.fromAlarmType(alarmType)) {
            RingPriority.ATHAN, RingPriority.CUSTOM_ALARM -> true
            else -> false
        }
    }

    fun tryClaimFallback(
        request: RingRequest,
        playbackStarted: Boolean,
        attemptedRequestIds: MutableSet<String>
    ): Boolean {
        val reqId = request.requestId.trim()
        if (reqId.isEmpty()) return false
        val isSilent = RingQueuePolicy.isSilentOrNotificationOnly(request)
        val alreadyAttempted = reqId in attemptedRequestIds
        if (!shouldFallbackToLegacy(request.alarmType, playbackStarted, alreadyAttempted, isSilent)) {
            return false
        }
        attemptedRequestIds.add(reqId)
        return true
    }

    fun formatFallbackToLegacyDetails(
        requestId: String,
        triggerId: String,
        reason: String
    ): String {
        return buildString {
            append("requestId=").append(RingDiagLogFormatter.sanitizeKvValue(requestId))
            append(", triggerId=").append(RingDiagLogFormatter.sanitizeKvValue(triggerId))
            append(", reason=").append(RingDiagLogFormatter.sanitizeKvValue(reason))
        }
    }

    fun formatFallbackFailedDetails(
        requestId: String,
        triggerId: String,
        reason: String,
        error: Throwable
    ): String {
        val errorDesc = "${error.javaClass.simpleName}: ${error.message ?: "unknown"}"
        return buildString {
            append("requestId=").append(RingDiagLogFormatter.sanitizeKvValue(requestId))
            append(", triggerId=").append(RingDiagLogFormatter.sanitizeKvValue(triggerId))
            append(", reason=").append(RingDiagLogFormatter.sanitizeKvValue(reason))
            append(", error=").append(RingDiagLogFormatter.sanitizeKvValue(errorDesc))
        }
    }
}
