package com.salahpro.app.ring

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * JVM unit tests for Commit 1 (RingModels & RingQueuePolicy).
 */
class RingQueuePolicyTest {

    private fun makeRequest(
        id: String,
        alarmType: String,
        minuteBucket: Long = 1000L,
        listOrder: Int = 0,
        createdAtMs: Long = 60_000_000L,
        notifyMode: String = "both",
        soundType: String = "reminder",
        soundSource: RingAudioSource = RingAudioSource.RawResource("reminder"),
        measuredDurationMs: Long? = null,
        scheduledTimeMs: Long = minuteBucket * 60_000L
    ): RingRequest {
        return RingRequest(
            requestId = "req_$id",
            triggerId = "trig_$id",
            alarmType = alarmType,
            listOrder = listOrder,
            scheduledMinuteBucket = minuteBucket,
            createdAtMs = createdAtMs,
            soundSource = soundSource,
            notifyMode = notifyMode,
            measuredDurationMs = measuredDurationMs,
            title = "Title $id",
            soundType = soundType,
            scheduledTimeMs = scheduledTimeMs
        )
    }

    @Test
    fun approvedConstantsAndFadeInDefaults_matchPlan() {
        assertEquals(2_000L, RingConstants.GAP_AFTER_MS)
        assertEquals(600_000L, RingConstants.DHIKR_MAX_DEFER_MS)
        assertEquals(1_500L, RingConstants.DEFAULT_ATHAN_FADE_IN_MS)
        assertEquals(500L, RingConstants.DEFAULT_CUSTOM_FADE_IN_MS)
        assertEquals(240_000L, RingConstants.DEFAULT_ATHAN_EXPECTED_DURATION_MS)
        assertEquals(30_000L, RingConstants.SAFETY_TIMEOUT_PADDING_MS)
        assertEquals("ring_coordinator_enabled", RingConstants.PREF_RING_COORDINATOR_ENABLED)

        val athan = makeRequest("a", "athan")
        val custom = makeRequest("c", "custom")
        val prealert = makeRequest("p", "prealert")
        val dhikr = makeRequest("d", "dhikr")

        assertEquals(1_500L, athan.fadeInMs)
        assertEquals(500L, custom.fadeInMs)
        assertEquals(500L, prealert.fadeInMs)
        assertEquals(0L, dhikr.fadeInMs)
    }

    @Test
    fun safetyTimeout_usesMeasuredPlus30s_orDefault240sPlus30sForUnmeasuredAthan() {
        val measuredAthan = makeRequest("a1", "athan", measuredDurationMs = 185_000L)
        assertEquals(215_000L, measuredAthan.resolveSafetyTimeoutMs())

        val unmeasuredAthan = makeRequest("a2", "athan", measuredDurationMs = null)
        assertEquals(270_000L, unmeasuredAthan.resolveSafetyTimeoutMs())

        val measuredCustom = makeRequest("c1", "custom", measuredDurationMs = 10_000L)
        assertEquals(40_000L, measuredCustom.resolveSafetyTimeoutMs())

        val unmeasuredCustom = makeRequest("c2", "custom", measuredDurationMs = null)
        assertEquals(90_000L, unmeasuredCustom.resolveSafetyTimeoutMs())
    }

    @Test
    fun customActive_whenAthanArrives_preemptsCustomAndReEnqueuesItDeferred() {
        val t0 = 60_000_000L
        val custom = makeRequest("custom_1", "custom", createdAtMs = t0)
        val athan = makeRequest("asr", "athan", createdAtMs = t0 + 2_000L, scheduledTimeMs = t0 + 2_000L)

        val decision = RingQueuePolicy.decideIncoming(
            currentActive = custom,
            newRequest = athan,
            queue = emptyList(),
            nowMs = t0 + 2_000L
        )

        assertEquals(RingOutcome.PLAYED, decision.outcome)
        assertTrue(decision.shouldStopCurrentImmediately)
        assertTrue(decision.shouldStartNewImmediately)
        assertEquals(athan, decision.activeRequest)
        assertEquals(custom.copy(enqueuedAtMs = t0 + 2_000L), decision.preemptedRequest)
        assertEquals(1, decision.updatedQueue.size)
        assertEquals(custom.triggerId, decision.updatedQueue.first().triggerId)

        val popped = RingQueuePolicy.popNextPlayable(decision.updatedQueue, nowMs = t0 + 180_000L)
        assertEquals(custom.triggerId, popped.nextRequest?.triggerId)
        assertTrue(popped.remainingQueue.isEmpty())
    }

