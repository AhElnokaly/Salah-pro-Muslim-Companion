package com.salahpro.app.ring

import android.content.Context
import android.content.Intent
import android.os.Handler
import android.os.HandlerThread
import android.os.PowerManager
import android.os.SystemClock
import android.util.Log
import androidx.core.content.ContextCompat
import com.salahpro.app.plugins.AthanAlarmPlugin
import com.salahpro.app.plugins.AthanAlarmReceiver
import com.salahpro.app.plugins.AthanForegroundService
import com.salahpro.app.plugins.KhushuRestoreReceiver
import com.salahpro.app.ring.RingCoordinatorEngine.CoordinatorCommand
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.CopyOnWriteArraySet

/**
 * Thread-safe singleton wrapper around [RingCoordinatorEngine] for Task 10 (Commit 3b-2).
 * Runs all state-machine transitions and timers on a lazily-created single [HandlerThread]
 * actor and executes [CoordinatorCommand]s against [RingPlaybackService] and [AthanAlarmPlugin].
 */
object RingCoordinator {

    private const val TAG = "RingCoordinator"

    fun interface RingEventListener {
        fun onRingEvent(event: RingEvent)
    }

    private val threadLock = Any()

    @Volatile
    private var workerThread: HandlerThread? = null

    @Volatile
    private var workerHandler: Handler? = null

    @Volatile
    private var appContext: Context? = null

    @Volatile
    private var audioActiveSnapshot: Boolean = false

    // Accessed strictly from RingCoordinatorThread
    private val engine = RingCoordinatorEngine()
    private var coalesceRunnable: Runnable? = null
    private var gapRunnable: Runnable? = null
    private val safetyRunnables = mutableMapOf<String, Runnable>()
    private val fallbackAttemptedRequestIds: MutableSet<String> = ConcurrentHashMap.newKeySet()
    private var serviceStarted = false
    private var listenerRegistered = false

    private val eventListeners = CopyOnWriteArraySet<RingEventListener>()
    private val wakeLockLock = Any()
    private val wakeLockPolicy = RingWakeLockPolicy()
    private var coordinatorWakeLock: PowerManager.WakeLock? = null

    private val playbackListener = object : RingPlaybackService.PlaybackListener {
        override fun onPlaybackStarted(requestId: String, playId: Long) {
            val ctx = appContext ?: return
            ensureHandler().post {
                val cmds = engine.onPlaybackStarted(requestId, System.currentTimeMillis())
                audioActiveSnapshot = engine.isAudioActive()
                executeCommands(ctx, cmds)
            }
        }

        override fun onPlaybackCompleted(requestId: String, playId: Long, reason: String) {
            val ctx = appContext ?: return
            acquireOrExtendWakeLock(ctx, RingWakeLockPolicy.computeGapTimeoutMs(), "playback_completed:$reason")
            ensureHandler().post {
                val cmds = engine.onPlaybackCompleted(requestId, reason, System.currentTimeMillis())
                audioActiveSnapshot = engine.isAudioActive()
                executeCommands(ctx, cmds)
                stopServiceIfIdle(ctx)
            }
        }

        override fun onPlaybackError(requestId: String, playId: Long, reason: String, playbackStarted: Boolean) {
            val ctx = appContext ?: return
            acquireOrExtendWakeLock(ctx, RingWakeLockPolicy.computeGapTimeoutMs(), "playback_error:$reason")
            ensureHandler().post {
                val failedRequest = engine.getActiveRequest()?.takeIf { it.requestId == requestId }
                val cmds = engine.onPlaybackError(requestId, reason, System.currentTimeMillis())
                audioActiveSnapshot = engine.isAudioActive()
                executeCommands(ctx, cmds)
                if (failedRequest != null) {
                    maybeLaunchLegacyFallback(
                        context = ctx,
                        request = failedRequest,
                        playbackStarted = playbackStarted,
                        reason = reason
                    )
                }
                stopServiceIfIdle(ctx)
            }
        }
    }

    fun addEventListener(listener: RingEventListener) {
        eventListeners.add(listener)
    }

    fun removeEventListener(listener: RingEventListener) {
        eventListeners.remove(listener)
    }

    @JvmStatic
    fun isAudioActive(): Boolean = audioActiveSnapshot

