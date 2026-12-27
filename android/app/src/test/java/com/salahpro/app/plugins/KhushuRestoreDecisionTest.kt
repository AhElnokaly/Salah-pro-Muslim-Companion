package com.salahpro.app.plugins

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class KhushuRestoreDecisionTest {

    @Test
    fun api31Plus_withExactPermission_usesExact() {
        val decision = KhushuRestoreDecision.decideRestoreMethod(sdkInt = 31, canScheduleExact = true)
        assertEquals(RestoreScheduleMethod.EXACT_AND_ALLOW_WHILE_IDLE, decision.method)
        assertTrue(decision.isExact)
    }

    @Test
    fun api31Plus_withoutExactPermission_fallsBackToInexact() {
        val decision = KhushuRestoreDecision.decideRestoreMethod(sdkInt = 34, canScheduleExact = false)
        assertEquals(RestoreScheduleMethod.FALLBACK_INEXACT_ALLOW_WHILE_IDLE, decision.method)
        assertFalse(decision.isExact)
    }

    @Test
    fun api30_usesExactDirectlyWithoutPermissionConstraint() {
        val decision = KhushuRestoreDecision.decideRestoreMethod(sdkInt = 30, canScheduleExact = false)
        assertEquals(RestoreScheduleMethod.EXACT_AND_ALLOW_WHILE_IDLE, decision.method)
        assertTrue(decision.isExact)
    }

    @Test
    fun api24_usesExactDirectly() {
        val decision = KhushuRestoreDecision.decideRestoreMethod(sdkInt = 24, canScheduleExact = false)
        assertEquals(RestoreScheduleMethod.EXACT_AND_ALLOW_WHILE_IDLE, decision.method)
        assertTrue(decision.isExact)
    }

    @Test
    fun t4_decision3_activeDndSkipsRingerMutation() {
        assertTrue(KhushuRestoreDecision.shouldSkipRingerMutationForActiveDnd(KhushuRestoreDecision.INTERRUPTION_FILTER_PRIORITY))
        assertTrue(KhushuRestoreDecision.shouldSkipRingerMutationForActiveDnd(KhushuRestoreDecision.INTERRUPTION_FILTER_NONE))
        assertTrue(KhushuRestoreDecision.shouldSkipRingerMutationForActiveDnd(KhushuRestoreDecision.INTERRUPTION_FILTER_ALARMS))

        assertFalse(KhushuRestoreDecision.shouldSkipRingerMutationForActiveDnd(KhushuRestoreDecision.INTERRUPTION_FILTER_ALL))
        assertFalse(KhushuRestoreDecision.shouldSkipRingerMutationForActiveDnd(KhushuRestoreDecision.INTERRUPTION_FILTER_UNKNOWN))
    }

    @Test
    fun shouldTightenFilterForDnd_neverWeakensNoneOrAlarms() {
        assertTrue(KhushuRestoreDecision.shouldTightenFilterForDnd(KhushuRestoreDecision.INTERRUPTION_FILTER_UNKNOWN))
        assertTrue(KhushuRestoreDecision.shouldTightenFilterForDnd(KhushuRestoreDecision.INTERRUPTION_FILTER_ALL))
        assertTrue(KhushuRestoreDecision.shouldTightenFilterForDnd(KhushuRestoreDecision.INTERRUPTION_FILTER_PRIORITY))

        assertFalse(KhushuRestoreDecision.shouldTightenFilterForDnd(KhushuRestoreDecision.INTERRUPTION_FILTER_NONE))
        assertFalse(KhushuRestoreDecision.shouldTightenFilterForDnd(KhushuRestoreDecision.INTERRUPTION_FILTER_ALARMS))
    }

    @Test
    fun t4_restoreMatch_skipsRingerCheckWhenUntouchedForDnd_butStillVerifiesFilter() {
        // Ringer stayed 0 while saved original was 2, filter returned to PRIORITY(2) -> matched
        assertTrue(
            KhushuRestoreDecision.isRestoreStateMatched(
                requestedRinger = 2,
                requestedFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_PRIORITY,
                actualRinger = 0,
                actualFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_PRIORITY,
                dndAccess = true,
                sdkInt = 34,
                ringerUntouchedForDnd = true
            )
        )

        // Filter still mismatched (ALL(1) instead of PRIORITY(2)) -> NOT matched even when ringer untouched
        assertFalse(
            KhushuRestoreDecision.isRestoreStateMatched(
                requestedRinger = 2,
                requestedFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_PRIORITY,
                actualRinger = 0,
                actualFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                dndAccess = true,
                sdkInt = 34,
                ringerUntouchedForDnd = true
            )
        )

        // Normal (non-DND-untouched) session still fails if ringer mismatches
        assertFalse(
            KhushuRestoreDecision.isRestoreStateMatched(
                requestedRinger = 2,
                requestedFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                actualRinger = 0,
                actualFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                dndAccess = true,
                sdkInt = 34,
                ringerUntouchedForDnd = false
            )
        )
    }

    @Test
    fun item1_manualAndAlarmRetry_allowPendingRestore() {
        assertTrue(KhushuRestoreDecision.shouldAllowPendingRestore("manual", explicitAllowPendingRestore = false))
        assertTrue(KhushuRestoreDecision.shouldAllowPendingRestore("alarm_retry", explicitAllowPendingRestore = false))
        assertTrue(KhushuRestoreDecision.shouldAllowPendingRestore("fallback_notification", explicitAllowPendingRestore = true))
        assertFalse(KhushuRestoreDecision.shouldAllowPendingRestore("alarm", explicitAllowPendingRestore = false))
        assertFalse(KhushuRestoreDecision.shouldAllowPendingRestore("expired_heal", explicitAllowPendingRestore = false))
    }

    @Test
    fun item2_boundedRetryBackoff_stopsAfterMaxRetries() {
        assertEquals(60_000L, KhushuRestoreDecision.decideRetryBackoffMs(0))
        assertEquals(180_000L, KhushuRestoreDecision.decideRetryBackoffMs(1))
        assertEquals(600_000L, KhushuRestoreDecision.decideRetryBackoffMs(2))
        assertEquals(null, KhushuRestoreDecision.decideRetryBackoffMs(3))
        assertEquals(null, KhushuRestoreDecision.decideRetryBackoffMs(99))
        assertEquals(null, KhushuRestoreDecision.decideRetryBackoffMs(-1))
    }

    @Test
    fun item3_bootAction_restoresImmediatelyWhenRescheduleFails() {
        val now = 1_700_000_000_000L
        assertEquals(
            KhushuRestoreDecision.BootKhushuAction.NONE,
            KhushuRestoreDecision.decideBootAction(isActive = false, endAtMs = now + 60_000L, nowMs = now, rescheduleSucceeded = false)
        )
        assertEquals(
            KhushuRestoreDecision.BootKhushuAction.RESTORE_NOW_EXPIRED,
            KhushuRestoreDecision.decideBootAction(isActive = true, endAtMs = now - 1_000L, nowMs = now, rescheduleSucceeded = false)
        )
        assertEquals(
            KhushuRestoreDecision.BootKhushuAction.RESCHEDULED,
            KhushuRestoreDecision.decideBootAction(isActive = true, endAtMs = now + 60_000L, nowMs = now, rescheduleSucceeded = true)
        )
        assertEquals(
            KhushuRestoreDecision.BootKhushuAction.RESTORE_NOW_SCHEDULE_FAILED,
            KhushuRestoreDecision.decideBootAction(isActive = true, endAtMs = now + 60_000L, nowMs = now, rescheduleSucceeded = false)
        )
    }

    @Test
    fun item4_isDndFilterSatisfied_onlyAcceptsAlarmsOrNone() {
        assertTrue(KhushuRestoreDecision.isDndFilterSatisfied(KhushuRestoreDecision.INTERRUPTION_FILTER_ALARMS))
        assertTrue(KhushuRestoreDecision.isDndFilterSatisfied(KhushuRestoreDecision.INTERRUPTION_FILTER_NONE))

        assertFalse(KhushuRestoreDecision.isDndFilterSatisfied(KhushuRestoreDecision.INTERRUPTION_FILTER_PRIORITY))
        assertFalse(KhushuRestoreDecision.isDndFilterSatisfied(KhushuRestoreDecision.INTERRUPTION_FILTER_ALL))
        assertFalse(KhushuRestoreDecision.isDndFilterSatisfied(KhushuRestoreDecision.INTERRUPTION_FILTER_UNKNOWN))
        assertFalse(KhushuRestoreDecision.isDndFilterSatisfied(-1))
    }
}
