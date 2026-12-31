package com.salahpro.app.ring

/**
 * Pure JVM-testable helper for building the `athan_last_play` JSON record (Task 10, Commit 4a-1b).
 * Mirrors the exact 4 JSON fields written by `AthanForegroundService` (lines 238-244, 284-290)
 * and read by `AthanAlarmPlugin.getLastAthanPlay` (lines 1931-1936):
 * `prayer`, `source`, `track`, `timestampMs`.
 */
object AthanLastPlayRecorder {

    const val PREF_KEY = "athan_last_play"

    data class AthanLastPlayRecord(
        val prayer: String,
        val source: String,
        val track: String,
        val timestampMs: Long
    ) {
        fun toMap(): Map<String, Any> = linkedMapOf(
            "prayer" to prayer,
            "source" to source,
            "track" to track,
            "timestampMs" to timestampMs
        )

        fun toJsonString(): String = buildString {
            append('{')
            append("\"prayer\":\"").append(escapeJson(prayer)).append("\",")
            append("\"source\":\"").append(escapeJson(source)).append("\",")
            append("\"track\":\"").append(escapeJson(track)).append("\",")
            append("\"timestampMs\":").append(timestampMs)
            append('}')
        }
    }

    /**
     * Resolves `(source, track)` for `athan_last_play` without inventing fields or fallback guesses.
     * - `raw:<name>` -> `("raw", <name>)`
     * - `file:<fileName>` -> matches [sourceValue] against `athan_file_<slot>` map in exact
     *   `AthanForegroundService` precedence (`per-prayer`, `fajr`, `general`); empty string if unmatched.
     */
    @JvmOverloads
    fun resolveSourceAndTrack(
        resolvedTrack: String,
        sourceValue: String,
        prayerLogKey: String,
        isFajr: Boolean,
        athanFileBySlot: Map<String, String?>,
        soundSourceSlot: String = ""
    ): Pair<String, String> {
        if (resolvedTrack.startsWith("raw:")) {
            return "raw" to resolvedTrack.removePrefix("raw:")
        }
        if (resolvedTrack.startsWith("file:")) {
            val fileName = resolvedTrack.removePrefix("file:")
            val explicitSlot = soundSourceSlot.trim()
            if (explicitSlot.isNotEmpty() && explicitSlot != "raw") {
                return explicitSlot to fileName
            }
            val normalizedSourcePath = sourceValue.trim()
            val slotSource = if (normalizedSourcePath.isNotEmpty()) {
                when {
                    prayerLogKey.isNotEmpty() &&
                        prayerLogKey != "general" &&
                        athanFileBySlot[prayerLogKey]?.trim() == normalizedSourcePath -> "per-prayer"
                    (isFajr || prayerLogKey == "fajr") &&
                        athanFileBySlot["fajr"]?.trim() == normalizedSourcePath -> "fajr"
                    athanFileBySlot["general"]?.trim() == normalizedSourcePath -> "general"
                    else -> ""
                }
            } else {
                ""
            }
            return slotSource to fileName
        }
        return "" to resolvedTrack
    }

    fun buildRecord(
        prayerLogKey: String,
        source: String,
        track: String,
        timestampMs: Long
    ): AthanLastPlayRecord {
        return AthanLastPlayRecord(
            prayer = prayerLogKey,
            source = source,
            track = track,
            timestampMs = timestampMs
        )
    }

    fun buildJson(
        prayerLogKey: String,
        source: String,
        track: String,
        timestampMs: Long
    ): String = buildRecord(
        prayerLogKey = prayerLogKey,
        source = source,
        track = track,
        timestampMs = timestampMs
    ).toJsonString()

    private fun escapeJson(value: String): String {
        val sb = StringBuilder(value.length)
        for (ch in value) {
            when (ch) {
                '\\' -> sb.append("\\\\")
                '"' -> sb.append("\\\"")
                '\b' -> sb.append("\\b")
                '\n' -> sb.append("\\n")
                '\r' -> sb.append("\\r")
                '\t' -> sb.append("\\t")
                else -> {
                    if (ch.code < 0x20) {
                        sb.append(String.format("\\u%04x", ch.code))
                    } else {
                        sb.append(ch)
                    }
                }
            }
        }
        return sb.toString()
    }
}