    @JvmStatic
    fun tryClaimCustomEnqueueFallback(request: RingRequest): Boolean {
        return AthanFallbackPolicy.tryClaimFallback(
            request = request,
            playbackStarted = false,
            attemptedRequestIds = fallbackAttemptedRequestIds
        )
    }

    @JvmStatic
    fun enqueue(context: Context, request: RingRequest) {
        val ctx = context.applicationContext
        if (!RingFlags.isCoordinatorEnabled(ctx)) {
            return
        }
        appContext = ctx
        acquireOrExtendWakeLock(
            ctx,
            RingWakeLockPolicy.computeTimeoutMs(request.resolveSafetyTimeoutMs()),
            "enqueue:${request.alarmType}"
        )
        val handler = ensureHandler()
        handler.post {
            ensurePlaybackListenerRegistered()
            val enriched = enrichMeasuredDurationIfNeeded(ctx, request)
            val cmds = engine.enqueue(enriched, System.currentTimeMillis())
            audioActiveSnapshot = engine.isAudioActive()
            executeCommands(ctx, cmds)
            stopServiceIfIdle(ctx)
        }
    }

    @JvmStatic
    fun stopCurrent(context: Context, reason: String = "user_stop") {
        val ctx = context.applicationContext
        val handler = workerHandler
        if (handler == null) {
            forceReleaseCoordinatorWakeLock(ctx, "stop_current_no_handler:$reason")
            if (RingPlaybackService.isServiceRunning) {
                try {
                    ctx.startService(RingPlaybackService.buildShutdownIntent(ctx))
                } catch (_: Exception) {}
            }
            return
        }
        if (!RingFlags.isCoordinatorEnabled(ctx) && !audioActiveSnapshot) {
            return
        }
        appContext = ctx
        handler.post {
            val cmds = engine.stopCurrent(reason, System.currentTimeMillis())
            audioActiveSnapshot = engine.isAudioActive()
            executeCommands(ctx, cmds)
            stopServiceIfIdle(ctx)
        }
    }

    @JvmStatic
    @JvmOverloads
    fun stopOrDropCustomAlarm(
        context: Context,
        alarmId: String,
        snoozeOf: String? = null,
        reason: String = "user_stop_custom"
    ) {
        val ctx = context.applicationContext
        val cleanId = alarmId.trim()
        if (cleanId.isEmpty()) return
        if (!RingFlags.isCoordinatorEnabled(ctx)) {
            return
        }
        val handler = workerHandler ?: return
        appContext = ctx
        handler.post {
            val cmds = engine.stopOrDropCustomAlarm(
                alarmId = cleanId,
                snoozeOf = snoozeOf,
                reason = reason,
                nowMs = System.currentTimeMillis()
            )
            audioActiveSnapshot = engine.isAudioActive()
            executeCommands(ctx, cmds)
            stopServiceIfIdle(ctx)
        }
    }

    private fun ensureHandler(): Handler {
        workerHandler?.let { return it }
        synchronized(threadLock) {
            workerHandler?.let { return it }
            val thread = HandlerThread("RingCoordinatorThread").apply { start() }
            val handler = Handler(thread.looper)
            workerThread = thread
            workerHandler = handler
            return handler
        }
    }

    private fun ensurePlaybackListenerRegistered() {
        if (!listenerRegistered) {
            RingPlaybackService.setPlaybackListener(playbackListener)
            listenerRegistered = true
        }
    }

