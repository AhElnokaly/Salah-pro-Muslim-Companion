package com.salahpro.app.ring

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

/**
 * Pure JVM unit tests for Commit 4b-1 (CustomRingRequestBuilder).
 */
class CustomRingRequestBuilderTest {

    @Test
    fun knownSoundTypes_mapToExactRawResourcesMatchingReceiver() {
        val cases = mapOf(
            "ayat_kursi" to "ayat_kursi",
            "ayatkursi" to "ayat_kursi",
            "ayat-kursi" to "ayat_kursi",
            "surah_kursi_clip" to "ayat_kursi",
            "takbeer" to "takbeer",
            "  Takbeer  " to "takbeer",
            "alsalatu_khayr" to "alsalatu_khayr",
            "alsalatu-khayr" to "alsalatu_khayr",
            "khayr" to "alsalatu_khayr",
            "hayya" to "hayya",
            "salawat" to "salawat",
            "istighfar" to "istighfar",
            "duaa" to "duaa",
            "beep" to "beep",
            "athan" to "athan_default",
            "adhan" to "athan_default",
            "fajr" to "athan_fajr",
            "reminder" to "reminder",
            "speech" to "reminder"
        )

        for ((inputSound, expectedRaw) in cases) {
            val req = CustomRingRequestBuilder.buildCustomRingRequest(
                prayerKey = "custom_test_1735689600000",
                prayerName = "منبه تجريبي",
                scheduledTimeMs = 1_735_689_600_000L,
                soundType = inputSound,
                notifyMode = "both",
                nowMs = 1_735_689_600_000L
            )
            assertEquals(
                "soundType='$inputSound' must map to RawResource('$expectedRaw')",
                RingAudioSource.RawResource(expectedRaw),
                req.soundSource
            )
            assertEquals("raw", req.soundSourceSlot)
        }
    }

    @Test
    fun unknownSoundType_behavesLikeLegacyReceiverFallingBackToReminderRaw() {
        val unknownInputs = listOf("unknown_custom_tone", "bell_v2", "", "   ")
        for (inputSound in unknownInputs) {
            val req = CustomRingRequestBuilder.buildCustomRingRequest(
                prayerKey = "custom_unknown_1735689600000",
                prayerName = "تنبيه",
                scheduledTimeMs = 1_735_689_600_000L,
                soundType = inputSound,
                notifyMode = "both",
                nowMs = 1_735_689_600_000L
            )
            assertEquals(
                "Unknown soundType='$inputSound' must fall back to RawResource('reminder') like AthanAlarmReceiver.getRawName",
                RingAudioSource.RawResource("reminder"),
                req.soundSource
            )
        }
    }

    @Test
    fun silentVibrateAndNotificationOnly_resolveToSilentSoundSource() {
        val silentSoundReq = CustomRingRequestBuilder.buildCustomRingRequest(
            prayerKey = "custom_silent_1",
            prayerName = "صامت",
            scheduledTimeMs = 1_735_689_600_000L,
            soundType = "silent",
            notifyMode = "both",
            nowMs = 1_735_689_600_000L
        )
        assertEquals(RingAudioSource.Silent, silentSoundReq.soundSource)
        assertEquals("silent", silentSoundReq.soundSourceSlot)

        val vibrateSoundReq = CustomRingRequestBuilder.buildCustomRingRequest(
            prayerKey = "custom_vibrate_1",
            prayerName = "اهتزاز",
            scheduledTimeMs = 1_735_689_600_000L,
            soundType = "vibrate",
            notifyMode = "both",
            nowMs = 1_735_689_600_000L
        )
        assertEquals(RingAudioSource.Silent, vibrateSoundReq.soundSource)

        val notificationOnlyReq = CustomRingRequestBuilder.buildCustomRingRequest(
            prayerKey = "custom_notif_only_1",
            prayerName = "إشعار فقط",
            scheduledTimeMs = 1_735_689_600_000L,
            soundType = "takbeer",
            notifyMode = "notification",
            nowMs = 1_735_689_600_000L
        )
        assertEquals(RingAudioSource.Silent, notificationOnlyReq.soundSource)

        val silentNotifyModeReq = CustomRingRequestBuilder.buildCustomRingRequest(
            prayerKey = "custom_notify_silent_1",
            prayerName = "إشعار صامت",
            scheduledTimeMs = 1_735_689_600_000L,
            soundType = "duaa",
            notifyMode = "silent",
            nowMs = 1_735_689_600_000L
        )
        assertEquals(RingAudioSource.Silent, silentNotifyModeReq.soundSource)
    }

    @Test
    fun listOrder_passesThroughAndOrdersSameMinuteQueueCorrectly() {
        val scheduledMs = 1_735_689_600_000L
        val reqOrder2 = CustomRingRequestBuilder.buildCustomRingRequest(
            prayerKey = "custom_b_$scheduledMs",
            prayerName = "منبه ب",
            scheduledTimeMs = scheduledMs,
            soundType = "duaa",
            listOrder = 2,
            nowMs = scheduledMs + 10L
        )
        val reqOrder0 = CustomRingRequestBuilder.buildCustomRingRequest(
            prayerKey = "custom_a_$scheduledMs",
            prayerName = "منبه أ",
            scheduledTimeMs = scheduledMs,
            soundType = "takbeer",
            listOrder = 0,
            nowMs = scheduledMs + 50L
        )

        assertEquals(2, reqOrder2.listOrder)
        assertEquals(0, reqOrder0.listOrder)

        val sorted = listOf(reqOrder2, reqOrder0).sortedWith(RingQueuePolicy.queueComparator)
        assertEquals(listOf(reqOrder0, reqOrder2), sorted)
    }

    @Test
    fun triggerId_isConstantForSameInputsAcrossDifferentNowMs() {
        val scheduledMs = 1_735_689_600_000L // 28_928_160 * 60_000
        val expectedBucket = scheduledMs / 60_000L

        val first = CustomRingRequestBuilder.buildCustomRingRequest(
            prayerKey = "custom_alarm_duha_sunrise_$scheduledMs",
            prayerName = "صلاة الضحى",
            scheduledTimeMs = scheduledMs,
            soundType = "duaa",
            listOrder = 0,
            nowMs = scheduledMs + 100L
        )
        val second = CustomRingRequestBuilder.buildCustomRingRequest(
            prayerKey = "custom_alarm_duha_sunrise_$scheduledMs",
            prayerName = "صلاة الضحى",
            scheduledTimeMs = scheduledMs,
            soundType = "duaa",
            listOrder = 0,
            nowMs = scheduledMs + 4_500L
        )

        assertEquals(expectedBucket, first.scheduledMinuteBucket)
        assertEquals("custom_alarm_duha_sunrise_${scheduledMs}_$expectedBucket", first.triggerId)
        assertEquals(first.triggerId, second.triggerId)
    }

    @Test
    fun defaults_matchCustomAlarmContract() {
        val req = CustomRingRequestBuilder.buildCustomRingRequest(
            prayerKey = "custom_1_1735689600000",
            prayerName = "أذكار",
            scheduledTimeMs = 1_735_689_600_000L,
            nowMs = 1_735_689_600_000L
        )

        assertEquals("custom", req.alarmType)
        assertEquals(RingPriority.CUSTOM_ALARM, req.priority)
        assertEquals(RingConstants.DEFAULT_CUSTOM_FADE_IN_MS, req.fadeInMs)
        assertEquals(500L, req.fadeInMs)
        assertNull(req.measuredDurationMs)
        assertEquals(0, req.listOrder)
        assertEquals("both", req.notifyMode)
        assertEquals("reminder", req.soundType)
    }
}
