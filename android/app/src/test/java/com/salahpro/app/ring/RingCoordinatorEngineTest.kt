package com.salahpro.app.ring

import com.salahpro.app.ring.RingCoordinatorEngine.CoordinatorCommand
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Pure JVM unit tests for Commit 3b-1 (RingCoordinatorEngine).
 */
class RingCoordinatorEngineTest {

    private fun makeRequest(
        id: String,
        alarmType: String,
        minuteBucket: Long = 1000L,
        listOrder: Int = 0,
        createdAtMs: Long = 60_000_000L,
        measuredDurationMs: Long? = null,
        scheduledTimeMs: Long = minuteBucket * 60_000L,
        prayerKey: String = ""
    ): RingRequest {
        return RingRequest(
            requestId = "req_$id",
            triggerId = "trig_$id",
            alarmType = alarmType,
            listOrder = listOrder,
            scheduledMinuteBucket = minuteBucket,
            createdAtMs = createdAtMs,
            soundSource = RingAudioSource.RawResource("reminder"),
            notifyMode = "both",
            measuredDurationMs = measuredDurationMs,
            title = "Title $id",
            soundType = "reminder",
            scheduledTimeMs = scheduledTimeMs,
            prayerKey = prayerKey
        )
    }

    @Test
    fun athanPreemptsActiveCustom_stopsImmediately_andResumesCustomAfter2000msGap() {
        val engine = RingCoordinatorEngine()
        val t0 = 60_000_000L
        val custom = makeRequest("custom_1", "custom", createdAtMs = t0)
        val athan = makeRequest("asr", "athan", createdAtMs = t0 + 2_000L, scheduledTimeMs = t0 + 2_000L, prayerKey = "Asr")

        // Custom enters 200ms coalesce window and starts on timeout
        val enqueueCustom = engine.enqueue(custom, nowMs = t0)
        assertTrue(enqueueCustom.any { it is CoordinatorCommand.ScheduleCoalesceTimer && it.delayMs == 200L })
        val startCustom = engine.onCoalesceTimeout(nowMs = t0 + 200L)
        assertEquals(custom.requestId, startCustom.filterIsInstance<CoordinatorCommand.StartPlayback>().single().request.requestId)
        engine.onPlaybackStarted(custom.requestId, nowMs = t0 + 220L)

        // Athan arrives at t0 + 2_000L -> stops custom immediately & starts athan immediately
        val preemptCmds = engine.enqueue(athan, nowMs = t0 + 2_000L)
        val stopCmd = preemptCmds.filterIsInstance<CoordinatorCommand.StopPlayback>().single()
        assertEquals(custom.requestId, stopCmd.requestId)
        val startAthanCmd = preemptCmds.filterIsInstance<CoordinatorCommand.StartPlayback>().single()
        assertEquals(athan.requestId, startAthanCmd.request.requestId)
        engine.onPlaybackStarted(athan.requestId, nowMs = t0 + 2_020L)

        // Athan completes -> schedules 2000ms gap; custom not started yet
        val completeCmds = engine.onPlaybackCompleted(athan.requestId, "completed", nowMs = t0 + 180_000L)
        assertTrue(completeCmds.filterIsInstance<CoordinatorCommand.StartPlayback>().isEmpty())
        val gapCmd = completeCmds.filterIsInstance<CoordinatorCommand.ScheduleGapTimer>().single()
        assertEquals(2_000L, gapCmd.delayMs)

        // After 2000ms gap -> deferred custom resumes
        val afterGapCmds = engine.onGapTimeout(nowMs = t0 + 182_000L)
        val resumeCustom = afterGapCmds.filterIsInstance<CoordinatorCommand.StartPlayback>().single()
        assertEquals(custom.requestId, resumeCustom.request.requestId)
    }