    private fun enrichMeasuredDurationIfNeeded(context: Context, request: RingRequest): RingRequest {
        if (request.measuredDurationMs != null && request.measuredDurationMs > 0L) {
            return request
        }
        val prefs = context.getSharedPreferences(RingFlags.PREFS_NAME, Context.MODE_PRIVATE)
        var resolvedDuration: Long? = null

        val source = request.soundSource
        if (source is RingAudioSource.LocalFile && source.filePath.isNotBlank()) {
            val fileDurKey = AthanAlarmPlugin.fileCacheDurationKey(source.filePath)
            if (prefs.contains(fileDurKey)) {
                val cached = prefs.getLong(fileDurKey, -1L)
                if (cached > 0L) resolvedDuration = cached
            }
        }

        if (resolvedDuration == null && request.priority == RingPriority.ATHAN) {
            val lowerKey = request.prayerKey.lowercase().trim()
            val normalizedPrayer = when {
                lowerKey.contains("fajr") -> "fajr"
                lowerKey.contains("dhuhr") -> "dhuhr"
                lowerKey.contains("asr") -> "asr"
                lowerKey.contains("maghrib") -> "maghrib"
                lowerKey.contains("isha") -> "isha"
                request.isFajr -> "fajr"
                else -> ""
            }
            val candidateSlots = mutableListOf<String>()
            if (normalizedPrayer.isNotEmpty()) candidateSlots.add(normalizedPrayer)
            if ((request.isFajr || normalizedPrayer == "fajr") && !candidateSlots.contains("fajr")) {
                candidateSlots.add("fajr")
            }
            candidateSlots.add("general")

            for (slot in candidateSlots) {
                val prefKey = "${AthanAlarmPlugin.KEY_ATHAN_DURATION_PREFIX}$slot"
                if (prefs.contains(prefKey)) {
                    val dur = prefs.getLong(prefKey, -1L)
                    if (dur > 0L) {
                        resolvedDuration = dur
                        break
                    }
                }
            }
        }

        return if (resolvedDuration != null && resolvedDuration > 0L) {
            request.copy(measuredDurationMs = resolvedDuration)
        } else {
            request
        }
    }

    private fun executeCommands(context: Context, commands: List<CoordinatorCommand>) {
        val handler = workerHandler ?: return
        for (cmd in commands) {
            when (cmd) {
                is CoordinatorCommand.StartPlayback -> {
                    ensurePlaybackListenerRegistered()
                    acquireOrExtendWakeLock(
                        context,
                        RingWakeLockPolicy.computeTimeoutMs(cmd.safetyTimeoutMs),
                        "start_playback:${cmd.request.alarmType}"
                    )
                    val intent = RingPlaybackService.buildStartIntent(
                        context = context,
                        request = cmd.request,
                        playId = cmd.playId,
                        safetyTimeoutMs = cmd.safetyTimeoutMs
                    )
                    try {
                        ContextCompat.startForegroundService(context, intent)
                        serviceStarted = true
                    } catch (e: Exception) {
                        Log.e(TAG, "Failed starting RingPlaybackService for ${cmd.request.requestId}", e)
                        val errReason = "start_service_failed:${e.javaClass.simpleName}"
                        val errCmds = engine.onPlaybackError(
                            requestId = cmd.request.requestId,
                            reason = errReason,
                            nowMs = System.currentTimeMillis()
                        )
                        audioActiveSnapshot = engine.isAudioActive()
                        executeCommands(context, errCmds)
                        maybeLaunchLegacyFallback(
                            context = context,
                            request = cmd.request,
                            playbackStarted = false,
                            reason = errReason
                        )
                    }
                }

                is CoordinatorCommand.StopPlayback -> {
                    cancelSafetyTimer(handler, cmd.requestId)
                    if (RingPlaybackService.isServiceRunning) {
                        val stopIntent = RingPlaybackService.buildStopIntent(context, cmd.reason)
                        try {
                            context.startService(stopIntent)
                        } catch (e: Exception) {
                            Log.e(TAG, "Failed sending StopPlayback to running RingPlaybackService", e)
                        }
                    } else if (serviceStarted) {
                        val stopIntent = RingPlaybackService.buildStopIntent(context, cmd.reason)
                        try {
                            ContextCompat.startForegroundService(context, stopIntent)
                        } catch (e: Exception) {
                            Log.e(TAG, "Failed sending StopPlayback to RingPlaybackService", e)
                        }
                    }
                }

                is CoordinatorCommand.ScheduleGapTimer -> {
                    cancelGapTimer(handler)
                    val delayMs = cmd.delayMs.coerceAtLeast(0L)
                    acquireOrExtendWakeLock(context, RingWakeLockPolicy.computeGapTimeoutMs(delayMs), "schedule_gap:${delayMs}ms")
                    val runnable = Runnable {
                        gapRunnable = null
                        val cmds = engine.onGapTimeout(System.currentTimeMillis())
                        audioActiveSnapshot = engine.isAudioActive()
                        executeCommands(context, cmds)
                        stopServiceIfIdle(context)
                    }
                    gapRunnable = runnable
                    handler.postDelayed(runnable, delayMs)
                }

                is CoordinatorCommand.CancelGapTimer -> {
                    cancelGapTimer(handler)
                }

                is CoordinatorCommand.ScheduleCoalesceTimer -> {
                    cancelCoalesceTimer(handler)
                    val delayMs = cmd.delayMs.coerceAtLeast(0L)
                    acquireOrExtendWakeLock(context, RingWakeLockPolicy.computeGapTimeoutMs(delayMs), "schedule_coalesce:${delayMs}ms")
                    val runnable = Runnable {
                        coalesceRunnable = null
                        val cmds = engine.onCoalesceTimeout(System.currentTimeMillis())
                        audioActiveSnapshot = engine.isAudioActive()
                        executeCommands(context, cmds)
                        stopServiceIfIdle(context)
                    }
                    coalesceRunnable = runnable
                    handler.postDelayed(runnable, delayMs)
                }

                is CoordinatorCommand.CancelCoalesceTimer -> {
                    cancelCoalesceTimer(handler)
                }

                is CoordinatorCommand.ScheduleSafetyTimer -> {
                    cancelSafetyTimer(handler, cmd.requestId)
                    val runnable = Runnable {
                        safetyRunnables.remove(cmd.requestId)
                        val cmds = engine.onSafetyTimeout(cmd.requestId, System.currentTimeMillis())
                        audioActiveSnapshot = engine.isAudioActive()
                        executeCommands(context, cmds)
                        stopServiceIfIdle(context)
                    }
                    safetyRunnables[cmd.requestId] = runnable
                    handler.postDelayed(runnable, cmd.delayMs.coerceAtLeast(0L))
                }

                is CoordinatorCommand.CancelSafetyTimer -> {
                    cancelSafetyTimer(handler, cmd.requestId)
                }

                is CoordinatorCommand.EmitEvent -> {
                    for (listener in eventListeners) {
                        try {
                            listener.onRingEvent(cmd.event)
                        } catch (e: Exception) {
                            Log.w(TAG, "Error in RingEventListener for ${cmd.event.type}", e)
                        }
                    }
                }

                is CoordinatorCommand.RecordLog -> {
                    try {
                        AthanAlarmPlugin.logRingDiagEvent(
                            context = context,
                            source = "NATIVE",
                            alarmType = cmd.alarmType,
                            alarmId = cmd.alarmId,
                            stage = cmd.stage,
                            timeMs = System.currentTimeMillis(),
                            details = RingDiagLogFormatter.formatCoordinatorRecordDetails(cmd)
                        )
                    } catch (e: Exception) {
                        Log.w(TAG, "Failed logging ring diag event ${cmd.stage}", e)
                    }
                }
            }
        }
    }

