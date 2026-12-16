package com.salahpro.app.ring

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Pure JVM unit tests for Commit 4a-1b (AthanLastPlayRecorder).
 */
class AthanLastPlayRecorderTest {

    @Test
    fun athanStartedAndEnded_buildExactSchemaWithMatchingFieldsAndUpdatedTimestamp() {
        val slots = mapOf(
            "asr" to "/data/athan/makkah_asr.mp3",
            "general" to "/data/athan/general.mp3"
        )
        val (source, track) = AthanLastPlayRecorder.resolveSourceAndTrack(
            resolvedTrack = "file:makkah_asr.mp3",
            sourceValue = "/data/athan/makkah_asr.mp3",
            prayerLogKey = "asr",
            isFajr = false,
            athanFileBySlot = slots
        )

        val startMs = 1_735_689_600_000L
        val endMs = startMs + 185_000L

        val startRecord = AthanLastPlayRecorder.buildRecord(
            prayerLogKey = "asr",
            source = source,
            track = track,
            timestampMs = startMs
        )
        val endRecord = AthanLastPlayRecorder.buildRecord(
            prayerLogKey = "asr",
            source = source,
            track = track,
            timestampMs = endMs
        )

        assertEquals(
            linkedMapOf<String, Any>(
                "prayer" to "asr",
                "source" to "per-prayer",
                "track" to "makkah_asr.mp3",
                "timestampMs" to startMs
            ),
            startRecord.toMap()
        )
        assertEquals(
            linkedMapOf<String, Any>(
                "prayer" to "asr",
                "source" to "per-prayer",
                "track" to "makkah_asr.mp3",
                "timestampMs" to endMs
            ),
            endRecord.toMap()
        )
        assertEquals(
            "{\"prayer\":\"asr\",\"source\":\"per-prayer\",\"track\":\"makkah_asr.mp3\",\"timestampMs\":$startMs}",
            startRecord.toJsonString()
        )
        assertEquals(
            "{\"prayer\":\"asr\",\"source\":\"per-prayer\",\"track\":\"makkah_asr.mp3\",\"timestampMs\":$endMs}",
            endRecord.toJsonString()
        )
    }

    @Test
    fun rawAndSlotFallbacks_resolveExactSourceAndTrack() {
        val (rawSource, rawTrack) = AthanLastPlayRecorder.resolveSourceAndTrack(
            resolvedTrack = "raw:athan_fajr",
            sourceValue = "athan_fajr",
            prayerLogKey = "fajr",
            isFajr = true,
            athanFileBySlot = emptyMap()
        )
        assertEquals("raw", rawSource)
        assertEquals("athan_fajr", rawTrack)

        val (fajrAsPerPrayerSource, fajrAsPerPrayerTrack) = AthanLastPlayRecorder.resolveSourceAndTrack(
            resolvedTrack = "file:fajr_custom.mp3",
            sourceValue = "/data/athan/fajr_custom.mp3",
            prayerLogKey = "fajr",
            isFajr = true,
            athanFileBySlot = mapOf("fajr" to "/data/athan/fajr_custom.mp3")
        )
        assertEquals("per-prayer", fajrAsPerPrayerSource)
        assertEquals("fajr_custom.mp3", fajrAsPerPrayerTrack)

        val (fajrFallbackSource, fajrFallbackTrack) = AthanLastPlayRecorder.resolveSourceAndTrack(
            resolvedTrack = "file:fajr_custom.mp3",
            sourceValue = "/data/athan/fajr_custom.mp3",
            prayerLogKey = "dhuhr",
            isFajr = true,
            athanFileBySlot = mapOf("fajr" to "/data/athan/fajr_custom.mp3")
        )
        assertEquals("fajr", fajrFallbackSource)
        assertEquals("fajr_custom.mp3", fajrFallbackTrack)

        val (generalSource, generalTrack) = AthanLastPlayRecorder.resolveSourceAndTrack(
            resolvedTrack = "file:gen.mp3",
            sourceValue = "/data/athan/gen.mp3",
            prayerLogKey = "dhuhr",
            isFajr = false,
            athanFileBySlot = mapOf("general" to "/data/athan/gen.mp3")
        )
        assertEquals("general", generalSource)
        assertEquals("gen.mp3", generalTrack)
    }

