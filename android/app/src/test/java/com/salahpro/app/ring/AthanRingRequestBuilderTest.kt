package com.salahpro.app.ring

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Pure JVM unit tests for Commit 4a-1 (AthanRingRequestBuilder).
 */
class AthanRingRequestBuilderTest {

    @Test
    fun pathResolution_prefersPerPrayerOverFajrGeneralAndRaw() {
        val slots = mapOf(
            "asr" to "/data/athan/asr_custom.audio",
            "fajr" to "/data/athan/fajr_custom.audio",
            "general" to "/data/athan/general_custom.audio"
        )
        val req = AthanRingRequestBuilder.buildAthanRingRequest(
            prayerKey = "Asr",
            prayerName = "العصر",
            isFajr = false,
            scheduledTimeMs = 1_700_000_000_000L,
            athanFileBySlot = slots,
            nowMs = 1_700_000_000_000L,
            isValidAudioFile = { true }
        )

        assertEquals(RingAudioSource.LocalFile("/data/athan/asr_custom.audio"), req.soundSource)
    }

    @Test
    fun pathResolution_fallsBackToFajrSlotWhenFajrAndPerPrayerMissing() {
        val slots = mapOf(
            "fajr" to "/data/athan/fajr_custom.audio",
            "general" to "/data/athan/general_custom.audio"
        )
        val req = AthanRingRequestBuilder.buildAthanRingRequest(
            prayerKey = "Fajr",
            prayerName = "الفجر",
            isFajr = true,
            scheduledTimeMs = 1_700_000_000_000L,
            athanFileBySlot = slots,
            nowMs = 1_700_000_000_000L,
            isValidAudioFile = { true }
        )

        assertEquals(RingAudioSource.LocalFile("/data/athan/fajr_custom.audio"), req.soundSource)
    }

    @Test
    fun pathResolution_fallsBackToGeneralWhenPerPrayerAndFajrUnavailable() {
        val slots = mapOf(
            "dhuhr" to "/data/athan/missing_dhuhr.audio",
            "fajr" to "/data/athan/fajr_custom.audio",
            "general" to "/data/athan/general_custom.audio"
        )
        val req = AthanRingRequestBuilder.buildAthanRingRequest(
            prayerKey = "Dhuhr",
            prayerName = "الظهر",
            isFajr = false,
            scheduledTimeMs = 1_700_000_000_000L,
            athanFileBySlot = slots,
            nowMs = 1_700_000_000_000L,
            isValidAudioFile = { path -> path == "/data/athan/general_custom.audio" }
        )

        assertEquals(RingAudioSource.LocalFile("/data/athan/general_custom.audio"), req.soundSource)
    }

    @Test
    fun pathResolution_fallsBackToRawWhenNoLocalFilesExist() {
        val slots = mapOf(
            "maghrib" to "/data/athan/missing.audio",
            "general" to "/data/athan/missing_general.audio"
        )
        val req = AthanRingRequestBuilder.buildAthanRingRequest(
            prayerKey = "Maghrib",
            prayerName = "المغرب",
            isFajr = false,
            scheduledTimeMs = 1_700_000_000_000L,
            athanFileBySlot = slots,
            nowMs = 1_700_000_000_000L,
            isValidAudioFile = { false }
        )

        assertEquals(RingAudioSource.RawResource("athan_default"), req.soundSource)
    }

    @Test
    fun triggerIdAndScheduledMinuteBucket_areComputedDeterministicallyForKnownTimestamp() {
        val scheduledMs = 1_735_689_600_000L // 28_928_160 * 60_000
        val expectedBucket = scheduledMs / 60_000L

        val req = AthanRingRequestBuilder.buildAthanRingRequest(
            prayerKey = "Isha",
            prayerName = "العشاء",
            isFajr = false,
            scheduledTimeMs = scheduledMs,
            athanFileBySlot = emptyMap(),
            nowMs = scheduledMs + 500L,
            isValidAudioFile = { false }
        )

        assertEquals(expectedBucket, req.scheduledMinuteBucket)
        assertEquals("Isha_$expectedBucket", req.triggerId)
        assertEquals(scheduledMs, req.scheduledTimeMs)
    }

    @Test
    fun defaults_fadeInMs1500_listOrder0_measuredDurationMsNull() {
        val req = AthanRingRequestBuilder.buildAthanRingRequest(
            prayerKey = "Asr",
            prayerName = "العصر",
            isFajr = false,
            scheduledTimeMs = 1_700_000_000_000L,
            athanFileBySlot = emptyMap(),
            nowMs = 1_700_000_000_000L,
            isValidAudioFile = { false }
        )

        assertEquals(1_500L, req.fadeInMs)
        assertEquals(0, req.listOrder)
        assertNull(req.measuredDurationMs)
        assertEquals(RingPriority.ATHAN, req.priority)
        assertEquals("athan", req.alarmType)
    }

    @Test
    fun emptyOrBlankPaths_fallBackGracefully() {
        val slots = mapOf(
            "dhuhr" to "",
            "general" to "   "
        )
        val req = AthanRingRequestBuilder.buildAthanRingRequest(
            prayerKey = "Dhuhr",
            prayerName = "الظهر",
            isFajr = false,
            scheduledTimeMs = 1_700_000_000_000L,
            athanFileBySlot = slots,
            nowMs = 1_700_000_000_000L,
            isValidAudioFile = { true }
        )

        assertEquals(RingAudioSource.RawResource("athan_default"), req.soundSource)
    }

