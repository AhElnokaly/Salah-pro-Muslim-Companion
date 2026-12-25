package com.salahpro.app.plugins

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.media.AudioManager
import android.os.Build
import android.util.Log
import androidx.core.app.NotificationCompat
import com.salahpro.app.MainActivity
import com.salahpro.app.widget.WidgetRenderHelper

/**
 * KhushuRestoreReceiver:
 * BroadcastReceiver triggered by AlarmManager to reliably restore original
 * audio and notification interruption filter even if the application process was killed.
 */
data class KhushuRestoreResult(
    val executed: Boolean,
    val verified: Boolean,
    val requestedRinger: Int,
    val actualRinger: Int,
    val requestedFilter: Int,
    val actualFilter: Int,
    val pendingManualRestore: Boolean,
    val ringerStatus: String = "",
    val filterStatus: String = "",
    val reason: String? = null
)

class KhushuRestoreReceiver : BroadcastReceiver() {

    companion object {
        const val TAG = "KhushuRestoreReceiver"
        const val ACTION_RESTORE_KHUSHU = "com.salahpro.app.ACTION_RESTORE_KHUSHU"
        const val ACTION_ACTIVATE_KHUSHU_DEFERRED = "com.salahpro.app.ACTION_ACTIVATE_KHUSHU_DEFERRED"
        const val PREFS_NAME = "KhushuModePrefs"
        const val KEY_IS_ACTIVE = "khushu_is_active"
        const val KEY_ORIGINAL_FILTER = "khushu_original_filter"
        const val KEY_ORIGINAL_RINGER = "khushu_original_ringer"
        const val KEY_ACTIVATED_AT = "khushu_activated_at"
        const val KEY_DURATION_MINUTES = "khushu_duration_minutes"
        const val KEY_MODE = "khushu_mode"
        const val KEY_ORIGIN = "khushu_origin"
        const val KEY_PENDING_MANUAL_RESTORE = "khushu_pending_manual_restore"
        const val KHUSHU_RESTORE_REQUEST_CODE = 998877 // Constant, deterministic request code (No index collision)
        const val CUSTOM_ALARM_DEFERRED_KHUSHU_REQUEST_CODE = 998878 // Dedicated request code for deferred custom alarm Khushu
        const val KHUSHU_NOTIF_RESTORE_REQUEST_CODE = 998880 // Dedicated request code for notification button so it won't overwrite alarm PI
        const val KHUSHU_RESTORE_FALLBACK_REQUEST_CODE = 998881 // Dedicated request code for fallback open-app restore notification
        const val KHUSHU_NOTIFICATION_ID = 8888 // Fixed notification ID for Khushu status
        const val KHUSHU_RESTORE_FALLBACK_NOTIFICATION_ID = 8890 // Distinct fallback notification ID when background restore fails
        const val KHUSHU_RESTORE_FALLBACK_CHANNEL_ID = "khushu_restore_fallback_channel_v1"
        const val EXTRA_RESTORE_SOURCE = "extra_restore_source"
        const val EXTRA_RESTORE_KHUSHU_ON_OPEN = "hemmaty_restore_khushu_on_open"
        private const val RESTORE_DIAG_DELAY_MS = 2_000L

        const val EXTRA_DEFERRED_KHUSHU_MODE = "extra_deferred_khushu_mode"
        const val EXTRA_DEFERRED_DURATION_MINUTES = "extra_deferred_duration_minutes"
        const val EXTRA_DEFERRED_PRAYER_NAME = "extra_deferred_prayer_name"
        const val EXTRA_DEFERRED_PRAYER_KEY = "extra_deferred_prayer_key"
        const val EXTRA_DEFERRED_DELAY_MS = "extra_deferred_delay_ms"
        const val EXTRA_DEFERRED_IS_ESTIMATED = "extra_deferred_is_estimated"

        const val KEY_HAS_PENDING_DEFERRED = "khushu_has_pending_deferred"
        const val KEY_PENDING_DEFERRED_KEY = "khushu_pending_deferred_key"
        const val KEY_PENDING_DEFERRED_TRIGGER_AT = "khushu_pending_deferred_trigger_at"

        fun hasPendingDeferredKhushu(context: Context): Boolean {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val hasPending = prefs.getBoolean(KEY_HAS_PENDING_DEFERRED, false)
            if (!hasPending) return false

            // Cross-verify with AlarmManager token using FLAG_NO_CREATE (returns null if cancelled or device rebooted)
            val intent = Intent(context, KhushuRestoreReceiver::class.java).apply {
                action = ACTION_ACTIVATE_KHUSHU_DEFERRED
            }
            val flags = PendingIntent.FLAG_NO_CREATE or (if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0)
            val pendingIntent = PendingIntent.getBroadcast(
                context,
                CUSTOM_ALARM_DEFERRED_KHUSHU_REQUEST_CODE,
                intent,
                flags
            )
            if (pendingIntent == null) {
                markDeferredKhushuInactive(context)
                return false
            }

            val triggerAt = prefs.getLong(KEY_PENDING_DEFERRED_TRIGGER_AT, 0L)
            // If triggerAt passed by more than 30 seconds without receiver trigger, treat as expired
            if (triggerAt > 0L && System.currentTimeMillis() > triggerAt + 30_000L) {
                markDeferredKhushuInactive(context)
                return false
            }
            return true
        }

        fun markDeferredKhushuInactive(context: Context) {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            prefs.edit()
                .putBoolean(KEY_HAS_PENDING_DEFERRED, false)
                .remove(KEY_PENDING_DEFERRED_KEY)
                .remove(KEY_PENDING_DEFERRED_TRIGGER_AT)
                .apply()
        }

        fun scheduleDeferredKhushu(
            context: Context,
            delayMs: Long,
            mode: String,
            durationMinutes: Int,
            prayerName: String,
            prayerKey: String,
            isEstimated: Boolean = true
        ): Boolean {
            return try {
                val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return false
                val intent = Intent(context, KhushuRestoreReceiver::class.java).apply {
                    action = ACTION_ACTIVATE_KHUSHU_DEFERRED
                    putExtra(EXTRA_DEFERRED_KHUSHU_MODE, mode)
                    putExtra(EXTRA_DEFERRED_DURATION_MINUTES, durationMinutes)
                    putExtra(EXTRA_DEFERRED_PRAYER_NAME, prayerName)
                    putExtra(EXTRA_DEFERRED_PRAYER_KEY, prayerKey)
                    putExtra(EXTRA_DEFERRED_DELAY_MS, delayMs)
                    putExtra(EXTRA_DEFERRED_IS_ESTIMATED, isEstimated)
                }
                val flags = PendingIntent.FLAG_UPDATE_CURRENT or (if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0)
                val pendingIntent = PendingIntent.getBroadcast(
                    context,
                    CUSTOM_ALARM_DEFERRED_KHUSHU_REQUEST_CODE,
                    intent,
                    flags
                ) ?: return false

                val triggerAt = System.currentTimeMillis() + delayMs

                // API 31+ exact alarm permission check
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    if (alarmManager.canScheduleExactAlarms()) {
                        alarmManager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pendingIntent)
                    } else {
                        // setAndAllowWhileIdle fallback when exact alarm permission is absent (note: may experience system Doze batching delays)
                        alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pendingIntent)
                    }
                } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    alarmManager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pendingIntent)
                } else {
                    alarmManager.setExact(AlarmManager.RTC_WAKEUP, triggerAt, pendingIntent)
                }

                val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                prefs.edit()
                    .putBoolean(KEY_HAS_PENDING_DEFERRED, true)
                    .putString(KEY_PENDING_DEFERRED_KEY, prayerKey)
                    .putLong(KEY_PENDING_DEFERRED_TRIGGER_AT, triggerAt)
                    .apply()

                Log.d(TAG, "Scheduled deferred Khushu in ${delayMs}ms with requestCode $CUSTOM_ALARM_DEFERRED_KHUSHU_REQUEST_CODE")
                true
            } catch (e: Exception) {
                Log.e(TAG, "Failed to schedule deferred Khushu", e)
                false
            }
        }

        fun cancelDeferredKhushu(context: Context) {
            val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
            val intent = Intent(context, KhushuRestoreReceiver::class.java).apply {
                action = ACTION_ACTIVATE_KHUSHU_DEFERRED
            }
            val flags = PendingIntent.FLAG_NO_CREATE or (if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0)
            val pendingIntent = PendingIntent.getBroadcast(
                context,
                CUSTOM_ALARM_DEFERRED_KHUSHU_REQUEST_CODE,
                intent,
                flags
            )
            if (pendingIntent != null) {
                alarmManager.cancel(pendingIntent)
                pendingIntent.cancel()
                Log.d(TAG, "Cancelled deferred Khushu alarm")
            }
            markDeferredKhushuInactive(context)
        }

        fun isKhushuActive(context: Context): Boolean {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val isActive = prefs.getBoolean(KEY_IS_ACTIVE, false)
            if (!isActive) return false
            val activatedAt = prefs.getLong(KEY_ACTIVATED_AT, 0L)
            val durationMinutes = prefs.getInt(KEY_DURATION_MINUTES, 30)
            if (activatedAt > 0L) {
                val elapsedMs = System.currentTimeMillis() - activatedAt
                val totalMs = durationMinutes * 60_000L
                if (elapsedMs >= totalMs) {
                    KhushuAudioService.startRestore(context, source = "expired_heal")
                    return false
                }
            } else {
                // If isActive flag is true but activatedAt is 0 or corrupt, heal state via FGS to prevent permanent lock
                KhushuAudioService.startRestore(context, source = "expired_heal")
                return false
            }
            return true
        }

        fun getPersistedKhushuOrigin(context: Context): String? {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            return prefs.getString(KEY_ORIGIN, null)?.trim()?.takeIf { it.isNotEmpty() }
        }

        fun getActiveKhushuOrigin(context: Context): String? {
            if (!isKhushuActive(context)) return null
            return getPersistedKhushuOrigin(context)
        }

        fun getRemainingMinutes(context: Context): Int {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val isActive = prefs.getBoolean(KEY_IS_ACTIVE, false)
            if (!isActive) return 0
            val activatedAt = prefs.getLong(KEY_ACTIVATED_AT, 0L)
            val durationMinutes = prefs.getInt(KEY_DURATION_MINUTES, 30)
            if (activatedAt > 0L) {
                val elapsedMs = System.currentTimeMillis() - activatedAt
                val totalMs = durationMinutes * 60_000L
                val leftMs = totalMs - elapsedMs
                return if (leftMs > 0L) Math.ceil(leftMs / 60_000.0).toInt() else 0
            }
            return durationMinutes
        }

        fun scheduleRestoreAlarmSafely(context: Context, durationMinutes: Int): Boolean {
            val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return false
            val flags = PendingIntent.FLAG_UPDATE_CURRENT or (if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0)
            val pendingIntent = buildRestorePendingIntent(context, flags) ?: return false

            val triggerAt = System.currentTimeMillis() + (durationMinutes * 60_000L)
            val canScheduleExact = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                alarmManager.canScheduleExactAlarms()
            } else {
                true
            }

            val decision = KhushuRestoreDecision.decideRestoreMethod(Build.VERSION.SDK_INT, canScheduleExact)

            return try {
                if (decision.method == RestoreScheduleMethod.EXACT_AND_ALLOW_WHILE_IDLE) {
                    try {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                            alarmManager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pendingIntent)
                        } else {
                            alarmManager.setExact(AlarmManager.RTC_WAKEUP, triggerAt, pendingIntent)
                        }
                        AthanAlarmPlugin.logNativeEvent(
                            context,
                            "KHUSHU_RESTORE_SCHEDULED",
                            "durationMinutes=$durationMinutes, triggerAtMs=$triggerAt, isExact=true, method=setExactAndAllowWhileIdle"
                        )
                        true
                    } catch (se: SecurityException) {
                        Log.w(TAG, "Exact alarm threw SecurityException despite capability check; falling back to setAndAllowWhileIdle", se)
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                            alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pendingIntent)
                        } else {
                            alarmManager.set(AlarmManager.RTC_WAKEUP, triggerAt, pendingIntent)
                        }
                        AthanAlarmPlugin.logNativeEvent(
                            context,
                            "KHUSHU_RESTORE_SCHEDULED",
                            "durationMinutes=$durationMinutes, triggerAtMs=$triggerAt, isExact=false, method=fallback_setAndAllowWhileIdle_after_security_exception"
                        )
                        true
                    }
                } else {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                        alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pendingIntent)
                    } else {
                        alarmManager.set(AlarmManager.RTC_WAKEUP, triggerAt, pendingIntent)
                    }
                    AthanAlarmPlugin.logNativeEvent(
                        context,
                        "KHUSHU_RESTORE_SCHEDULED",
                        "durationMinutes=$durationMinutes, triggerAtMs=$triggerAt, isExact=false, method=fallback_setAndAllowWhileIdle"
                    )
                    true
                }
            } catch (e: Exception) {
                Log.e(TAG, "Fatal failure scheduling restore alarm", e)
                try {
                    AthanAlarmPlugin.logNativeEvent(
                        context,
                        "KHUSHU_RESTORE_SCHEDULE_FAILED",
                        "durationMinutes=$durationMinutes, canScheduleExact=$canScheduleExact, error=${e.javaClass.simpleName}: ${e.message}"
                    )
                } catch (_: Exception) {}
                false
            }
        }

        fun scheduleRestoreAlarm(context: Context, durationMinutes: Int) {
            scheduleRestoreAlarmSafely(context, durationMinutes)
        }

        private fun buildRestorePendingIntent(context: Context, flags: Int): PendingIntent? {
            val intent = Intent(context, KhushuRestoreReceiver::class.java).apply {
                action = ACTION_RESTORE_KHUSHU
            }
            return PendingIntent.getBroadcast(
                context,
                KHUSHU_RESTORE_REQUEST_CODE,
                intent,
                flags
            )
        }

        fun hasPendingRestoreAlarm(context: Context): Boolean {
            val flags = PendingIntent.FLAG_NO_CREATE or (if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0)
            val pendingIntent = buildRestorePendingIntent(context, flags)
            return pendingIntent != null
        }

        fun cancelRestoreAlarm(context: Context) {
            val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
            val flags = PendingIntent.FLAG_NO_CREATE or (if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0)
            val pendingIntent = buildRestorePendingIntent(context, flags)
            if (pendingIntent != null) {
                alarmManager.cancel(pendingIntent)
                pendingIntent.cancel()
                Log.d(TAG, "Cancelled restore alarm")
            }
        }

        fun activateKhushuDirectly(
            context: Context,
            mode: String = "silent",
            durationMinutes: Int = 30,
            sourceKey: String = "",
            origin: String = "native"
        ): KhushuActivationResult {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
            val audioManager = context.getSystemService(Context.AUDIO_SERVICE) as? AudioManager

            val initialRinger = audioManager?.ringerMode ?: AudioManager.RINGER_MODE_NORMAL
            val initialFilter = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                notificationManager?.currentInterruptionFilter ?: NotificationManager.INTERRUPTION_FILTER_ALL
            } else NotificationManager.INTERRUPTION_FILTER_ALL

            val hasDndPermission = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                notificationManager?.isNotificationPolicyAccessGranted == true
            } else {
                true
            }

            try {
                AthanAlarmPlugin.logNativeEvent(
                    context,
                    "khushu_attempt",
                    "mode=$mode, durationMinutes=$durationMinutes, sourceKey=$sourceKey, origin=$origin, initialRinger=$initialRinger, initialFilter=$initialFilter, hasDndPermission=$hasDndPermission"
                )
            } catch (e: Exception) {
                Log.w(TAG, "Failed logging khushu_attempt", e)
            }

            var ringerError: Throwable? = null

            val coordinator = KhushuActivationCoordinator(
                isAlreadyActive = { isKhushuActive(context) },
                scheduleRestore = { duration -> scheduleRestoreAlarmSafely(context, duration) },
                cancelRestore = { cancelRestoreAlarm(context) },
                applyMuting = { requestedMode ->
                    // 1. Snapshot original state before mutating
                    prefs.edit()
                        .putInt(KEY_ORIGINAL_FILTER, initialFilter)
                        .putInt(KEY_ORIGINAL_RINGER, initialRinger)
                        .commit()

                    // 2. Audio stream logging before applying DND or ringer changes
                    try {
                        AthanAlarmPlugin.logNativeEvent(
                            context,
                            "khushu_audio_state_before",
                            "sourceKey=$sourceKey, " + captureAudioStateLog(audioManager, notificationManager)
                        )
                    } catch (_: Exception) {}

                    // 3. Apply DND if requested
                    if (requestedMode == "dnd" && hasDndPermission) {
                        try {
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                                notificationManager?.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_ALARMS)
                            }
                        } catch (e: Exception) {
                            Log.w(TAG, "Error setting DND interruption filter", e)
                        }
                    }

                    // 4. Silence ringer with fallback to Vibrate
                    try {
                        audioManager?.ringerMode = AudioManager.RINGER_MODE_SILENT
                    } catch (se: SecurityException) {
                        ringerError = se
                        audioManager?.ringerMode = AudioManager.RINGER_MODE_VIBRATE
                    }

                    try {
                        AthanAlarmPlugin.logNativeEvent(
                            context,
                            "khushu_audio_state_after",
                            "sourceKey=$sourceKey, " + captureAudioStateLog(audioManager, notificationManager)
                        )
                    } catch (_: Exception) {}
                    true
                },
                rollbackMuting = {
                    try {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && hasDndPermission) {
                            notificationManager?.setInterruptionFilter(initialFilter)
                        }
                        audioManager?.ringerMode = initialRinger
                        val rolledBackRinger = audioManager?.ringerMode ?: -1
                        val rolledBackFilter = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                            notificationManager?.currentInterruptionFilter ?: -1
                        } else -1
                        val rollbackMatched = isRestoreStateMatched(
                            requestedRinger = initialRinger,
                            requestedFilter = initialFilter,
                            actualRinger = rolledBackRinger,
                            actualFilter = rolledBackFilter,
                            dndAccess = hasDndPermission
                        )
                        val rollbackStatus = if (rollbackMatched) "success" else "mismatch"
                        AthanAlarmPlugin.logNativeEvent(
                            context,
                            if (rollbackMatched) "KHUSHU_ROLLBACK_EXECUTED" else "KHUSHU_ROLLBACK_FAILED",
                            "sourceKey=$sourceKey, status=$rollbackStatus, verified=$rollbackMatched, restoredRinger=$rolledBackRinger, restoredFilter=$rolledBackFilter, requestedRinger=$initialRinger, requestedFilter=$initialFilter, ${deviceDiagInfo()}"
                        )
                    } catch (re: Exception) {
                        Log.e(TAG, "Failed during Khushu rollback", re)
                        try {
                            AthanAlarmPlugin.logNativeEvent(
                                context,
                                "KHUSHU_ROLLBACK_FAILED",
                                "sourceKey=$sourceKey, status=error, requestedRinger=$initialRinger, requestedFilter=$initialFilter, ${deviceDiagInfo()}",
                                re
                            )
                        } catch (_: Exception) {}
                    }
                },
                persistState = { dur, m ->
                    val now = System.currentTimeMillis()
                    prefs.edit()
                        .putBoolean(KEY_IS_ACTIVE, true)
                        .putBoolean(KEY_PENDING_MANUAL_RESTORE, false)
                        .putString(KEY_MODE, m)
                        .putInt(KEY_DURATION_MINUTES, dur)
                        .putLong(KEY_ACTIVATED_AT, now)
                        .putString(KEY_ORIGIN, origin)
                        .commit()
                    try {
                        notificationManager?.cancel(KHUSHU_RESTORE_FALLBACK_NOTIFICATION_ID)
                    } catch (_: Exception) {}
                    WidgetRenderHelper.updateAllHemmatyWidgets(context)
                },
                clearState = {
                    prefs.edit()
                        .putBoolean(KEY_IS_ACTIVE, false)
                        .remove(KEY_MODE)
                        .remove(KEY_DURATION_MINUTES)
                        .remove(KEY_ACTIVATED_AT)
                        .remove(KEY_ORIGIN)
                        .commit()
                    WidgetRenderHelper.updateAllHemmatyWidgets(context)
                }
            )

            val result = coordinator.execute(mode, durationMinutes)

            val appliedRinger = audioManager?.ringerMode ?: -1
            val appliedFilter = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                notificationManager?.currentInterruptionFilter ?: -1
            } else -1
            val ringerMutedMatched = appliedRinger == AudioManager.RINGER_MODE_SILENT || appliedRinger == AudioManager.RINGER_MODE_VIBRATE
            val filterAppliedMatched = mode != "dnd" || !hasDndPermission || appliedFilter == NotificationManager.INTERRUPTION_FILTER_ALARMS
            val activateVerified = ringerMutedMatched && filterAppliedMatched

            try {
                if (KhushuOverlapSuiteStore.isRunning(context)) {
                    val savedOrigRinger = if (result == KhushuActivationResult.ACTIVATED) initialRinger else null
                    val savedOrigFilter = if (result == KhushuActivationResult.ACTIVATED) initialFilter else null
                    val obsSource = if (sourceKey.isNotEmpty()) "$origin:$sourceKey" else origin
                    KhushuOverlapSuiteStore.recordActivation(
                        context = context,
                        source = obsSource,
                        mode = mode,
                        durationMinutes = durationMinutes,
                        savedOriginalRinger = savedOrigRinger,
                        savedOriginalFilter = savedOrigFilter,
                        result = result.name,
                        ringerAfter = appliedRinger,
                        filterAfter = appliedFilter
                    )
                }
            } catch (_: Exception) {}

            try {
                if (result == KhushuActivationResult.ACTIVATED) {
                    val statusLabel = if (activateVerified) "success" else "mismatch"
                    if (ringerError != null) {
                        AthanAlarmPlugin.logNativeEvent(
                            context,
                            "khushu_result",
                            "mode=$mode, origin=$origin, sourceKey=$sourceKey, appliedRinger=$appliedRinger, appliedFilter=$appliedFilter, hasDndPermission=$hasDndPermission, verified=$activateVerified, status=$statusLabel, fallback_vibrate=true, ${deviceDiagInfo()}",
                            ringerError
                        )
                    } else {
                        AthanAlarmPlugin.logNativeEvent(
                            context,
                            "khushu_result",
                            "mode=$mode, durationMinutes=$durationMinutes, origin=$origin, sourceKey=$sourceKey, appliedRinger=$appliedRinger, appliedFilter=$appliedFilter, hasDndPermission=$hasDndPermission, verified=$activateVerified, status=$statusLabel, ${deviceDiagInfo()}"
                        )
                    }
                } else if (result == KhushuActivationResult.ALREADY_ACTIVE) {
                    val existingOrigin = getPersistedKhushuOrigin(context) ?: "none"
                    Log.d(TAG, "Khushu is already active (persistedOrigin=$existingOrigin, requestedOrigin=$origin), returning ALREADY_ACTIVE")
                    AthanAlarmPlugin.logNativeEvent(
                        context,
                        "khushu_result",
                        "mode=$mode, durationMinutes=$durationMinutes, requestedOrigin=$origin, persistedOrigin=$existingOrigin, sourceKey=$sourceKey, status=already_active"
                    )
                } else {
                    AthanAlarmPlugin.logNativeEvent(
                        context,
                        "khushu_result",
                        "mode=$mode, durationMinutes=$durationMinutes, sourceKey=$sourceKey, status=failed, result=$result"
                    )
                }
            } catch (e: Exception) {
                Log.w(TAG, "Failed logging khushu_result", e)
            }

            return result
        }

        internal fun captureAudioStateLog(
            audioManager: AudioManager?,
            notificationManager: NotificationManager?
        ): String {
            return try {
                val ringerMode = audioManager?.ringerMode ?: -1
                val alarmVol = audioManager?.getStreamVolume(AudioManager.STREAM_ALARM) ?: -1
                val notifVol = audioManager?.getStreamVolume(AudioManager.STREAM_NOTIFICATION) ?: -1
                val ringVol = audioManager?.getStreamVolume(AudioManager.STREAM_RING) ?: -1

                val alarmMuted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    audioManager?.isStreamMute(AudioManager.STREAM_ALARM) ?: false
                } else false
                val notifMuted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    audioManager?.isStreamMute(AudioManager.STREAM_NOTIFICATION) ?: false
                } else false
                val ringMuted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    audioManager?.isStreamMute(AudioManager.STREAM_RING) ?: false
                } else false

                val dndGranted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    notificationManager?.isNotificationPolicyAccessGranted ?: false
                } else true

                val filter = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    notificationManager?.currentInterruptionFilter ?: -1
                } else -1

                val customChannelUsage = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    val channel = notificationManager?.getNotificationChannel("salah_custom_alarms")
                    channel?.audioAttributes?.usage ?: -1
                } else -1

                "ringerMode=$ringerMode, volAlarm=$alarmVol, muteAlarm=$alarmMuted, volNotif=$notifVol, muteNotif=$notifMuted, volRing=$ringVol, muteRing=$ringMuted, dndGranted=$dndGranted, filter=$filter, customChannelUsage=$customChannelUsage"
            } catch (e: Exception) {
                "audioStateUnavailable=${e.javaClass.simpleName}"
            }
        }

        internal fun deviceDiagInfo(): String {
            return "manufacturer=${Build.MANUFACTURER}, model=${Build.MODEL}, sdkInt=${Build.VERSION.SDK_INT}"
        }

        internal fun isRestoreStateMatched(
            requestedRinger: Int,
            requestedFilter: Int,
            actualRinger: Int,
            actualFilter: Int,
            dndAccess: Boolean
        ): Boolean {
            if (actualRinger != requestedRinger) return false
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && dndAccess && actualFilter != requestedFilter) {
                return false
            }
            return true
        }

        fun showRestoreFallbackNotification(
            context: Context,
            requestedRinger: Int,
            actualRinger: Int,
            requestedFilter: Int,
            actualFilter: Int,
            reason: String
        ) {
            try {
                val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager ?: return
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    val channel = NotificationChannel(
                        KHUSHU_RESTORE_FALLBACK_CHANNEL_ID,
                        "تنبيه استعادة وضع الرنين",
                        NotificationManager.IMPORTANCE_HIGH
                    ).apply {
                        description = "يظهر فقط إذا تعذّرت استعادة وضع رنين الهاتف تلقائياً بعد انتهاء الخشوع"
                        setShowBadge(true)
                    }
                    nm.createNotificationChannel(channel)
                }

                val openIntent = Intent(context, MainActivity::class.java).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)
                    putExtra(EXTRA_RESTORE_KHUSHU_ON_OPEN, true)
                }
                val flags = PendingIntent.FLAG_UPDATE_CURRENT or
                    (if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0)
                val openPendingIntent = PendingIntent.getActivity(
                    context,
                    KHUSHU_RESTORE_FALLBACK_REQUEST_CODE,
                    openIntent,
                    flags
                )

                val body = "اضغط لفتح التطبيق واستعادة وضع رنين الهاتف الآن."
                val notification = NotificationCompat.Builder(context, KHUSHU_RESTORE_FALLBACK_CHANNEL_ID)
                    .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
                    .setContentTitle("تعذّرت استعادة الصوت تلقائياً")
                    .setContentText(body)
                    .setStyle(NotificationCompat.BigTextStyle().bigText(body))
                    .setPriority(NotificationCompat.PRIORITY_HIGH)
                    .setCategory(NotificationCompat.CATEGORY_REMINDER)
                    .setAutoCancel(true)
                    .setContentIntent(openPendingIntent)
                    .build()

                nm.notify(KHUSHU_RESTORE_FALLBACK_NOTIFICATION_ID, notification)
                AthanAlarmPlugin.logNativeEvent(
                    context,
                    "KHUSHU_RESTORE_FALLBACK_NOTIF_POSTED",
                    "reason=$reason, requestedRinger=$requestedRinger, actualRinger=$actualRinger, requestedFilter=$requestedFilter, actualFilter=$actualFilter, ${deviceDiagInfo()}"
                )
            } catch (e: Exception) {
                Log.e(TAG, "Failed posting Khushu restore fallback notification", e)
            }
        }

        fun restoreOriginalState(
            context: Context,
            source: String = "manual",
            allowPendingRestore: Boolean = false
        ): KhushuRestoreResult {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val isActive = prefs.getBoolean(KEY_IS_ACTIVE, false)
            val hasPending = allowPendingRestore && prefs.getBoolean(KEY_PENDING_MANUAL_RESTORE, false)
            if (!isActive && !hasPending) {
                Log.d(TAG, "Khushu mode was already inactive, skipping duplicate restore")
                val nm = context.getSystemService(NotificationManager::class.java)
                val audioManager = context.getSystemService(Context.AUDIO_SERVICE) as? AudioManager
                val actualRinger = try {
                    audioManager?.ringerMode ?: -1
                } catch (_: Exception) { -1 }
                val actualFilter = try {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                        nm?.currentInterruptionFilter ?: -1
                    } else -1
                } catch (_: Exception) { -1 }
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
                return KhushuRestoreResult(
                    executed = false,
                    verified = true,
                    requestedRinger = prefs.getInt(KEY_ORIGINAL_RINGER, AudioManager.RINGER_MODE_NORMAL),
                    actualRinger = actualRinger,
                    requestedFilter = prefs.getInt(KEY_ORIGINAL_FILTER, NotificationManager.INTERRUPTION_FILTER_ALL),
                    actualFilter = actualFilter,
                    pendingManualRestore = prefs.getBoolean(KEY_PENDING_MANUAL_RESTORE, false),
                    reason = "already_inactive"
                )
            }

            val originalFilter = prefs.getInt(KEY_ORIGINAL_FILTER, NotificationManager.INTERRUPTION_FILTER_ALL)
            val originalRinger = prefs.getInt(KEY_ORIGINAL_RINGER, AudioManager.RINGER_MODE_NORMAL)

            val nm = context.getSystemService(NotificationManager::class.java)
            val audioManager = context.getSystemService(Context.AUDIO_SERVICE) as? AudioManager
            val dndAccess = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                nm?.isNotificationPolicyAccessGranted == true
            } else true
            val deviceInfo = deviceDiagInfo()
            val errors = mutableListOf<String>()

            // Capture full audio state BEFORE restore calls
            val beforeState = captureAudioStateLog(audioManager, nm)
            val obsSuiteRunning = KhushuOverlapSuiteStore.isRunning(context)
            val obsBeforeRinger = if (obsSuiteRunning) {
                try { audioManager?.ringerMode ?: -1 } catch (_: Exception) { -1 }
            } else -1
            val obsBeforeFilter = if (obsSuiteRunning) {
                try {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                        nm?.currentInterruptionFilter ?: -1
                    } else -1
                } catch (_: Exception) { -1 }
            } else -1
            try {
                AthanAlarmPlugin.logNativeEvent(
                    context,
                    "khushu_restore_before",
                    "source=$source, requestedRinger=$originalRinger, requestedFilter=$originalFilter, dndAccess=$dndAccess, $deviceInfo, $beforeState"
                )
            } catch (e: Exception) {
                Log.w(TAG, "Failed logging khushu_restore_before", e)
            }

            // 1. Restore Do Not Disturb (DND) filter if permitted (unchanged behavior)
            val filterStatus: String
            if (nm != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                filterStatus = try {
                    if (nm.isNotificationPolicyAccessGranted) {
                        nm.setInterruptionFilter(originalFilter)
                        Log.d(TAG, "Restored interruption filter to: $originalFilter")
                        "attempted"
                    } else {
                        Log.w(TAG, "Notification policy access not granted during restore")
                        errors.add("filter_no_dnd_access")
                        "skipped_no_dnd"
                    }
                } catch (e: Exception) {
                    Log.e(TAG, "Failed to restore interruption filter", e)
                    errors.add("filter=${e.javaClass.simpleName}:${e.message ?: "no_message"}")
                    "error"
                }
            } else {
                filterStatus = if (nm == null) "skipped_nm_null" else "skipped_sdk_lt_23"
            }

            // 2. Restore AudioManager ringer mode (unchanged behavior)
            val ringerStatus: String
            if (audioManager != null) {
                ringerStatus = try {
                    audioManager.ringerMode = originalRinger
                    Log.d(TAG, "Restored audio ringer mode to: $originalRinger")
                    "attempted"
                } catch (e: Exception) {
                    Log.e(TAG, "Failed to restore audio ringer mode", e)
                    errors.add("ringer=${e.javaClass.simpleName}:${e.message ?: "no_message"}")
                    "error"
                }
            } else {
                errors.add("ringer_am_null")
                ringerStatus = "skipped_am_null"
            }

            // Read back actual device state immediately AFTER restore calls
            val actualRinger = try {
                audioManager?.ringerMode ?: -1
            } catch (_: Exception) { -1 }
            val actualFilter = try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    nm?.currentInterruptionFilter ?: -1
                } else -1
            } catch (_: Exception) { -1 }
            val afterState = captureAudioStateLog(audioManager, nm)
            val errorStr = if (errors.isEmpty()) null else errors.joinToString("; ")

            val verified = isRestoreStateMatched(
                requestedRinger = originalRinger,
                requestedFilter = originalFilter,
                actualRinger = actualRinger,
                actualFilter = actualFilter,
                dndAccess = dndAccess
            )

            try {
                if (obsSuiteRunning) {
                    KhushuOverlapSuiteStore.recordRestore(
                        context = context,
                        source = source,
                        beforeRinger = obsBeforeRinger,
                        beforeFilter = obsBeforeFilter,
                        afterRinger = actualRinger,
                        afterFilter = actualFilter,
                        verified = verified,
                        executed = true
                    )
                }
            } catch (_: Exception) {}

            // 3. Mark session inactive in prefs; keep KEY_PENDING_MANUAL_RESTORE=true only when read-back differs
            prefs.edit()
                .putBoolean(KEY_IS_ACTIVE, false)
                .putBoolean(KEY_PENDING_MANUAL_RESTORE, !verified)
                .putLong(KEY_ACTIVATED_AT, 0L)
                .putInt(KEY_DURATION_MINUTES, 0)
                .remove(KEY_ORIGIN)
                .apply()

            cancelRestoreAlarm(context)
            Log.d(TAG, "Khushu restore executed (verified=$verified, restoredRinger=$actualRinger, requestedRinger=$originalRinger)")

            // 4. Never log KHUSHU_RESTORED (success) unless read-back actually matches the requested target
            try {
                if (verified) {
                    AthanAlarmPlugin.logNativeEvent(
                        context,
                        "KHUSHU_RESTORED",
                        "source=$source, restoredRinger=$actualRinger, restoredFilter=$actualFilter, timestampMs=${System.currentTimeMillis()}, status=success, verified=true, requestedRinger=$originalRinger, requestedFilter=$originalFilter, dndAccess=$dndAccess, filterStatus=$filterStatus, ringerStatus=$ringerStatus, $deviceInfo, $afterState",
                        errorStr
                    )
                } else {
                    AthanAlarmPlugin.logNativeEvent(
                        context,
                        "KHUSHU_RESTORE_FAILED",
                        "source=$source, restoredRinger=$actualRinger, restoredFilter=$actualFilter, timestampMs=${System.currentTimeMillis()}, status=mismatch, verified=false, requestedRinger=$originalRinger, requestedFilter=$originalFilter, dndAccess=$dndAccess, filterStatus=$filterStatus, ringerStatus=$ringerStatus, $deviceInfo, $afterState",
                        errorStr
                    )
                }
            } catch (e: Exception) {
                Log.w(TAG, "Failed logging Khushu restore result", e)
            }

            // 5. Dismiss Khushu status notification; show or clear fallback notification based on read-back
            try {
                val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
                notificationManager?.cancel(KHUSHU_NOTIFICATION_ID)
                if (verified) {
                    notificationManager?.cancel(KHUSHU_RESTORE_FALLBACK_NOTIFICATION_ID)
                }
            } catch (e: Exception) {
                Log.w(TAG, "Failed updating Khushu notifications", e)
            }

            if (!verified) {
                showRestoreFallbackNotification(
                    context = context,
                    requestedRinger = originalRinger,
                    actualRinger = actualRinger,
                    requestedFilter = originalFilter,
                    actualFilter = actualFilter,
                    reason = "readback_mismatch"
                )
            }

            // 6. Update Widgets
            WidgetRenderHelper.updateAllHemmatyWidgets(context)

            return KhushuRestoreResult(
                executed = true,
                verified = verified,
                requestedRinger = originalRinger,
                actualRinger = actualRinger,
                requestedFilter = originalFilter,
                actualFilter = actualFilter,
                pendingManualRestore = !verified,
                ringerStatus = ringerStatus,
                filterStatus = filterStatus,
                reason = if (verified) null else "readback_mismatch"
            )
        }
    }

    override fun onReceive(context: Context, intent: Intent?) {
        val action = intent?.action
        Log.d(TAG, "KhushuRestoreReceiver triggered: action=$action")

        if (action == ACTION_ACTIVATE_KHUSHU_DEFERRED) {
            val mode = intent.getStringExtra(EXTRA_DEFERRED_KHUSHU_MODE) ?: "silent"
            val durationMinutes = intent.getIntExtra(EXTRA_DEFERRED_DURATION_MINUTES, 15)
            val prayerName = intent.getStringExtra(EXTRA_DEFERRED_PRAYER_NAME) ?: "منبه العبادة"
            val prayerKey = intent.getStringExtra(EXTRA_DEFERRED_PRAYER_KEY) ?: ""

            markDeferredKhushuInactive(context)

            // Idempotency guard: If Khushu is already active, ignore duplicate without resetting timer
            if (isKhushuActive(context)) {
                Log.d(TAG, "Khushu is already active, ignoring duplicate deferred activation")
                return
            }

            KhushuAudioService.startActivate(
                context = context,
                mode = mode,
                durationMinutes = durationMinutes,
                sourceKey = prayerKey,
                origin = "native_deferred_custom_alarm",
                prayerName = prayerName,
                logEventSource = "deferred_custom_alarm",
                showNotification = true
            )
            return
        }

        // Default or ACTION_RESTORE_KHUSHU (alarm or notification action button): route via short-lived FGS
        val restoreSource = intent?.getStringExtra(EXTRA_RESTORE_SOURCE)?.takeIf { it.isNotBlank() } ?: "alarm"
        KhushuAudioService.startRestore(context, source = restoreSource)
    }
}