    @Test
    fun customArrivingDuringActiveAthan_isDeferredAndPlaysAfter2000msGap() {
        val engine = RingCoordinatorEngine()
        val t0 = 60_000_000L
        val athan = makeRequest("dhuhr", "athan", createdAtMs = t0, scheduledTimeMs = t0, prayerKey = "Dhuhr")
        val custom = makeRequest("custom_during", "custom", createdAtMs = t0 + 5_000L)

        val startAthan = engine.enqueue(athan, nowMs = t0)
        assertEquals(athan.requestId, startAthan.filterIsInstance<CoordinatorCommand.StartPlayback>().single().request.requestId)
        engine.onPlaybackStarted(athan.requestId, nowMs = t0 + 20L)

        val deferCustom = engine.enqueue(custom, nowMs = t0 + 5_000L)
        assertTrue(deferCustom.filterIsInstance<CoordinatorCommand.StartPlayback>().isEmpty())
        assertTrue(deferCustom.filterIsInstance<CoordinatorCommand.ScheduleCoalesceTimer>().isEmpty())
        assertEquals(RingOutcome.DEFERRED, deferCustom.filterIsInstance<CoordinatorCommand.RecordLog>().single().outcome)

        val completeCmds = engine.onPlaybackCompleted(athan.requestId, "completed", nowMs = t0 + 180_000L)
        assertEquals(2_000L, completeCmds.filterIsInstance<CoordinatorCommand.ScheduleGapTimer>().single().delayMs)

        val gapCmds = engine.onGapTimeout(nowMs = t0 + 182_000L)
        assertEquals(custom.requestId, gapCmds.filterIsInstance<CoordinatorCommand.StartPlayback>().single().request.requestId)
    }

    @Test
    fun twoSameMinuteAlarmsInside200ms_coalesceAndPlayInListOrderWith2000msGap() {
        val engine = RingCoordinatorEngine()
        val bucket = 1000L
        val t0 = bucket * 60_000L
        // Intentionally deliver listOrder=1 first, then listOrder=0 within 200ms
        val customSecondInList = makeRequest("second", "custom", minuteBucket = bucket, listOrder = 1, createdAtMs = t0)
        val customFirstInList = makeRequest("first", "custom", minuteBucket = bucket, listOrder = 0, createdAtMs = t0 + 50L)

        val cmd1 = engine.enqueue(customSecondInList, nowMs = t0)
        assertEquals(200L, cmd1.filterIsInstance<CoordinatorCommand.ScheduleCoalesceTimer>().single().delayMs)
        val cmd2 = engine.enqueue(customFirstInList, nowMs = t0 + 50L)
        assertTrue(cmd2.filterIsInstance<CoordinatorCommand.ScheduleCoalesceTimer>().isEmpty())

        val flushCmds = engine.onCoalesceTimeout(nowMs = t0 + 200L)
        val startedFirst = flushCmds.filterIsInstance<CoordinatorCommand.StartPlayback>().single()
        assertEquals(customFirstInList.requestId, startedFirst.request.requestId)
        engine.onPlaybackStarted(customFirstInList.requestId, nowMs = t0 + 220L)

        val doneFirst = engine.onPlaybackCompleted(customFirstInList.requestId, "completed", nowMs = t0 + 10_000L)
        assertEquals(2_000L, doneFirst.filterIsInstance<CoordinatorCommand.ScheduleGapTimer>().single().delayMs)

        val afterGap = engine.onGapTimeout(nowMs = t0 + 12_000L)
        val startedSecond = afterGap.filterIsInstance<CoordinatorCommand.StartPlayback>().single()
        assertEquals(customSecondInList.requestId, startedSecond.request.requestId)
    }

    @Test
    fun athanArrivingWhileCustomIsIn200msCoalesceWindow_startsImmediatelyWithoutWaiting200ms() {
        val engine = RingCoordinatorEngine()
        val t0 = 60_000_000L
        val custom = makeRequest("custom_coalescing", "custom", createdAtMs = t0)
        val athan = makeRequest("maghrib", "athan", createdAtMs = t0 + 50L, scheduledTimeMs = t0 + 50L, prayerKey = "Maghrib")

        engine.enqueue(custom, nowMs = t0)
        val athanCmds = engine.enqueue(athan, nowMs = t0 + 50L)

        assertTrue(athanCmds.any { it is CoordinatorCommand.CancelCoalesceTimer })
        val started = athanCmds.filterIsInstance<CoordinatorCommand.StartPlayback>().single()
        assertEquals(athan.requestId, started.request.requestId)

        // Coalesce timer firing late is a safe no-op
        assertTrue(engine.onCoalesceTimeout(nowMs = t0 + 200L).isEmpty())

        engine.onPlaybackStarted(athan.requestId, nowMs = t0 + 70L)
        engine.onPlaybackCompleted(athan.requestId, "completed", nowMs = t0 + 180_000L)
        val resumed = engine.onGapTimeout(nowMs = t0 + 182_000L)
        assertEquals(custom.requestId, resumed.filterIsInstance<CoordinatorCommand.StartPlayback>().single().request.requestId)
    }

