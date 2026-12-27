package com.salahpro.app.ring

/**
 * Pure JVM-testable call-audio policy for RingCoordinator playback (CALL_AUDIO).
 * Free of Android framework dependencies so every rule runs directly in JUnit 4.
 *
 * Separate from Khushu / overlap-suite code.
 */
object CallAudioPolicy {

    enum class CallAudioBehavior {
        LOW_VOLUME_AND_VIBRATE,
        VIBRATE_ONLY
    }

    /**
     * Decision #1: Single switch constant for active calls (MODE_IN_CALL / MODE_IN_COMMUNICATION).
     * Change this one line to CallAudioBehavior.VIBRATE_ONLY if device testing shows speakerphone leak.
     */
    val ACTIVE_CALL_AUDIO_POLICY: CallAudioBehavior = CallAudioBehavior.LOW_VOLUME_AND_VIBRATE

    /** Decision #1: Player-level volume cap (~ -18 dB). Never modifies system stream volumes. */
    const val CALL_LOW_VOLUME = 0.125f

    const val AUDIO_MODE_NORMAL = 0
    const val AUDIO_MODE_RINGTONE = 1
    const val AUDIO_MODE_IN_CALL = 2
    const val AUDIO_MODE_IN_COMMUNICATION = 3
    const val AUDIO_MODE_CALL_SCREENING = 4
    const val AUDIO_MODE_CALL_REDIRECT = 5

    /** Timing constants for live detection, debounce, TTL, and inexact post-call follow-up. */
    const val CALL_MODE_POLL_INTERVAL_MS = 500L
    const val CALL_END_DEBOUNCE_MS = 1_500L
    const val POST_CALL_FOLLOWUP_INTERVAL_MS = 60_000L
    const val CALL_ITEM_TTL_MS = 4L * 60L * 60_000L

    /** Decision #5: Exact post-call notification title. */
    const val POST_CALL_NOTIFICATION_TITLE = "أثناء المكالمة"

    enum class CallPlaybackAction {
        NORMAL,
        LOW_VOLUME_AND_VIBRATE,
        VIBRATE_ONLY
    }

    data class CallFiredItem(
        val triggerId: String,
        val displayLabel: String,
        val timeLabel: String,
        val firedAtMs: Long
    )

    fun isRingingAudioMode(audioMode: Int): Boolean {
        return audioMode == AUDIO_MODE_RINGTONE
    }

    fun isActiveCallAudioMode(audioMode: Int): Boolean {
        return audioMode == AUDIO_MODE_IN_CALL ||
            audioMode == AUDIO_MODE_IN_COMMUNICATION ||
            audioMode == AUDIO_MODE_CALL_SCREENING ||
            audioMode == AUDIO_MODE_CALL_REDIRECT
    }

    fun isCallAudioMode(audioMode: Int): Boolean {
        return isRingingAudioMode(audioMode) || isActiveCallAudioMode(audioMode)
    }

    /**
     * Decision #1 & #2:
     * - MODE_RINGTONE -> always VIBRATE_ONLY (no audio).
     * - MODE_IN_CALL / MODE_IN_COMMUNICATION / screening / redirect -> ACTIVE_CALL_AUDIO_POLICY.
     * - Otherwise -> NORMAL.
     */
    fun decideBehavior(
        audioMode: Int,
        activeCallPolicy: CallAudioBehavior = ACTIVE_CALL_AUDIO_POLICY
    ): CallPlaybackAction {
        return when {
            isRingingAudioMode(audioMode) -> CallPlaybackAction.VIBRATE_ONLY
            isActiveCallAudioMode(audioMode) -> when (activeCallPolicy) {
                CallAudioBehavior.LOW_VOLUME_AND_VIBRATE -> CallPlaybackAction.LOW_VOLUME_AND_VIBRATE
                CallAudioBehavior.VIBRATE_ONLY -> CallPlaybackAction.VIBRATE_ONLY
            }
            else -> CallPlaybackAction.NORMAL
        }
    }

    /**
     * Decision #1 & #4: Caps MediaPlayer volume at [lowVolumeCap] whenever [isDuckedForCall] is true.
     * Never boosts a lower fade-in value up to [lowVolumeCap], and never ramps back up once ducked.
     */
    fun resolveEffectiveVolume(
        normalVolume: Float,
        isDuckedForCall: Boolean,
        lowVolumeCap: Float = CALL_LOW_VOLUME
    ): Float {
        val clamped = normalVolume.coerceIn(0f, 1f)
        if (!isDuckedForCall) return clamped
        return minOf(clamped, lowVolumeCap.coerceIn(0f, 1f))
    }

    /** Decision #3: Suppress full-screen intent while a call is active or ringing. */
    fun shouldSuppressFullScreenIntent(audioMode: Int): Boolean {
        return isCallAudioMode(audioMode)
    }

    /**
     * Formats an athan or alarm title for Decision #5 body text, e.g. "أذان العصر".
     */
    fun resolveDisplayLabel(alarmType: String, title: String): String {
        val clean = title.trim()
        val isAthan = RingPriority.fromAlarmType(alarmType) == RingPriority.ATHAN
        return if (isAthan) {
            when {
                clean.isEmpty() -> "أذان الصلاة"
                clean.startsWith("أذان") || clean.startsWith("اذان") -> clean
                clean.startsWith("حان الآن وقت صلاة") -> {
                    val prayer = clean.removePrefix("حان الآن وقت صلاة").trim()
                    if (prayer.isNotEmpty()) "أذان $prayer" else "أذان الصلاة"
                }
                else -> "أذان $clean"
            }
        } else {
            clean.ifEmpty { "منبه" }
        }
    }

    /**
     * Formats 24-hour clock fields as concise 12-hour "H:MM", e.g. (14, 46) -> "2:46".
     */
    fun formatTime12HourShort(hourOfDay: Int, minute: Int): String {
        val h12 = when (val mod = hourOfDay % 12) {
            0 -> 12
            else -> mod
        }
        val mStr = minute.coerceIn(0, 59).toString().padStart(2, '0')
        return "$h12:$mStr"
    }

    fun pruneExpired(
        items: List<CallFiredItem>,
        nowMs: Long,
        ttlMs: Long = CALL_ITEM_TTL_MS
    ): List<CallFiredItem> {
        return items.filter { it.firedAtMs > 0L && (nowMs - it.firedAtMs) <= ttlMs }
    }

    fun addItemDeduped(
        items: List<CallFiredItem>,
        newItem: CallFiredItem,
        nowMs: Long,
        ttlMs: Long = CALL_ITEM_TTL_MS
    ): List<CallFiredItem> {
        val fresh = pruneExpired(items, nowMs, ttlMs)
        if (newItem.triggerId.isNotBlank() && fresh.any { it.triggerId == newItem.triggerId }) {
            return fresh
        }
        return fresh + newItem
    }

    /**
     * Decision #5: Returns newline-joined lines like "أذان العصر 2:46", or null if empty.
     */
    fun formatPostCallSummaryBody(items: List<CallFiredItem>): String? {
        if (items.isEmpty()) return null
        return items.joinToString("\n") { "${it.displayLabel} ${it.timeLabel}".trim() }
    }

    fun shouldPostSummaryNow(pendingCount: Int, audioMode: Int): Boolean {
        return pendingCount > 0 && !isCallAudioMode(audioMode)
    }

    fun shouldScheduleFollowUp(pendingCount: Int, audioMode: Int): Boolean {
        return pendingCount > 0 && isCallAudioMode(audioMode)
    }
}
