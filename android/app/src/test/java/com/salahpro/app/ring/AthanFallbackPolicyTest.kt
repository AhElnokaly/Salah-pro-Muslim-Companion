package com.salahpro.app.ring

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Pure JVM unit tests for Commit 4a-4 (AthanFallbackPolicy).
 */
class AthanFallbackPolicyTest {

    private fun buildTestRequest(
        requestId: String = "Fajr_28928160_1735689600000",
        triggerId: String = "Fajr_28928160",
        alarmType: String = "athan"
    ): RingRequest {
        return RingRequest(
            requestId = requestId,
            triggerId = triggerId,
            alarmType = alarmType,
            scheduledMinuteBucket = 28_928_160L,
            createdAtMs = 1_735_689_600_000L,
            soundSource = RingAudioSource.RawResource("athan_fajr"),
            title = "الفجر",
            isFajr = true,
            prayerKey = "Fajr",
            soundType = "athan"
        )
    }

    @Test
    fun shouldFallbackToLegacy_trueOnlyForAthanBeforePlaybackStartsAndNotAlreadyAttempted() {
        assertTrue(
            AthanFallbackPolicy.shouldFallbackToLegacy(
                alarmType = "athan",
                playbackStarted = false,
                alreadyFallenBack = false
            )
        )
        assertTrue(
            AthanFallbackPolicy.shouldFallbackToLegacy(
                alarmType = "ATHAN",
                playbackStarted = false,
                alreadyFallenBack = false
            )
        )

        assertFalse(
            AthanFallbackPolicy.shouldFallbackToLegacy(
                alarmType = "athan",
                playbackStarted = true,
                alreadyFallenBack = false
            )
        )
        assertFalse(
            AthanFallbackPolicy.shouldFallbackToLegacy(
                alarmType = "athan",
                playbackStarted = false,
                alreadyFallenBack = true
            )
        )
    }

    @Test
    fun shouldFallbackToLegacy_trueForAudibleCustomAlarmBeforeStartAndFalsePostStartOrSilent() {
        assertTrue(
            AthanFallbackPolicy.shouldFallbackToLegacy(
                alarmType = "custom",
                playbackStarted = false,
                alreadyFallenBack = false,
                isSilentOrNotificationOnly = false
            )
        )
        assertFalse(
            AthanFallbackPolicy.shouldFallbackToLegacy(
                alarmType = "custom",
                playbackStarted = true,
                alreadyFallenBack = false,
                isSilentOrNotificationOnly = false
            )
        )
        assertFalse(
            AthanFallbackPolicy.shouldFallbackToLegacy(
                alarmType = "custom",
                playbackStarted = false,
                alreadyFallenBack = true,
                isSilentOrNotificationOnly = false
            )
        )
        assertFalse(
            AthanFallbackPolicy.shouldFallbackToLegacy(
                alarmType = "custom",
                playbackStarted = false,
                alreadyFallenBack = false,
                isSilentOrNotificationOnly = true
            )
        )
    }

    @Test
    fun shouldFallbackToLegacy_falseForPrealertPostalertDhikrAndUnknownTypes() {
        for (nonFallback in listOf("prealert", "postalert", "dhikr", "unknown", "")) {
            assertFalse(
                "Expected false for alarmType=$nonFallback",
                AthanFallbackPolicy.shouldFallbackToLegacy(
                    alarmType = nonFallback,
                    playbackStarted = false,
                    alreadyFallenBack = false
                )
            )
        }
    }

    @Test
    fun tryClaimFallback_allowsOncePerRequestIdAndBlocksReplayOrPostStart() {
        val attempted = mutableSetOf<String>()
        val req1 = buildTestRequest(requestId = "Asr_100_1")
        val req2 = buildTestRequest(requestId = "Asr_100_2")

        assertTrue(AthanFallbackPolicy.tryClaimFallback(req1, playbackStarted = false, attemptedRequestIds = attempted))
        assertFalse(AthanFallbackPolicy.tryClaimFallback(req1, playbackStarted = false, attemptedRequestIds = attempted))
        assertTrue(req1.requestId in attempted)

        // Different requestId can still claim fallback
        assertTrue(AthanFallbackPolicy.tryClaimFallback(req2, playbackStarted = false, attemptedRequestIds = attempted))

        // Custom audible request claims fallback once only
        val customReq = CustomRingRequestBuilder.buildCustomRingRequest(
            prayerKey = "custom_1_1735689600000",
            prayerName = "قيام",
            scheduledTimeMs = 1_735_689_600_000L,
            soundType = "takbeer",
            notifyMode = "both",
            nowMs = 1_735_689_600_001L
        )
        assertTrue(AthanFallbackPolicy.tryClaimFallback(customReq, playbackStarted = false, attemptedRequestIds = attempted))
        assertFalse(AthanFallbackPolicy.tryClaimFallback(customReq, playbackStarted = false, attemptedRequestIds = attempted))

        // Silent custom request never claims fallback
        val silentCustomReq = CustomRingRequestBuilder.buildCustomRingRequest(
            prayerKey = "custom_silent_1735689600000",
            prayerName = "صامت",
            scheduledTimeMs = 1_735_689_600_000L,
            soundType = "silent",
            notifyMode = "both",
            nowMs = 1_735_689_600_002L
        )
        assertFalse(AthanFallbackPolicy.tryClaimFallback(silentCustomReq, playbackStarted = false, attemptedRequestIds = attempted))

        // Already-started playback never claims fallback
        val req3 = buildTestRequest(requestId = "Maghrib_100_3")
        assertFalse(AthanFallbackPolicy.tryClaimFallback(req3, playbackStarted = true, attemptedRequestIds = attempted))
        assertFalse(req3.requestId in attempted)

        // Blank requestId is rejected
        val blankReq = buildTestRequest(requestId = "   ")
        assertFalse(AthanFallbackPolicy.tryClaimFallback(blankReq, playbackStarted = false, attemptedRequestIds = attempted))
    }

    @Test
    fun logFormatters_includeRequestIdReasonAndSanitizeSeparators() {
        val okDetails = AthanFallbackPolicy.formatFallbackToLegacyDetails(
            requestId = "Fajr_1_2",
            triggerId = "Fajr_1",
            reason = "prepare_failed, code=1"
        )
        assertEquals("requestId=Fajr_1_2, triggerId=Fajr_1, reason=prepare_failed; code:1", okDetails)

        val errDetails = AthanFallbackPolicy.formatFallbackFailedDetails(
            requestId = "Fajr_1_2",
            triggerId = "Fajr_1",
            reason = "start_service_failed",
            error = IllegalStateException("background_restricted=true, api=31")
        )
        assertEquals(
            "requestId=Fajr_1_2, triggerId=Fajr_1, reason=start_service_failed, error=IllegalStateException: background_restricted:true; api:31",
            errDetails
        )
    }
}
