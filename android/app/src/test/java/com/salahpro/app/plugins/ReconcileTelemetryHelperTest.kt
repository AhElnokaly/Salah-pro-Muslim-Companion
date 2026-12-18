package com.salahpro.app.plugins

import org.junit.Assert.assertEquals
import org.junit.Test

class ReconcileTelemetryHelperTest {

    @Test
    fun scheduleFailureTracker_countsAllFailures_andCapsSampleAtFive() {
        val tracker = ScheduleFailureTracker(maxSampleSize = 5)

        tracker.recordFailure(4100, IllegalStateException("500 limit"))
        tracker.recordFailure(4101, SecurityException("exact alarm denied"))
        tracker.recordFailure(4102, IllegalStateException("500 limit"))
        tracker.recordFailure(4103, IllegalArgumentException("bad time"))
        tracker.recordFailure(4104, RuntimeException("generic"))
        tracker.recordFailure(4105, IllegalStateException("sixth should not enter sample"))
        tracker.recordFailure(4106, SecurityException("seventh should not enter sample"))

        assertEquals(7, tracker.failedCount)
        val sample = tracker.getSample()
        assertEquals(5, sample.size)
        assertEquals(ScheduleFailureSample(4100, "IllegalStateException"), sample[0])
        assertEquals(ScheduleFailureSample(4101, "SecurityException"), sample[1])
        assertEquals(ScheduleFailureSample(4104, "RuntimeException"), sample[4])
    }

    @Test
    fun computePiMissingBefore_calculatesMissingOverTotal_andZeroZeroOnEmptyLedger() {
        // Boot scenario: ledger was cleared beforehand -> intersection is empty -> 0/0 expected
        assertEquals("0/0", computePiMissingBefore(emptyList()) { true })

        val intersection = listOf(1001, 1002, 1003, 1004)
        val presentSet = setOf(1001, 1003)
        assertEquals("2/4", computePiMissingBefore(intersection) { it in presentSet })

        assertEquals("0/4", computePiMissingBefore(intersection) { true })
        assertEquals("4/4", computePiMissingBefore(intersection) { false })
    }

    @Test
    fun detectRequestCodeCollisions_reportsBothKeysAndTimes_withoutAlteringCodes() {
        val timeMs = 1_735_689_600_000L
        // "Aa" and "BB" share the exact same Java String.hashCode() (2112), producing an identical deterministic requestCode.
        val keyA = "custom_Aa_$timeMs"
        val keyB = "custom_BB_$timeMs"
        val reqA = AthanAlarmPlugin.getDeterministicRequestCode(keyA, timeMs)
        val reqB = AthanAlarmPlugin.getDeterministicRequestCode(keyB, timeMs)
        assertEquals(reqA, reqB)

        val uniqueKey = "Asr"
        val uniqueReq = AthanAlarmPlugin.getDeterministicRequestCode(uniqueKey, timeMs)

        val items = listOf(
            DesiredAlarmDescriptor(requestCode = reqA, prayerKey = keyA, timeMs = timeMs),
            DesiredAlarmDescriptor(requestCode = uniqueReq, prayerKey = uniqueKey, timeMs = timeMs),
            DesiredAlarmDescriptor(requestCode = reqB, prayerKey = keyB, timeMs = timeMs)
        )

        val collisions = detectRequestCodeCollisions(items)
        assertEquals(1, collisions.size)
        assertEquals(
            RequestCodeCollision(
                requestCode = reqA,
                existingPrayerKey = keyA,
                existingTimeMs = timeMs,
                incomingPrayerKey = keyB,
                incomingTimeMs = timeMs
            ),
            collisions[0]
        )
        // Original descriptors and requestCodes are never altered
        assertEquals(reqA, items[0].requestCode)
        assertEquals(reqB, items[2].requestCode)
    }

    @Test
    fun detectRequestCodeCollisions_ignoresExactDuplicateAndDetectsSameKeyDifferentTime() {
        val t1 = 1_735_689_600_000L
        val t2 = t1 + 15_000L // same minuteBucket, different timestamp
        val req = AthanAlarmPlugin.getDeterministicRequestCode("custom_x", t1)
        assertEquals(req, AthanAlarmPlugin.getDeterministicRequestCode("custom_x", t2))

        // Exact duplicate of same alarm (same prayerKey and same timeMs) is not a collision
        val exactDuplicate = listOf(
            DesiredAlarmDescriptor(requestCode = req, prayerKey = "custom_x", timeMs = t1),
            DesiredAlarmDescriptor(requestCode = req, prayerKey = "custom_x", timeMs = t1)
        )
        assertEquals(0, detectRequestCodeCollisions(exactDuplicate).size)

        // Same key with different timeMs producing the same requestCode IS reported with both times
        val differentTimes = listOf(
            DesiredAlarmDescriptor(requestCode = req, prayerKey = "custom_x", timeMs = t1),
            DesiredAlarmDescriptor(requestCode = req, prayerKey = "custom_x", timeMs = t2)
        )
        val collisions = detectRequestCodeCollisions(differentTimes)
        assertEquals(1, collisions.size)
        assertEquals(t1, collisions[0].existingTimeMs)
        assertEquals(t2, collisions[0].incomingTimeMs)
    }
}

