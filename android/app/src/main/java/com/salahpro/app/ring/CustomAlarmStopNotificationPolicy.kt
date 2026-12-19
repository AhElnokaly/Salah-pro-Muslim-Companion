package com.salahpro.app.ring

/**
 * Pure JVM-testable decision and PendingIntent identity policy for the stop action
 * on custom alarm notifications (Task 10).
 * Free of Android Context/Framework dependencies.
 */
object CustomAlarmStopNotificationPolicy {

    const val REASON_USER_STOP_NOTIFICATION = "user_stop_notification"

    private const val NOTIF_ID_OFFSET = 7000
    private const val NOTIF_ID_MOD = 10000
    private const val STOP_REQ_CODE_BASE = 0x20000000
    private const val STOP_REQ_CODE_MASK = 0x3FFFFFFF

    data class StopIntentDecision(
        val shouldCallCoordinator: Boolean,
        val targetAlarmId: String,
        val dismissNotifId: Int?,
        val diagReason: String
    )

    fun isSilentOrNotificationOnly(soundType: String, notifyMode: String): Boolean {
        val cleanSound = soundType.lowercase().trim().replace("-", "_")
        val cleanNotify = notifyMode.lowercase().trim()
        return cleanSound == "silent" ||
            cleanSound == "vibrate" ||
            cleanNotify == "notification" ||
            cleanNotify == "silent"
    }

    /**
     * Attaches the "إيقاف" action only when the coordinator feature flag is ON
     * and an audible custom alarm was routed to [RingCoordinator] without legacy fallback.
     */
    fun shouldAttachStopAction(
        ringCoordinatorEnabled: Boolean,
        routedToCoordinator: Boolean,
        forceLegacySound: Boolean,
        soundType: String,
        notifyMode: String
    ): Boolean {
        if (!ringCoordinatorEnabled) return false
        if (!routedToCoordinator) return false
        if (forceLegacySound) return false
        if (isSilentOrNotificationOnly(soundType, notifyMode)) return false
        return true
    }

    fun computeNotificationId(alarmKey: String): Int {
        return (alarmKey.hashCode() and 0x7FFFFFFF) % NOTIF_ID_MOD + NOTIF_ID_OFFSET
    }

    /**
     * Deterministic positive requestCode per [alarmKey], disjoint from launch PendingIntent
     * codes (8000..17999) and low static IDs (0, 1) so concurrent custom alarms never share
     * or overwrite each other's stop PendingIntent.
     */
    fun computeStopActionRequestCode(alarmKey: String): Int {
        return STOP_REQ_CODE_BASE + (alarmKey.hashCode() and STOP_REQ_CODE_MASK)
    }

    fun decideStopIntentHandling(
        ringCoordinatorEnabled: Boolean,
        alarmKey: String,
        explicitNotifId: Int
    ): StopIntentDecision {
        val cleanKey = alarmKey.trim()
        val dismissNotifId = when {
            explicitNotifId >= 0 -> explicitNotifId
            cleanKey.isNotEmpty() -> computeNotificationId(cleanKey)
            else -> null
        }
        return StopIntentDecision(
            shouldCallCoordinator = ringCoordinatorEnabled && cleanKey.isNotEmpty(),
            targetAlarmId = cleanKey,
            dismissNotifId = dismissNotifId,
            diagReason = REASON_USER_STOP_NOTIFICATION
        )
    }
}
