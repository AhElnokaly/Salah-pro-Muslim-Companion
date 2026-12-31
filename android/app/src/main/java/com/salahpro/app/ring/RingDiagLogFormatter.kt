package com.salahpro.app.ring

/**
 * Pure JVM-testable diagnostic log & D1 field formatter for Task 10 (Commit 3b-2).
 * Produces comma-separated `k=v` detail strings compatible with `parseDetailsKV`
 * and `detectDoubleRing` (`src/diagnostics/ringDoubleDetector.ts`).
 */
object RingDiagLogFormatter {

    fun sanitizeKvValue(raw: String): String {
        if (raw.isEmpty()) return ""
        return raw
            .replace(',', ';')
            .replace('=', ':')
            .replace('\r', ' ')
            .replace('\n', ' ')
            .trim()
    }

    fun resolvePrayerLogKey(prayerKey: String, isFajr: Boolean, alarmType: String): String {
        val lower = prayerKey.lowercase().trim()
        return when {
            lower.contains("fajr") || isFajr -> "fajr"
            lower.contains("dhuhr") -> "dhuhr"
            lower.contains("asr") -> "asr"
            lower.contains("maghrib") -> "maghrib"
            lower.contains("isha") -> "isha"
            alarmType.equals("athan", ignoreCase = true) -> "general"
            else -> lower.ifEmpty { alarmType.lowercase().trim().ifEmpty { "unknown" } }
        }
    }

    fun resolveAlarmId(prayerKey: String, triggerId: String, requestId: String): String {
        val trimmedPrayer = prayerKey.trim()
        if (trimmedPrayer.isNotEmpty()) return trimmedPrayer
        val trimmedTrigger = triggerId.trim()
        if (trimmedTrigger.isNotEmpty()) return trimmedTrigger
        return requestId.trim()
    }

    fun formatCoordinatorRecordDetails(cmd: RingCoordinatorEngine.CoordinatorCommand.RecordLog): String {
        return buildString {
            append("requestId=").append(sanitizeKvValue(cmd.requestId))
            append(", triggerId=").append(sanitizeKvValue(cmd.triggerId))
            append(", outcome=").append(cmd.outcome.name)
            append(", reason=").append(sanitizeKvValue(cmd.reason))
            append(", playId=").append(cmd.playId)
        }
    }

    fun formatPlaybackStartDetails(
        track: String,
        prayerLogKey: String,
        playId: Long,
        triggerId: String,
        requestId: String
    ): String {
        return buildString {
            append("track=").append(sanitizeKvValue(track))
            append(", prayer=").append(sanitizeKvValue(prayerLogKey))
            append(", playId=").append(playId)
            append(", triggerId=").append(sanitizeKvValue(triggerId))
            append(", requestId=").append(sanitizeKvValue(requestId))
        }
    }

    fun formatPlaybackTerminalDetails(
        track: String,
        prayerLogKey: String,
        reason: String,
        elapsedMs: Long,
        playId: Long,
        triggerId: String,
        requestId: String
    ): String {
        val safeElapsed = elapsedMs.coerceAtLeast(0L)
        return buildString {
            append("track=").append(sanitizeKvValue(track))
            append(", prayer=").append(sanitizeKvValue(prayerLogKey))
            append(", reason=").append(sanitizeKvValue(reason))
            append(", elapsedMs=").append(safeElapsed)
            append(", playId=").append(playId)
            append(", triggerId=").append(sanitizeKvValue(triggerId))
            append(", requestId=").append(sanitizeKvValue(requestId))
        }
    }

    fun formatFocusLostDetails(
        focusChange: Int,
        playId: Long,
        requestId: String
    ): String {
        return "focusChange=$focusChange, playId=$playId, requestId=${sanitizeKvValue(requestId)}"
    }

    fun formatWakeLockDetails(
        action: String,
        reason: String,
        timeoutMs: Long,
        held: Boolean,
        elapsedRealtimeMs: Long,
        wallTimeMs: Long,
        expiresAtMs: Long
    ): String {
        val safeTimeout = timeoutMs.coerceAtLeast(0L)
        val safeExpires = expiresAtMs.coerceAtLeast(0L)
        return buildString {
            append("action=").append(sanitizeKvValue(action))
            append(", reason=").append(sanitizeKvValue(reason))
            append(", timeoutMs=").append(safeTimeout)
            append(", held=").append(held)
            append(", elapsedRealtimeMs=").append(elapsedRealtimeMs)
            append(", wallTimeMs=").append(wallTimeMs)
            append(", expiresAtMs=").append(safeExpires)
        }
    }
}