    @Test
    fun athanActive_whenCustomArrives_defersCustomInQueue() {
        val t0 = 60_000_000L
        val athan = makeRequest("asr", "athan", createdAtMs = t0, scheduledTimeMs = t0)
        val custom = makeRequest("custom_1", "custom", createdAtMs = t0 + 500L)

        val decision = RingQueuePolicy.decideIncoming(
            currentActive = athan,
            newRequest = custom,
            queue = emptyList(),
            nowMs = t0 + 500L
        )

        assertEquals(RingOutcome.DEFERRED, decision.outcome)
        assertFalse(decision.shouldStopCurrentImmediately)
        assertFalse(decision.shouldStartNewImmediately)
        assertEquals(athan, decision.activeRequest)
        assertEquals(1, decision.updatedQueue.size)
        assertEquals(custom.triggerId, decision.updatedQueue.first().triggerId)
    }

    @Test
    fun fourPriorityLevels_andSameMinuteListOrder_areRespectedDeterministically() {
        val baseBucket = 1000L
        val t0 = baseBucket * 60_000L

        val dhikr = makeRequest("dhikr", "dhikr", minuteBucket = baseBucket, listOrder = 0, createdAtMs = t0)
        val prealert = makeRequest("pre", "prealert", minuteBucket = baseBucket, listOrder = 0, createdAtMs = t0 + 10)
        val customB = makeRequest("cB", "custom", minuteBucket = baseBucket, listOrder = 1, createdAtMs = t0 + 5)
        val customA = makeRequest("cA", "custom", minuteBucket = baseBucket, listOrder = 0, createdAtMs = t0 + 20)
        val athan = makeRequest("fajr", "athan", minuteBucket = baseBucket, listOrder = 0, createdAtMs = t0 + 30)

        // Enqueue in reverse / mixed order while another athan is active
        val sorted = listOf(dhikr, prealert, customB, customA, athan).sortedWith(RingQueuePolicy.queueComparator)

        assertEquals(
            listOf("trig_fajr", "trig_cA", "trig_cB", "trig_pre", "trig_dhikr"),
            sorted.map { it.triggerId }
        )
    }

    @Test
    fun dhikrDeferredWithin10MinutesPlays_andOver10MinutesIsSkippedWithNextItemPopped() {
        val t0 = 60_000_000L
        val dhikr = makeRequest("dhikr_1", "dhikr", createdAtMs = t0)
        val postalert = makeRequest("post_1", "postalert", createdAtMs = t0 + 1_000L)

        // Exactly at 600_000ms (not expired yet)
        val atBoundary = RingQueuePolicy.popNextPlayable(listOf(dhikr), nowMs = t0 + 600_000L)
        assertEquals(dhikr.triggerId, atBoundary.nextRequest?.triggerId)
        assertTrue(atBoundary.skippedRequests.isEmpty())

        // Past 600_000ms: expired -> SKIPPED, no next item
        val expiredOnly = RingQueuePolicy.popNextPlayable(listOf(dhikr), nowMs = t0 + 600_001L)
        assertNull(expiredOnly.nextRequest)
        assertEquals(1, expiredOnly.skippedRequests.size)
        assertEquals(RingOutcome.SKIPPED, expiredOnly.skippedRequests.first().outcome)
        assertEquals("dhikr_defer_expired_10m", expiredOnly.skippedRequests.first().reason)

        // Expired dhikr in queue alongside non-expiring postalert -> skips dhikr and pops postalert
        val mixedQueue = listOf(postalert, dhikr)
        val poppedMixed = RingQueuePolicy.popNextPlayable(mixedQueue, nowMs = t0 + 600_001L)
        assertEquals(postalert.triggerId, poppedMixed.nextRequest?.triggerId)
        assertTrue(poppedMixed.remainingQueue.isEmpty())
        assertEquals(1, poppedMixed.skippedRequests.size)
        assertEquals("dhikr_defer_expired_10m", poppedMixed.skippedRequests.first().reason)
        val dhikrFresh = makeRequest("dhikr_2", "dhikr", createdAtMs = t0 + 500_000L)
        val twoDhikr = RingQueuePolicy.popNextPlayable(listOf(dhikr, dhikrFresh), nowMs = t0 + 600_001L)
        assertEquals(dhikrFresh.triggerId, twoDhikr.nextRequest?.triggerId)
        assertEquals(1, twoDhikr.skippedRequests.size)
        assertEquals("dhikr_defer_expired_10m", twoDhikr.skippedRequests.first().reason)
    }