    @Test
    fun rawFallback_fajrSelectsAthanFajr_andOthersSelectAthanDefault() {
        val fajrByFlag = AthanRingRequestBuilder.buildAthanRingRequest(
            prayerKey = "",
            prayerName = "الفجر",
            isFajr = true,
            scheduledTimeMs = 1_700_000_000_000L,
            athanFileBySlot = emptyMap(),
            nowMs = 1_700_000_000_000L,
            isValidAudioFile = { false }
        )
        val fajrByKey = AthanRingRequestBuilder.buildAthanRingRequest(
            prayerKey = "Fajr",
            prayerName = "الفجر",
            isFajr = false,
            scheduledTimeMs = 1_700_000_000_000L,
            athanFileBySlot = emptyMap(),
            nowMs = 1_700_000_000_000L,
            isValidAudioFile = { false }
        )
        val asr = AthanRingRequestBuilder.buildAthanRingRequest(
            prayerKey = "Asr",
            prayerName = "العصر",
            isFajr = false,
            scheduledTimeMs = 1_700_000_000_000L,
            athanFileBySlot = emptyMap(),
            nowMs = 1_700_000_000_000L,
            isValidAudioFile = { false }
        )

        assertEquals(RingAudioSource.RawResource("athan_fajr"), fajrByFlag.soundSource)
        assertTrue(fajrByFlag.isFajr)
        assertEquals(RingAudioSource.RawResource("athan_fajr"), fajrByKey.soundSource)
        assertEquals(RingAudioSource.RawResource("athan_default"), asr.soundSource)
    }

    @Test
    fun soundSourceSlot_resolvesExactTierNameAcrossAllFallbacks() {
        val perPrayerAsr = AthanRingRequestBuilder.buildAthanRingRequest(
            prayerKey = "Asr",
            prayerName = "العصر",
            isFajr = false,
            scheduledTimeMs = 1_700_000_000_000L,
            athanFileBySlot = mapOf(
                "asr" to "/data/athan/asr.mp3",
                "general" to "/data/athan/general.mp3"
            ),
            nowMs = 1_700_000_000_000L,
            isValidAudioFile = { true }
        )
        assertEquals("per-prayer", perPrayerAsr.soundSourceSlot)

        val perPrayerFajr = AthanRingRequestBuilder.buildAthanRingRequest(
            prayerKey = "Fajr",
            prayerName = "الفجر",
            isFajr = true,
            scheduledTimeMs = 1_700_000_000_000L,
            athanFileBySlot = mapOf("fajr" to "/data/athan/fajr.mp3"),
            nowMs = 1_700_000_000_000L,
            isValidAudioFile = { true }
        )
        assertEquals("per-prayer", perPrayerFajr.soundSourceSlot)

        val fajrSlotFallback = AthanRingRequestBuilder.buildAthanRingRequest(
            prayerKey = "",
            prayerName = "الفجر",
            isFajr = true,
            scheduledTimeMs = 1_700_000_000_000L,
            athanFileBySlot = mapOf(
                "fajr" to "/data/athan/fajr.mp3",
                "general" to "/data/athan/general.mp3"
            ),
            nowMs = 1_700_000_000_000L,
            isValidAudioFile = { true }
        )
        assertEquals("fajr", fajrSlotFallback.soundSourceSlot)

        val generalFallback = AthanRingRequestBuilder.buildAthanRingRequest(
            prayerKey = "Dhuhr",
            prayerName = "الظهر",
            isFajr = false,
            scheduledTimeMs = 1_700_000_000_000L,
            athanFileBySlot = mapOf("general" to "/data/athan/general.mp3"),
            nowMs = 1_700_000_000_000L,
            isValidAudioFile = { true }
        )
        assertEquals("general", generalFallback.soundSourceSlot)

        val rawFallback = AthanRingRequestBuilder.buildAthanRingRequest(
            prayerKey = "Isha",
            prayerName = "العشاء",
            isFajr = false,
            scheduledTimeMs = 1_700_000_000_000L,
            athanFileBySlot = emptyMap(),
            nowMs = 1_700_000_000_000L,
            isValidAudioFile = { false }
        )
        assertEquals("raw", rawFallback.soundSourceSlot)
    }

    @Test
    fun triggerId_ignoresMuezzinFileForSamePrayerAndMinute_andDiffersAcrossMinutes() {
        val scheduledMs = 1_735_689_600_000L
        val firstMuezzin = AthanRingRequestBuilder.buildAthanRingRequest(
            prayerKey = "Dhuhr",
            prayerName = "الظهر",
            isFajr = false,
            scheduledTimeMs = scheduledMs,
            athanFileBySlot = mapOf("dhuhr" to "/data/athan/muezzin_a.mp3"),
            nowMs = scheduledMs + 100L,
            isValidAudioFile = { true }
        )
        val secondMuezzin = AthanRingRequestBuilder.buildAthanRingRequest(
            prayerKey = "Dhuhr",
            prayerName = "الظهر",
            isFajr = false,
            scheduledTimeMs = scheduledMs + 30_000L, // same minute bucket
            athanFileBySlot = mapOf("dhuhr" to "/data/athan/muezzin_b.mp3"),
            nowMs = scheduledMs + 30_100L,
            isValidAudioFile = { true }
        )
        val nextMinute = AthanRingRequestBuilder.buildAthanRingRequest(
            prayerKey = "Dhuhr",
            prayerName = "الظهر",
            isFajr = false,
            scheduledTimeMs = scheduledMs + 60_000L, // next minute bucket
            athanFileBySlot = mapOf("dhuhr" to "/data/athan/muezzin_b.mp3"),
            nowMs = scheduledMs + 60_100L,
            isValidAudioFile = { true }
        )

        assertEquals(firstMuezzin.triggerId, secondMuezzin.triggerId)
        assertTrue(firstMuezzin.soundSource != secondMuezzin.soundSource)
        assertTrue(firstMuezzin.requestId != secondMuezzin.requestId)
        assertTrue(firstMuezzin.triggerId != nextMinute.triggerId)
    }
}
