package com.salahpro.app.ring

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Pure JVM unit tests for [CustomAlarmStopNotificationPolicy] (Task 10).
 */
class CustomAlarmStopNotificationPolicyTest {

    @Test
    fun shouldAttachStopAction_onlyWhenFlagOnAndAudibleRoutedToCoordinatorWithoutLegacyFallback() {
        assertTrue(
            CustomAlarmStopNotificationPolicy.shouldAttachStopAction(
                ringCoordinatorEnabled = true,
                routedToCoordinator = true,
                forceLegacySound = false,
                soundType = "reminder",
                notifyMode = "both"
            )
        )
        assertTrue(
            CustomAlarmStopNotificationPolicy.shouldAttachStopAction(
                ringCoordinatorEnabled = true,
                routedToCoordinator = true,
                forceLegacySound = false,
                soundType = "takbeer",
                notifyMode = "sound"
            )
        )

        // Flag OFF -> identical to legacy behavior (no stop action)
        assertFalse(
            CustomAlarmStopNotificationPolicy.shouldAttachStopAction(
                ringCoordinatorEnabled = false,
                routedToCoordinator = true,
                forceLegacySound = false,
                soundType = "reminder",
                notifyMode = "both"
            )
        )

        // Not routed to coordinator -> no stop action
        assertFalse(
            CustomAlarmStopNotificationPolicy.shouldAttachStopAction(
                ringCoordinatorEnabled = true,
                routedToCoordinator = false,
                forceLegacySound = false,
                soundType = "reminder",
                notifyMode = "both"
            )
        )

        // Legacy sound fallback -> no stop action
        assertFalse(
            CustomAlarmStopNotificationPolicy.shouldAttachStopAction(
                ringCoordinatorEnabled = true,
                routedToCoordinator = true,
                forceLegacySound = true,
                soundType = "reminder",
                notifyMode = "both"
            )
        )

        // Silent / vibrate / notification-only -> no stop action
        assertFalse(
            CustomAlarmStopNotificationPolicy.shouldAttachStopAction(
                ringCoordinatorEnabled = true,
                routedToCoordinator = true,
                forceLegacySound = false,
                soundType = "silent",
                notifyMode = "both"
            )
        )
        assertFalse(
            CustomAlarmStopNotificationPolicy.shouldAttachStopAction(
                ringCoordinatorEnabled = true,
                routedToCoordinator = true,
                forceLegacySound = false,
                soundType = "vibrate",
                notifyMode = "both"
            )
        )
        assertFalse(
            CustomAlarmStopNotificationPolicy.shouldAttachStopAction(
                ringCoordinatorEnabled = true,
                routedToCoordinator = true,
                forceLegacySound = false,
                soundType = "reminder",
                notifyMode = "notification"
            )
        )
        assertFalse(
            CustomAlarmStopNotificationPolicy.shouldAttachStopAction(
                ringCoordinatorEnabled = true,
                routedToCoordinator = true,
                forceLegacySound = false,
                soundType = "reminder",
                notifyMode = "silent"
            )
        )
    }

    @Test
    fun stopActionRequestCode_isUniquePerAlarmKeyAndDisjointFromTapIntentRange() {
        val keyA = "custom_duha_1735689600000"
        val keyB = "custom_adhkar_1735689600000"

        val codeA1 = CustomAlarmStopNotificationPolicy.computeStopActionRequestCode(keyA)
        val codeA2 = CustomAlarmStopNotificationPolicy.computeStopActionRequestCode(keyA)
        val codeB = CustomAlarmStopNotificationPolicy.computeStopActionRequestCode(keyB)

        assertEquals(codeA1, codeA2)
        assertNotEquals(codeA1, codeB)
        assertTrue(codeA1 >= 0x20000000)
        assertTrue(codeB >= 0x20000000)

        val tapReqCodeA = ((keyA.hashCode() and 0x7FFFFFFF) % 10000) + 8000
        assertNotEquals(tapReqCodeA, codeA1)
    }

    @Test
    fun decideStopIntentHandling_validatesFlagAlarmKeyAndNotificationDismissal() {
        val alarmKey = "custom_alarm_1_1735689600000"
        val expectedNotifId = CustomAlarmStopNotificationPolicy.computeNotificationId(alarmKey)

        // Flag ON + valid alarmKey + explicit notifId -> calls coordinator with exact key and dismisses notif
        val activeDecision = CustomAlarmStopNotificationPolicy.decideStopIntentHandling(
            ringCoordinatorEnabled = true,
            alarmKey = " $alarmKey ",
            explicitNotifId = expectedNotifId
        )
        assertTrue(activeDecision.shouldCallCoordinator)
        assertEquals(alarmKey, activeDecision.targetAlarmId)
        assertEquals(expectedNotifId, activeDecision.dismissNotifId)
        assertEquals(CustomAlarmStopNotificationPolicy.REASON_USER_STOP_NOTIFICATION, activeDecision.diagReason)

        // Flag ON + missing explicitNotifId (-1) -> derives notification ID from alarmKey
        val derivedNotifDecision = CustomAlarmStopNotificationPolicy.decideStopIntentHandling(
            ringCoordinatorEnabled = true,
            alarmKey = alarmKey,
            explicitNotifId = -1
        )
        assertTrue(derivedNotifDecision.shouldCallCoordinator)
        assertEquals(expectedNotifId, derivedNotifDecision.dismissNotifId)

        // Flag OFF -> does not invoke coordinator, safely dismisses notification if ID provided
        val flagOffDecision = CustomAlarmStopNotificationPolicy.decideStopIntentHandling(
            ringCoordinatorEnabled = false,
            alarmKey = alarmKey,
            explicitNotifId = expectedNotifId
        )
        assertFalse(flagOffDecision.shouldCallCoordinator)
        assertEquals(expectedNotifId, flagOffDecision.dismissNotifId)
        assertEquals(CustomAlarmStopNotificationPolicy.REASON_USER_STOP_NOTIFICATION, flagOffDecision.diagReason)

        // Empty alarmKey -> does not invoke coordinator, no crash
        val emptyKeyDecision = CustomAlarmStopNotificationPolicy.decideStopIntentHandling(
            ringCoordinatorEnabled = true,
            alarmKey = "   ",
            explicitNotifId = -1
        )
        assertFalse(emptyKeyDecision.shouldCallCoordinator)
        assertEquals("", emptyKeyDecision.targetAlarmId)
        assertNull(emptyKeyDecision.dismissNotifId)
    }
}