    @Test
    fun silentAndNotificationOnly_andDuplicatesAndStaleAthan_areSkipped() {
        val t0 = 60_000_000L
        val notifOnly = makeRequest("n1", "custom", notifyMode = "notification", createdAtMs = t0)
        val soundSilent = makeRequest("s1", "custom", soundType = "silent", createdAtMs = t0)
        val soundVibrate = makeRequest("v1", "custom", soundType = "vibrate", createdAtMs = t0)
        val sourceSilent = makeRequest("ss1", "custom", soundSource = RingAudioSource.Silent, createdAtMs = t0)

        listOf(notifOnly, soundSilent, soundVibrate, sourceSilent).forEach { req ->
            val res = RingQueuePolicy.decideIncoming(null, req, emptyList(), nowMs = t0)
            assertEquals(RingOutcome.SKIPPED, res.outcome)
            assertFalse(res.shouldStartNewImmediately)
        }

        val activeAthan = makeRequest("asr", "athan", createdAtMs = t0, scheduledTimeMs = t0)
        val dupActive = RingQueuePolicy.decideIncoming(activeAthan, activeAthan.copy(requestId = "req_dup"), emptyList(), nowMs = t0 + 1_000L)
        assertEquals(RingOutcome.SKIPPED, dupActive.outcome)

        val dupCompleted = RingQueuePolicy.decideIncoming(null, activeAthan, emptyList(), nowMs = t0 + 1_000L, completedTriggerIds = setOf(activeAthan.triggerId))
        assertEquals(RingOutcome.SKIPPED, dupCompleted.outcome)

        val staleAthan = makeRequest("dhuhr", "athan", createdAtMs = t0, scheduledTimeMs = t0)
        val staleRes = RingQueuePolicy.decideIncoming(null, staleAthan, emptyList(), nowMs = t0 + RingConstants.DEFAULT_STALE_ATHAN_WINDOW_MS + 1L)
        assertEquals(RingOutcome.SKIPPED, staleRes.outcome)
        assertEquals("stale_athan", staleRes.reason)
    }

    @Test
    fun dhikrActive_preemptedByAthanAt700sAfterCreated_playsWhenPoppedOneSecondLater() {
        val t0 = 60_000_000L
        val dhikr = makeRequest("dhikr_active", "dhikr", createdAtMs = t0)
        assertNull(dhikr.enqueuedAtMs)

        val preemptAt = t0 + 700_000L // 700s after createdAt (> 600_000ms limit from creation)
        val athan = makeRequest("maghrib", "athan", createdAtMs = preemptAt, scheduledTimeMs = preemptAt)

        val preemptDecision = RingQueuePolicy.decideIncoming(
            currentActive = dhikr,
            newRequest = athan,
            queue = emptyList(),
            nowMs = preemptAt
        )

        assertEquals(RingOutcome.PLAYED, preemptDecision.outcome)
        assertTrue(preemptDecision.shouldStopCurrentImmediately)
        assertEquals(preemptAt, preemptDecision.preemptedRequest?.enqueuedAtMs)
        assertEquals(1, preemptDecision.updatedQueue.size)
        assertEquals(preemptAt, preemptDecision.updatedQueue.first().enqueuedAtMs)

        // 1 second after preemption (701s after createdAt): must play, NOT expire
        val popAt = preemptAt + 1_000L
        val popped = RingQueuePolicy.popNextPlayable(preemptDecision.updatedQueue, nowMs = popAt)
        assertEquals(dhikr.triggerId, popped.nextRequest?.triggerId)
        assertTrue(popped.skippedRequests.isEmpty())

        // Expiry is still enforced 600_001ms after deferral timestamp
        val expiredLater = RingQueuePolicy.popNextPlayable(preemptDecision.updatedQueue, nowMs = preemptAt + 600_001L)
        assertNull(expiredLater.nextRequest)
        assertEquals(1, expiredLater.skippedRequests.size)
        assertEquals("dhikr_defer_expired_10m", expiredLater.skippedRequests.first().reason)
    }

