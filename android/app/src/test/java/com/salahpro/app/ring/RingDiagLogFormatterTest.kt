package com.salahpro.app.ring

import com.salahpro.app.ring.RingCoordinatorEngine.CoordinatorCommand
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Pure JVM unit tests for Commit 3b-2 event-to-log formatting & D1 field compatibility.
 */
class RingDiagLogFormatterTest {

    private fun parseKv(details: String): Map<String, String> {
        val map = mutableMapOf<String, String>()
        for (part in details.split(',')) {
            val trimmed = part.trim()
            if (trimmed.isEmpty()) continue
            val eqIdx = trimmed.indexOf('=')
            if (eqIdx <= 0) continue
            map[trimmed.substring(0, eqIdx).trim()] = trimmed.substring(eqIdx + 1).trim()
        }
        return map
    }

    @Test
    fun resolvePrayerLogKey_normalizesKnownPrayersAndFallbacks() {
        assertEquals("fajr", RingDiagLogFormatter.resolvePrayerLogKey("Fajr_2026", isFajr = false, alarmType = "athan"))
        assertEquals("fajr", RingDiagLogFormatter.resolvePrayerLogKey("", isFajr = true, alarmType = "athan"))
        assertEquals("dhuhr", RingDiagLogFormatter.resolvePrayerLogKey("Dhuhr", isFajr = false, alarmType = "athan"))
        assertEquals("asr", RingDiagLogFormatter.resolvePrayerLogKey("asr", isFajr = false, alarmType = "athan"))
        assertEquals("maghrib", RingDiagLogFormatter.resolvePrayerLogKey("MAGHRIB", isFajr = false, alarmType = "athan"))
        assertEquals("isha", RingDiagLogFormatter.resolvePrayerLogKey("isha_alarm", isFajr = false, alarmType = "athan"))
        assertEquals("general", RingDiagLogFormatter.resolvePrayerLogKey("", isFajr = false, alarmType = "athan"))
        assertEquals("custom", RingDiagLogFormatter.resolvePrayerLogKey("", isFajr = false, alarmType = "custom"))
    }

    @Test
    fun resolveAlarmId_prefersPrayerKeyThenTriggerIdThenRequestId() {
        assertEquals("Fajr", RingDiagLogFormatter.resolveAlarmId("Fajr", "trig_1", "req_1"))
        assertEquals("trig_1", RingDiagLogFormatter.resolveAlarmId("  ", "trig_1", "req_1"))
        assertEquals("req_1", RingDiagLogFormatter.resolveAlarmId("", "", "req_1"))
    }

    @Test
    fun playbackStartAndTerminalDetails_preserveExactD1FieldsAndPlayId() {
        val startDetails = RingDiagLogFormatter.formatPlaybackStartDetails(
            track = "file:athan_makkah.mp3",
            prayerLogKey = "fajr",
            playId = 1763442000123L,
            triggerId = "trig_fajr",
            requestId = "req_fajr"
        )
        val startKv = parseKv(startDetails)
        assertEquals("file:athan_makkah.mp3", startKv["track"])
        assertEquals("fajr", startKv["prayer"])
        assertEquals("1763442000123", startKv["playId"])
        assertEquals("trig_fajr", startKv["triggerId"])
        assertEquals("req_fajr", startKv["requestId"])

        val terminalDetails = RingDiagLogFormatter.formatPlaybackTerminalDetails(
            track = "file:athan_makkah.mp3",
            prayerLogKey = "fajr",
            reason = "completed",
            elapsedMs = 182_450L,
            playId = 1763442000123L,
            triggerId = "trig_fajr",
            requestId = "req_fajr"
        )
        val endKv = parseKv(terminalDetails)
        assertEquals("file:athan_makkah.mp3", endKv["track"])
        assertEquals("fajr", endKv["prayer"])
        assertEquals("completed", endKv["reason"])
        assertEquals("182450", endKv["elapsedMs"])
        assertEquals("1763442000123", endKv["playId"])
        assertEquals("trig_fajr", endKv["triggerId"])
        assertEquals("req_fajr", endKv["requestId"])
    }

    @Test
    fun sanitization_preventsCommasEqualsAndNewlinesFromBreakingD1Parser() {
        val details = RingDiagLogFormatter.formatPlaybackTerminalDetails(
            track = "file:my,track=1.mp3",
            prayerLogKey = "custom",
            reason = "IllegalStateException: bad, state=2\nnext line",
            elapsedMs = -50L,
            playId = 99L,
            triggerId = "trig,1",
            requestId = "req=1"
        )
        assertFalse(details.contains('\n'))
        assertFalse(details.contains('\r'))
        val kv = parseKv(details)
        assertEquals("file:my;track:1.mp3", kv["track"])
        assertEquals("IllegalStateException: bad; state:2 next line", kv["reason"])
        assertEquals("0", kv["elapsedMs"])
        assertEquals("99", kv["playId"])
        assertEquals("trig;1", kv["triggerId"])
        assertEquals("req:1", kv["requestId"])
    }

    @Test
    fun coordinatorRecordLogDetails_andFocusLostDetails_includePlayIdAndKeys() {
        val cmd = CoordinatorCommand.RecordLog(
            stage = "ring_coord_defer",
            alarmType = "custom",
            alarmId = "trig_c1",
            requestId = "req_c1",
            triggerId = "trig_c1",
            outcome = RingOutcome.DEFERRED,
            reason = "deferred_busy",
            playId = 42L
        )
        val coordKv = parseKv(RingDiagLogFormatter.formatCoordinatorRecordDetails(cmd))
        assertEquals("req_c1", coordKv["requestId"])
        assertEquals("trig_c1", coordKv["triggerId"])
        assertEquals("DEFERRED", coordKv["outcome"])
        assertEquals("deferred_busy", coordKv["reason"])
        assertEquals("42", coordKv["playId"])

        val focusDetails = RingDiagLogFormatter.formatFocusLostDetails(
            focusChange = -2,
            playId = 42L,
            requestId = "req_c1"
        )
        val focusKv = parseKv(focusDetails)
        assertTrue(focusKv.containsKey("focusChange"))
        assertEquals("-2", focusKv["focusChange"])
        assertEquals("42", focusKv["playId"])
        assertEquals("req_c1", focusKv["requestId"])
    }
}