    @Test
    fun unknownSourcePath_doesNotInventSourceValue() {
        val (source, track) = AthanLastPlayRecorder.resolveSourceAndTrack(
            resolvedTrack = "file:orphan.mp3",
            sourceValue = "/data/athan/orphan.mp3",
            prayerLogKey = "dhuhr",
            isFajr = false,
            athanFileBySlot = emptyMap()
        )
        assertEquals("", source)
        assertEquals("orphan.mp3", track)
        val json = AthanLastPlayRecorder.buildJson("dhuhr", source, track, 1234L)
        assertTrue(json.contains("\"source\":\"\""))
    }

    @Test
    fun explicitSoundSourceSlot_overridesAmbiguousOrEmptySlotMap_andRawFallbackOverridesSlot() {
        // Explicit slot avoids ambiguity even when multiple slots share the same path or map is empty
        val (explicitPerPrayer, perPrayerTrack) = AthanLastPlayRecorder.resolveSourceAndTrack(
            resolvedTrack = "file:shared_athan.mp3",
            sourceValue = "/data/athan/shared_athan.mp3",
            prayerLogKey = "dhuhr",
            isFajr = false,
            athanFileBySlot = emptyMap(),
            soundSourceSlot = "per-prayer"
        )
        assertEquals("per-prayer", explicitPerPrayer)
        assertEquals("shared_athan.mp3", perPrayerTrack)

        val (explicitFajr, fajrTrack) = AthanLastPlayRecorder.resolveSourceAndTrack(
            resolvedTrack = "file:shared_athan.mp3",
            sourceValue = "/data/athan/shared_athan.mp3",
            prayerLogKey = "fajr",
            isFajr = true,
            athanFileBySlot = mapOf(
                "fajr" to "/data/athan/shared_athan.mp3",
                "general" to "/data/athan/shared_athan.mp3"
            ),
            soundSourceSlot = "fajr"
        )
        assertEquals("fajr", explicitFajr)
        assertEquals("shared_athan.mp3", fajrTrack)

        val (explicitGeneral, genTrack) = AthanLastPlayRecorder.resolveSourceAndTrack(
            resolvedTrack = "file:gen.mp3",
            sourceValue = "/data/athan/gen.mp3",
            prayerLogKey = "asr",
            isFajr = false,
            athanFileBySlot = emptyMap(),
            soundSourceSlot = "general"
        )
        assertEquals("general", explicitGeneral)
        assertEquals("gen.mp3", genTrack)

        // If RingPlaybackService fell back to raw at runtime, raw wins over stale slot
        val (rawFallbackSource, rawFallbackTrack) = AthanLastPlayRecorder.resolveSourceAndTrack(
            resolvedTrack = "raw:athan_default",
            sourceValue = "/data/athan/deleted.mp3",
            prayerLogKey = "asr",
            isFajr = false,
            athanFileBySlot = emptyMap(),
            soundSourceSlot = "per-prayer"
        )
        assertEquals("raw", rawFallbackSource)
        assertEquals("athan_default", rawFallbackTrack)

        // Empty soundSourceSlot preserves legacy athanFileBySlot matching behavior
        val (legacySource, legacyTrack) = AthanLastPlayRecorder.resolveSourceAndTrack(
            resolvedTrack = "file:general.mp3",
            sourceValue = "/data/athan/general.mp3",
            prayerLogKey = "asr",
            isFajr = false,
            athanFileBySlot = mapOf("general" to "/data/athan/general.mp3"),
            soundSourceSlot = ""
        )
        assertEquals("general", legacySource)
        assertEquals("general.mp3", legacyTrack)
    }
}