    @Test
    fun dhikrDeferredWithin600000msPlays_andOver600000msIsSkipped() {
        val t0 = 60_000_000L

        // Case 1: exactly 600_000ms -> plays
        val engineOk = RingCoordinatorEngine()
        val athan1 = makeRequest("a1", "athan", createdAtMs = t0, scheduledTimeMs = t0)
        val dhikr1 = makeRequest("d1", "dhikr", createdAtMs = t0 + 1_000L)
        engineOk.enqueue(athan1, nowMs = t0)
        engineOk.onPlaybackStarted(athan1.requestId, nowMs = t0 + 10L)
        engineOk.enqueue(dhikr1, nowMs = t0 + 1_000L) // enqueuedAtMs = t0 + 1_000
        engineOk.onPlaybackCompleted(athan1.requestId, "completed", nowMs = t0 + 599_000L)
        val atExactCap = engineOk.onGapTimeout(nowMs = t0 + 601_000L) // 600_000ms elapsed since t0 + 1_000
        assertEquals(dhikr1.requestId, atExactCap.filterIsInstance<CoordinatorCommand.StartPlayback>().single().request.requestId)

        // Case 2: 600_001ms -> skipped with dhikr_defer_expired_10m
        val engineExp = RingCoordinatorEngine()
        val athan2 = makeRequest("a2", "athan", createdAtMs = t0, scheduledTimeMs = t0)
        val dhikr2 = makeRequest("d2", "dhikr", createdAtMs = t0 + 1_000L)
        engineExp.enqueue(athan2, nowMs = t0)
        engineExp.onPlaybackStarted(athan2.requestId, nowMs = t0 + 10L)
        engineExp.enqueue(dhikr2, nowMs = t0 + 1_000L)
        engineExp.onPlaybackCompleted(athan2.requestId, "completed", nowMs = t0 + 599_001L)
        val pastCap = engineExp.onGapTimeout(nowMs = t0 + 601_001L) // 600_001ms elapsed
        assertTrue(pastCap.filterIsInstance<CoordinatorCommand.StartPlayback>().isEmpty())
        val skipLog = pastCap.filterIsInstance<CoordinatorCommand.RecordLog>().single()
        assertEquals(RingOutcome.SKIPPED, skipLog.outcome)
        assertEquals("dhikr_defer_expired_10m", skipLog.reason)
    }

    @Test
    fun dhikrPreemptedBeforeOnPlaybackStarted_preservesOriginalEnqueuedAtMs_andExpiresIfOver10m() {
        val t0 = 60_000_000L

        // Part 1: preempted before onPlaybackStarted -> retains original enqueuedAtMs (not refreshed)
        val engineKeep = RingCoordinatorEngine()
        val athan1 = makeRequest("a1", "athan", createdAtMs = t0, scheduledTimeMs = t0)
        val dhikr = makeRequest("d_bug", "dhikr", createdAtMs = t0 + 1_000L)
        val athan2 = makeRequest("a2", "athan", createdAtMs = t0 + 300_000L, scheduledTimeMs = t0 + 300_000L)

        engineKeep.enqueue(athan1, nowMs = t0)
        engineKeep.onPlaybackStarted(athan1.requestId, nowMs = t0 + 10L)
        engineKeep.enqueue(dhikr, nowMs = t0 + 1_000L) // original enqueuedAtMs = t0 + 1_000L
        engineKeep.onPlaybackCompleted(athan1.requestId, "completed", nowMs = t0 + 297_950L)

        // Popped at t0 + 299_950L, BEFORE onPlaybackStarted arrives, athan2 preempts at t0 + 300_000L
        val popCmds = engineKeep.onGapTimeout(nowMs = t0 + 299_950L)
        assertEquals(dhikr.requestId, popCmds.filterIsInstance<CoordinatorCommand.StartPlayback>().single().request.requestId)
        engineKeep.enqueue(athan2, nowMs = t0 + 300_000L)

        val reQueuedDhikr = engineKeep.getQueuedRequests().single()
        assertEquals(t0 + 1_000L, reQueuedDhikr.enqueuedAtMs)

        // Part 2: original enqueuedAtMs is > 10m old after athan2 finishes -> must be skipped
        engineKeep.onPlaybackStarted(athan2.requestId, nowMs = t0 + 300_020L)
        engineKeep.onPlaybackCompleted(athan2.requestId, "completed", nowMs = t0 + 600_000L)
        val afterSecondAthan = engineKeep.onGapTimeout(nowMs = t0 + 602_000L) // 601_000ms since t0 + 1_000L
        assertTrue(afterSecondAthan.filterIsInstance<CoordinatorCommand.StartPlayback>().isEmpty())
        val skipLog = afterSecondAthan.filterIsInstance<CoordinatorCommand.RecordLog>().single()
        assertEquals(RingOutcome.SKIPPED, skipLog.outcome)
        assertEquals("dhikr_defer_expired_10m", skipLog.reason)
    }