    @Test
    fun unknownAlarmType_khushu_returnsErrorWithUnknownAlarmTypeReason() {
        val t0 = 60_000_000L
        assertNull(RingPriority.fromAlarmType("khushu"))

        val khushuReq = makeRequest("khushu_1", "khushu", createdAtMs = t0)
        assertNull(khushuReq.priority)

        val decision = RingQueuePolicy.decideIncoming(
            currentActive = null,
            newRequest = khushuReq,
            queue = emptyList(),
            nowMs = t0
        )

        assertEquals(RingOutcome.ERROR, decision.outcome)
        assertEquals("unknown_alarm_type", decision.reason)
        assertNull(decision.activeRequest)
        assertFalse(decision.shouldStartNewImmediately)
        assertFalse(decision.shouldStopCurrentImmediately)
        assertTrue(decision.updatedQueue.isEmpty())
    }

    @Test
    fun twoCustomAlarms_samePriorityAndMinute_firstTakesTurnAndSecondIsDeferred() {
        val bucket = 1000L
        val t0 = bucket * 60_000L
        val firstCustom = makeRequest("custom_first", "custom", minuteBucket = bucket, listOrder = 0, createdAtMs = t0)
        val secondCustom = makeRequest("custom_second", "custom", minuteBucket = bucket, listOrder = 1, createdAtMs = t0)

        val firstDecision = RingQueuePolicy.decideIncoming(
            currentActive = null,
            newRequest = firstCustom,
            queue = emptyList(),
            nowMs = t0
        )
        assertEquals(RingOutcome.PLAYED, firstDecision.outcome)
        assertTrue(firstDecision.shouldStartNewImmediately)
        assertEquals(firstCustom.triggerId, firstDecision.activeRequest?.triggerId)

        val secondArriveAt = t0 + 100L
        val secondDecision = RingQueuePolicy.decideIncoming(
            currentActive = firstDecision.activeRequest,
            newRequest = secondCustom,
            queue = firstDecision.updatedQueue,
            nowMs = secondArriveAt
        )
        assertEquals(RingOutcome.DEFERRED, secondDecision.outcome)
        assertFalse(secondDecision.shouldStartNewImmediately)
        assertFalse(secondDecision.shouldStopCurrentImmediately)
        assertEquals(firstCustom.triggerId, secondDecision.activeRequest?.triggerId)
        assertEquals(1, secondDecision.updatedQueue.size)
        assertEquals(secondCustom.triggerId, secondDecision.updatedQueue.first().triggerId)
        assertEquals(secondArriveAt, secondDecision.updatedQueue.first().enqueuedAtMs)

        val nextUp = RingQueuePolicy.popNextPlayable(secondDecision.updatedQueue, nowMs = t0 + 5_000L)
        assertEquals(secondCustom.triggerId, nextUp.nextRequest?.triggerId)
        assertTrue(nextUp.remainingQueue.isEmpty())
    }

    @Test
    fun repeatedPreemption_ofSameDhikr_keepsFirstEnqueuedAtMs_andEnforces10mCapFromFirstDefer() {
        val t0 = 60_000_000L
        val dhikr = makeRequest("dhikr_repeat", "dhikr", createdAtMs = t0)
        val custom = makeRequest("custom_p", "custom", createdAtMs = t0 + 10_000L)
        val athan = makeRequest("asr", "athan", createdAtMs = t0 + 500_000L, scheduledTimeMs = t0 + 500_000L)

        val firstPreemptAt = t0 + 10_000L
        val firstDecision = RingQueuePolicy.decideIncoming(
            currentActive = dhikr,
            newRequest = custom,
            queue = emptyList(),
            nowMs = firstPreemptAt
        )
        assertEquals(firstPreemptAt, firstDecision.preemptedRequest?.enqueuedAtMs)

        // Repeated preemption of the already-deferred DHIKR (without having been popped to active)
        val secondPreemptAt = t0 + 500_000L
        val secondDecision = RingQueuePolicy.decideIncoming(
            currentActive = firstDecision.preemptedRequest,
            newRequest = athan,
            queue = emptyList(),
            nowMs = secondPreemptAt
        )
        assertEquals(firstPreemptAt, secondDecision.preemptedRequest?.enqueuedAtMs)
        assertEquals(firstPreemptAt, secondDecision.updatedQueue.first().enqueuedAtMs)

        // 10-minute cap is measured from firstPreemptAt, not secondPreemptAt
        val expiredFromFirst = RingQueuePolicy.popNextPlayable(
            secondDecision.updatedQueue,
            nowMs = firstPreemptAt + RingConstants.DHIKR_MAX_DEFER_MS + 1L
        )
        assertNull(expiredFromFirst.nextRequest)
        assertEquals(1, expiredFromFirst.skippedRequests.size)
        assertEquals("dhikr_defer_expired_10m", expiredFromFirst.skippedRequests.first().reason)
    }

