package com.salahpro.app.ring

import java.io.File

/**
 * Pure JVM-testable builder for Athan [RingRequest] (Task 10, Commit 4a-1).
 * Mirrors the exact audio track resolution order from `AthanForegroundService.playLocalAthanAudio`:
 * 1. athan_file_<prayer>
 * 2. athan_file_fajr (only if isFajr or normalized prayer is fajr)
 * 3. athan_file_general
 * 4. RawResource ("athan_fajr" if fajr else "athan_default")
 */
object AthanRingRequestBuilder {

    fun normalizePrayerKey(prayerKey: String, isFajr: Boolean): String {
        val lowerKey = prayerKey.lowercase().trim()
        return when {
            lowerKey.contains("fajr") -> "fajr"
            lowerKey.contains("dhuhr") -> "dhuhr"
            lowerKey.contains("asr") -> "asr"
            lowerKey.contains("maghrib") -> "maghrib"
            lowerKey.contains("isha") -> "isha"
            isFajr -> "fajr"
            else -> ""
        }
    }

    data class ResolvedAthanSound(
        val source: RingAudioSource,
        val slot: String
    )

    // Note: Resolution order is copied directly from AthanForegroundService.playLocalAthanAudio;
    // any change to path precedence in one place must be applied to the other.
    fun resolveAthanSoundWithSlot(
        prayerKey: String,
        isFajr: Boolean,
        athanFileBySlot: Map<String, String?>,
        isValidAudioFile: (String) -> Boolean = ::defaultIsValidAudioFile
    ): ResolvedAthanSound {
        val normalizedPrayer = normalizePrayerKey(prayerKey, isFajr)
        val explicitPrayer = normalizePrayerKey(prayerKey, isFajr = false)

        val candidateSlots = mutableListOf<String>()
        if (normalizedPrayer.isNotEmpty()) {
            candidateSlots.add(normalizedPrayer)
        }
        if ((isFajr || normalizedPrayer == "fajr") && !candidateSlots.contains("fajr")) {
            candidateSlots.add("fajr")
        }
        if (!candidateSlots.contains("general")) {
            candidateSlots.add("general")
        }

        for (slot in candidateSlots) {
            val rawPath = athanFileBySlot[slot]?.trim()
            if (rawPath.isNullOrEmpty()) continue
            if (isValidAudioFile(rawPath)) {
                val resolvedSlotName = when {
                    explicitPrayer.isNotEmpty() && slot == explicitPrayer -> "per-prayer"
                    slot == "fajr" -> "fajr"
                    slot == "general" -> "general"
                    else -> "general"
                }
                return ResolvedAthanSound(RingAudioSource.LocalFile(rawPath), resolvedSlotName)
            }
        }

        val isFajrPrayer = isFajr || normalizedPrayer == "fajr"
        val rawResName = if (isFajrPrayer) "athan_fajr" else "athan_default"
        return ResolvedAthanSound(RingAudioSource.RawResource(rawResName), "raw")
    }

    fun resolveAthanSoundSource(
        prayerKey: String,
        isFajr: Boolean,
        athanFileBySlot: Map<String, String?>,
        isValidAudioFile: (String) -> Boolean = ::defaultIsValidAudioFile
    ): RingAudioSource = resolveAthanSoundWithSlot(
        prayerKey = prayerKey,
        isFajr = isFajr,
        athanFileBySlot = athanFileBySlot,
        isValidAudioFile = isValidAudioFile
    ).source

    @JvmOverloads
    fun buildAthanRingRequest(
        prayerKey: String,
        prayerName: String,
        isFajr: Boolean,
        scheduledTimeMs: Long,
        athanFileBySlot: Map<String, String?>,
        nowMs: Long = System.currentTimeMillis(),
        isValidAudioFile: (String) -> Boolean = ::defaultIsValidAudioFile
    ): RingRequest {
        val normalizedPrayer = normalizePrayerKey(prayerKey, isFajr)
        val effectiveScheduledMs = if (scheduledTimeMs > 0L) scheduledTimeMs else nowMs
        val scheduledMinuteBucket = effectiveScheduledMs / 60_000L

        val canonicalPrayer = if (prayerKey.isNotBlank()) {
            prayerKey.trim().lowercase().replaceFirstChar { it.uppercase() }
        } else if (normalizedPrayer.isNotEmpty()) {
            normalizedPrayer.replaceFirstChar { it.uppercase() }
        } else {
            "General"
        }

        val triggerKey = prayerKey.trim().ifEmpty { canonicalPrayer }
        val triggerId = "${triggerKey}_$scheduledMinuteBucket"
        val requestId = "${triggerId}_$nowMs"
        val resolvedIsFajr = isFajr || normalizedPrayer == "fajr"

        val resolvedSound = resolveAthanSoundWithSlot(
            prayerKey = prayerKey,
            isFajr = resolvedIsFajr,
            athanFileBySlot = athanFileBySlot,
            isValidAudioFile = isValidAudioFile
        )

        return RingRequest(
            requestId = requestId,
            triggerId = triggerId,
            alarmType = "athan",
            listOrder = 0,
            scheduledMinuteBucket = scheduledMinuteBucket,
            createdAtMs = nowMs,
            soundSource = resolvedSound.source,
            notifyMode = "both",
            fadeInMs = RingConstants.DEFAULT_ATHAN_FADE_IN_MS,
            measuredDurationMs = null,
            title = prayerName.ifBlank { "الصلاة" },
            body = "",
            isFajr = resolvedIsFajr,
            prayerKey = prayerKey.trim(),
            soundType = "athan",
            scheduledTimeMs = effectiveScheduledMs,
            soundSourceSlot = resolvedSound.slot
        )
    }

    private fun defaultIsValidAudioFile(path: String): Boolean {
        return try {
            val file = File(path)
            file.exists() && file.isFile && file.length() > 0L
        } catch (_: Exception) {
            false
        }
    }
}