    @Test
    fun duplicateTriggerIdWithin200ms_resultsInSingleStart() {
        val engine = RingCoordinatorEngine()
        val t0 = 60_000_000L
        val first = makeRequest("dup_a", "custom", createdAtMs = t0).copy(requestId = "req_1", triggerId = "same_trig")
        val duplicate = makeRequest("dup_b", "custom", createdAtMs = t0 + 80L).copy(requestId = "req_2", triggerId = "same_trig")

        engine.enqueue(first, nowMs = t0)
        val dupCmds = engine.enqueue(duplicate, nowMs = t0 + 80L)
        val skipLog = dupCmds.filterIsInstance<CoordinatorCommand.RecordLog>().single()
        assertEquals(RingOutcome.SKIPPED, skipLog.outcome)
        assertEquals("duplicate_or_stale", skipLog.reason)

        val flushCmds = engine.onCoalesceTimeout(nowMs = t0 + 200L)
        val starts = flushCmds.filterIsInstance<CoordinatorCommand.StartPlayback>()
        assertEquals(1, starts.size)
        assertEquals("req_1", starts.single().request.requestId)
    }

    @Test
    fun staleAthanOlderThan3Minutes_isSkipped() {
        val engine = RingCoordinatorEngine()
        val scheduledAt = 60_000_000L
        val staleAthan = makeRequest("fajr", "athan", createdAtMs = scheduledAt, scheduledTimeMs = scheduledAt, prayerKey = "Fajr")

        val cmds = engine.enqueue(staleAthan, nowMs = scheduledAt + 180_001L)
        assertTrue(cmds.filterIsInstance<CoordinatorCommand.StartPlayback>().isEmpty())
        val skipLog = cmds.filterIsInstance<CoordinatorCommand.RecordLog>().single()
        assertEquals(RingOutcome.SKIPPED, skipLog.outcome)
        assertEquals("stale_athan", skipLog.reason)
        assertFalse(engine.isAudioActive())
    }

    @Test
    fun safetyTimeoutValues_useResolveSafetyTimeoutMsDirectly() {
        val engine = RingCoordinatorEngine()
        val t0 = 60_000_000L

        val measuredAthan = makeRequest("a1", "athan", createdAtMs = t0, scheduledTimeMs = t0, measuredDurationMs = 185_000L)
        val a1Cmd = engine.enqueue(measuredAthan, nowMs = t0).filterIsInstance<CoordinatorCommand.StartPlayback>().single()
        assertEquals(215_000L, a1Cmd.safetyTimeoutMs)
        engine.stopCurrent("test_reset", t0 + 10L)
        engine.onGapTimeout(t0 + 2_010L)

        val unmeasuredAthan = makeRequest("a2", "athan", createdAtMs = t0 + 3_000L, scheduledTimeMs = t0 + 3_000L, measuredDurationMs = null)
        val a2Cmd = engine.enqueue(unmeasuredAthan, nowMs = t0 + 3_000L).filterIsInstance<CoordinatorCommand.StartPlayback>().single()
        assertEquals(270_000L, a2Cmd.safetyTimeoutMs)
        engine.stopCurrent("test_reset", t0 + 3_010L)
        engine.onGapTimeout(t0 + 5_010L)

        val measuredCustom = makeRequest("c1", "custom", createdAtMs = t0 + 6_000L, measuredDurationMs = 10_000L)
        engine.enqueue(measuredCustom, nowMs = t0 + 6_000L)
        val c1Cmd = engine.onCoalesceTimeout(nowMs = t0 + 6_200L).filterIsInstance<CoordinatorCommand.StartPlayback>().single()
        assertEquals(40_000L, c1Cmd.safetyTimeoutMs)
        engine.stopCurrent("test_reset", t0 + 6_210L)
        engine.onGapTimeout(t0 + 8_210L)

        val unmeasuredCustom = makeRequest("c2", "custom", createdAtMs = t0 + 9_000L, measuredDurationMs = null)
        engine.enqueue(unmeasuredCustom, nowMs = t0 + 9_000L)
        val c2Cmd = engine.onCoalesceTimeout(nowMs = t0 + 9_200L).filterIsInstance<CoordinatorCommand.StartPlayback>().single()
        assertEquals(90_000L, c2Cmd.safetyTimeoutMs)
    }

