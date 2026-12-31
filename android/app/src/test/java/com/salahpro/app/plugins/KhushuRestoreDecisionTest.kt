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

    @Test
    fun problem1_resolveSnapshotForActivation_preservesSavedSnapshotWhenPendingRestore() {
        val preserved = KhushuRestoreDecision.resolveSnapshotForActivation(
            hasPendingManualRestore = true,
            savedOriginalRinger = 2,
            savedOriginalFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
            savedRingerUntouchedForDnd = false,
            liveRinger = 0,
            liveFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALARMS,
            liveSkipRingerMutation = true
        )
        assertEquals(2, preserved.originalRinger)
        assertEquals(KhushuRestoreDecision.INTERRUPTION_FILTER_ALL, preserved.originalFilter)
        assertFalse(preserved.ringerUntouchedForDnd)
        assertTrue(preserved.preservedFromPendingRestore)

        val preservedUntouchedFlag = KhushuRestoreDecision.resolveSnapshotForActivation(
            hasPendingManualRestore = true,
            savedOriginalRinger = 2,
            savedOriginalFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_PRIORITY,
            savedRingerUntouchedForDnd = true,
            liveRinger = 0,
            liveFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
            liveSkipRingerMutation = false
        )
        assertEquals(2, preservedUntouchedFlag.originalRinger)
        assertEquals(KhushuRestoreDecision.INTERRUPTION_FILTER_PRIORITY, preservedUntouchedFlag.originalFilter)
        assertTrue(preservedUntouchedFlag.ringerUntouchedForDnd)
        assertTrue(preservedUntouchedFlag.preservedFromPendingRestore)

        val fresh = KhushuRestoreDecision.resolveSnapshotForActivation(
            hasPendingManualRestore = false,
            savedOriginalRinger = 2,
            savedOriginalFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
            savedRingerUntouchedForDnd = false,
            liveRinger = 1,
            liveFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_PRIORITY,
            liveSkipRingerMutation = true
        )
        assertEquals(1, fresh.originalRinger)
        assertEquals(KhushuRestoreDecision.INTERRUPTION_FILTER_PRIORITY, fresh.originalFilter)
        assertTrue(fresh.ringerUntouchedForDnd)
        assertFalse(fresh.preservedFromPendingRestore)
    }

    @Test
    fun problem2_bootActionAndAllowPending_recoverPendingRestoreAfterReboot() {
        val now = 1_700_000_000_000L
        assertEquals(
            KhushuRestoreDecision.BootKhushuAction.RESTORE_NOW_PENDING_AFTER_BOOT,
            KhushuRestoreDecision.decideBootAction(
                isActive = false,
                endAtMs = 0L,
                nowMs = now,
                rescheduleSucceeded = false,
                hasPendingManualRestore = true
            )
        )
        assertEquals(
            KhushuRestoreDecision.BootKhushuAction.NONE,
            KhushuRestoreDecision.decideBootAction(
                isActive = false,
                endAtMs = 0L,
                nowMs = now,
                rescheduleSucceeded = false,
                hasPendingManualRestore = false
            )
        )
        assertTrue(KhushuRestoreDecision.shouldAllowPendingRestore("boot_pending", explicitAllowPendingRestore = false))
    }

    @Test
    fun dndExitSettle_waitsOnlyWhenExitingActiveDndAndRingerWasTouched() {
        assertTrue(
            KhushuRestoreDecision.shouldWaitForDndExitSettle(
                currentFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALARMS,
                targetFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                ringerUntouchedForDnd = false
            )
        )
        assertTrue(
            KhushuRestoreDecision.shouldWaitForDndExitSettle(
                currentFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_PRIORITY,
                targetFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                ringerUntouchedForDnd = false
            )
        )
        // User-set DND (ringerUntouched=true) never mutates ringer, so no settle wait is needed
        assertFalse(
            KhushuRestoreDecision.shouldWaitForDndExitSettle(
                currentFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALARMS,
                targetFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                ringerUntouchedForDnd = true
            )
        )
        // Silent-only mode (ALL -> ALL) does not exit DND
        assertFalse(
            KhushuRestoreDecision.shouldWaitForDndExitSettle(
                currentFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                targetFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                ringerUntouchedForDnd = false
            )
        )
        // Restoring back into active DND (ALARMS -> PRIORITY) is not exiting DND
        assertFalse(
            KhushuRestoreDecision.shouldWaitForDndExitSettle(
                currentFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALARMS,
                targetFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_PRIORITY,
                ringerUntouchedForDnd = false
            )
        )
    }

    @Test
    fun firstWriteFails_thenRetrySucceeds_usesSingleBoundedRetryIncludingAlarm() {
        // Attempt 0 (source="alarm") fails read-back -> retry MUST be scheduled
        assertTrue(KhushuRestoreDecision.shouldScheduleRestoreRetry("alarm", verified = false, reason = "readback_mismatch"))
        assertEquals(60_000L, KhushuRestoreDecision.decideRetryBackoffMs(attemptCount = 0))
        assertTrue(KhushuRestoreDecision.shouldKeepFallbackNotification(verified = false))

        // Attempt 1 (source="alarm_retry") arrives with phone still SILENT(0), ALL(1) -> guard allows EXECUTE
        val guard = KhushuRestoreDecision.decideRestoreRetryGuard(
            source = "alarm_retry",
            isActiveNow = false,
            hasPendingManualRestore = true,
            requestedRinger = 2,
            requestedFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
            liveRinger = 0,
            liveFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
            lastAttemptRinger = 0,
            lastAttemptFilterVerified = true,
            dndAccess = true,
            sdkInt = 34,
            ringerUntouchedForDnd = false
        )
        assertEquals(KhushuRestoreDecision.RestoreRetryAction.EXECUTE, guard)

        // Retry write succeeds -> no further retry, fallback notification cleared
        assertFalse(KhushuRestoreDecision.shouldScheduleRestoreRetry("alarm_retry", verified = true))
        assertFalse(KhushuRestoreDecision.shouldKeepFallbackNotification(verified = true))
    }

    @Test
    fun allRetryAttemptsFail_stopsAfterMaxRetriesAndKeepsFallbackNotification() {
        val scheduledBackoffs = mutableListOf<Long>()
        var retryCount = 0
        while (true) {
            val shouldSchedule = KhushuRestoreDecision.shouldScheduleRestoreRetry(
                source = if (retryCount == 0) "alarm" else "alarm_retry",
                verified = false,
                reason = "readback_mismatch"
            )
            assertTrue(shouldSchedule)
            val backoff = KhushuRestoreDecision.decideRetryBackoffMs(retryCount) ?: break
            scheduledBackoffs.add(backoff)
            retryCount++
        }

        assertEquals(listOf(60_000L, 180_000L, 600_000L), scheduledBackoffs)
        assertEquals(KhushuRestoreDecision.MAX_RESTORE_RETRIES, retryCount)
        assertEquals(null, KhushuRestoreDecision.decideRetryBackoffMs(retryCount))
        // After final failed attempt, manual restore fallback notification must remain visible
        assertTrue(KhushuRestoreDecision.shouldKeepFallbackNotification(verified = false))
    }

    @Test
    fun newActivationDuringRetry_abortsRetryWithoutOverridingOrRescheduling() {
        val action = KhushuRestoreDecision.decideRestoreRetryGuard(
            source = "alarm_retry",
            isActiveNow = true,
            hasPendingManualRestore = false,
            requestedRinger = 2,
            requestedFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
            liveRinger = 0,
            liveFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALARMS,
            lastAttemptRinger = 0,
            lastAttemptFilterVerified = true,
            dndAccess = true,
            sdkInt = 34,
            ringerUntouchedForDnd = false
        )
        assertEquals(KhushuRestoreDecision.RestoreRetryAction.SKIP_NEW_SESSION_ACTIVE, action)
        assertFalse(
            KhushuRestoreDecision.shouldScheduleRestoreRetry(
                source = "alarm_retry",
                verified = false,
                reason = "retry_aborted_new_session"
            )
        )
        assertFalse(KhushuRestoreDecision.shouldKeepFallbackNotification(verified = false, retryAction = action))
    }

    @Test
    fun userSetDnd_isNeverOverriddenByRetry() {
        // Case A: User had DND active at first activation (ringerUntouchedForDnd=true)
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
        assertFalse(
            KhushuRestoreDecision.shouldWaitForDndExitSettle(
                currentFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_PRIORITY,
                targetFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                ringerUntouchedForDnd = true
            )
        )

        // Case B: Prior restore exited DND (filterVerified=true), then user turned DND ON before retry
        val action = KhushuRestoreDecision.decideRestoreRetryGuard(
            source = "alarm_retry",
            isActiveNow = false,
            hasPendingManualRestore = true,
            requestedRinger = 2,
            requestedFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
            liveRinger = 0,
            liveFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_PRIORITY,
            lastAttemptRinger = 0,
            lastAttemptFilterVerified = true,
            dndAccess = true,
            sdkInt = 34,
            ringerUntouchedForDnd = false
        )
        assertEquals(KhushuRestoreDecision.RestoreRetryAction.SKIP_USER_SET_DND, action)
        assertFalse(
            KhushuRestoreDecision.shouldScheduleRestoreRetry(
                source = "alarm_retry",
                verified = false,
                reason = "retry_aborted_user_set_dnd"
            )
        )
    }

    @Test
    fun manualRingerChangeBeforeRetry_abortsRetryInsteadOfOverwriting() {
        // Last failed attempt left SILENT(0); user moved to VIBRATE(1) before retry
        val changedToVibrate = KhushuRestoreDecision.decideRestoreRetryGuard(
            source = "alarm_retry",
            isActiveNow = false,
            hasPendingManualRestore = true,
            requestedRinger = 2,
            requestedFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
            liveRinger = 1,
            liveFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
            lastAttemptRinger = 0,
            lastAttemptFilterVerified = true,
            dndAccess = true,
            sdkInt = 34,
            ringerUntouchedForDnd = false
        )
        assertEquals(KhushuRestoreDecision.RestoreRetryAction.SKIP_USER_CHANGED_RINGER, changedToVibrate)
        assertFalse(
            KhushuRestoreDecision.shouldScheduleRestoreRetry(
                source = "alarm_retry",
                verified = false,
                reason = "retry_aborted_user_changed_ringer"
            )
        )

        // User already moved back to NORMAL(2) and ALL(1) -> already matched, no write needed
        val alreadyNormal = KhushuRestoreDecision.decideRestoreRetryGuard(
            source = "alarm_retry",
            isActiveNow = false,
            hasPendingManualRestore = true,
            requestedRinger = 2,
            requestedFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
            liveRinger = 2,
            liveFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
            lastAttemptRinger = 0,
            lastAttemptFilterVerified = true,
            dndAccess = true,
            sdkInt = 34,
            ringerUntouchedForDnd = false
        )
        assertEquals(KhushuRestoreDecision.RestoreRetryAction.SKIP_ALREADY_MATCHED, alreadyNormal)
        assertFalse(
            KhushuRestoreDecision.shouldScheduleRestoreRetry(
                source = "alarm_retry",
                verified = false,
                reason = "retry_already_matched"
            )
        )
    }

    @Test
    fun itemA_safetyRetryPreventsDoubleSchedulingAndRespectsMaxRetries() {
        // When safety retry was already armed before exiting DND, unverified post-settle restore must NOT schedule again
        assertFalse(
            KhushuRestoreDecision.shouldSchedulePostSettleRetry(
                source = "alarm",
                verified = false,
                reason = "readback_mismatch",
                safetyRetryAlreadyScheduled = true
            )
        )
        assertFalse(
            KhushuRestoreDecision.shouldSchedulePostSettleRetry(
                source = "boot_expired",
                verified = false,
                reason = "service_exception",
                safetyRetryAlreadyScheduled = true
            )
        )

        // When no safety retry was armed (e.g. non-settle path or schedule failed before exit), normal policy applies
        assertTrue(
            KhushuRestoreDecision.shouldSchedulePostSettleRetry(
                source = "alarm",
                verified = false,
                reason = "readback_mismatch",
                safetyRetryAlreadyScheduled = false
            )
        )
        assertFalse(
            KhushuRestoreDecision.shouldSchedulePostSettleRetry(
                source = "alarm",
                verified = true,
                reason = null,
                safetyRetryAlreadyScheduled = false
            )
        )

        // Existing retry limit remains MAX_RESTORE_RETRIES = 3
        assertEquals(60_000L, KhushuRestoreDecision.decideRetryBackoffMs(0))
        assertEquals(180_000L, KhushuRestoreDecision.decideRetryBackoffMs(1))
        assertEquals(600_000L, KhushuRestoreDecision.decideRetryBackoffMs(2))
        assertEquals(null, KhushuRestoreDecision.decideRetryBackoffMs(KhushuRestoreDecision.MAX_RESTORE_RETRIES))
    }

    @Test
    fun itemB_isPostExitFilterExited_onlyTrueWhenExitActuallyObserved() {
        assertTrue(
            KhushuRestoreDecision.isPostExitFilterExited(
                sdkInt = 34,
                dndAccess = true,
                requestedFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                postExitFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL
            )
        )
        // Async exit still active DND right after setInterruptionFilter()
        assertFalse(
            KhushuRestoreDecision.isPostExitFilterExited(
                sdkInt = 34,
                dndAccess = true,
                requestedFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                postExitFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALARMS
            )
        )
        assertFalse(
            KhushuRestoreDecision.isPostExitFilterExited(
                sdkInt = 34,
                dndAccess = true,
                requestedFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                postExitFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_PRIORITY
            )
        )
        // Failed read / no permission / pre-M
        assertFalse(
            KhushuRestoreDecision.isPostExitFilterExited(
                sdkInt = 34,
                dndAccess = true,
                requestedFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                postExitFilter = -1
            )
        )
        assertFalse(
            KhushuRestoreDecision.isPostExitFilterExited(
                sdkInt = 34,
                dndAccess = false,
                requestedFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                postExitFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL
            )
        )
        assertFalse(
            KhushuRestoreDecision.isPostExitFilterExited(
                sdkInt = 22,
                dndAccess = true,
                requestedFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                postExitFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL
            )
        )
    }

    @Test
    fun itemB_postSettleGuard_respectsUserChangesAfterObservedExit_andIgnoresAsyncExitRingerShift() {
        // 1. Exit observed (ALL), user re-enabled DND (PRIORITY) during 400ms settle -> abort
        assertEquals(
            KhushuRestoreDecision.RestoreRetryAction.SKIP_USER_SET_DND,
            KhushuRestoreDecision.decidePostSettleAction(
                sessionChanged = false,
                pendingStillValid = true,
                requestedRinger = 2,
                requestedFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                afterSettleRinger = 0,
                afterSettleFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_PRIORITY,
                postExitRinger = 0,
                postExitFilterObservedExited = true,
                dndAccess = true,
                sdkInt = 34,
                ringerUntouchedForDnd = false
            )
        )

        // 2. Exit observed (ALL), postExitRinger=0, user moved to VIBRATE(1) during settle -> abort
        assertEquals(
            KhushuRestoreDecision.RestoreRetryAction.SKIP_USER_CHANGED_RINGER,
            KhushuRestoreDecision.decidePostSettleAction(
                sessionChanged = false,
                pendingStillValid = true,
                requestedRinger = 2,
                requestedFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                afterSettleRinger = 1,
                afterSettleFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                postExitRinger = 0,
                postExitFilterObservedExited = true,
                dndAccess = true,
                sdkInt = 34,
                ringerUntouchedForDnd = false
            )
        )

        // 3. Exit NOT yet observed immediately (async One UI DND exit); ringer shifted 0 -> 1 as exit finished -> EXECUTE (no false abort)
        assertEquals(
            KhushuRestoreDecision.RestoreRetryAction.EXECUTE,
            KhushuRestoreDecision.decidePostSettleAction(
                sessionChanged = false,
                pendingStillValid = true,
                requestedRinger = 2,
                requestedFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                afterSettleRinger = 1,
                afterSettleFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                postExitRinger = 0,
                postExitFilterObservedExited = false,
                dndAccess = true,
                sdkInt = 34,
                ringerUntouchedForDnd = false
            )
        )

        // 4. Exit observed (ALL), ringer stayed at postExitRinger=0 (still silent) -> EXECUTE
        assertEquals(
            KhushuRestoreDecision.RestoreRetryAction.EXECUTE,
            KhushuRestoreDecision.decidePostSettleAction(
                sessionChanged = false,
                pendingStillValid = true,
                requestedRinger = 2,
                requestedFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                afterSettleRinger = 0,
                afterSettleFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                postExitRinger = 0,
                postExitFilterObservedExited = true,
                dndAccess = true,
                sdkInt = 34,
                ringerUntouchedForDnd = false
            )
        )

        // 5. Target state already reached during settle -> SKIP_ALREADY_MATCHED
        assertEquals(
            KhushuRestoreDecision.RestoreRetryAction.SKIP_ALREADY_MATCHED,
            KhushuRestoreDecision.decidePostSettleAction(
                sessionChanged = false,
                pendingStillValid = true,
                requestedRinger = 2,
                requestedFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                afterSettleRinger = 2,
                afterSettleFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                postExitRinger = 0,
                postExitFilterObservedExited = true,
                dndAccess = true,
                sdkInt = 34,
                ringerUntouchedForDnd = false
            )
        )

        // 6. New Khushu session started during settle -> SKIP_NEW_SESSION_ACTIVE
        assertEquals(
            KhushuRestoreDecision.RestoreRetryAction.SKIP_NEW_SESSION_ACTIVE,
            KhushuRestoreDecision.decidePostSettleAction(
                sessionChanged = true,
                pendingStillValid = false,
                requestedRinger = 2,
                requestedFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                afterSettleRinger = 0,
                afterSettleFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALARMS,
                postExitRinger = 0,
                postExitFilterObservedExited = true,
                dndAccess = true,
                sdkInt = 34,
                ringerUntouchedForDnd = false
            )
        )

        // 7. Pending restore already completed/cleared by another path during settle -> SKIP_NO_PENDING_RESTORE
        assertEquals(
            KhushuRestoreDecision.RestoreRetryAction.SKIP_NO_PENDING_RESTORE,
            KhushuRestoreDecision.decidePostSettleAction(
                sessionChanged = false,
                pendingStillValid = false,
                requestedRinger = 2,
                requestedFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                afterSettleRinger = 0,
                afterSettleFilter = KhushuRestoreDecision.INTERRUPTION_FILTER_ALL,
                postExitRinger = 0,
                postExitFilterObservedExited = true,
                dndAccess = true,
                sdkInt = 34,
                ringerUntouchedForDnd = false
            )
        )
    }

    @Test
    fun itemC_bootExpiredAndBootScheduleFailed_areEligibleForBoundedRetry() {
        assertTrue(KhushuRestoreDecision.shouldScheduleRestoreRetry("boot_expired", verified = false, reason = "readback_mismatch"))
        assertTrue(KhushuRestoreDecision.shouldScheduleRestoreRetry("boot_schedule_failed", verified = false, reason = "readback_mismatch"))
        assertTrue(KhushuRestoreDecision.shouldScheduleRestoreRetry("boot_expired", verified = false, reason = "service_exception"))
        assertTrue(KhushuRestoreDecision.shouldScheduleRestoreRetry("boot_schedule_failed", verified = false, reason = "service_exception"))

        // Never retry when verified or aborted
        assertFalse(KhushuRestoreDecision.shouldScheduleRestoreRetry("boot_expired", verified = true))
        assertFalse(KhushuRestoreDecision.shouldScheduleRestoreRetry("boot_schedule_failed", verified = true))
        assertFalse(KhushuRestoreDecision.shouldScheduleRestoreRetry("boot_expired", verified = false, reason = "retry_aborted_user_changed_ringer"))
        assertFalse(KhushuRestoreDecision.shouldScheduleRestoreRetry("boot_schedule_failed", verified = false, reason = "retry_aborted_user_set_dnd"))
        assertFalse(KhushuRestoreDecision.shouldScheduleRestoreRetry("boot_expired", verified = false, reason = "retry_already_matched"))
        assertFalse(KhushuRestoreDecision.shouldScheduleRestoreRetry("boot_schedule_failed", verified = false, reason = "already_inactive"))

        // Manual cancel remains outside automatic retry policy
        assertFalse(KhushuRestoreDecision.shouldScheduleRestoreRetry("manual", verified = false, reason = "readback_mismatch"))
    }
}