    private fun stopServiceIfIdle(context: Context) {
        val audioActive = engine.isAudioActive()
        val inGap = engine.isInGap()
        val queueEmpty = engine.getQueuedRequests().isEmpty()
        val coalescePending = coalesceRunnable != null
        val isIdle = !audioActive && !inGap && queueEmpty && !coalescePending
        if (isIdle) {
            releaseWakeLockIfIdle(
                context = context,
                audioActive = audioActive,
                inGap = inGap,
                queueEmpty = queueEmpty,
                coalescePending = coalescePending,
                reason = "idle"
            )
            if (serviceStarted || RingPlaybackService.isServiceRunning) {
                serviceStarted = false
                try {
                    val shutdownIntent = RingPlaybackService.buildShutdownIntent(context)
                    if (RingPlaybackService.isServiceRunning) {
                        context.startService(shutdownIntent)
                    } else {
                        context.stopService(shutdownIntent)
                    }
                } catch (e: Exception) {
                    Log.w(TAG, "Non-fatal: failed sending shutdown to RingPlaybackService", e)
                }
            }
        }
    }

    private fun acquireOrExtendWakeLock(context: Context, timeoutMs: Long, reason: String) {
        synchronized(wakeLockLock) {
            val wallTimeMs = System.currentTimeMillis()
            val elapsedRealtimeMs = SystemClock.elapsedRealtime()
            val wasHeld = wakeLockPolicy.isHeld(wallTimeMs)
            val action = wakeLockPolicy.onAcquire(wallTimeMs, timeoutMs)
            if (action is RingWakeLockPolicy.WakeLockAction.Acquire) {
                var acquired = false
                try {
                    if (coordinatorWakeLock == null) {
                        val pm = context.applicationContext.getSystemService(Context.POWER_SERVICE) as? PowerManager
                        coordinatorWakeLock = pm?.newWakeLock(
                            PowerManager.PARTIAL_WAKE_LOCK,
                            "SalahPro:RingCoordinatorWakeLock"
                        )?.apply {
                            setReferenceCounted(false)
                        }
                    }
                    val wl = coordinatorWakeLock
                    if (wl != null) {
                        wl.acquire(action.timeoutMs)
                        acquired = true
                    } else {
                        wakeLockPolicy.onRelease()
                    }
                } catch (e: Exception) {
                    wakeLockPolicy.onRelease()
                    Log.e(TAG, "Error acquiring coordinator WakeLock", e)
                }
                if (acquired) {
                    val wlAction = if (wasHeld) "extend" else "acquire"
                    val stage = if (wasHeld) "ring_wl_extend" else "ring_wl_acquire"
                    val expiresAtMs = wakeLockPolicy.getState().expiresAtMs
                    logWakeLockEvent(
                        context = context,
                        stage = stage,
                        action = wlAction,
                        reason = reason,
                        timeoutMs = action.timeoutMs,
                        held = true,
                        elapsedRealtimeMs = elapsedRealtimeMs,
                        wallTimeMs = wallTimeMs,
                        expiresAtMs = expiresAtMs
                    )
                }
            }
        }
    }