    @Test
    fun safetyTimeoutExpiry_emitsStopPlaybackAndStarts2000msGap() {
        val engine = RingCoordinatorEngine()
        val t0 = 60_000_000L
        val athan = makeRequest("isha", "athan", createdAtMs = t0, scheduledTimeMs = t0, measuredDurationMs = 185_000L)

        engine.enqueue(athan, nowMs = t0)
        engine.onPlaybackStarted(athan.requestId, nowMs = t0 + 20L)

        val timeoutCmds = engine.onSafetyTimeout(athan.requestId, nowMs = t0 + 215_000L)
        val stopCmd = timeoutCmds.filterIsInstance<CoordinatorCommand.StopPlayback>().single()
        assertEquals(athan.requestId, stopCmd.requestId)
        assertEquals("safety_timeout", stopCmd.reason)

        val gapCmd = timeoutCmds.filterIsInstance<CoordinatorCommand.ScheduleGapTimer>().single()
        assertEquals(2_000L, gapCmd.delayMs)

        val event = timeoutCmds.filterIsInstance<CoordinatorCommand.EmitEvent>().single().event
        assertEquals(RingEventType.AUDIO_COMPLETED, event.type)
        assertEquals("safety_timeout", event.reason)
        assertNull(engine.getActiveRequest())
        assertTrue(engine.isInGap())
    }

    @Test
    fun stopOrDropCustomAlarm_whileAthanRinging_dropsOnlyDeferredCustomWithoutKillingAthan() {
        val engine = RingCoordinatorEngine()
        val t0 = 60_000_000L
        val athan = makeRequest("dhuhr", "athan", createdAtMs = t0, scheduledTimeMs = t0, prayerKey = "Dhuhr")
        val targetCustom = makeRequest("c_drop", "custom", createdAtMs = t0 + 1_000L, prayerKey = "custom_c_drop_1735689600000")
        val otherCustom = makeRequest("c_keep", "custom", createdAtMs = t0 + 2_000L, prayerKey = "custom_c_keep_1735689600000")

        engine.enqueue(athan, nowMs = t0)
        engine.onPlaybackStarted(athan.requestId, nowMs = t0 + 20L)
        engine.enqueue(targetCustom, nowMs = t0 + 1_000L)
        engine.enqueue(otherCustom, nowMs = t0 + 2_000L)

        val dropCmds = engine.stopOrDropCustomAlarm(alarmId = "c_drop", reason = "user_stop_custom", nowMs = t0 + 3_000L)

        assertTrue("Must NOT emit StopPlayback while Athan is active", dropCmds.filterIsInstance<CoordinatorCommand.StopPlayback>().isEmpty())
        assertEquals(athan.requestId, engine.getActiveRequest()?.requestId)
        assertEquals(listOf(otherCustom.requestId), engine.getQueuedRequests().map { it.requestId })
        val skipLog = dropCmds.filterIsInstance<CoordinatorCommand.RecordLog>().single()
        assertEquals("ring_coord_skip", skipLog.stage)
        assertEquals("user_dismissed_custom", skipLog.reason)

        // When Athan finishes and 2s gap elapses, only otherCustom plays
        engine.onPlaybackCompleted(athan.requestId, "completed", nowMs = t0 + 180_000L)
        val afterGap = engine.onGapTimeout(nowMs = t0 + 182_000L)
        assertEquals(otherCustom.requestId, afterGap.filterIsInstance<CoordinatorCommand.StartPlayback>().single().request.requestId)
    }

