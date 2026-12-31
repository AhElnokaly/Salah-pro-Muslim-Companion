package com.salahpro.app.ring

/**
 * Pure JVM-testable builder for Custom Alarm [RingRequest] (Task 10, Commit 4b-1).
 * Mirrors the exact raw sound mapping from `AthanAlarmReceiver.getRawName` and silent/notification
 * behavior from `AlertDuringKhushuPolicy.evaluate` / `RingQueuePolicy.isSilentOrNotificationOnly`.
 */
object CustomRingRequestBuilder {

    // Note: Mapping is copied directly from AthanAlarmReceiver.getRawName;
    // any change to soundType->rawName mapping in one place must be applied to the other.
    fun getRawName(soundType: String): String {
        val clean = soundType.lowercase().trim().replace("-", "_")
        return when {
            clean == "ayat_kursi" || clean == "ayatkursi" || clean.contains("kursi") -> "ayat_kursi"
            clean == "tasbeeh_adad" -> "tasbeeh_adad"
            clean == "tasbeeh" -> "tasbeeh"
            clean == "baqiyat" -> "baqiyat"
            clean == "hawqala" -> "hawqala"
            clean == "tahlil" -> "tahlil"
            clean == "sayyid_istighfar" -> "sayyid_istighfar"
            clean == "hasbiyallah" -> "hasbiyallah"
            clean == "dhun_nun" -> "dhun_nun"
            clean == "radeetu" -> "radeetu"
            clean == "takbeer" -> "takbeer"
            clean.contains("khayr") || clean == "alsalatu_khayr" -> "alsalatu_khayr"
            clean == "hayya" -> "hayya"
            clean == "salawat" -> "salawat"
            clean == "istighfar" -> "istighfar"
            clean == "duaa" -> "duaa"
            clean == "beep" -> "beep"
            clean == "athan" || clean == "adhan" -> "athan_default"
            clean == "fajr" -> "athan_fajr"
            else -> "reminder"
        }
    }

    fun resolveCustomSoundSource(
        soundType: String,
        notifyMode: String = "both"
    ): RingAudioSource {
        val cleanSound = soundType.lowercase().trim().replace("-", "_")
        val cleanNotify = notifyMode.lowercase().trim()
        if (cleanSound == "silent" ||
            cleanSound == "vibrate" ||
            cleanNotify == "notification" ||
            cleanNotify == "silent"
        ) {
            return RingAudioSource.Silent
        }
        return RingAudioSource.RawResource(getRawName(soundType))
    }

    @JvmOverloads
    fun buildCustomRingRequest(
        prayerKey: String,
        prayerName: String,
        scheduledTimeMs: Long,
        soundType: String = "reminder",
        notifyMode: String = "both",
        listOrder: Int = 0,
        isFajr: Boolean = false,
        nowMs: Long = System.currentTimeMillis()
    ): RingRequest {
        val effectiveScheduledMs = if (scheduledTimeMs > 0L) scheduledTimeMs else nowMs
        val scheduledMinuteBucket = effectiveScheduledMs / 60_000L

        val trimmedKey = prayerKey.trim()
        val triggerKey = trimmedKey.ifEmpty { "custom" }
        val triggerId = "${triggerKey}_$scheduledMinuteBucket"
        val requestId = "${triggerId}_$nowMs"

        val resolvedSoundType = soundType.trim().ifEmpty { "reminder" }
        val resolvedNotifyMode = notifyMode.trim().ifEmpty { "both" }
        val soundSource = resolveCustomSoundSource(resolvedSoundType, resolvedNotifyMode)

        return RingRequest(
            requestId = requestId,
            triggerId = triggerId,
            alarmType = "custom",
            listOrder = listOrder,
            scheduledMinuteBucket = scheduledMinuteBucket,
            createdAtMs = nowMs,
            soundSource = soundSource,
            notifyMode = resolvedNotifyMode,
            fadeInMs = RingConstants.DEFAULT_CUSTOM_FADE_IN_MS,
            measuredDurationMs = null,
            title = prayerName.trim().ifEmpty { "منبه مخصص" },
            body = "",
            isFajr = isFajr,
            prayerKey = trimmedKey,
            soundType = resolvedSoundType,
            scheduledTimeMs = effectiveScheduledMs,
            soundSourceSlot = if (soundSource is RingAudioSource.Silent) "silent" else "raw"
        )
    }
}
