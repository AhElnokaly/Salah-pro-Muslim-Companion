package com.salahpro.app.ring

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Pure JVM unit tests for RingWakeLockPolicy state machine (Task 10 gap wake lock).
 */
class RingWakeLockPolicyTest {

    @Test
    fun computeTimeoutMs_addsSafetyGapAndMarginAndClampsBounds() {
        assertEquals(
            102_000L,
            RingWakeLockPolicy.computeTimeoutMs(
                safetyTimeoutMs = 90_000L,
                gapMs = 2_000L,
                marginMs = 10_000L
            )
        )
        assertEquals(
            RingWakeLockPolicy.MIN_TIMEOUT_MS,
            RingWakeLockPolicy.computeTimeoutMs(safetyTimeoutMs = 0L, gapMs = 0L, marginMs = 0L)
        )
        assertEquals(
            RingWakeLockPolicy.MAX_TIMEOUT_MS,
            RingWakeLockPolicy.computeTimeoutMs(
                safetyTimeoutMs = Long.MAX_VALUE,
                gapMs = Long.MAX_VALUE,
                marginMs = Long.MAX_VALUE
            )
        )
        assertEquals(
            12_000L,
            RingWakeLockPolicy.computeGapTimeoutMs(gapMs = 2_000L, marginMs = 10_000L)
        )
    }

    @Test
    fun onAcquireAndExtend_acquiresOnceAndExtendsOnlyWhenExpiryIncreases() {
        val policy = RingWakeLockPolicy()

        val first = policy.onAcquire(nowMs = 1_000L, requestedTimeoutMs = 60_000L)
        assertEquals(RingWakeLockPolicy.WakeLockAction.Acquire(60_000L), first)
        assertTrue(policy.isHeld(nowMs = 1_000L))
        assertEquals(61_000L, policy.getState().expiresAtMs)

        // Shorter gap request while longer lock is still held -> NoOp (do not shrink)
        val shorter = policy.onExtend(nowMs = 10_000L, requestedTimeoutMs = 12_000L)
        assertEquals(RingWakeLockPolicy.WakeLockAction.NoOp, shorter)
        assertEquals(61_000L, policy.getState().expiresAtMs)

        // Longer queued item pushes expiry further out -> Acquire refreshed bounded timeout
        val longer = policy.onExtend(nowMs = 15_000L, requestedTimeoutMs = 90_000L)
        assertEquals(RingWakeLockPolicy.WakeLockAction.Acquire(90_000L), longer)
        assertEquals(105_000L, policy.getState().expiresAtMs)
    }

    @Test
    fun onAcquire_neverExceedsMaxTimeoutCap() {
        val policy = RingWakeLockPolicy()
        val action = policy.onAcquire(nowMs = 0L, requestedTimeoutMs = Long.MAX_VALUE)
        assertEquals(
            RingWakeLockPolicy.WakeLockAction.Acquire(RingWakeLockPolicy.MAX_TIMEOUT_MS),
            action
        )
        assertEquals(RingWakeLockPolicy.MAX_TIMEOUT_MS, policy.getState().expiresAtMs)
    }

    @Test
    fun onReleaseIfIdle_holdsAcrossAudioGapQueueAndCoalesceThenReleasesWhenIdle() {
        val policy = RingWakeLockPolicy()
        policy.onAcquire(nowMs = 0L, requestedTimeoutMs = 30_000L)

        assertEquals(
            RingWakeLockPolicy.WakeLockAction.NoOp,
            policy.onReleaseIfIdle(audioActive = true, inGap = false, queueEmpty = true)
        )
        assertEquals(
            RingWakeLockPolicy.WakeLockAction.NoOp,
            policy.onReleaseIfIdle(audioActive = false, inGap = true, queueEmpty = true)
        )
        assertEquals(
            RingWakeLockPolicy.WakeLockAction.NoOp,
            policy.onReleaseIfIdle(audioActive = false, inGap = false, queueEmpty = false)
        )
        assertEquals(
            RingWakeLockPolicy.WakeLockAction.NoOp,
            policy.onReleaseIfIdle(
                audioActive = false,
                inGap = false,
                queueEmpty = true,
                coalescePending = true
            )
        )
        assertTrue(policy.isHeld(nowMs = 5_000L))

        assertEquals(
            RingWakeLockPolicy.WakeLockAction.Release,
            policy.onReleaseIfIdle(
                audioActive = false,
                inGap = false,
                queueEmpty = true,
                coalescePending = false
            )
        )
        assertFalse(policy.isHeld(nowMs = 5_000L))
        // Repeated release is NoOp
        assertEquals(
            RingWakeLockPolicy.WakeLockAction.NoOp,
            policy.onRelease()
        )
    }

    @Test
    fun onTimeoutExpired_releasesAtExpiryAndAllowsFreshAcquire() {
        val policy = RingWakeLockPolicy()
        policy.onAcquire(nowMs = 1_000L, requestedTimeoutMs = 12_000L)

        assertEquals(RingWakeLockPolicy.WakeLockAction.NoOp, policy.onTimeoutExpired(nowMs = 12_999L))
        assertTrue(policy.isHeld(nowMs = 12_999L))

        assertEquals(RingWakeLockPolicy.WakeLockAction.Release, policy.onTimeoutExpired(nowMs = 13_000L))
        assertFalse(policy.isHeld(nowMs = 13_000L))

        val reacquired = policy.onAcquire(nowMs = 13_500L, requestedTimeoutMs = 10_000L)
        assertEquals(RingWakeLockPolicy.WakeLockAction.Acquire(10_000L), reacquired)
        assertTrue(policy.isHeld(nowMs = 13_500L))
    }

    @Test
    fun onRelease_forcedReleaseClearsStateForErrorAndShutdownPaths() {
        val policy = RingWakeLockPolicy()
        policy.onAcquire(nowMs = 0L, requestedTimeoutMs = 60_000L)
        assertEquals(RingWakeLockPolicy.WakeLockAction.Release, policy.onRelease())
        assertFalse(policy.getState().held)
        assertEquals(0L, policy.getState().expiresAtMs)
    }

    @Test
    fun formatWakeLockDetails_includesActionReasonTimestampsAndSanitizesDelimiters() {
        val acquireDetails = RingDiagLogFormatter.formatWakeLockDetails(
            action = "acquire",
            reason = "enqueue:athan",
            timeoutMs = 272_000L,
            held = true,
            elapsedRealtimeMs = 123_456L,
            wallTimeMs = 1_700_000_000_000L,
            expiresAtMs = 1_700_000_272_000L
        )
        assertEquals(
            "action=acquire, reason=enqueue:athan, timeoutMs=272000, held=true, elapsedRealtimeMs=123456, wallTimeMs=1700000000000, expiresAtMs=1700000272000",
            acquireDetails
        )

        val releaseDetails = RingDiagLogFormatter.formatWakeLockDetails(
            action = "release",
            reason = "idle,done=1",
            timeoutMs = -50L,
            held = false,
            elapsedRealtimeMs = 130_000L,
            wallTimeMs = 1_700_000_006_544L,
            expiresAtMs = -10L
        )
        assertEquals(
            "action=release, reason=idle;done:1, timeoutMs=0, held=false, elapsedRealtimeMs=130000, wallTimeMs=1700000006544, expiresAtMs=0",
            releaseDetails
        )
    }
}
