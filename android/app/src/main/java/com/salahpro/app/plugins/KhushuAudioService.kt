package com.salahpro.app.plugins

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.media.AudioManager
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.ResultReceiver
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import com.salahpro.app.widget.WidgetRenderHelper

/**
 * Short-lived dedicated foreground service (type: specialUse, NOT shortService)
 * used on Android 17+ to execute background ringer mode / DND transitions
 * without touching or preempting AthanForegroundService or RingPlaybackService.
 */
class KhushuAudioService : Service() {

    companion object {
        const val TAG = "KhushuAudioService"
        const val CHANNEL_ID = "khushu_audio_service_channel_v1"
        const val CHANNEL_NAME = "تحديث وضع الخشوع"
        const val SERVICE_NOTIFICATION_ID = 8889 // Distinct from Khushu status (8888), Athan (78601), Ring (786020)

        const val ACTION_SERVICE_RESTORE_KHUSHU = "com.salahpro.app.ACTION_SERVICE_RESTORE_KHUSHU"
        const val ACTION_SERVICE_ACTIVATE_KHUSHU = "com.salahpro.app.ACTION_SERVICE_ACTIVATE_KHUSHU"
        const val ACTION_SERVICE_FORCE_AUDIO_STATE = "com.salahpro.app.ACTION_SERVICE_FORCE_AUDIO_STATE"

        const val EXTRA_SOURCE = "extra_khushu_service_source"
        const val EXTRA_ALLOW_PENDING_RESTORE = "extra_khushu_allow_pending_restore"
        const val EXTRA_TARGET_RINGER = "extra_khushu_target_ringer"
        const val EXTRA_TARGET_FILTER = "extra_khushu_target_filter"
        const val EXTRA_MODE = "extra_khushu_mode"
        const val EXTRA_DURATION_MINUTES = "extra_khushu_duration_minutes"
        const val EXTRA_SOURCE_KEY = "extra_khushu_source_key"
        const val EXTRA_ORIGIN = "extra_khushu_origin"
        const val EXTRA_PRAYER_NAME = "extra_khushu_prayer_name"
        const val EXTRA_LOG_EVENT_SOURCE = "extra_khushu_log_event_source"
        const val EXTRA_LOG_REASON = "extra_khushu_log_reason"
        const val EXTRA_SHOW_NOTIFICATION = "extra_khushu_show_notification"
        const val EXTRA_LOG_AS_FIRE_EVENT = "extra_khushu_log_as_fire_event"
        const val EXTRA_LOG_IMMEDIATE = "extra_khushu_log_immediate"
        const val EXTRA_RESULT_RECEIVER = "extra_khushu_result_receiver"

        const val RESULT_CODE_VERIFIED = 1
        const val RESULT_CODE_UNVERIFIED = 0
        const val RESULT_KEY_EXECUTED = "executed"
        const val RESULT_KEY_VERIFIED = "verified"
        const val RESULT_KEY_REQUESTED_RINGER = "requestedRinger"
        const val RESULT_KEY_ACTUAL_RINGER = "actualRinger"
        const val RESULT_KEY_REQUESTED_FILTER = "requestedFilter"
        const val RESULT_KEY_ACTUAL_FILTER = "actualFilter"
        const val RESULT_KEY_PENDING_MANUAL_RESTORE = "pendingManualRestore"
        const val RESULT_KEY_RINGER_STATUS = "ringerStatus"
        const val RESULT_KEY_FILTER_STATUS = "filterStatus"
        const val RESULT_KEY_REASON = "reason"

        private const val RESTORE_DIAG_DELAY_MS = 2_000L
        private const val DND_EXIT_SETTLE_DELAY_MS = 400L
        private const val FORCE_SETTLE_DELAY_MS = 400L

        @Volatile
        private var lastExpiredHealTriggerMs: Long = 0L

        private fun sendRestoreResult(receiver: ResultReceiver?, result: KhushuRestoreResult) {
            if (receiver == null) return
            try {
                val bundle = Bundle().apply {
                    putBoolean(RESULT_KEY_EXECUTED, result.executed)
                    putBoolean(RESULT_KEY_VERIFIED, result.verified)
                    putInt(RESULT_KEY_REQUESTED_RINGER, result.requestedRinger)
                    putInt(RESULT_KEY_ACTUAL_RINGER, result.actualRinger)
                    putInt(RESULT_KEY_REQUESTED_FILTER, result.requestedFilter)
                    putInt(RESULT_KEY_ACTUAL_FILTER, result.actualFilter)
                    putBoolean(RESULT_KEY_PENDING_MANUAL_RESTORE, result.pendingManualRestore)
                    putString(RESULT_KEY_RINGER_STATUS, result.ringerStatus)
                    putString(RESULT_KEY_FILTER_STATUS, result.filterStatus)
                    if (result.reason != null) putString(RESULT_KEY_REASON, result.reason)
                }
                receiver.send(
                    if (result.verified) RESULT_CODE_VERIFIED else RESULT_CODE_UNVERIFIED,
                    bundle
                )
            } catch (e: Exception) {
                Log.w(TAG, "Failed sending Khushu restore result to receiver", e)
            }
        }

        private fun extractResultReceiver(intent: Intent): ResultReceiver? {
            return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                intent.getParcelableExtra(EXTRA_RESULT_RECEIVER, ResultReceiver::class.java)
            } else {
                @Suppress("DEPRECATION")
                intent.getParcelableExtra(EXTRA_RESULT_RECEIVER)
            }
        }

        fun startRestore(
            context: Context,
            source: String,
            allowPendingRestore: Boolean = false,
            resultReceiver: ResultReceiver? = null
        ): Boolean {
            val appContext = context.applicationContext
            // Decision #1: Manual cancel always cancels any pending deferred Khushu even if session is currently inactive.
            if (source == "manual") {
                KhushuRestoreReceiver.cancelDeferredKhushu(appContext)
            }
            val prefs = appContext.getSharedPreferences(KhushuRestoreReceiver.PREFS_NAME, Context.MODE_PRIVATE)
            val isActive = prefs.getBoolean(KhushuRestoreReceiver.KEY_IS_ACTIVE, false)
            val allowPending = KhushuRestoreDecision.shouldAllowPendingRestore(source, allowPendingRestore)
            val hasPending = allowPending && prefs.getBoolean(KhushuRestoreReceiver.KEY_PENDING_MANUAL_RESTORE, false)
            if (!isActive && !hasPending) {
                if (resultReceiver != null) {
                    val nm = appContext.getSystemService(NotificationManager::class.java)
                    val am = appContext.getSystemService(Context.AUDIO_SERVICE) as? AudioManager
                    val actualRinger = try { am?.ringerMode ?: -1 } catch (_: Exception) { -1 }
                    val actualFilter = try {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                            nm?.currentInterruptionFilter ?: -1
                        } else -1
                    } catch (_: Exception) { -1 }
                    sendRestoreResult(
                        resultReceiver,
                        KhushuRestoreResult(
                            executed = false,
                            verified = true,
                            requestedRinger = prefs.getInt(KhushuRestoreReceiver.KEY_ORIGINAL_RINGER, AudioManager.RINGER_MODE_NORMAL),
                            actualRinger = actualRinger,
                            requestedFilter = prefs.getInt(KhushuRestoreReceiver.KEY_ORIGINAL_FILTER, NotificationManager.INTERRUPTION_FILTER_ALL),
                            actualFilter = actualFilter,
                            pendingManualRestore = prefs.getBoolean(KhushuRestoreReceiver.KEY_PENDING_MANUAL_RESTORE, false),
                            reason = "already_inactive"
                        )
                    )
                }
                return false
            }

