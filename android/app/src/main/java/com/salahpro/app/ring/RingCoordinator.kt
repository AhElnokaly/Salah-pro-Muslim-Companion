package com.salahpro.app.ring

import android.content.Context
import android.os.Handler
import android.os.HandlerThread
import android.util.Log
import androidx.core.content.ContextCompat
import com.salahpro.app.plugins.AthanAlarmPlugin
import com.salahpro.app.ring.RingCoordinatorEngine.CoordinatorCommand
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
    private var serviceStarted = false
    private var listenerRegistered = false

    private val eventListeners = CopyOnWriteArraySet<RingEventListener>()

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
            ensureHandler().post {
                val cmds = engine.onPlaybackCompleted(requestId, reason, System.currentTimeMillis())
                audioActiveSnapshot = engine.isAudioActive()
                executeCommands(ctx, cmds)
                stopServiceIfIdle(ctx)
            }
        }

        override fun onPlaybackError(requestId: String, playId: Long, reason: String) {
            val ctx = appContext ?: return
            ensureHandler().post {
                val cmds = engine.onPlaybackError(requestId, reason, System.currentTimeMillis())
                audioActiveSnapshot = engine.isAudioActive()
                executeCommands(ctx, cmds)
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
    fun enqueue(context: Context, request: RingRequest) {
        val ctx = context.applicationContext
        if (!RingFlags.isCoordinatorEnabled(ctx)) {
            return
        }
        appContext = ctx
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
                        val errCmds = engine.onPlaybackError(
                            requestId = cmd.request.requestId,
                            reason = "start_service_failed:${e.javaClass.simpleName}",
                            nowMs = System.currentTimeMillis()
                        )
                        audioActiveSnapshot = engine.isAudioActive()
                        executeCommands(context, errCmds)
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
                    val runnable = Runnable {
                        gapRunnable = null
                        val cmds = engine.onGapTimeout(System.currentTimeMillis())
                        audioActiveSnapshot = engine.isAudioActive()
                        executeCommands(context, cmds)
                        stopServiceIfIdle(context)
                    }
                    gapRunnable = runnable
                    handler.postDelayed(runnable, cmd.delayMs.coerceAtLeast(0L))
                }

                is CoordinatorCommand.CancelGapTimer -> {
                    cancelGapTimer(handler)
                }

                is CoordinatorCommand.ScheduleCoalesceTimer -> {
                    cancelCoalesceTimer(handler)
                    val runnable = Runnable {
                        coalesceRunnable = null
                        val cmds = engine.onCoalesceTimeout(System.currentTimeMillis())
                        audioActiveSnapshot = engine.isAudioActive()
                        executeCommands(context, cmds)
                        stopServiceIfIdle(context)
                    }
                    coalesceRunnable = runnable
                    handler.postDelayed(runnable, cmd.delayMs.coerceAtLeast(0L))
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
        val isIdle = !engine.isAudioActive() &&
            !engine.isInGap() &&
            engine.getQueuedRequests().isEmpty()
        if (isIdle && (serviceStarted || RingPlaybackService.isServiceRunning)) {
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

    private fun cancelGapTimer(handler: Handler) {
        gapRunnable?.let { handler.removeCallbacks(it) }
        gapRunnable = null
    }

    private fun cancelCoalesceTimer(handler: Handler) {
        coalesceRunnable?.let { handler.removeCallbacks(it) }
        coalesceRunnable = null
    }

    private fun cancelSafetyTimer(handler: Handler, requestId: String) {
        safetyRunnables.remove(requestId)?.let { handler.removeCallbacks(it) }
    }
}