    @Test
    fun poppedRequest_startedPlaying_getsFreshEnqueuedAtMsWhenPreemptedAgain() {
        val t0 = 60_000_000L
        val dhikr = makeRequest("dhikr_replayed", "dhikr", createdAtMs = t0)
        val custom = makeRequest("custom_1", "custom", createdAtMs = t0 + 10_000L)

        val firstPreemptAt = t0 + 10_000L
        val firstDecision = RingQueuePolicy.decideIncoming(
            currentActive = dhikr,
            newRequest = custom,
            queue = emptyList(),
            nowMs = firstPreemptAt
        )
        assertEquals(firstPreemptAt, firstDecision.preemptedRequest?.enqueuedAtMs)

        // Popped to become active again -> enqueuedAtMs must be reset
        val popAt = t0 + 60_000L
        val popped = RingQueuePolicy.popNextPlayable(firstDecision.updatedQueue, nowMs = popAt)
        val nowPlayingDhikr = popped.nextRequest!!
        assertEquals(dhikr.triggerId, nowPlayingDhikr.triggerId)
        assertNull(nowPlayingDhikr.enqueuedAtMs)

        // Preempted again much later (after >10m since firstPreemptAt) -> gets fresh enqueuedAtMs
        val secondPreemptAt = t0 + 700_000L
        val athan = makeRequest("maghrib", "athan", createdAtMs = secondPreemptAt, scheduledTimeMs = secondPreemptAt)
        val rePreempt = RingQueuePolicy.decideIncoming(
            currentActive = nowPlayingDhikr,
            newRequest = athan,
            queue = emptyList(),
            nowMs = secondPreemptAt
        )
        assertEquals(secondPreemptAt, rePreempt.preemptedRequest?.enqueuedAtMs)

        // Must still be playable 1s after secondPreemptAt (no stale timestamp expiry)
        val rePopped = RingQueuePolicy.popNextPlayable(rePreempt.updatedQueue, nowMs = secondPreemptAt + 1_000L)
        assertEquals(dhikr.triggerId, rePopped.nextRequest?.triggerId)
        assertNull(rePopped.nextRequest?.enqueuedAtMs)
    }

    @Test
    fun matchesCustomAlarmId_matchesExactCustomKeysAndRejectsAthanOrSubstringCollisions() {
        val fixed = makeRequest("c1", "custom").copy(prayerKey = "custom_101_1735689600000")
        val relative = makeRequest("c2", "custom").copy(prayerKey = "custom_101_dhuhr_1735689600000")
        val snooze = makeRequest("c3", "custom").copy(prayerKey = "custom_snooze_101_snooze_999_1735689600000")
        val otherPrefix = makeRequest("c4", "custom").copy(prayerKey = "custom_101_extra_fajr_1735689600000")
        val athan = makeRequest("f1", "athan").copy(prayerKey = "Fajr")

        assertTrue(RingQueuePolicy.matchesCustomAlarmId(fixed, "101"))
        assertTrue(RingQueuePolicy.matchesCustomAlarmId(relative, "101"))
        assertTrue(RingQueuePolicy.matchesCustomAlarmId(snooze, "snooze_999", snoozeOf = "101"))
        assertTrue(RingQueuePolicy.matchesCustomAlarmId(snooze, "snooze_999"))

        assertFalse("Substring prefix '10' must not match '101'", RingQueuePolicy.matchesCustomAlarmId(fixed, "10"))
        assertFalse("Prefix '101' must not match '101_extra'", RingQueuePolicy.matchesCustomAlarmId(otherPrefix, "101"))
        assertFalse("Snooze 'snooze_999' must not match original '101' directly", RingQueuePolicy.matchesCustomAlarmId(snooze, "101"))
        assertFalse("Never match athan requests", RingQueuePolicy.matchesCustomAlarmId(athan, "Fajr"))
        assertFalse(RingQueuePolicy.matchesCustomAlarmId(fixed, ""))
    }

