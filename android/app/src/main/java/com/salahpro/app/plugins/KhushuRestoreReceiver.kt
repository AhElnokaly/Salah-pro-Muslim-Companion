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
        const val KEY_END_AT_MS = "khushu_end_at_ms"
        const val KEY_MODE = "khushu_mode"
        const val KEY_ORIGIN = "khushu_origin"
        const val KEY_RINGER_UNTOUCHED_FOR_DND = "khushu_ringer_untouched_for_dnd"
        const val KEY_PENDING_MANUAL_RESTORE = "khushu_pending_manual_restore"
        const val KEY_RESTORE_RETRY_COUNT = "khushu_restore_retry_count"
        const val KEY_RESTORE_LAST_ACTUAL_RINGER = "khushu_restore_last_actual_ringer"
        const val KEY_RESTORE_LAST_ACTUAL_FILTER = "khushu_restore_last_actual_filter"
        const val KEY_RESTORE_LAST_FILTER_VERIFIED = "khushu_restore_last_filter_verified"
        const val KHUSHU_RESTORE_REQUEST_CODE = 998877 // Constant, deterministic request code (No index collision)
        const val CUSTOM_ALARM_DEFERRED_KHUSHU_REQUEST_CODE = 998878 // Dedicated request code for deferred custom alarm Khushu
        const val KHUSHU_NOTIF_RESTORE_REQUEST_CODE = 998880 // Dedicated request code for notification button so it won't overwrite alarm PI
        const val KHUSHU_RESTORE_FALLBACK_REQUEST_CODE = 998881 // Dedicated request code for fallback open-app restore notification
        const val KHUSHU_RESTORE_RETRY_REQUEST_CODE = 998882 // Dedicated request code for bounded retry alarms so new activations don't collide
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

        fun getEndAtMs(context: Context): Long {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val explicitEndMs = prefs.getLong(KEY_END_AT_MS, 0L)
            if (explicitEndMs > 0L) return explicitEndMs
            val activatedAt = prefs.getLong(KEY_ACTIVATED_AT, 0L)
            val durationMinutes = prefs.getInt(KEY_DURATION_MINUTES, 30)
            return if (activatedAt > 0L) activatedAt + (durationMinutes * 60_000L) else 0L
        }

        fun isKhushuActive(context: Context): Boolean {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val isActive = prefs.getBoolean(KEY_IS_ACTIVE, false)
            if (!isActive) return false
            val endAtMs = getEndAtMs(context)
            if (endAtMs > 0L) {
                if (System.currentTimeMillis() >= endAtMs) {
                    KhushuAudioService.startRestore(context, source = "expired_heal")
                    return false
                }
            } else {
                // If isActive flag is true but timestamps are 0 or corrupt, heal state via FGS to prevent permanent lock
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
            val endAtMs = getEndAtMs(context)
            if (endAtMs > 0L) {
                val leftMs = endAtMs - System.currentTimeMillis()
                return if (leftMs > 0L) Math.ceil(leftMs / 60_000.0).toInt() else 0
            }
            return prefs.getInt(KEY_DURATION_MINUTES, 30)
        }

        fun scheduleRestoreAlarmAtSafely(
            context: Context,
            triggerAtMs: Long,
            durationMinutesForLog: Int = 0
        ): Boolean {
            val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return false
            val flags = PendingIntent.FLAG_UPDATE_CURRENT or (if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0)
            val pendingIntent = buildRestorePendingIntent(context, flags) ?: return false

            val triggerAt = maxOf(System.currentTimeMillis() + 500L, triggerAtMs)
            val durationMinutes = if (durationMinutesForLog > 0) {
                durationMinutesForLog
            } else {
                Math.max(1, Math.ceil((triggerAt - System.currentTimeMillis()) / 60_000.0).toInt())
            }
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

        fun scheduleRestoreAlarmSafely(context: Context, durationMinutes: Int): Boolean {
            val triggerAtMs = System.currentTimeMillis() + (durationMinutes * 60_000L)
            return scheduleRestoreAlarmAtSafely(context, triggerAtMs, durationMinutes)
        }

        fun scheduleRestoreAlarm(context: Context, durationMinutes: Int) {
            scheduleRestoreAlarmSafely(context, durationMinutes)
        }

        fun scheduleRestoreRetryAlarmSafely(
            context: Context,
            triggerAtMs: Long,
            retryAttempt: Int
        ): Boolean {
            val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return false
            val flags = PendingIntent.FLAG_UPDATE_CURRENT or (if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0)
            val pendingIntent = buildRestorePendingIntent(
                context,
                flags,
                source = "alarm_retry",
                requestCode = KHUSHU_RESTORE_RETRY_REQUEST_CODE
            ) ?: return false
            val triggerAt = maxOf(System.currentTimeMillis() + 500L, triggerAtMs)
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
                    } catch (_: SecurityException) {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                            alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pendingIntent)
                        } else {
                            alarmManager.set(AlarmManager.RTC_WAKEUP, triggerAt, pendingIntent)
                        }
                    }
                } else {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                        alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pendingIntent)
                    } else {
                        alarmManager.set(AlarmManager.RTC_WAKEUP, triggerAt, pendingIntent)
                    }
                }
                AthanAlarmPlugin.logNativeEvent(
                    context,
                    "KHUSHU_RESTORE_RETRY_SCHEDULED",
                    "retryAttempt=$retryAttempt, triggerAtMs=$triggerAt, canScheduleExact=$canScheduleExact"
                )
                true
            } catch (e: Exception) {
                Log.e(TAG, "Failed scheduling Khushu restore retry alarm", e)
                try {
                    AthanAlarmPlugin.logNativeEvent(
                        context,
                        "KHUSHU_RESTORE_RETRY_SCHEDULE_FAILED",
                        "retryAttempt=$retryAttempt, triggerAtMs=$triggerAt, error=${e.javaClass.simpleName}: ${e.message}"
                    )
                } catch (_: Exception) {}
                false
            }
        }

        private fun buildRestorePendingIntent(
            context: Context,
            flags: Int,
            source: String = "alarm",
            requestCode: Int = KHUSHU_RESTORE_REQUEST_CODE
        ): PendingIntent? {
            val intent = Intent(context, KhushuRestoreReceiver::class.java).apply {
                action = ACTION_RESTORE_KHUSHU
                putExtra(EXTRA_RESTORE_SOURCE, source)
            }
            return PendingIntent.getBroadcast(
                context,
                requestCode,
                intent,
                flags
            )
        }

        fun hasPendingRestoreAlarm(context: Context): Boolean {
            val flags = PendingIntent.FLAG_NO_CREATE or (if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0)
            val regularPi = buildRestorePendingIntent(context, flags, requestCode = KHUSHU_RESTORE_REQUEST_CODE)
            val retryPi = buildRestorePendingIntent(context, flags, source = "alarm_retry", requestCode = KHUSHU_RESTORE_RETRY_REQUEST_CODE)
            return regularPi != null || retryPi != null
        }

        fun cancelRestoreAlarm(context: Context) {
            val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
            val flags = PendingIntent.FLAG_NO_CREATE or (if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0)
            val pendingIntent = buildRestorePendingIntent(context, flags, requestCode = KHUSHU_RESTORE_REQUEST_CODE)
            if (pendingIntent != null) {
                alarmManager.cancel(pendingIntent)
                pendingIntent.cancel()
                Log.d(TAG, "Cancelled restore alarm")
            }
        }

        fun cancelRestoreRetryAlarm(context: Context) {
            val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
            val flags = PendingIntent.FLAG_NO_CREATE or (if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0)
            val pendingIntent = buildRestorePendingIntent(
                context,
                flags,
                source = "alarm_retry",
                requestCode = KHUSHU_RESTORE_RETRY_REQUEST_CODE
            )
            if (pendingIntent != null) {
                alarmManager.cancel(pendingIntent)
                pendingIntent.cancel()
                Log.d(TAG, "Cancelled restore retry alarm")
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

            val liveSkipRingerMutation = KhushuRestoreDecision.shouldSkipRingerMutationForActiveDnd(initialFilter)
            val hasPendingRestoreAtStart = prefs.getBoolean(KEY_PENDING_MANUAL_RESTORE, false)
            val savedOriginalRinger = prefs.getInt(KEY_ORIGINAL_RINGER, initialRinger)
            val savedOriginalFilter = prefs.getInt(KEY_ORIGINAL_FILTER, initialFilter)
            val savedRingerUntouchedForDnd = prefs.getBoolean(KEY_RINGER_UNTOUCHED_FOR_DND, false)
            val snapshot = KhushuRestoreDecision.resolveSnapshotForActivation(
                hasPendingManualRestore = hasPendingRestoreAtStart,
                savedOriginalRinger = savedOriginalRinger,
                savedOriginalFilter = savedOriginalFilter,
                savedRingerUntouchedForDnd = savedRingerUntouchedForDnd,
                liveRinger = initialRinger,
                liveFilter = initialFilter,
                liveSkipRingerMutation = liveSkipRingerMutation
            )
            val initialRingVol = audioManager?.getStreamVolume(AudioManager.STREAM_RING) ?: -1

            try {
                AthanAlarmPlugin.logNativeEvent(
                    context,
                    "khushu_attempt",
                    "mode=$mode, durationMinutes=$durationMinutes, sourceKey=$sourceKey, origin=$origin, initialRinger=$initialRinger, initialFilter=$initialFilter, volRing=$initialRingVol, hasDndPermission=$hasDndPermission, skipRingerMutation=${snapshot.ringerUntouchedForDnd}, preservedFromPendingRestore=${snapshot.preservedFromPendingRestore}, snapshotOriginalRinger=${snapshot.originalRinger}, snapshotOriginalFilter=${snapshot.originalFilter}"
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
                    // 1. Snapshot original state before mutating (keep prior snapshot if a restore is still pending)
                    prefs.edit()
                        .putInt(KEY_ORIGINAL_FILTER, snapshot.originalFilter)
                        .putInt(KEY_ORIGINAL_RINGER, snapshot.originalRinger)
                        .putBoolean(KEY_RINGER_UNTOUCHED_FOR_DND, snapshot.ringerUntouchedForDnd)
                        .commit()

                    // 2. Audio stream logging before applying DND or ringer changes
                    try {
                        AthanAlarmPlugin.logNativeEvent(
                            context,
                            "khushu_audio_state_before",
                            "sourceKey=$sourceKey, " + captureAudioStateLog(audioManager, notificationManager)
                        )
                    } catch (_: Exception) {}

                    // 3. Apply DND if requested (never weaken NONE(3) -> ALARMS(4))
                    if (requestedMode == "dnd" && hasDndPermission && KhushuRestoreDecision.shouldTightenFilterForDnd(initialFilter)) {
                        try {
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                                notificationManager?.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_ALARMS)
                            }
                        } catch (e: Exception) {
                            Log.w(TAG, "Error setting DND interruption filter", e)
                        }
                    }

                    // 4. Decision #3: When DND is already active at first activation, do NOT touch ringerMode at all.
                    if (!snapshot.ringerUntouchedForDnd) {
                        try {
                            audioManager?.ringerMode = AudioManager.RINGER_MODE_SILENT
                        } catch (se: SecurityException) {
                            ringerError = se
                            audioManager?.ringerMode = AudioManager.RINGER_MODE_VIBRATE
                        }
                    } else {
                        Log.d(TAG, "Skipping ringerMode mutation because DND is already active (snapshotOriginalFilter=${snapshot.originalFilter}, initialFilter=$initialFilter)")
                    }

                    try {
                        AthanAlarmPlugin.logNativeEvent(
                            context,
                            "khushu_audio_state_after",
                            "sourceKey=$sourceKey, skipRingerMutation=${snapshot.ringerUntouchedForDnd}, preservedFromPendingRestore=${snapshot.preservedFromPendingRestore}, " + captureAudioStateLog(audioManager, notificationManager)
                        )
                    } catch (_: Exception) {}
                    true
                },
                rollbackMuting = {
                    try {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && hasDndPermission) {
                            notificationManager?.setInterruptionFilter(snapshot.originalFilter)
                        }
                        if (!snapshot.ringerUntouchedForDnd) {
                            audioManager?.ringerMode = snapshot.originalRinger
                        }
                        val rolledBackRinger = audioManager?.ringerMode ?: -1
                        val rolledBackFilter = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                            notificationManager?.currentInterruptionFilter ?: -1
                        } else -1
                        val rollbackMatched = isRestoreStateMatched(
                            requestedRinger = snapshot.originalRinger,
                            requestedFilter = snapshot.originalFilter,
                            actualRinger = rolledBackRinger,
                            actualFilter = rolledBackFilter,
                            dndAccess = hasDndPermission,
                            ringerUntouchedForDnd = snapshot.ringerUntouchedForDnd
                        )
                        val rollbackStatus = if (rollbackMatched) "success" else "mismatch"
                        AthanAlarmPlugin.logNativeEvent(
                            context,
                            if (rollbackMatched) "KHUSHU_ROLLBACK_EXECUTED" else "KHUSHU_ROLLBACK_FAILED",
                            "sourceKey=$sourceKey, status=$rollbackStatus, verified=$rollbackMatched, skipRingerMutation=${snapshot.ringerUntouchedForDnd}, restoredRinger=$rolledBackRinger, restoredFilter=$rolledBackFilter, requestedRinger=${snapshot.originalRinger}, requestedFilter=${snapshot.originalFilter}, ${deviceDiagInfo()}"
                        )
                    } catch (re: Exception) {
                        Log.e(TAG, "Failed during Khushu rollback", re)
                        try {
                            AthanAlarmPlugin.logNativeEvent(
                                context,
                                "KHUSHU_ROLLBACK_FAILED",
                                "sourceKey=$sourceKey, status=error, requestedRinger=${snapshot.originalRinger}, requestedFilter=${snapshot.originalFilter}, ${deviceDiagInfo()}",
                                re
                            )
                        } catch (_: Exception) {}
                    }
                },
                persistState = { dur, m ->
                    val now = System.currentTimeMillis()
                    val endAtMs = now + (dur * 60_000L)
                    cancelRestoreRetryAlarm(context)
                    prefs.edit()
                        .putBoolean(KEY_IS_ACTIVE, true)
                        .putBoolean(KEY_PENDING_MANUAL_RESTORE, false)
                        .putInt(KEY_RESTORE_RETRY_COUNT, 0)
                        .remove(KEY_RESTORE_LAST_ACTUAL_RINGER)
                        .remove(KEY_RESTORE_LAST_ACTUAL_FILTER)
                        .remove(KEY_RESTORE_LAST_FILTER_VERIFIED)
                        .putString(KEY_MODE, m)
                        .putInt(KEY_DURATION_MINUTES, dur)
                        .putLong(KEY_ACTIVATED_AT, now)
                        .putLong(KEY_END_AT_MS, endAtMs)
                        .putString(KEY_ORIGIN, origin)
                        .putBoolean(KEY_RINGER_UNTOUCHED_FOR_DND, snapshot.ringerUntouchedForDnd)
                        .commit()
                    try {
                        notificationManager?.cancel(KHUSHU_RESTORE_FALLBACK_NOTIFICATION_ID)
                    } catch (_: Exception) {}
                    WidgetRenderHelper.updateAllHemmatyWidgets(context)
                },
                clearState = {
                    val editor = prefs.edit()
                        .putBoolean(KEY_IS_ACTIVE, false)
                        .remove(KEY_MODE)
                        .remove(KEY_DURATION_MINUTES)
                        .remove(KEY_ACTIVATED_AT)
                        .remove(KEY_END_AT_MS)
                        .remove(KEY_ORIGIN)
                    if (!hasPendingRestoreAtStart) {
                        editor.remove(KEY_RINGER_UNTOUCHED_FOR_DND)
                    }
                    editor.commit()
                    WidgetRenderHelper.updateAllHemmatyWidgets(context)
                },
                extendIfActive = { incomingMode, incomingDuration ->
                    val now = System.currentTimeMillis()
                    val existingMode = prefs.getString(KEY_MODE, "silent") ?: "silent"
                    val existingEndMs = getEndAtMs(context)
                    val existingActivatedAt = prefs.getLong(KEY_ACTIVATED_AT, now)
                    val incomingEndMs = now + (incomingDuration * 60_000L)
                    val existingRingerUntouched = prefs.getBoolean(KEY_RINGER_UNTOUCHED_FOR_DND, false)

                    KhushuOverlapMerge.executeOverlapExtend(
                        existingMode = existingMode,
                        existingEndMs = existingEndMs,
                        incomingMode = incomingMode,
                        incomingEndMs = incomingEndMs,
                        scheduleRestoreAt = { targetEndMs ->
                            scheduleRestoreAlarmAtSafely(context, targetEndMs, incomingDuration)
                        },
                        upgradeMuting = { targetMode ->
                            // Item 4: Report true only when the stronger mode actually succeeded on read-back.
                            // Preserve original snapshot and never mutate ringer if first activation left it untouched for DND.
                            var upgradeOk = true
                            if (targetMode == "dnd") {
                                if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M || !hasDndPermission || notificationManager == null) {
                                    upgradeOk = false
                                } else {
                                    upgradeOk = try {
                                        val curFilter = notificationManager.currentInterruptionFilter
                                        if (KhushuRestoreDecision.shouldTightenFilterForDnd(curFilter)) {
                                            notificationManager.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_ALARMS)
                                        }
                                        val afterFilter = notificationManager.currentInterruptionFilter
                                        KhushuRestoreDecision.isDndFilterSatisfied(afterFilter)
                                    } catch (e: Exception) {
                                        Log.w(TAG, "Failed upgrading Khushu interruption filter to DND", e)
                                        false
                                    }
                                }
                            }
                            if (upgradeOk && !existingRingerUntouched) {
                                val curRinger = audioManager?.ringerMode ?: -1
                                if (curRinger != AudioManager.RINGER_MODE_SILENT && curRinger != AudioManager.RINGER_MODE_VIBRATE) {
                                    try {
                                        audioManager?.ringerMode = AudioManager.RINGER_MODE_SILENT
                                    } catch (se: SecurityException) {
                                        ringerError = se
                                        audioManager?.ringerMode = AudioManager.RINGER_MODE_VIBRATE
                                    }
                                }
                            }
                            upgradeOk
                        },
                        persistExtended = { mergedMode, mergedEndMs ->
                            val effectiveDur = Math.max(1, Math.ceil((mergedEndMs - existingActivatedAt) / 60_000.0).toInt())
                            prefs.edit()
                                .putString(KEY_MODE, mergedMode)
                                .putLong(KEY_END_AT_MS, mergedEndMs)
                                .putInt(KEY_DURATION_MINUTES, effectiveDur)
                                .commit()
                            try {
                                notificationManager?.cancel(KHUSHU_RESTORE_FALLBACK_NOTIFICATION_ID)
                            } catch (_: Exception) {}
                            WidgetRenderHelper.updateAllHemmatyWidgets(context)
                        }
                    )
                }
            )

            val result = coordinator.execute(mode, durationMinutes)

            val appliedRinger = audioManager?.ringerMode ?: -1
            val appliedFilter = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                notificationManager?.currentInterruptionFilter ?: -1
            } else -1
            val effectiveSkipRinger = if (result == KhushuActivationResult.ACTIVATED) {
                snapshot.ringerUntouchedForDnd
            } else {
                prefs.getBoolean(KEY_RINGER_UNTOUCHED_FOR_DND, false)
            }
            val effectiveMode = prefs.getString(KEY_MODE, mode) ?: mode
            val ringerMutedMatched = effectiveSkipRinger ||
                appliedRinger == AudioManager.RINGER_MODE_SILENT ||
                appliedRinger == AudioManager.RINGER_MODE_VIBRATE
            val filterAppliedMatched = effectiveMode != "dnd" ||
                !hasDndPermission ||
                appliedFilter == NotificationManager.INTERRUPTION_FILTER_ALARMS ||
                appliedFilter == NotificationManager.INTERRUPTION_FILTER_NONE
            val activateVerified = ringerMutedMatched && filterAppliedMatched

            try {
                if (KhushuOverlapSuiteStore.isRunning(context)) {
                    val savedOrigRinger = if (result == KhushuActivationResult.ACTIVATED) snapshot.originalRinger else null
                    val savedOrigFilter = if (result == KhushuActivationResult.ACTIVATED) snapshot.originalFilter else null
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
                        filterAfter = appliedFilter,
                        ringerUntouchedForDnd = effectiveSkipRinger
                    )
                }
            } catch (_: Exception) {}

            try {
                when (result) {
                    KhushuActivationResult.ACTIVATED -> {
                        val statusLabel = if (activateVerified) "success" else "mismatch"
                        val capturedRingerError = ringerError
                        if (capturedRingerError != null) {
                            AthanAlarmPlugin.logNativeEvent(
                                context,
                                "khushu_result",
                                "mode=$mode, origin=$origin, sourceKey=$sourceKey, appliedRinger=$appliedRinger, appliedFilter=$appliedFilter, hasDndPermission=$hasDndPermission, skipRingerMutation=${snapshot.ringerUntouchedForDnd}, preservedFromPendingRestore=${snapshot.preservedFromPendingRestore}, verified=$activateVerified, status=$statusLabel, fallback_vibrate=true, ${deviceDiagInfo()}",
                                capturedRingerError
                            )
                        } else {
                            AthanAlarmPlugin.logNativeEvent(
                                context,
                                "khushu_result",
                                "mode=$mode, durationMinutes=$durationMinutes, origin=$origin, sourceKey=$sourceKey, appliedRinger=$appliedRinger, appliedFilter=$appliedFilter, hasDndPermission=$hasDndPermission, skipRingerMutation=${snapshot.ringerUntouchedForDnd}, preservedFromPendingRestore=${snapshot.preservedFromPendingRestore}, verified=$activateVerified, status=$statusLabel, ${deviceDiagInfo()}"
                            )
                        }
                    }
                    KhushuActivationResult.EXTENDED -> {
                        val existingOrigin = getPersistedKhushuOrigin(context) ?: "none"
                        val newEndMs = getEndAtMs(context)
                        AthanAlarmPlugin.logNativeEvent(
                            context,
                            "khushu_result",
                            "requestedMode=$mode, effectiveMode=$effectiveMode, durationMinutes=$durationMinutes, endAtMs=$newEndMs, requestedOrigin=$origin, persistedOrigin=$existingOrigin, sourceKey=$sourceKey, appliedRinger=$appliedRinger, appliedFilter=$appliedFilter, verified=$activateVerified, status=extended, ${deviceDiagInfo()}"
                        )
                    }
                    KhushuActivationResult.ALREADY_ACTIVE -> {
                        val existingOrigin = getPersistedKhushuOrigin(context) ?: "none"
                        Log.d(TAG, "Khushu already active with no extension needed (persistedOrigin=$existingOrigin, requestedOrigin=$origin)")
                        AthanAlarmPlugin.logNativeEvent(
                            context,
                            "khushu_result",
                            "mode=$mode, effectiveMode=$effectiveMode, durationMinutes=$durationMinutes, requestedOrigin=$origin, persistedOrigin=$existingOrigin, sourceKey=$sourceKey, status=already_active"
                        )
                    }
                    else -> {
                        AthanAlarmPlugin.logNativeEvent(
                            context,
                            "khushu_result",
                            "mode=$mode, durationMinutes=$durationMinutes, sourceKey=$sourceKey, status=failed, result=$result"
                        )
                    }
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
            dndAccess: Boolean,
            ringerUntouchedForDnd: Boolean = false
        ): Boolean {
            return KhushuRestoreDecision.isRestoreStateMatched(
                requestedRinger = requestedRinger,
                requestedFilter = requestedFilter,
                actualRinger = actualRinger,
                actualFilter = actualFilter,
                dndAccess = dndAccess,
                sdkInt = Build.VERSION.SDK_INT,
                ringerUntouchedForDnd = ringerUntouchedForDnd
            )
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
            allowPendingRestore: Boolean = false,
            attemptNumber: Int? = null,
            preDndExitFilter: Int? = null
        ): KhushuRestoreResult {
            // Decision #1: Manual cancel ends ALL overlapping sources, including a pending deferred alarm.
            if (source == "manual") {
                cancelDeferredKhushu(context)
            }
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val effectiveAttempt = attemptNumber ?: prefs.getInt(KEY_RESTORE_RETRY_COUNT, 0)
            val isActive = prefs.getBoolean(KEY_IS_ACTIVE, false)
            val rawPending = prefs.getBoolean(KEY_PENDING_MANUAL_RESTORE, false)
            val allowPending = KhushuRestoreDecision.shouldAllowPendingRestore(source, allowPendingRestore)
            val hasPending = allowPending && rawPending

            val nm = context.getSystemService(NotificationManager::class.java)
            val audioManager = context.getSystemService(Context.AUDIO_SERVICE) as? AudioManager
            val dndAccess = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                nm?.isNotificationPolicyAccessGranted == true
            } else true
            val originalFilter = prefs.getInt(KEY_ORIGINAL_FILTER, NotificationManager.INTERRUPTION_FILTER_ALL)
            val originalRinger = prefs.getInt(KEY_ORIGINAL_RINGER, AudioManager.RINGER_MODE_NORMAL)
            val ringerUntouchedForDnd = prefs.getBoolean(KEY_RINGER_UNTOUCHED_FOR_DND, false)

            // Retry guard: never override a new Khushu activation, user-set DND, or a user-changed ringer mode.
            if (source == "alarm_retry") {
                val liveRinger = try { audioManager?.ringerMode ?: -1 } catch (_: Exception) { -1 }
                val liveFilter = try {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                        nm?.currentInterruptionFilter ?: -1
                    } else -1
                } catch (_: Exception) { -1 }
                val lastActualRinger = if (prefs.contains(KEY_RESTORE_LAST_ACTUAL_RINGER)) {
                    prefs.getInt(KEY_RESTORE_LAST_ACTUAL_RINGER, -1)
                } else null
                val lastFilterVerified = prefs.getBoolean(KEY_RESTORE_LAST_FILTER_VERIFIED, false)

                val retryAction = KhushuRestoreDecision.decideRestoreRetryGuard(
                    source = source,
                    isActiveNow = isActive,
                    hasPendingManualRestore = rawPending,
                    requestedRinger = originalRinger,
                    requestedFilter = originalFilter,
                    liveRinger = liveRinger,
                    liveFilter = liveFilter,
                    lastAttemptRinger = lastActualRinger,
                    lastAttemptFilterVerified = lastFilterVerified,
                    dndAccess = dndAccess,
                    sdkInt = Build.VERSION.SDK_INT,
                    ringerUntouchedForDnd = ringerUntouchedForDnd
                )
                if (retryAction != KhushuRestoreDecision.RestoreRetryAction.EXECUTE) {
                    val abortReason = when (retryAction) {
                        KhushuRestoreDecision.RestoreRetryAction.SKIP_NEW_SESSION_ACTIVE -> "retry_aborted_new_session"
                        KhushuRestoreDecision.RestoreRetryAction.SKIP_NO_PENDING_RESTORE -> "already_inactive"
                        KhushuRestoreDecision.RestoreRetryAction.SKIP_ALREADY_MATCHED -> "retry_already_matched"
                        KhushuRestoreDecision.RestoreRetryAction.SKIP_USER_SET_DND -> "retry_aborted_user_set_dnd"
                        KhushuRestoreDecision.RestoreRetryAction.SKIP_USER_CHANGED_RINGER -> "retry_aborted_user_changed_ringer"
                        KhushuRestoreDecision.RestoreRetryAction.EXECUTE -> ""
                    }
                    Log.d(TAG, "Skipping alarm_retry (attempt=$effectiveAttempt, action=$retryAction, liveRinger=$liveRinger, liveFilter=$liveFilter)")
                    try {
                        AthanAlarmPlugin.logNativeEvent(
                            context,
                            "KHUSHU_RESTORE_RETRY_ABORTED",
                            "source=$source, attempt=$effectiveAttempt, action=$retryAction, reason=$abortReason, liveRinger=$liveRinger, liveFilter=$liveFilter, requestedRinger=$originalRinger, requestedFilter=$originalFilter, lastActualRinger=$lastActualRinger, lastFilterVerified=$lastFilterVerified, ringerUntouched=$ringerUntouchedForDnd"
                        )
                    } catch (_: Exception) {}

                    if (retryAction != KhushuRestoreDecision.RestoreRetryAction.SKIP_NEW_SESSION_ACTIVE &&
                        retryAction != KhushuRestoreDecision.RestoreRetryAction.SKIP_NO_PENDING_RESTORE
                    ) {
                        prefs.edit()
                            .putBoolean(KEY_PENDING_MANUAL_RESTORE, false)
                            .putInt(KEY_RESTORE_RETRY_COUNT, 0)
                            .remove(KEY_RINGER_UNTOUCHED_FOR_DND)
                            .remove(KEY_RESTORE_LAST_ACTUAL_RINGER)
                            .remove(KEY_RESTORE_LAST_ACTUAL_FILTER)
                            .remove(KEY_RESTORE_LAST_FILTER_VERIFIED)
                            .apply()
                        cancelRestoreRetryAlarm(context)
                        try {
                            nm?.cancel(KHUSHU_RESTORE_FALLBACK_NOTIFICATION_ID)
                        } catch (_: Exception) {}
                        WidgetRenderHelper.updateAllHemmatyWidgets(context)
                    }

                    return KhushuRestoreResult(
                        executed = false,
                        verified = retryAction == KhushuRestoreDecision.RestoreRetryAction.SKIP_ALREADY_MATCHED,
                        requestedRinger = originalRinger,
                        actualRinger = liveRinger,
                        requestedFilter = originalFilter,
                        actualFilter = liveFilter,
                        pendingManualRestore = if (retryAction == KhushuRestoreDecision.RestoreRetryAction.SKIP_NEW_SESSION_ACTIVE) rawPending else false,
                        reason = abortReason
                    )
                }
            }

            if (!isActive && !hasPending) {
                Log.d(TAG, "Khushu mode was already inactive, skipping duplicate restore")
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
                    requestedRinger = originalRinger,
                    actualRinger = actualRinger,
                    requestedFilter = originalFilter,
                    actualFilter = actualFilter,
                    pendingManualRestore = rawPending,
                    reason = "already_inactive"
                )
            }

            val deviceInfo = deviceDiagInfo()
            val errors = mutableListOf<String>()

            // Capture full audio state BEFORE restore calls
            val beforeState = captureAudioStateLog(audioManager, nm)
            val liveBeforeRinger = try { audioManager?.ringerMode ?: -1 } catch (_: Exception) { -1 }
            val liveBeforeFilter = try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    nm?.currentInterruptionFilter ?: -1
                } else -1
            } catch (_: Exception) { -1 }
            val beforeVolRing = try { audioManager?.getStreamVolume(AudioManager.STREAM_RING) ?: -1 } catch (_: Exception) { -1 }
            val obsSuiteRunning = KhushuOverlapSuiteStore.isRunning(context)
            val obsBeforeRinger = if (obsSuiteRunning) liveBeforeRinger else -1
            val obsBeforeFilter = if (obsSuiteRunning) (preDndExitFilter ?: liveBeforeFilter) else -1
            try {
                AthanAlarmPlugin.logNativeEvent(
                    context,
                    "khushu_restore_before",
                    "source=$source, attempt=$effectiveAttempt, preDndExitFilter=$preDndExitFilter, requestedRinger=$originalRinger, requestedFilter=$originalFilter, dndAccess=$dndAccess, $deviceInfo, $beforeState"
                )
            } catch (e: Exception) {
                Log.w(TAG, "Failed logging khushu_restore_before", e)
            }

            // 1. Restore Do Not Disturb (DND) filter if permitted (skip redundant write if already matching)
            val filterStatus: String
            if (nm != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                filterStatus = try {
                    if (nm.isNotificationPolicyAccessGranted) {
                        if (liveBeforeFilter != originalFilter) {
                            nm.setInterruptionFilter(originalFilter)
                            Log.d(TAG, "Restored interruption filter to: $originalFilter")
                            "attempted"
                        } else {
                            "already_matched"
                        }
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

            // 2. Restore AudioManager ringer mode ONLY if Khushu actually touched it (Decision #3)
            val ringerStatus: String
            var ringerWriteException: Exception? = null
            if (ringerUntouchedForDnd) {
                Log.d(TAG, "Skipping ringer restore because DND was already active at first activation")
                ringerStatus = "skipped_dnd_active_at_start"
            } else if (audioManager != null) {
                ringerStatus = try {
                    audioManager.ringerMode = originalRinger
                    Log.d(TAG, "Restored audio ringer mode to: $originalRinger (attempt=$effectiveAttempt)")
                    "attempted"
                } catch (e: Exception) {
                    ringerWriteException = e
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
            val afterVolRing = try { audioManager?.getStreamVolume(AudioManager.STREAM_RING) ?: -1 } catch (_: Exception) { -1 }
            val afterMuteRing = try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    audioManager?.isStreamMute(AudioManager.STREAM_RING) ?: false
                } else false
            } catch (_: Exception) { false }
            val afterState = captureAudioStateLog(audioManager, nm)
            val errorStr = if (errors.isEmpty()) null else errors.joinToString("; ")

            val verified = isRestoreStateMatched(
                requestedRinger = originalRinger,
                requestedFilter = originalFilter,
                actualRinger = actualRinger,
                actualFilter = actualFilter,
                dndAccess = dndAccess,
                ringerUntouchedForDnd = ringerUntouchedForDnd
            )
            val filterMatched = Build.VERSION.SDK_INT < Build.VERSION_CODES.M || !dndAccess || actualFilter == originalFilter

            // Log every ringer write (target, exception, read-back ringer/filter/volume, attempt number)
            if (!ringerUntouchedForDnd) {
                try {
                    val excDetail = ringerWriteException?.let { "${it.javaClass.simpleName}:${it.message ?: "no_message"}" } ?: "none"
                    val ringerWriteErrorStr: String? = ringerWriteException?.let { "${it.javaClass.simpleName}: ${it.message ?: "no message"}" }
                    AthanAlarmPlugin.logNativeEvent(
                        context,
                        "KHUSHU_RINGER_WRITE",
                        "source=$source, attempt=$effectiveAttempt, targetRinger=$originalRinger, beforeRinger=$liveBeforeRinger, beforeFilter=$liveBeforeFilter, preDndExitFilter=$preDndExitFilter, beforeVolRing=$beforeVolRing, ringerStatus=$ringerStatus, exception=$excDetail, afterRinger=$actualRinger, afterFilter=$actualFilter, afterVolRing=$afterVolRing, afterMuteRing=$afterMuteRing, matched=${actualRinger == originalRinger}, verified=$verified",
                        ringerWriteErrorStr
                    )
                } catch (_: Exception) {}
            }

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

            // 3. Mark session inactive in prefs; keep KEY_PENDING_MANUAL_RESTORE=true, KEY_RINGER_UNTOUCHED_FOR_DND,
            //    and last-attempt read-back snapshot when read-back differs so retries respect user overrides.
            val editor = prefs.edit()
                .putBoolean(KEY_IS_ACTIVE, false)
                .putBoolean(KEY_PENDING_MANUAL_RESTORE, !verified)
                .putLong(KEY_ACTIVATED_AT, 0L)
                .putLong(KEY_END_AT_MS, 0L)
                .putInt(KEY_DURATION_MINUTES, 0)
                .remove(KEY_ORIGIN)
            if (verified) {
                editor
                    .remove(KEY_RINGER_UNTOUCHED_FOR_DND)
                    .remove(KEY_RESTORE_LAST_ACTUAL_RINGER)
                    .remove(KEY_RESTORE_LAST_ACTUAL_FILTER)
                    .remove(KEY_RESTORE_LAST_FILTER_VERIFIED)
                    .putInt(KEY_RESTORE_RETRY_COUNT, 0)
            } else {
                editor
                    .putInt(KEY_RESTORE_LAST_ACTUAL_RINGER, actualRinger)
                    .putInt(KEY_RESTORE_LAST_ACTUAL_FILTER, actualFilter)
                    .putBoolean(KEY_RESTORE_LAST_FILTER_VERIFIED, filterMatched)
            }
            editor.apply()

            cancelRestoreAlarm(context)
            if (verified) {
                cancelRestoreRetryAlarm(context)
            }
            Log.d(TAG, "Khushu restore executed (attempt=$effectiveAttempt, verified=$verified, restoredRinger=$actualRinger, requestedRinger=$originalRinger)")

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

            // Item 5: A snoozed alarm must NEVER extend an already-active Khushu session.
            // Decision #2: Non-snooze deferred alarms forward to KhushuAudioService to extend/merge.
            val activeNow = isKhushuActive(context)
            if (activeNow && CustomAlarmKhushuDecision.isSnoozeAlarmKey(prayerKey)) {
                Log.d(TAG, "Skipping deferred Khushu for snoozed alarm ($prayerKey) because Khushu is already active")
                try {
                    AthanAlarmPlugin.logNativeEvent(
                        context,
                        "KHUSHU_DEFERRED_SKIPPED",
                        "prayerKey=$prayerKey, reason=snooze_does_not_extend_active_khushu"
                    )
                } catch (_: Exception) {}
                return
            }
            if (activeNow) {
                Log.d(TAG, "Khushu is already active; forwarding deferred activation to extend path")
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

        // Default or ACTION_RESTORE_KHUSHU (alarm, alarm_retry, or notification action button): route via short-lived FGS
        val restoreSource = intent?.getStringExtra(EXTRA_RESTORE_SOURCE)?.takeIf { it.isNotBlank() } ?: "alarm"
        val allowPending = KhushuRestoreDecision.shouldAllowPendingRestore(restoreSource, false)
        KhushuAudioService.startRestore(context, source = restoreSource, allowPendingRestore = allowPending)
    }
}