    @Test
    fun stopOrDropCustomAlarm_whenCustomIsActiveOrInCoalesceWindow_stopsOrCancelsCleanly() {
        val engine = RingCoordinatorEngine()
        val t0 = 60_000_000L

        // Case 1: Inside 200ms coalesce window -> cancels coalesce timer and prevents playback
        val coalesced = makeRequest("c_coal", "custom", createdAtMs = t0, prayerKey = "custom_c_coal_1735689600000")
        engine.enqueue(coalesced, nowMs = t0)
        val cancelCoalCmds = engine.stopOrDropCustomAlarm(alarmId = "c_coal", nowMs = t0 + 50L)
        assertTrue(cancelCoalCmds.any { it is CoordinatorCommand.CancelCoalesceTimer })
        assertTrue(engine.onCoalesceTimeout(nowMs = t0 + 200L).isEmpty())

        // Case 2: Actively playing custom alarm -> emits StopPlayback and starts 2000ms gap
        val activeCustom = makeRequest("c_active", "custom", createdAtMs = t0 + 1_000L, prayerKey = "custom_c_active_1735689600000")
        engine.enqueue(activeCustom, nowMs = t0 + 1_000L)
        engine.onCoalesceTimeout(nowMs = t0 + 1_200L)
        engine.onPlaybackStarted(activeCustom.requestId, nowMs = t0 + 1_220L)

        val stopCmds = engine.stopOrDropCustomAlarm(alarmId = "c_active", reason = "user_stop_custom", nowMs = t0 + 3_000L)
        val stopCmd = stopCmds.filterIsInstance<CoordinatorCommand.StopPlayback>().single()
        assertEquals(activeCustom.requestId, stopCmd.requestId)
        assertEquals("user_stop_custom", stopCmd.reason)
        assertNull(engine.getActiveRequest())
        assertTrue(engine.isInGap())
    }

    @Test
    fun stopOrDropCustomAlarm_fromNotification_stopsOnlyMatchingKeyWithUserStopNotificationReason() {
        val engine = RingCoordinatorEngine()
        val t0 = 60_000_000L
        val targetKey = "custom_duha_1735689600000"
        val otherKey = "custom_adhkar_1735689600000"
        val targetAlarm = makeRequest("duha", "custom", listOrder = 0, createdAtMs = t0, prayerKey = targetKey)
        val queuedAlarm = makeRequest("adhkar", "custom", listOrder = 1, createdAtMs = t0 + 50L, prayerKey = otherKey)

        engine.enqueue(targetAlarm, nowMs = t0)
        engine.enqueue(queuedAlarm, nowMs = t0 + 50L)
        engine.onCoalesceTimeout(nowMs = t0 + 200L)
        engine.onPlaybackStarted(targetAlarm.requestId, nowMs = t0 + 220L)

        val stopCmds = engine.stopOrDropCustomAlarm(
            alarmId = targetKey,
            reason = CustomAlarmStopNotificationPolicy.REASON_USER_STOP_NOTIFICATION,
            nowMs = t0 + 2_000L
        )

        val stopCmd = stopCmds.filterIsInstance<CoordinatorCommand.StopPlayback>().single()
        assertEquals(targetAlarm.requestId, stopCmd.requestId)
        assertEquals("user_stop_notification", stopCmd.reason)

        val completeLog = stopCmds.filterIsInstance<CoordinatorCommand.RecordLog>().single()
        assertEquals("ring_coord_complete", completeLog.stage)
        assertEquals("user_stop_notification", completeLog.reason)

        // Second custom alarm remains queued and plays after the 2000ms gap
        assertEquals(listOf(queuedAlarm.requestId), engine.getQueuedRequests().map { it.requestId })
        val afterGap = engine.onGapTimeout(nowMs = t0 + 4_000L)
        assertEquals(queuedAlarm.requestId, afterGap.filterIsInstance<CoordinatorCommand.StartPlayback>().single().request.requestId)
    }

    @Test
    fun stopOrDropCustomAlarm_afterRingAlreadyEnded_isHarmlessNoOp() {
        val engine = RingCoordinatorEngine()
        val t0 = 60_000_000L
        val targetKey = "custom_finished_1735689600000"
        val finishedAlarm = makeRequest("finished", "custom", createdAtMs = t0, prayerKey = targetKey)

        engine.enqueue(finishedAlarm, nowMs = t0)
        engine.onCoalesceTimeout(nowMs = t0 + 200L)
        engine.onPlaybackStarted(finishedAlarm.requestId, nowMs = t0 + 220L)
        engine.onPlaybackCompleted(finishedAlarm.requestId, "completed", nowMs = t0 + 5_000L)
        engine.onGapTimeout(nowMs = t0 + 7_000L)

        val afterEndCmds = engine.stopOrDropCustomAlarm(
            alarmId = targetKey,
            reason = CustomAlarmStopNotificationPolicy.REASON_USER_STOP_NOTIFICATION,
            nowMs = t0 + 10_000L
        )
        assertTrue(afterEndCmds.isEmpty())
        assertFalse(engine.isAudioActive())
    }
}