    @Test
    fun samePrayerSameMinute_differentMuezzin_playsOnce_blocksOverlap_andAllowsDistinctHandoffAfterCompletion() {
        val bucket = 28_928_160L
        val scheduledMs = bucket * 60_000L
        val sharedTriggerId = "Dhuhr_$bucket"

        val muezzinA = AthanRingRequestBuilder.buildAthanRingRequest(
            prayerKey = "Dhuhr",
            prayerName = "الظهر",
            isFajr = false,
            scheduledTimeMs = scheduledMs,
            athanFileBySlot = mapOf("dhuhr" to "/data/athan/muezzin_a.mp3"),
            nowMs = scheduledMs,
            isValidAudioFile = { true }
        )
        val muezzinB = AthanRingRequestBuilder.buildAthanRingRequest(
            prayerKey = "Dhuhr",
            prayerName = "الظهر",
            isFajr = false,
            scheduledTimeMs = scheduledMs + 15_000L,
            athanFileBySlot = mapOf("dhuhr" to "/data/athan/muezzin_b.mp3"),
            nowMs = scheduledMs + 15_000L,
            isValidAudioFile = { true }
        )
        assertEquals(sharedTriggerId, muezzinA.triggerId)
        assertEquals(sharedTriggerId, muezzinB.triggerId)

        // First muezzin plays
        val firstDecision = RingQueuePolicy.decideIncoming(
            currentActive = null,
            newRequest = muezzinA,
            queue = emptyList(),
            nowMs = scheduledMs
        )
        assertEquals(RingOutcome.PLAYED, firstDecision.outcome)
        assertTrue(firstDecision.shouldStartNewImmediately)

        // Overlapping arrival with different muezzin for same prayer & minute -> SKIPPED (no overlap)
        val overlapDecision = RingQueuePolicy.decideIncoming(
            currentActive = firstDecision.activeRequest,
            newRequest = muezzinB,
            queue = firstDecision.updatedQueue,
            nowMs = scheduledMs + 15_000L
        )
        assertEquals(RingOutcome.SKIPPED, overlapDecision.outcome)
        assertFalse(overlapDecision.shouldStartNewImmediately)
        assertFalse(overlapDecision.shouldStopCurrentImmediately)
        assertEquals(muezzinA.requestId, overlapDecision.activeRequest?.requestId)

        // Queued duplicate while another item is active -> SKIPPED
        val otherActive = makeRequest("other_athan", "athan", minuteBucket = bucket, createdAtMs = scheduledMs)
        val queuedDupDecision = RingQueuePolicy.decideIncoming(
            currentActive = otherActive,
            newRequest = muezzinB,
            queue = listOf(muezzinA),
            nowMs = scheduledMs + 16_000L
        )
        assertEquals(RingOutcome.SKIPPED, queuedDupDecision.outcome)
        assertEquals(1, queuedDupDecision.updatedQueue.size)

        // After first finishes: same triggerId (same prayer & minute, different muezzin) stays SKIPPED
        val completedIds = setOf(muezzinA.triggerId)
        val postCompleteSameTrigger = RingQueuePolicy.decideIncoming(
            currentActive = null,
            newRequest = muezzinB,
            queue = emptyList(),
            nowMs = scheduledMs + 180_000L,
            completedTriggerIds = completedIds
        )
        assertEquals(RingOutcome.SKIPPED, postCompleteSameTrigger.outcome)
        assertFalse(postCompleteSameTrigger.shouldStartNewImmediately)

        // After first finishes: distinct triggerId handoff IS allowed to play
        val nextPrayer = AthanRingRequestBuilder.buildAthanRingRequest(
            prayerKey = "Asr",
            prayerName = "العصر",
            isFajr = false,
            scheduledTimeMs = scheduledMs + 180_000L,
            athanFileBySlot = mapOf("asr" to "/data/athan/muezzin_b.mp3"),
            nowMs = scheduledMs + 180_000L,
            isValidAudioFile = { true }
        )
        val handoffDecision = RingQueuePolicy.decideIncoming(
            currentActive = null,
            newRequest = nextPrayer,
            queue = emptyList(),
            nowMs = scheduledMs + 180_000L,
            completedTriggerIds = completedIds
        )
        assertEquals(RingOutcome.PLAYED, handoffDecision.outcome)
        assertTrue(handoffDecision.shouldStartNewImmediately)
        assertEquals(nextPrayer.triggerId, handoffDecision.activeRequest?.triggerId)
    }
}
