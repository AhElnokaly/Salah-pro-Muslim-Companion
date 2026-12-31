package com.salahpro.app.ring

/**
 * Pure, deterministic state machine governing a bounded PARTIAL_WAKE_LOCK across
 * playback, the post-playback gap (GAP_AFTER_MS), coalescing, and queued items.
 *
 * Free of Android Context/Framework dependencies so all acquire, extend, release,
 * and timeout-clamping transitions can be verified directly in plain JVM JUnit tests.
 */
class RingWakeLockPolicy(
    private val minTimeoutMs: Long = MIN_TIMEOUT_MS,
    private val maxTimeoutMs: Long = MAX_TIMEOUT_MS
) {
    data class WakeLockState(
        val held: Boolean = false,
        val expiresAtMs: Long = 0L
    )

    sealed class WakeLockAction {
        data class Acquire(val timeoutMs: Long) : WakeLockAction()
        object Release : WakeLockAction()
        object NoOp : WakeLockAction()
    }

    private var state = WakeLockState()

    fun getState(): WakeLockState = state

    fun isHeld(nowMs: Long): Boolean = state.held && nowMs < state.expiresAtMs

    fun onAcquire(nowMs: Long, requestedTimeoutMs: Long): WakeLockAction {
        val bounded = requestedTimeoutMs.coerceIn(minTimeoutMs, maxTimeoutMs)
        val targetExpiry = safeAdd(nowMs, bounded)
        if (!state.held || nowMs >= state.expiresAtMs || targetExpiry > state.expiresAtMs) {
            state = WakeLockState(held = true, expiresAtMs = targetExpiry)
            return WakeLockAction.Acquire(bounded)
        }
        return WakeLockAction.NoOp
    }

    fun onExtend(nowMs: Long, requestedTimeoutMs: Long): WakeLockAction {
        return onAcquire(nowMs, requestedTimeoutMs)
    }

    fun onReleaseIfIdle(
        audioActive: Boolean,
        inGap: Boolean,
        queueEmpty: Boolean,
        coalescePending: Boolean = false
    ): WakeLockAction {
        if (audioActive || inGap || !queueEmpty || coalescePending) {
            return WakeLockAction.NoOp
        }
        return onRelease()
    }

    fun onRelease(): WakeLockAction {
        if (!state.held) {
            return WakeLockAction.NoOp
        }
        state = WakeLockState(held = false, expiresAtMs = 0L)
        return WakeLockAction.Release
    }

    fun onTimeoutExpired(nowMs: Long): WakeLockAction {
        if (state.held && nowMs >= state.expiresAtMs) {
            state = WakeLockState(held = false, expiresAtMs = 0L)
            return WakeLockAction.Release
        }
        return WakeLockAction.NoOp
    }

    companion object {
        const val DEFAULT_GAP_MS = RingConstants.GAP_AFTER_MS
        const val DEFAULT_MARGIN_MS = 10_000L
        const val MIN_TIMEOUT_MS = 5_000L
        const val MAX_TIMEOUT_MS = 15 * 60_000L // 15 minutes hard cap; never unbounded

        fun computeTimeoutMs(
            safetyTimeoutMs: Long,
            gapMs: Long = DEFAULT_GAP_MS,
            marginMs: Long = DEFAULT_MARGIN_MS
        ): Long {
            val safeSafety = safetyTimeoutMs.coerceAtLeast(0L).coerceAtMost(MAX_TIMEOUT_MS)
            val safeGap = gapMs.coerceAtLeast(0L).coerceAtMost(MAX_TIMEOUT_MS)
            val safeMargin = marginMs.coerceAtLeast(0L).coerceAtMost(MAX_TIMEOUT_MS)
            val total = safeAdd(safeAdd(safeSafety, safeGap), safeMargin)
            return total.coerceIn(MIN_TIMEOUT_MS, MAX_TIMEOUT_MS)
        }

        fun computeGapTimeoutMs(
            gapMs: Long = DEFAULT_GAP_MS,
            marginMs: Long = DEFAULT_MARGIN_MS
        ): Long {
            return computeTimeoutMs(safetyTimeoutMs = 0L, gapMs = gapMs, marginMs = marginMs)
        }

        private fun safeAdd(a: Long, b: Long): Long {
            return if (b > 0L && a > Long.MAX_VALUE - b) Long.MAX_VALUE else a + b
        }
    }
}
