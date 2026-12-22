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
    fun planRestoreSteps_skipsFilterWhenAlreadyMatching() {
        val plan = KhushuRestoreDecision.planRestoreSteps(
            requestedFilter = 1,
            currentFilter = 1,
            hasDndPermission = true,
            supportsInterruptionFilter = true
        )
        assertFalse(plan.shouldSetInterruptionFilter)
        assertFalse(plan.shouldSkipFilterNoDnd)
        assertTrue(plan.shouldSetRingerMode)
    }

    @Test
    fun planRestoreSteps_setsFilterWhenDifferentAndDndGranted() {
        val plan = KhushuRestoreDecision.planRestoreSteps(
            requestedFilter = 1,
            currentFilter = 3,
            hasDndPermission = true,
            supportsInterruptionFilter = true
        )
        assertTrue(plan.shouldSetInterruptionFilter)
        assertFalse(plan.shouldSkipFilterNoDnd)
        assertTrue(plan.shouldSetRingerMode)
    }

    @Test
    fun planRestoreSteps_flagsSkippedNoDndWhenDifferentAndPermissionMissing() {
        val plan = KhushuRestoreDecision.planRestoreSteps(
            requestedFilter = 1,
            currentFilter = 3,
            hasDndPermission = false,
            supportsInterruptionFilter = true
        )
        assertFalse(plan.shouldSetInterruptionFilter)
        assertTrue(plan.shouldSkipFilterNoDnd)
        assertTrue(plan.shouldSetRingerMode)
    }

    @Test
    fun shouldRestoreStreamVolume_restoresWhenNormalAndZeroedOrMuted() {
        assertTrue(
            KhushuRestoreDecision.shouldRestoreStreamVolume(
                requestedRinger = 2,
                savedVolume = 7,
                currentVolume = 0,
                isMuted = false
            )
        )
        assertTrue(
            KhushuRestoreDecision.shouldRestoreStreamVolume(
                requestedRinger = 2,
                savedVolume = 3,
                currentVolume = 3,
                isMuted = true
            )
        )
        assertFalse(
            KhushuRestoreDecision.shouldRestoreStreamVolume(
                requestedRinger = 2,
                savedVolume = 7,
                currentVolume = 7,
                isMuted = false
            )
        )
        assertFalse(
            KhushuRestoreDecision.shouldRestoreStreamVolume(
                requestedRinger = 0,
                savedVolume = 7,
                currentVolume = 0,
                isMuted = true
            )
        )
        assertFalse(
            KhushuRestoreDecision.shouldRestoreStreamVolume(
                requestedRinger = 2,
                savedVolume = -1,
                currentVolume = 0,
                isMuted = true
            )
        )
    }

    @Test
    fun isRestoreVerified_detectsSilentRingerAndZeroedVolumes() {
        assertTrue(
            KhushuRestoreDecision.isRestoreVerified(
                requestedRinger = 2,
                requestedFilter = 1,
                actualRinger = 2,
                actualFilter = 1,
                hasDndPermission = true,
                savedRingVol = 3,
                actualRingVol = 3,
                ringMuted = false,
                savedNotifVol = 7,
                actualNotifVol = 7,
                notifMuted = false
            )
        )
        assertFalse(
            KhushuRestoreDecision.isRestoreVerified(
                requestedRinger = 2,
                requestedFilter = 1,
                actualRinger = 0,
                actualFilter = 1,
                hasDndPermission = true,
                savedRingVol = 3,
                actualRingVol = 0,
                ringMuted = true,
                savedNotifVol = 7,
                actualNotifVol = 0,
                notifMuted = true
            )
        )
        assertFalse(
            KhushuRestoreDecision.isRestoreVerified(
                requestedRinger = 2,
                requestedFilter = 1,
                actualRinger = 2,
                actualFilter = 1,
                hasDndPermission = true,
                savedRingVol = 3,
                actualRingVol = 0,
                ringMuted = false,
                savedNotifVol = 7,
                actualNotifVol = 7,
                notifMuted = false
            )
        )
        assertFalse(
            KhushuRestoreDecision.isRestoreVerified(
                requestedRinger = 2,
                requestedFilter = 1,
                actualRinger = 2,
                actualFilter = 3,
                hasDndPermission = true
            )
        )
        assertTrue(
            KhushuRestoreDecision.isRestoreVerified(
                requestedRinger = 2,
                requestedFilter = 1,
                actualRinger = 2,
                actualFilter = 3,
                hasDndPermission = false
            )
        )
    }

    @Test
    fun shouldRetryRestore_enforcesTokenActiveAgeAndVerifiedGuards() {
        assertTrue(
            KhushuRestoreDecision.shouldRetryRestore(
                tokenMatches = true,
                isKhushuActive = false,
                isWithinMaxAge = true,
                isVerified = false
            )
        )
        assertFalse(
            KhushuRestoreDecision.shouldRetryRestore(
                tokenMatches = false,
                isKhushuActive = false,
                isWithinMaxAge = true,
                isVerified = false
            )
        )
        assertFalse(
            KhushuRestoreDecision.shouldRetryRestore(
                tokenMatches = true,
                isKhushuActive = true,
                isWithinMaxAge = true,
                isVerified = false
            )
        )
        assertFalse(
            KhushuRestoreDecision.shouldRetryRestore(
                tokenMatches = true,
                isKhushuActive = false,
                isWithinMaxAge = false,
                isVerified = false
            )
        )
        assertFalse(
            KhushuRestoreDecision.shouldRetryRestore(
                tokenMatches = true,
                isKhushuActive = false,
                isWithinMaxAge = true,
                isVerified = true
            )
        )
    }
}