            // Avoid repeated FGS starts if multiple readers check an expired session concurrently
            if (source == "expired_heal") {
                val now = System.currentTimeMillis()
                if (now - lastExpiredHealTriggerMs < 3_000L) {
                    if (resultReceiver != null) {
                        val nm = appContext.getSystemService(NotificationManager::class.java)
                        val am = appContext.getSystemService(Context.AUDIO_SERVICE) as? AudioManager
                        val actualRinger = try { am?.ringerMode ?: -1 } catch (_: Exception) { -1 }
                        val actualFilter = try {
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                                nm?.currentInterruptionFilter ?: -1
                            } else -1
                        } catch (_: Exception) { -1 }
                        sendRestoreResult(
                            resultReceiver,
                            KhushuRestoreResult(
                                executed = false,
                                verified = false,
                                requestedRinger = prefs.getInt(KhushuRestoreReceiver.KEY_ORIGINAL_RINGER, AudioManager.RINGER_MODE_NORMAL),
                                actualRinger = actualRinger,
                                requestedFilter = prefs.getInt(KhushuRestoreReceiver.KEY_ORIGINAL_FILTER, NotificationManager.INTERRUPTION_FILTER_ALL),
                                actualFilter = actualFilter,
                                pendingManualRestore = prefs.getBoolean(KhushuRestoreReceiver.KEY_PENDING_MANUAL_RESTORE, false),
                                reason = "debounced"
                            )
                        )
                    }
                    return false
                }
                lastExpiredHealTriggerMs = now
            }

            val intent = Intent(appContext, KhushuAudioService::class.java).apply {
                action = ACTION_SERVICE_RESTORE_KHUSHU
                putExtra(EXTRA_SOURCE, source)
                putExtra(EXTRA_ALLOW_PENDING_RESTORE, allowPending)
                if (resultReceiver != null) {
                    putExtra(EXTRA_RESULT_RECEIVER, resultReceiver)
                }
            }
            return try {
                ContextCompat.startForegroundService(appContext, intent)
                true
            } catch (e: Exception) {
                Log.e(TAG, "Failed to start KhushuAudioService for restore (source=$source)", e)
                fallbackDirectRestoreOrRetry(
                    appContext = appContext,
                    source = source,
                    failureStage = "startForegroundService",
                    failureReason = "fgs_start_failed",
                    error = e,
                    resultReceiver = resultReceiver
                )
            }
        }

        /**
         * Item 2: When restore FGS cannot start or enter foreground:
         * 1. Attempt a direct restore immediately and verify by read-back.
         * 2. If still unverified (or direct restore threw), keep KEY_PENDING_MANUAL_RESTORE=true
         *    (preserving KEY_RINGER_UNTOUCHED_FOR_DND), keep the fallback notification,
         *    and schedule a bounded retry alarm.
         */
        private fun fallbackDirectRestoreOrRetry(
            appContext: Context,
            source: String,
            failureStage: String,
            failureReason: String,
            error: Exception,
            resultReceiver: ResultReceiver?
        ): Boolean {
            val prefs = appContext.getSharedPreferences(KhushuRestoreReceiver.PREFS_NAME, Context.MODE_PRIVATE)
            val requestedFilter = prefs.getInt(KhushuRestoreReceiver.KEY_ORIGINAL_FILTER, NotificationManager.INTERRUPTION_FILTER_ALL)
            val requestedRinger = prefs.getInt(KhushuRestoreReceiver.KEY_ORIGINAL_RINGER, AudioManager.RINGER_MODE_NORMAL)

            try {
                AthanAlarmPlugin.logNativeEvent(
                    appContext,
                    "KHUSHU_FGS_START_FAILED",
                    "stage=$failureStage, op=restore, source=$source, requestedRinger=$requestedRinger, requestedFilter=$requestedFilter, ${KhushuRestoreReceiver.deviceDiagInfo()}",
                    error
                )
            } catch (_: Exception) {}

            val directResult: KhushuRestoreResult = try {
                KhushuRestoreReceiver.restoreOriginalState(
                    context = appContext,
                    source = "${source}_direct_fallback",
                    allowPendingRestore = true
                )
            } catch (directErr: Exception) {
                Log.e(TAG, "Direct fallback restore threw after FGS failure (source=$source)", directErr)
                val nm = appContext.getSystemService(NotificationManager::class.java)
                val am = appContext.getSystemService(Context.AUDIO_SERVICE) as? AudioManager
                val actualRinger = try { am?.ringerMode ?: -1 } catch (_: Exception) { -1 }
                val actualFilter = try {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                        nm?.currentInterruptionFilter ?: -1
                    } else -1
                } catch (_: Exception) { -1 }

                // Preserve KEY_RINGER_UNTOUCHED_FOR_DND so retries honor Decision #3.
                prefs.edit()
                    .putBoolean(KhushuRestoreReceiver.KEY_IS_ACTIVE, false)
                    .putBoolean(KhushuRestoreReceiver.KEY_PENDING_MANUAL_RESTORE, true)
                    .putLong(KhushuRestoreReceiver.KEY_ACTIVATED_AT, 0L)
                    .putLong(KhushuRestoreReceiver.KEY_END_AT_MS, 0L)
                    .putInt(KhushuRestoreReceiver.KEY_DURATION_MINUTES, 0)
                    .remove(KhushuRestoreReceiver.KEY_ORIGIN)
                    .apply()
                try {
                    nm?.cancel(KhushuRestoreReceiver.KHUSHU_NOTIFICATION_ID)
                } catch (_: Exception) {}
                try {
                    AthanAlarmPlugin.logNativeEvent(
                        appContext,
                        "KHUSHU_RESTORE_FAILED",
                        "source=${source}_direct_fallback, status=$failureReason, verified=false, restoredRinger=$actualRinger, restoredFilter=$actualFilter, requestedRinger=$requestedRinger, requestedFilter=$requestedFilter, ${KhushuRestoreReceiver.deviceDiagInfo()}",
                        directErr
                    )
                } catch (_: Exception) {}
                KhushuRestoreReceiver.showRestoreFallbackNotification(
                    context = appContext,
                    requestedRinger = requestedRinger,
                    actualRinger = actualRinger,
                    requestedFilter = requestedFilter,
                    actualFilter = actualFilter,
                    reason = failureReason
                )
                WidgetRenderHelper.updateAllHemmatyWidgets(appContext)
                KhushuRestoreResult(
                    executed = false,
                    verified = false,
                    requestedRinger = requestedRinger,
                    actualRinger = actualRinger,
                    requestedFilter = requestedFilter,
                    actualFilter = actualFilter,
                    pendingManualRestore = true,
                    reason = failureReason
                )
            }

            if (!directResult.verified) {
                scheduleBoundedRetryIfNeeded(
                    appContext = appContext,
                    source = source,
                    requestedRinger = requestedRinger,
                    requestedFilter = requestedFilter
                )
            }

            sendRestoreResult(resultReceiver, directResult)
            return directResult.verified
        }

        private fun scheduleBoundedRetryIfNeeded(
            appContext: Context,
            source: String,
            requestedRinger: Int,
            requestedFilter: Int,
            commitSync: Boolean = false
        ): Boolean {
            val prefs = appContext.getSharedPreferences(KhushuRestoreReceiver.PREFS_NAME, Context.MODE_PRIVATE)
            val retryCount = prefs.getInt(KhushuRestoreReceiver.KEY_RESTORE_RETRY_COUNT, 0)
            val backoffMs = KhushuRestoreDecision.decideRetryBackoffMs(retryCount)
            if (backoffMs != null) {
                val nextAttempt = retryCount + 1
                val scheduled = KhushuRestoreReceiver.scheduleRestoreRetryAlarmSafely(
                    context = appContext,
                    triggerAtMs = System.currentTimeMillis() + backoffMs,
                    retryAttempt = nextAttempt
                )
                if (scheduled) {
                    val editor = prefs.edit().putInt(KhushuRestoreReceiver.KEY_RESTORE_RETRY_COUNT, nextAttempt)
                    if (commitSync) {
                        editor.commit()
                    } else {
                        editor.apply()
                    }
                    return true
                }
                return false
            } else {
                Log.w(TAG, "Exhausted bounded Khushu restore retries (max=${KhushuRestoreDecision.MAX_RESTORE_RETRIES})")
                try {
                    AthanAlarmPlugin.logNativeEvent(
                        appContext,
                        "KHUSHU_RESTORE_RETRIES_EXHAUSTED",
                        "source=$source, retryCount=$retryCount, requestedRinger=$requestedRinger, requestedFilter=$requestedFilter"
                    )
                } catch (_: Exception) {}
                return false
            }
        }

        fun startActivate(
            context: Context,
            mode: String,
            durationMinutes: Int,
            sourceKey: String,
            origin: String,
            prayerName: String = "منبه العبادة",
            logEventSource: String = "",
            logReason: String = "",
            showNotification: Boolean = true,
            logAsFireEvent: Boolean = false,
            logImmediate: Boolean = false
        ): Boolean {
            val appContext = context.applicationContext
            val intent = Intent(appContext, KhushuAudioService::class.java).apply {
                action = ACTION_SERVICE_ACTIVATE_KHUSHU
                putExtra(EXTRA_MODE, mode)
                putExtra(EXTRA_DURATION_MINUTES, durationMinutes)
                putExtra(EXTRA_SOURCE_KEY, sourceKey)
                putExtra(EXTRA_ORIGIN, origin)
                putExtra(EXTRA_PRAYER_NAME, prayerName)
                putExtra(EXTRA_LOG_EVENT_SOURCE, logEventSource)
                putExtra(EXTRA_LOG_REASON, logReason)
                putExtra(EXTRA_SHOW_NOTIFICATION, showNotification)
                putExtra(EXTRA_LOG_AS_FIRE_EVENT, logAsFireEvent)
                putExtra(EXTRA_LOG_IMMEDIATE, logImmediate)
            }
            return try {
                ContextCompat.startForegroundService(appContext, intent)
                true
            } catch (e: Exception) {
                Log.e(TAG, "Failed to start KhushuAudioService for activate (origin=$origin, sourceKey=$sourceKey)", e)
                try {
                    AthanAlarmPlugin.logNativeEvent(
                        appContext,
                        "KHUSHU_FGS_START_FAILED",
                        "op=activate, origin=$origin, sourceKey=$sourceKey, mode=$mode, durationMinutes=$durationMinutes, ${KhushuRestoreReceiver.deviceDiagInfo()}",
                        e
                    )
                    AthanAlarmPlugin.logNativeEvent(
                        appContext,
                        "KHUSHU_ACTIVATION_FAILED",
                        "prayerKey=$sourceKey, mode=$mode, durationMinutes=$durationMinutes, origin=$origin, reason=fgs_start_failed",
                        e
                    )
                } catch (_: Exception) {}
                if (logAsFireEvent) {
                    AthanAlarmReceiver.logFireEvent(
                        appContext,
                        prayerName,
                        sourceKey,
                        "khushu",
                        "failed",
                        "khushu_fgs_start_failed (${e.javaClass.simpleName})"
                    )
                }
                false
            }
        }

        fun startForceAudioState(
            context: Context,
            targetRinger: Int,
            targetFilter: Int,
            source: String,
            resultReceiver: ResultReceiver? = null
        ): Boolean {
            val appContext = context.applicationContext
            val intent = Intent(appContext, KhushuAudioService::class.java).apply {
                action = ACTION_SERVICE_FORCE_AUDIO_STATE
                putExtra(EXTRA_TARGET_RINGER, targetRinger)
                putExtra(EXTRA_TARGET_FILTER, targetFilter)
                putExtra(EXTRA_SOURCE, source)
                if (resultReceiver != null) {
                    putExtra(EXTRA_RESULT_RECEIVER, resultReceiver)
                }
            }
            return try {
                ContextCompat.startForegroundService(appContext, intent)
                true
            } catch (e: Exception) {
                Log.e(TAG, "Failed to start KhushuAudioService for force audio state (source=$source)", e)
                false
            }
        }
    }

    private val handler = Handler(Looper.getMainLooper())
    private var inFlightCount = 0
    private var lastStartId = 0

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent == null) {
            stopSelfResult(startId)
            return START_NOT_STICKY
        }

        val action = intent.action
        val isRestore = action == ACTION_SERVICE_RESTORE_KHUSHU
        inFlightCount++
        lastStartId = startId

        try {
            enterForeground(isRestore)
        } catch (e: Exception) {
            Log.e(TAG, "startForeground failed in KhushuAudioService (action=$action)", e)
            handleStartForegroundFailure(intent, isRestore, e)
            finishOperation()
            return START_NOT_STICKY
        }

        when (action) {
            ACTION_SERVICE_RESTORE_KHUSHU -> handleRestore(intent)
            ACTION_SERVICE_ACTIVATE_KHUSHU -> handleActivate(intent)
            ACTION_SERVICE_FORCE_AUDIO_STATE -> handleForceAudioState(intent)
            else -> finishOperation()
        }

        return START_NOT_STICKY
    }

    private fun handleRestore(intent: Intent) {
        val source = intent.getStringExtra(EXTRA_SOURCE) ?: "alarm"
        val allowPendingRestore = intent.getBooleanExtra(EXTRA_ALLOW_PENDING_RESTORE, false)
        val resultReceiver = extractResultReceiver(intent)
        val appContext = applicationContext

        val prefs = appContext.getSharedPreferences(KhushuRestoreReceiver.PREFS_NAME, Context.MODE_PRIVATE)
        val wasActive = prefs.getBoolean(KhushuRestoreReceiver.KEY_IS_ACTIVE, false)
        val initialActivatedAtMs = prefs.getLong(KhushuRestoreReceiver.KEY_ACTIVATED_AT, 0L)
        val attemptNumber = prefs.getInt(KhushuRestoreReceiver.KEY_RESTORE_RETRY_COUNT, 0)
        val effectiveAllowPending = KhushuRestoreDecision.shouldAllowPendingRestore(source, allowPendingRestore)
        val rawPending = prefs.getBoolean(KhushuRestoreReceiver.KEY_PENDING_MANUAL_RESTORE, false)
        val hasPending = effectiveAllowPending && rawPending
        val requestedFilter = prefs.getInt(KhushuRestoreReceiver.KEY_ORIGINAL_FILTER, NotificationManager.INTERRUPTION_FILTER_ALL)
        val requestedRinger = prefs.getInt(KhushuRestoreReceiver.KEY_ORIGINAL_RINGER, AudioManager.RINGER_MODE_NORMAL)
        val ringerUntouchedForDnd = prefs.getBoolean(KhushuRestoreReceiver.KEY_RINGER_UNTOUCHED_FOR_DND, false)

        val nm = appContext.getSystemService(NotificationManager::class.java)
        val am = appContext.getSystemService(Context.AUDIO_SERVICE) as? AudioManager
        val dndAccess = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            nm?.isNotificationPolicyAccessGranted == true
        } else true
        val liveFilter = try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                nm?.currentInterruptionFilter ?: -1
            } else -1
        } catch (_: Exception) { -1 }
        val liveRinger = try { am?.ringerMode ?: -1 } catch (_: Exception) { -1 }

        // Check retry guard before issuing any DND pre-exit write.
        val retryGuardAllowsPreExit = if (source == "alarm_retry") {
            val lastActualRinger = if (prefs.contains(KhushuRestoreReceiver.KEY_RESTORE_LAST_ACTUAL_RINGER)) {
                prefs.getInt(KhushuRestoreReceiver.KEY_RESTORE_LAST_ACTUAL_RINGER, -1)
            } else null
            val lastFilterVerified = prefs.getBoolean(KhushuRestoreReceiver.KEY_RESTORE_LAST_FILTER_VERIFIED, false)
            KhushuRestoreDecision.decideRestoreRetryGuard(
                source = source,
                isActiveNow = wasActive,
                hasPendingManualRestore = rawPending,
                requestedRinger = requestedRinger,
                requestedFilter = requestedFilter,
                liveRinger = liveRinger,
                liveFilter = liveFilter,
                lastAttemptRinger = lastActualRinger,
                lastAttemptFilterVerified = lastFilterVerified,
                dndAccess = dndAccess,
                sdkInt = Build.VERSION.SDK_INT,
                ringerUntouchedForDnd = ringerUntouchedForDnd
            ) == KhushuRestoreDecision.RestoreRetryAction.EXECUTE
        } else true

        val shouldSettleDndExit = (wasActive || hasPending) &&
            retryGuardAllowsPreExit &&
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.M &&
            dndAccess &&
            nm != null &&
            KhushuRestoreDecision.shouldWaitForDndExitSettle(
                currentFilter = liveFilter,
                targetFilter = requestedFilter,
                ringerUntouchedForDnd = ringerUntouchedForDnd
            )

        if (shouldSettleDndExit) {
            // Transition active session to pending restore and schedule a bounded safety retry
            // BEFORE calling setInterruptionFilter(), so process death during the 400ms settle window
            // still triggers alarm_retry (and boot/manual recovery) without being skipped as active.
            val shouldArmSafetyRetry = KhushuRestoreDecision.shouldScheduleRestoreRetry(
                source = source,
                verified = false,
                reason = null
            )
            val transitionedToPending = shouldArmSafetyRetry
            if (transitionedToPending) {
                prefs.edit()
                    .putBoolean(KhushuRestoreReceiver.KEY_IS_ACTIVE, false)
                    .putBoolean(KhushuRestoreReceiver.KEY_PENDING_MANUAL_RESTORE, true)
                    .commit()
            }
            val safetyRetryScheduled = if (shouldArmSafetyRetry) {
                scheduleBoundedRetryIfNeeded(
                    appContext = appContext,
                    source = source,
                    requestedRinger = requestedRinger,
                    requestedFilter = requestedFilter,
                    commitSync = true
                )
            } else {
                false
            }

            var preExitError: Exception? = null
            try {
                nm?.setInterruptionFilter(requestedFilter)
            } catch (e: Exception) {
                preExitError = e
                Log.w(TAG, "Failed pre-exiting DND before settle delay (source=$source, attempt=$attemptNumber)", e)
            }

            // Read DND and ringer AFTER calling setInterruptionFilter() because exiting DND
            // can itself mutate ringerMode. Only use postExitRinger as a user-change baseline
            // when the DND exit was actually observed immediately.
            val postExitFilter = try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    nm?.currentInterruptionFilter ?: -1
                } else -1
            } catch (_: Exception) { -1 }
            val postExitRinger = try { am?.ringerMode ?: -1 } catch (_: Exception) { -1 }
            val postExitFilterObservedExited = KhushuRestoreDecision.isPostExitFilterExited(
                sdkInt = Build.VERSION.SDK_INT,
                dndAccess = dndAccess,
                requestedFilter = requestedFilter,
                postExitFilter = postExitFilter
            )

            // Persist the post-exit baseline for the safety retry in case the process dies during settle,
            // taking care not to overwrite a brand-new session started concurrently.
            if (transitionedToPending &&
                !prefs.getBoolean(KhushuRestoreReceiver.KEY_IS_ACTIVE, false) &&
                prefs.getBoolean(KhushuRestoreReceiver.KEY_PENDING_MANUAL_RESTORE, false)
            ) {
                val baselineEditor = prefs.edit()
                if (postExitFilterObservedExited) {
                    baselineEditor
                        .putInt(KhushuRestoreReceiver.KEY_RESTORE_LAST_ACTUAL_RINGER, postExitRinger)
                        .putInt(KhushuRestoreReceiver.KEY_RESTORE_LAST_ACTUAL_FILTER, postExitFilter)
                        .putBoolean(KhushuRestoreReceiver.KEY_RESTORE_LAST_FILTER_VERIFIED, true)
                } else {
                    baselineEditor
                        .remove(KhushuRestoreReceiver.KEY_RESTORE_LAST_ACTUAL_RINGER)
                        .remove(KhushuRestoreReceiver.KEY_RESTORE_LAST_ACTUAL_FILTER)
                        .putBoolean(KhushuRestoreReceiver.KEY_RESTORE_LAST_FILTER_VERIFIED, false)
                }
                baselineEditor.commit()
            }

            try {
                val excDetail = preExitError?.let { "${it.javaClass.simpleName}:${it.message ?: "no_message"}" } ?: "none"
                val preExitErrorStr: String? = preExitError?.let { "${it.javaClass.simpleName}: ${it.message ?: "no message"}" }
                AthanAlarmPlugin.logNativeEvent(
                    appContext,
                    "KHUSHU_DND_EXIT_PRE_SETTLE",
                    "source=$source, attempt=$attemptNumber, beforeFilter=$liveFilter, targetFilter=$requestedFilter, postExitFilter=$postExitFilter, postExitRinger=$postExitRinger, postExitFilterExited=$postExitFilterObservedExited, safetyRetryScheduled=$safetyRetryScheduled, settleDelayMs=$DND_EXIT_SETTLE_DELAY_MS, exception=$excDetail",
                    preExitErrorStr
                )
            } catch (_: Exception) {}

            handler.postDelayed({
                val activeNow = prefs.getBoolean(KhushuRestoreReceiver.KEY_IS_ACTIVE, false)
                val activatedAtNow = prefs.getLong(KhushuRestoreReceiver.KEY_ACTIVATED_AT, 0L)
                val pendingNow = prefs.getBoolean(KhushuRestoreReceiver.KEY_PENDING_MANUAL_RESTORE, false)
                val afterSettleRinger = try { am?.ringerMode ?: -1 } catch (_: Exception) { -1 }
                val afterSettleFilter = try {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                        nm?.currentInterruptionFilter ?: -1
                    } else -1
                } catch (_: Exception) { -1 }

                val sessionChanged = if (transitionedToPending) {
                    activeNow || activatedAtNow != initialActivatedAtMs
                } else {
                    (wasActive && (!activeNow || activatedAtNow != initialActivatedAtMs)) ||
                        (!wasActive && activeNow)
                }
                val pendingStillValid = if (transitionedToPending) pendingNow else true

                val postSettleAction = KhushuRestoreDecision.decidePostSettleAction(
                    sessionChanged = sessionChanged,
                    pendingStillValid = pendingStillValid,
                    requestedRinger = requestedRinger,
                    requestedFilter = requestedFilter,
                    afterSettleRinger = afterSettleRinger,
                    afterSettleFilter = afterSettleFilter,
                    postExitRinger = postExitRinger,
                    postExitFilterObservedExited = postExitFilterObservedExited,
                    dndAccess = dndAccess,
                    sdkInt = Build.VERSION.SDK_INT,
                    ringerUntouchedForDnd = ringerUntouchedForDnd
                )

                if (postSettleAction != KhushuRestoreDecision.RestoreRetryAction.EXECUTE) {
                    val abortReason = when (postSettleAction) {
                        KhushuRestoreDecision.RestoreRetryAction.SKIP_NEW_SESSION_ACTIVE -> "retry_aborted_new_session"
                        KhushuRestoreDecision.RestoreRetryAction.SKIP_NO_PENDING_RESTORE -> "already_inactive"
                        KhushuRestoreDecision.RestoreRetryAction.SKIP_ALREADY_MATCHED -> "retry_already_matched"
                        KhushuRestoreDecision.RestoreRetryAction.SKIP_USER_SET_DND -> "retry_aborted_user_set_dnd"
                        KhushuRestoreDecision.RestoreRetryAction.SKIP_USER_CHANGED_RINGER -> "retry_aborted_user_changed_ringer"
                        KhushuRestoreDecision.RestoreRetryAction.EXECUTE -> ""
                    }
                    Log.d(
                        TAG,
                        "Aborting post-settle restore (source=$source, attempt=$attemptNumber, action=$postSettleAction, afterSettleRinger=$afterSettleRinger, afterSettleFilter=$afterSettleFilter, postExitRinger=$postExitRinger, postExitFilterExited=$postExitFilterObservedExited)"
                    )
                    try {
                        AthanAlarmPlugin.logNativeEvent(
                            appContext,
                            "KHUSHU_RESTORE_RETRY_ABORTED",
                            "source=$source, attempt=$attemptNumber, action=$postSettleAction, reason=$abortReason, wasActive=$wasActive, activeNow=$activeNow, pendingNow=$pendingNow, initialActivatedAtMs=$initialActivatedAtMs, activatedAtNow=$activatedAtNow, postExitFilter=$postExitFilter, postExitRinger=$postExitRinger, postExitFilterExited=$postExitFilterObservedExited, liveRinger=$afterSettleRinger, liveFilter=$afterSettleFilter, requestedRinger=$requestedRinger, requestedFilter=$requestedFilter, safetyRetryScheduled=$safetyRetryScheduled"
                        )
                    } catch (_: Exception) {}

                    if (postSettleAction != KhushuRestoreDecision.RestoreRetryAction.SKIP_NEW_SESSION_ACTIVE &&
                        postSettleAction != KhushuRestoreDecision.RestoreRetryAction.SKIP_NO_PENDING_RESTORE
                    ) {
                        prefs.edit()
                            .putBoolean(KhushuRestoreReceiver.KEY_IS_ACTIVE, false)
                            .putBoolean(KhushuRestoreReceiver.KEY_PENDING_MANUAL_RESTORE, false)
                            .putLong(KhushuRestoreReceiver.KEY_ACTIVATED_AT, 0L)
                            .putLong(KhushuRestoreReceiver.KEY_END_AT_MS, 0L)
                            .putInt(KhushuRestoreReceiver.KEY_DURATION_MINUTES, 0)
                            .putInt(KhushuRestoreReceiver.KEY_RESTORE_RETRY_COUNT, 0)
                            .remove(KhushuRestoreReceiver.KEY_ORIGIN)
                            .remove(KhushuRestoreReceiver.KEY_RINGER_UNTOUCHED_FOR_DND)
                            .remove(KhushuRestoreReceiver.KEY_RESTORE_LAST_ACTUAL_RINGER)
                            .remove(KhushuRestoreReceiver.KEY_RESTORE_LAST_ACTUAL_FILTER)
                            .remove(KhushuRestoreReceiver.KEY_RESTORE_LAST_FILTER_VERIFIED)
                            .apply()
                        if (safetyRetryScheduled) {
                            KhushuRestoreReceiver.cancelRestoreRetryAlarm(appContext)
                        }
                        try {
                            nm?.cancel(KhushuRestoreReceiver.KHUSHU_NOTIFICATION_ID)
                            nm?.cancel(KhushuRestoreReceiver.KHUSHU_RESTORE_FALLBACK_NOTIFICATION_ID)
                        } catch (_: Exception) {}
                        WidgetRenderHelper.updateAllHemmatyWidgets(appContext)
                    }

                    sendRestoreResult(
                        resultReceiver,
                        KhushuRestoreResult(
                            executed = false,
                            verified = postSettleAction == KhushuRestoreDecision.RestoreRetryAction.SKIP_ALREADY_MATCHED,
                            requestedRinger = requestedRinger,
                            actualRinger = afterSettleRinger,
                            requestedFilter = requestedFilter,
                            actualFilter = afterSettleFilter,
                            pendingManualRestore = if (postSettleAction == KhushuRestoreDecision.RestoreRetryAction.SKIP_NEW_SESSION_ACTIVE) pendingNow else false,
                            reason = abortReason
                        )
                    )
                    finishOperation()
                    return@postDelayed
                }

                runRestoreAndFinalize(
                    appContext = appContext,
                    source = source,
                    effectiveAllowPending = effectiveAllowPending || transitionedToPending,
                    attemptNumber = attemptNumber,
                    preDndExitFilter = liveFilter,
                    requestedFilter = requestedFilter,
                    requestedRinger = requestedRinger,
                    ringerUntouchedForDnd = ringerUntouchedForDnd,
                    safetyRetryScheduled = safetyRetryScheduled,
                    resultReceiver = resultReceiver
                )
            }, DND_EXIT_SETTLE_DELAY_MS)
            return
        }

        runRestoreAndFinalize(
            appContext = appContext,
            source = source,
            effectiveAllowPending = effectiveAllowPending,
            attemptNumber = attemptNumber,
            preDndExitFilter = null,
            requestedFilter = requestedFilter,
            requestedRinger = requestedRinger,
            ringerUntouchedForDnd = ringerUntouchedForDnd,
            safetyRetryScheduled = false,
            resultReceiver = resultReceiver
        )
    }

    private fun runRestoreAndFinalize(
        appContext: Context,
        source: String,
        effectiveAllowPending: Boolean,
        attemptNumber: Int,
        preDndExitFilter: Int?,
        requestedFilter: Int,
        requestedRinger: Int,
        ringerUntouchedForDnd: Boolean,
        safetyRetryScheduled: Boolean = false,
        resultReceiver: ResultReceiver?
    ) {
        val prefs = appContext.getSharedPreferences(KhushuRestoreReceiver.PREFS_NAME, Context.MODE_PRIVATE)
        val restoreResult: KhushuRestoreResult = try {
            KhushuRestoreReceiver.restoreOriginalState(
                context = appContext,
                source = source,
                allowPendingRestore = effectiveAllowPending,
                attemptNumber = attemptNumber,
                preDndExitFilter = preDndExitFilter
            )
        } catch (e: Exception) {
            Log.e(TAG, "Error running restoreOriginalState in KhushuAudioService", e)
            try {
                AthanAlarmPlugin.logNativeEvent(
                    appContext,
                    "KHUSHU_RESTORE_FAILED",
                    "source=$source, attempt=$attemptNumber, status=service_exception, verified=false, requestedRinger=$requestedRinger, requestedFilter=$requestedFilter, ${KhushuRestoreReceiver.deviceDiagInfo()}",
                    e
                )
            } catch (_: Exception) {}
            KhushuRestoreReceiver.showRestoreFallbackNotification(
                context = appContext,
                requestedRinger = requestedRinger,
                actualRinger = -1,
                requestedFilter = requestedFilter,
                actualFilter = -1,
                reason = "service_exception"
            )
            KhushuRestoreResult(
                executed = false,
                verified = false,
                requestedRinger = requestedRinger,
                actualRinger = -1,
                requestedFilter = requestedFilter,
                actualFilter = -1,
                pendingManualRestore = prefs.getBoolean(KhushuRestoreReceiver.KEY_PENDING_MANUAL_RESTORE, false),
                reason = "service_exception"
            )
        }

        // Single bounded retry path: covers alarm, alarm_retry, boot_pending, boot_expired,
        // boot_schedule_failed, and expired_heal. Skips scheduling when verified, aborted,
        // or when a safety retry was already armed before exiting DND for this same attempt.
        if (KhushuRestoreDecision.shouldSchedulePostSettleRetry(
                source = source,
                verified = restoreResult.verified,
                reason = restoreResult.reason,
                safetyRetryAlreadyScheduled = safetyRetryScheduled
            )
        ) {
            scheduleBoundedRetryIfNeeded(
                appContext = appContext,
                source = source,
                requestedRinger = requestedRinger,
                requestedFilter = requestedFilter
            )
        } else if (!restoreResult.verified && safetyRetryScheduled) {
            Log.d(TAG, "Retaining pre-exit safety retry alarm after unverified restore (source=$source, attempt=$attemptNumber)")
        }

        // Report immediate verified read-back result to caller without blocking for the 2s diag wait
        sendRestoreResult(resultReceiver, restoreResult)

        if (!restoreResult.executed) {
            finishOperation()
            return
        }

        // Keep the silent FGS alive for ~2s to capture KHUSHU_RESTORE_DIAG_2S reliably (diagnostic only)
        val restoreFinishedAtMs = System.currentTimeMillis()
        handler.postDelayed({
            try {
                val elapsedMs = System.currentTimeMillis() - restoreFinishedAtMs
                val nm = appContext.getSystemService(NotificationManager::class.java)
                val am = appContext.getSystemService(Context.AUDIO_SERVICE) as? AudioManager
                val actualRinger = try { am?.ringerMode ?: -1 } catch (_: Exception) { -1 }
                val actualFilter = try {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                        nm?.currentInterruptionFilter ?: -1
                    } else -1
                } catch (_: Exception) { -1 }
                val dndAccess = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    nm?.isNotificationPolicyAccessGranted == true
                } else true
                val delayedState = KhushuRestoreReceiver.captureAudioStateLog(am, nm)
                val verified = KhushuRestoreReceiver.isRestoreStateMatched(
                    requestedRinger = requestedRinger,
                    requestedFilter = requestedFilter,
                    actualRinger = actualRinger,
                    actualFilter = actualFilter,
                    dndAccess = dndAccess,
                    ringerUntouchedForDnd = ringerUntouchedForDnd
                )

                // Guard against a brand-new Khushu session started during the 2s window
                val activeAgain = prefs.getBoolean(KhushuRestoreReceiver.KEY_IS_ACTIVE, false)
                val statusLabel = when {
                    activeAgain -> "skipped_new_session"
                    verified -> "success"
                    else -> "mismatch"
                }

                AthanAlarmPlugin.logNativeEvent(
                    appContext,
                    "KHUSHU_RESTORE_DIAG_2S",
                    "source=${source}_plus_2s, attempt=$attemptNumber, elapsedMs=$elapsedMs, status=$statusLabel, verified=$verified, requestedRinger=$requestedRinger, requestedFilter=$requestedFilter, actualRinger=$actualRinger, actualFilter=$actualFilter, dndAccess=$dndAccess, ${KhushuRestoreReceiver.deviceDiagInfo()}, $delayedState"
                )

                if (!activeAgain && !verified) {
                    prefs.edit().putBoolean(KhushuRestoreReceiver.KEY_PENDING_MANUAL_RESTORE, true).apply()
                    KhushuRestoreReceiver.showRestoreFallbackNotification(
                        context = appContext,
                        requestedRinger = requestedRinger,
                        actualRinger = actualRinger,
                        requestedFilter = requestedFilter,
                        actualFilter = actualFilter,
                        reason = "reverted_at_2s"
                    )
                }
            } catch (e: Exception) {
                Log.e(TAG, "Failed delayed Khushu restore diagnostic read", e)
                try {
                    AthanAlarmPlugin.logNativeEvent(
                        appContext,
                        "KHUSHU_RESTORE_DIAG_2S",
                        "source=${source}_plus_2s, attempt=$attemptNumber, status=error, requestedRinger=$requestedRinger, requestedFilter=$requestedFilter, ${KhushuRestoreReceiver.deviceDiagInfo()}",
                        e
                    )
                } catch (_: Exception) {}
            } finally {
                finishOperation()
            }
        }, RESTORE_DIAG_DELAY_MS)
    }

    private fun handleActivate(intent: Intent) {
        val appContext = applicationContext
        val mode = intent.getStringExtra(EXTRA_MODE) ?: "silent"
        val durationMinutes = intent.getIntExtra(EXTRA_DURATION_MINUTES, 15)
        val sourceKey = intent.getStringExtra(EXTRA_SOURCE_KEY) ?: ""
        val origin = intent.getStringExtra(EXTRA_ORIGIN) ?: "native"
        val prayerName = intent.getStringExtra(EXTRA_PRAYER_NAME) ?: "منبه العبادة"
        val logEventSource = intent.getStringExtra(EXTRA_LOG_EVENT_SOURCE) ?: ""
        val logReason = intent.getStringExtra(EXTRA_LOG_REASON) ?: ""
        val showNotification = intent.getBooleanExtra(EXTRA_SHOW_NOTIFICATION, true)
        val logAsFireEvent = intent.getBooleanExtra(EXTRA_LOG_AS_FIRE_EVENT, false)
        val logImmediate = intent.getBooleanExtra(EXTRA_LOG_IMMEDIATE, false)

        try {
            val activatedAtMs = System.currentTimeMillis()
            val result = KhushuRestoreReceiver.activateKhushuDirectly(
                context = appContext,
                mode = mode,
                durationMinutes = durationMinutes,
                sourceKey = sourceKey,
                origin = origin
            )
            when (result) {
                KhushuActivationResult.ACTIVATED -> {
                    if (showNotification) {
                        AthanAlarmReceiver.showKhushuActivatedNotification(appContext, prayerName, durationMinutes, sourceKey)
                    }
                    if (logEventSource.isNotEmpty() || logReason.isNotEmpty()) {
                        val extraMeta = buildString {
                            if (logImmediate) append(", immediate=true")
                            if (logEventSource.isNotEmpty()) append(", source=$logEventSource")
                            if (logReason.isNotEmpty()) append(", reason=$logReason")
                        }
                        try {
                            AthanAlarmPlugin.logNativeEvent(
                                appContext,
                                "KHUSHU_ACTIVATED",
                                "prayerKey=$sourceKey, mode=$mode, durationMinutes=$durationMinutes, activatedAtMs=$activatedAtMs$extraMeta"
                            )
                        } catch (e: Exception) {
                            Log.w(TAG, "Failed logging KHUSHU_ACTIVATED", e)
                        }
                    }
                    if (logAsFireEvent) {
                        AthanAlarmReceiver.logFireEvent(
                            appContext,
                            prayerName,
                            sourceKey,
                            "khushu",
                            "played",
                            "khushu_activated (mode: $mode, duration: ${durationMinutes}m)"
                        )
                    }
                }
                KhushuActivationResult.EXTENDED -> {
                    val endAtMs = KhushuRestoreReceiver.getEndAtMs(appContext)
                    val effectiveMode = appContext.getSharedPreferences(KhushuRestoreReceiver.PREFS_NAME, Context.MODE_PRIVATE)
                        .getString(KhushuRestoreReceiver.KEY_MODE, mode) ?: mode
                    try {
                        AthanAlarmPlugin.logNativeEvent(
                            appContext,
                            "KHUSHU_EXTENDED",
                            "prayerKey=$sourceKey, requestedMode=$mode, effectiveMode=$effectiveMode, durationMinutes=$durationMinutes, endAtMs=$endAtMs, source=$logEventSource, reason=$logReason"
                        )
                    } catch (e: Exception) {
                        Log.w(TAG, "Failed logging KHUSHU_EXTENDED", e)
                    }
                    if (logAsFireEvent) {
                        AthanAlarmReceiver.logFireEvent(
                            appContext,
                            prayerName,
                            sourceKey,
                            "khushu",
                            "played",
                            "khushu_extended (effectiveMode: $effectiveMode, endAtMs: $endAtMs)"
                        )
                    }
                }
                KhushuActivationResult.ALREADY_ACTIVE -> {
                    if (logAsFireEvent) {
                        AthanAlarmReceiver.logFireEvent(appContext, prayerName, sourceKey, "khushu", "skipped", "khushu_already_active")
                    }
                }
                KhushuActivationResult.SCHEDULE_FAILED,
                KhushuActivationResult.MUTING_FAILED -> {
                    if (logEventSource.isNotEmpty() || logReason.isNotEmpty()) {
                        val extraMeta = buildString {
                            if (logEventSource.isNotEmpty()) append(", source=$logEventSource")
                            if (logReason.isNotEmpty()) append(", reason=$logReason")
                        }
                        try {
                            AthanAlarmPlugin.logNativeEvent(
                                appContext,
                                "KHUSHU_ACTIVATION_FAILED",
                                "prayerKey=$sourceKey, mode=$mode, durationMinutes=$durationMinutes, result=$result$extraMeta"
                            )
                        } catch (e: Exception) {
                            Log.w(TAG, "Failed logging KHUSHU_ACTIVATION_FAILED", e)
                        }
                    }
                    if (logAsFireEvent) {
                        AthanAlarmReceiver.logFireEvent(appContext, prayerName, sourceKey, "khushu", "failed", "khushu_activation_failed (result: $result)")
                    }
                }
            }
            WidgetRenderHelper.updateAllHemmatyWidgets(appContext)
        } catch (e: Exception) {
            Log.e(TAG, "Error activating Khushu in KhushuAudioService", e)
            try {
                AthanAlarmPlugin.logNativeEvent(
                    appContext,
                    "KHUSHU_ACTIVATION_FAILED",
                    "prayerKey=$sourceKey, mode=$mode, durationMinutes=$durationMinutes, origin=$origin, reason=service_exception",
                    e
                )
            } catch (_: Exception) {}
        } finally {
            finishOperation()
        }
    }

    private fun handleForceAudioState(intent: Intent) {
        val appContext = applicationContext
        val source = intent.getStringExtra(EXTRA_SOURCE) ?: "force_audio_state"
        val targetRinger = intent.getIntExtra(EXTRA_TARGET_RINGER, AudioManager.RINGER_MODE_NORMAL)
        val targetFilter = intent.getIntExtra(EXTRA_TARGET_FILTER, NotificationManager.INTERRUPTION_FILTER_ALL)
        val resultReceiver = extractResultReceiver(intent)

        val nm = appContext.getSystemService(NotificationManager::class.java)
        val am = appContext.getSystemService(Context.AUDIO_SERVICE) as? AudioManager
        val errors = mutableListOf<String>()

        // 1. Set DND filter FIRST so OS exits DND before setting ringerMode
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && nm != null) {
            if (nm.isNotificationPolicyAccessGranted) {
                if (nm.currentInterruptionFilter != targetFilter) {
                    try {
                        nm.setInterruptionFilter(targetFilter)
                    } catch (e: Exception) {
                        errors.add("filter=${e.javaClass.simpleName}:${e.message ?: "no_message"}")
                    }
                }
            } else if (nm.currentInterruptionFilter != targetFilter) {
                errors.add("dnd_permission_revoked_during_cleanup")
            }
        }

        // 2. Allow a brief settle delay so One UI finishes DND transition before writing ringerMode
        handler.postDelayed({
            try {
                val preForceRinger = try { am?.ringerMode ?: -1 } catch (_: Exception) { -1 }
                val preForceFilter = try {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                        nm?.currentInterruptionFilter ?: -1
                    } else -1
                } catch (_: Exception) { -1 }
                if (KhushuOverlapSuiteStore.isRunning(appContext)) {
                    KhushuOverlapSuiteStore.recordFilterSample(
                        appContext,
                        preForceRinger,
                        preForceFilter,
                        "force_fgs_after_dnd_off_before_ringer:$source",
                        allowDuringCleanup = true
                    )
                }

                if (am != null && am.ringerMode != targetRinger) {
                    try {
                        am.ringerMode = targetRinger
                    } catch (e: Exception) {
                        errors.add("ringer=${e.javaClass.simpleName}:${e.message ?: "no_message"}")
                    }
                }

                val actualRinger = try { am?.ringerMode ?: -1 } catch (_: Exception) { -1 }
                val actualFilter = try {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                        nm?.currentInterruptionFilter ?: -1
                    } else -1
                } catch (_: Exception) { -1 }
                val dndGranted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    nm?.isNotificationPolicyAccessGranted == true
                } else true
                val verified = actualRinger == targetRinger && actualFilter == targetFilter
                val stateLog = KhushuRestoreReceiver.captureAudioStateLog(am, nm)

                try {
                    AthanAlarmPlugin.logNativeEvent(
                        appContext,
                        "KHUSHU_FORCE_AUDIO_STATE",
                        "source=$source, verified=$verified, preForceRinger=$preForceRinger, preForceFilter=$preForceFilter, targetRinger=$targetRinger, actualRinger=$actualRinger, targetFilter=$targetFilter, actualFilter=$actualFilter, dndGranted=$dndGranted, $stateLog",
                        if (errors.isEmpty()) null else errors.joinToString("; ")
                    )
                } catch (_: Exception) {}

                if (KhushuOverlapSuiteStore.isRunning(appContext)) {
                    KhushuOverlapSuiteStore.recordFilterSample(
                        appContext,
                        actualRinger,
                        actualFilter,
                        "force_fgs_after:$source",
                        allowDuringCleanup = true
                    )
                }

                sendRestoreResult(
                    resultReceiver,
                    KhushuRestoreResult(
                        executed = true,
                        verified = verified,
                        requestedRinger = targetRinger,
                        actualRinger = actualRinger,
                        requestedFilter = targetFilter,
                        actualFilter = actualFilter,
                        pendingManualRestore = false,
                        ringerStatus = if (actualRinger == targetRinger) "matched" else "mismatch",
                        filterStatus = if (actualFilter == targetFilter) "matched" else if (!dndGranted) "revoked" else "mismatch",
                        reason = if (errors.isEmpty()) null else errors.joinToString("; ")
                    )
                )
            } finally {
                finishOperation()
            }
        }, FORCE_SETTLE_DELAY_MS)
    }

    private fun handleStartForegroundFailure(intent: Intent, isRestore: Boolean, e: Exception) {
        val appContext = applicationContext
        val source = intent.getStringExtra(EXTRA_SOURCE) ?: "alarm"

        if (isRestore) {
            fallbackDirectRestoreOrRetry(
                appContext = appContext,
                source = source,
                failureStage = "startForeground",
                failureReason = "start_foreground_failed",
                error = e,
                resultReceiver = extractResultReceiver(intent)
            )
            return
        }

        try {
            AthanAlarmPlugin.logNativeEvent(
                appContext,
                "KHUSHU_FGS_START_FAILED",
                "stage=startForeground, op=activate, source=$source, ${KhushuRestoreReceiver.deviceDiagInfo()}",
                e
            )
        } catch (_: Exception) {}
    }

    private fun enterForeground(isRestore: Boolean) {
        createNotificationChannel()
        val notification = buildNotification(isRestore)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            startForeground(
                SERVICE_NOTIFICATION_ID,
                notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE
            )
        } else {
            startForeground(SERVICE_NOTIFICATION_ID, notification)
        }
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val nm = getSystemService(NotificationManager::class.java) ?: return
            val channel = NotificationChannel(
                CHANNEL_ID,
                CHANNEL_NAME,
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "إشعار مؤقت لتطبيق أو استعادة وضع الخشوع"
                setSound(null, null)
                enableVibration(false)
                setShowBadge(false)
            }
            nm.createNotificationChannel(channel)
        }
    }

    private fun buildNotification(isRestore: Boolean): Notification {
        val text = if (isRestore) "جارٍ استعادة وضع رنين الهاتف…" else "جارٍ تفعيل وضع الخشوع…"
        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle("وضع الخشوع")
            .setContentText(text)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setCategory(NotificationCompat.CATEGORY_SERVICE)
            .setSilent(true)
            .setOngoing(true)
            .build()
    }

    private fun finishOperation() {
        inFlightCount = (inFlightCount - 1).coerceAtLeast(0)
        if (inFlightCount == 0) {
            stopForegroundCompat()
            stopSelfResult(lastStartId)
        }
    }

    private fun stopForegroundCompat() {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                stopForeground(STOP_FOREGROUND_REMOVE)
            } else {
                @Suppress("DEPRECATION")
                stopForeground(true)
            }
        } catch (e: Exception) {
            Log.w(TAG, "Failed stopping foreground state", e)
        }
    }

    override fun onDestroy() {
        handler.removeCallbacksAndMessages(null)
        super.onDestroy()
    }
}