    private fun releaseWakeLockIfIdle(
        context: Context,
        audioActive: Boolean,
        inGap: Boolean,
        queueEmpty: Boolean,
        coalescePending: Boolean,
        reason: String
    ) {
        synchronized(wakeLockLock) {
            val action = wakeLockPolicy.onReleaseIfIdle(
                audioActive = audioActive,
                inGap = inGap,
                queueEmpty = queueEmpty,
                coalescePending = coalescePending
            )
            if (action is RingWakeLockPolicy.WakeLockAction.Release) {
                val wallTimeMs = System.currentTimeMillis()
                val elapsedRealtimeMs = SystemClock.elapsedRealtime()
                val wasHeld = coordinatorWakeLock?.isHeld == true
                releaseCoordinatorWakeLockLocked()
                logWakeLockEvent(
                    context = context,
                    stage = "ring_wl_release",
                    action = "release",
                    reason = reason,
                    timeoutMs = 0L,
                    held = wasHeld,
                    elapsedRealtimeMs = elapsedRealtimeMs,
                    wallTimeMs = wallTimeMs,
                    expiresAtMs = 0L
                )
            }
        }
    }

    private fun forceReleaseCoordinatorWakeLock(context: Context?, reason: String) {
        synchronized(wakeLockLock) {
            val action = wakeLockPolicy.onRelease()
            if (action is RingWakeLockPolicy.WakeLockAction.Release) {
                val wallTimeMs = System.currentTimeMillis()
                val elapsedRealtimeMs = SystemClock.elapsedRealtime()
                val wasHeld = coordinatorWakeLock?.isHeld == true
                releaseCoordinatorWakeLockLocked()
                if (context != null) {
                    logWakeLockEvent(
                        context = context,
                        stage = "ring_wl_release",
                        action = "release",
                        reason = reason,
                        timeoutMs = 0L,
                        held = wasHeld,
                        elapsedRealtimeMs = elapsedRealtimeMs,
                        wallTimeMs = wallTimeMs,
                        expiresAtMs = 0L
                    )
                }
            }
        }
    }

    private fun logWakeLockEvent(
        context: Context,
        stage: String,
        action: String,
        reason: String,
        timeoutMs: Long,
        held: Boolean,
        elapsedRealtimeMs: Long,
        wallTimeMs: Long,
        expiresAtMs: Long
    ) {
        try {
            AthanAlarmPlugin.logRingDiagEvent(
                context = context,
                source = "NATIVE",
                alarmType = "wakelock",
                alarmId = "coordinator_wl",
                stage = stage,
                timeMs = wallTimeMs,
                details = RingDiagLogFormatter.formatWakeLockDetails(
                    action = action,
                    reason = reason,
                    timeoutMs = timeoutMs,
                    held = held,
                    elapsedRealtimeMs = elapsedRealtimeMs,
                    wallTimeMs = wallTimeMs,
                    expiresAtMs = expiresAtMs
                )
            )
        } catch (e: Exception) {
            Log.w(TAG, "Failed logging wake lock event $stage", e)
        }
    }

    private fun releaseCoordinatorWakeLockLocked() {
        try {
            if (coordinatorWakeLock?.isHeld == true) {
                coordinatorWakeLock?.release()
            }
        } catch (e: Exception) {
            Log.e(TAG, "Error releasing coordinator WakeLock", e)
        }
        coordinatorWakeLock = null
    }

    private fun cancelGapTimer(handler: Handler) {
        gapRunnable?.let { handler.removeCallbacks(it) }
        gapRunnable = null
    }

    private fun cancelCoalesceTimer(handler: Handler) {
        coalesceRunnable?.let { handler.removeCallbacks(it) }
        coalesceRunnable = null
    }

    private fun maybeLaunchLegacyFallback(
        context: Context,
        request: RingRequest,
        playbackStarted: Boolean,
        reason: String
    ) {
        if (!AthanFallbackPolicy.tryClaimFallback(request, playbackStarted, fallbackAttemptedRequestIds)) {
            return
        }
        val alarmId = RingDiagLogFormatter.resolveAlarmId(
            request.prayerKey,
            request.triggerId,
            request.requestId
        )
        try {
            when (request.priority) {
                RingPriority.ATHAN -> {
                    val legacyIntent = Intent(context, AthanForegroundService::class.java).apply {
                        putExtra(AthanAlarmReceiver.EXTRA_PRAYER_NAME, request.title)
                        putExtra(AthanAlarmReceiver.EXTRA_IS_FAJR, request.isFajr)
                        putExtra(AthanAlarmReceiver.EXTRA_PRAYER_KEY, request.prayerKey)
                    }
                    ContextCompat.startForegroundService(context, legacyIntent)
                }
                RingPriority.CUSTOM_ALARM -> {
                    val isKhushuActive = KhushuRestoreReceiver.isKhushuActive(context)
                    val khushuOrigin = if (isKhushuActive) KhushuRestoreReceiver.getActiveKhushuOrigin(context) else null
                    val posted = AthanAlarmReceiver.showCustomAlarmNotification(
                        context = context,
                        alarmTitle = request.title,
                        alarmKey = request.prayerKey,
                        soundType = request.soundType,
                        notifyMode = request.notifyMode,
                        isKhushuActive = isKhushuActive,
                        ringCoordinatorEnabled = RingFlags.isCoordinatorEnabled(context),
                        khushuOrigin = khushuOrigin,
                        forceSilentForCoordinator = false,
                        forceLegacySound = true
                    )
                    if (!posted) {
                        throw IllegalStateException("showCustomAlarmNotification returned false")
                    }
                }
                else -> return
            }
            try {
                AthanAlarmPlugin.logRingDiagEvent(
                    context = context,
                    source = "NATIVE",
                    alarmType = request.alarmType,
                    alarmId = alarmId,
                    stage = "ring_fallback_to_legacy",
                    timeMs = System.currentTimeMillis(),
                    details = AthanFallbackPolicy.formatFallbackToLegacyDetails(
                        requestId = request.requestId,
                        triggerId = request.triggerId,
                        reason = reason
                    )
                )
            } catch (_: Exception) {}
        } catch (fallbackEx: Exception) {
            Log.e(TAG, "Legacy fallback failed for ${request.requestId} (${request.alarmType})", fallbackEx)
            try {
                AthanAlarmPlugin.logRingDiagEvent(
                    context = context,
                    source = "NATIVE",
                    alarmType = request.alarmType,
                    alarmId = alarmId,
                    stage = "ring_fallback_failed",
                    timeMs = System.currentTimeMillis(),
                    details = AthanFallbackPolicy.formatFallbackFailedDetails(
                        requestId = request.requestId,
                        triggerId = request.triggerId,
                        reason = reason,
                        error = fallbackEx
                    )
                )
            } catch (_: Exception) {}
        }
    }

    private fun cancelSafetyTimer(handler: Handler, requestId: String) {
        safetyRunnables.remove(requestId)?.let { handler.removeCallbacks(it) }
    }
}
