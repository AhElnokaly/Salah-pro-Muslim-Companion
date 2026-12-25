package com.salahpro.app.ring

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.media.MediaPlayer
import android.media.RingtoneManager
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.util.Log
import androidx.core.app.NotificationCompat
import com.salahpro.app.MainActivity
import com.salahpro.app.plugins.AthanAlarmPlugin
import java.io.File

/**
 * Single foreground audio playback service for Task 10 (Commit 3b-2).
 * Plays audio via MediaPlayer with AudioAttributes.USAGE_ALARM, WakeLock,
 * AudioFocus (logging focus loss without stopping playback), linear fade-in,
 * and emits native_mp_start / native_mp_complete / native_mp_stop / native_mp_error
 * to KEY_RING_DIAG_LOG while reporting lifecycle events to RingCoordinator.
 */
class RingPlaybackService : Service() {

    interface PlaybackListener {
        fun onPlaybackStarted(requestId: String, playId: Long)
        fun onPlaybackCompleted(requestId: String, playId: Long, reason: String)
        fun onPlaybackError(requestId: String, playId: Long, reason: String, playbackStarted: Boolean = false)
    }

    companion object {
        const val TAG = "RingPlaybackService"
        const val CHANNEL_ID = "ring_playback_service_channel_v1"
        const val CHANNEL_NAME = "مشغّل صوت المنبهات والأذان"
        const val ATHAN_CHANNEL_ID = "ring_athan_channel_v1"
        const val ATHAN_CHANNEL_NAME = "أذان الصلاة - Salah Athan"
        const val NOTIFICATION_ID = 786020

        const val ACTION_START_PLAYBACK = "com.salahpro.app.ring.ACTION_START_PLAYBACK"
        const val ACTION_STOP_PLAYBACK = "com.salahpro.app.ring.ACTION_STOP_PLAYBACK"
        const val ACTION_SHUTDOWN = "com.salahpro.app.ring.ACTION_SHUTDOWN"

        const val EXTRA_REQUEST_ID = "extra_ring_request_id"
        const val EXTRA_TRIGGER_ID = "extra_ring_trigger_id"
        const val EXTRA_ALARM_TYPE = "extra_ring_alarm_type"
        const val EXTRA_TITLE = "extra_ring_title"
        const val EXTRA_BODY = "extra_ring_body"
        const val EXTRA_IS_FAJR = "extra_ring_is_fajr"
        const val EXTRA_PRAYER_KEY = "extra_ring_prayer_key"
        const val EXTRA_SOUND_TYPE = "extra_ring_sound_type"
        const val EXTRA_NOTIFY_MODE = "extra_ring_notify_mode"
        const val EXTRA_FADE_IN_MS = "extra_ring_fade_in_ms"
        const val EXTRA_PLAY_ID = "extra_ring_play_id"
        const val EXTRA_SAFETY_TIMEOUT_MS = "extra_ring_safety_timeout_ms"
        const val EXTRA_SOUND_SOURCE_KIND = "extra_ring_sound_source_kind"
        const val EXTRA_SOUND_SOURCE_VALUE = "extra_ring_sound_source_value"
        const val EXTRA_SOUND_SOURCE_SLOT = "extra_ring_sound_source_slot"
        const val EXTRA_STOP_REASON = "extra_ring_stop_reason"
        const val EXTRA_FROM_USER = "extra_ring_from_user"

        const val SOURCE_KIND_SILENT = "silent"
        const val SOURCE_KIND_SYSTEM_ALARM = "system_alarm"
        const val SOURCE_KIND_RAW = "raw"
        const val SOURCE_KIND_LOCAL_FILE = "local_file"

        private const val FADE_STEP_INTERVAL_MS = 50L
        private const val FADE_MIN_VOLUME = 0.05f

        @Volatile
        var isServiceRunning: Boolean = false
            private set

        @Volatile
        private var playbackListener: PlaybackListener? = null

        @JvmStatic
        fun setPlaybackListener(listener: PlaybackListener?) {
            playbackListener = listener
        }

        fun buildStartIntent(
            context: Context,
            request: RingRequest,
            playId: Long,
            safetyTimeoutMs: Long
        ): Intent {
            val (kind, value) = when (val src = request.soundSource) {
                is RingAudioSource.Silent -> SOURCE_KIND_SILENT to ""
                is RingAudioSource.SystemDefaultAlarm -> SOURCE_KIND_SYSTEM_ALARM to ""
                is RingAudioSource.RawResource -> SOURCE_KIND_RAW to src.rawName
                is RingAudioSource.LocalFile -> SOURCE_KIND_LOCAL_FILE to src.filePath
            }
            return Intent(context, RingPlaybackService::class.java).apply {
                action = ACTION_START_PLAYBACK
                putExtra(EXTRA_REQUEST_ID, request.requestId)
                putExtra(EXTRA_TRIGGER_ID, request.triggerId)
                putExtra(EXTRA_ALARM_TYPE, request.alarmType)
                putExtra(EXTRA_TITLE, request.title)
                putExtra(EXTRA_BODY, request.body)
                putExtra(EXTRA_IS_FAJR, request.isFajr)
                putExtra(EXTRA_PRAYER_KEY, request.prayerKey)
                putExtra(EXTRA_SOUND_TYPE, request.soundType)
                putExtra(EXTRA_NOTIFY_MODE, request.notifyMode)
                putExtra(EXTRA_FADE_IN_MS, request.fadeInMs)
                putExtra(EXTRA_PLAY_ID, playId)
                putExtra(EXTRA_SAFETY_TIMEOUT_MS, safetyTimeoutMs)
                putExtra(EXTRA_SOUND_SOURCE_KIND, kind)
                putExtra(EXTRA_SOUND_SOURCE_VALUE, value)
                putExtra(EXTRA_SOUND_SOURCE_SLOT, request.soundSourceSlot)
            }
        }

        fun buildStopIntent(context: Context, reason: String, fromUser: Boolean = false): Intent {
            return Intent(context, RingPlaybackService::class.java).apply {
                action = ACTION_STOP_PLAYBACK
                putExtra(EXTRA_STOP_REASON, reason)
                putExtra(EXTRA_FROM_USER, fromUser)
            }
        }

        fun buildShutdownIntent(context: Context): Intent {
            return Intent(context, RingPlaybackService::class.java).apply {
                action = ACTION_SHUTDOWN
            }
        }
    }

    private val mainHandler = Handler(Looper.getMainLooper())
    private var mediaPlayer: MediaPlayer? = null
    private var wakeLock: PowerManager.WakeLock? = null
    private var audioFocusRequest: AudioFocusRequest? = null
    private var fadeRunnable: Runnable? = null

    private var activeRequestId: String = ""
    private var activeTriggerId: String = ""
    private var activeAlarmType: String = ""
    private var activeAlarmId: String = ""
    private var activePrayerLogKey: String = ""
    private var activeTrackLabel: String = ""
    private var activePlayId: Long = 0L
    private var activeStartedAtMs: Long = 0L
    private var activeTerminalLogged: Boolean = false
    private var activePlaybackStarted: Boolean = false
    private var activeAthanSource: String = ""
    private var activeAthanTrack: String = ""
    private var activeNotificationTitle: String = ""
    private var activeNotificationBody: String = ""

    private val audioFocusChangeListener = AudioManager.OnAudioFocusChangeListener { focusChange ->
        if (focusChange == AudioManager.AUDIOFOCUS_LOSS ||
            focusChange == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT ||
            focusChange == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK
        ) {
            Log.w(TAG, "Audio focus lost (change=$focusChange) for playId=$activePlayId; continuing alarm playback")
            try {
                AthanAlarmPlugin.logRingDiagEvent(
                    context = applicationContext,
                    source = "NATIVE",
                    alarmType = activeAlarmType.ifEmpty { "unknown" },
                    alarmId = activeAlarmId.ifEmpty { activeRequestId },
                    stage = "ring_focus_lost",
                    details = RingDiagLogFormatter.formatFocusLostDetails(
                        focusChange = focusChange,
                        playId = activePlayId,
                        requestId = activeRequestId
                    )
                )
            } catch (_: Exception) {}
        }
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        isServiceRunning = true

        val incomingAlarmType = intent?.getStringExtra(EXTRA_ALARM_TYPE)
        val effectiveAlarmType = incomingAlarmType ?: activeAlarmType
        val isAthan = RingPriority.fromAlarmType(effectiveAlarmType) == RingPriority.ATHAN

        if (isAthan) {
            createAthanNotificationChannel()
        } else {
            createNotificationChannel()
        }

        val fallbackTitle = if (isAthan) {
            activeNotificationTitle.ifBlank { "الصلاة" }
        } else {
            activeNotificationTitle.ifBlank { "هِمَّتِي — تنبيه العبادة" }
        }
        val initialTitle = intent?.getStringExtra(EXTRA_TITLE)?.takeIf { it.isNotBlank() }
            ?: fallbackTitle
        val initialBody = intent?.getStringExtra(EXTRA_BODY) ?: activeNotificationBody
        activeNotificationTitle = initialTitle
        activeNotificationBody = initialBody

        val notification = if (isAthan) {
            buildAthanNotification(initialTitle, initialBody)
        } else {
            buildNotification(initialTitle, initialBody)
        }
        startForegroundCompat(notification)

        when (intent?.action) {
            ACTION_SHUTDOWN -> {
                val stoppedReqId = activeRequestId
                val stoppedPlayId = activePlayId
                val wasActive = stoppedReqId.isNotEmpty() && !activeTerminalLogged
                stopActivePlayer("shutdown")
                if (wasActive && stoppedPlayId > 0L) {
                    playbackListener?.onPlaybackCompleted(stoppedReqId, stoppedPlayId, "shutdown")
                }
                shutdownService()
            }
            ACTION_STOP_PLAYBACK -> {
                val reason = intent.getStringExtra(EXTRA_STOP_REASON) ?: "stopped"
                val fromUser = intent.getBooleanExtra(EXTRA_FROM_USER, false)
                stopActivePlayer(reason)
                if (fromUser) {
                    RingCoordinator.stopCurrent(applicationContext, reason)
                }
            }
            ACTION_START_PLAYBACK -> {
                handleStartPlayback(intent)
            }
            else -> {
                Log.w(TAG, "Received unknown/null action: ${intent?.action}; shutting down")
                shutdownService()
            }
        }

        return START_NOT_STICKY
    }

    private fun handleStartPlayback(intent: Intent) {
        val requestId = intent.getStringExtra(EXTRA_REQUEST_ID) ?: ""
        val triggerId = intent.getStringExtra(EXTRA_TRIGGER_ID) ?: ""
        val alarmType = intent.getStringExtra(EXTRA_ALARM_TYPE) ?: "athan"
        val title = intent.getStringExtra(EXTRA_TITLE) ?: "الصلاة"
        val isFajr = intent.getBooleanExtra(EXTRA_IS_FAJR, false)
        val prayerKey = intent.getStringExtra(EXTRA_PRAYER_KEY) ?: ""
        val fadeInMs = intent.getLongExtra(EXTRA_FADE_IN_MS, RingRequest.defaultFadeInMs(alarmType))
            .coerceAtLeast(0L)
        val playId = intent.getLongExtra(EXTRA_PLAY_ID, System.currentTimeMillis())
        val safetyTimeoutMs = intent.getLongExtra(
            EXTRA_SAFETY_TIMEOUT_MS,
            RingConstants.DEFAULT_CUSTOM_EXPECTED_DURATION_MS + RingConstants.SAFETY_TIMEOUT_PADDING_MS
        ).coerceAtLeast(1_000L)
        val sourceKind = intent.getStringExtra(EXTRA_SOUND_SOURCE_KIND) ?: SOURCE_KIND_SYSTEM_ALARM
        val sourceValue = intent.getStringExtra(EXTRA_SOUND_SOURCE_VALUE) ?: ""
        val soundSourceSlot = intent.getStringExtra(EXTRA_SOUND_SOURCE_SLOT) ?: ""

        // Stop any previous player cleanly without terminating the foreground service
        stopActivePlayer("preempted_restart")

        val prayerLogKey = RingDiagLogFormatter.resolvePrayerLogKey(prayerKey, isFajr, alarmType)
        val alarmId = RingDiagLogFormatter.resolveAlarmId(prayerKey, triggerId, requestId)

        activeRequestId = requestId
        activeTriggerId = triggerId
        activeAlarmType = alarmType
        activeAlarmId = alarmId
        activePrayerLogKey = prayerLogKey
        activeTrackLabel = "$sourceKind:$sourceValue"
        activePlayId = playId
        activeStartedAtMs = System.currentTimeMillis()
        activeTerminalLogged = false
        activePlaybackStarted = false
        activeAthanSource = ""
        activeAthanTrack = ""

        acquireWakeLock(RingWakeLockPolicy.computeTimeoutMs(safetyTimeoutMs))
        requestAlarmAudioFocus()

        var mp: MediaPlayer? = null
        try {
            mp = MediaPlayer()
            mp.setAudioAttributes(
                AudioAttributes.Builder()
                    .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .build()
            )
            mp.isLooping = false

            val resolvedTrack = configureDataSource(mp, sourceKind, sourceValue, alarmType, isFajr, prayerLogKey)
            activeTrackLabel = resolvedTrack
            if (RingPriority.fromAlarmType(alarmType) == RingPriority.ATHAN) {
                val (athanSrc, athanTrk) = resolveAthanLastPlayFields(
                    resolvedTrack = resolvedTrack,
                    sourceValue = sourceValue,
                    prayerLogKey = prayerLogKey,
                    isFajr = isFajr,
                    soundSourceSlot = soundSourceSlot
                )
                activeAthanSource = athanSrc
                activeAthanTrack = athanTrk
            }

            mp.prepare()

            val initialVolume = if (fadeInMs > 0L) FADE_MIN_VOLUME else 1.0f
            mp.setVolume(initialVolume, initialVolume)

            mp.setOnCompletionListener {
                if (!activeTerminalLogged && activePlayId == playId && activeRequestId == requestId) {
                    activeTerminalLogged = true
                    val nowMs = System.currentTimeMillis()
                    val elapsedMs = (nowMs - activeStartedAtMs).coerceAtLeast(0L)
                    cancelFadeIn()
                    releaseMediaPlayerOnly()
                    abandonAlarmAudioFocus()
                    try {
                        AthanAlarmPlugin.logRingDiagEvent(
                            context = applicationContext,
                            source = "NATIVE",
                            alarmType = alarmType,
                            alarmId = alarmId,
                            stage = "native_mp_complete",
                            timeMs = nowMs,
                            details = RingDiagLogFormatter.formatPlaybackTerminalDetails(
                                track = resolvedTrack,
                                prayerLogKey = prayerLogKey,
                                reason = "completed",
                                elapsedMs = elapsedMs,
                                playId = playId,
                                triggerId = triggerId,
                                requestId = requestId
                            )
                        )
                        if (alarmType == "athan") {
                            com.salahpro.app.plugins.KhushuOverlapSuiteStore.recordAthanStage(
                                context = applicationContext,
                                alarmId = alarmId,
                                prayerKey = prayerLogKey,
                                stage = "native_mp_complete",
                                timeMs = nowMs
                            )
                        }
                    } catch (_: Exception) {}
                    val endedAthanSource = activeAthanSource
                    val endedAthanTrack = activeAthanTrack
                    activePlaybackStarted = false
                    activeAlarmType = ""
                    activeAthanSource = ""
                    activeAthanTrack = ""
                    activeRequestId = ""
                    activePlayId = 0L
                    writeAthanLastPlayIfAthan(
                        alarmType = alarmType,
                        prayerLogKey = prayerLogKey,
                        source = endedAthanSource,
                        track = endedAthanTrack,
                        timestampMs = nowMs
                    )
                    try {
                        playbackListener?.onPlaybackCompleted(requestId, playId, "completed")
                    } finally {
                        releaseWakeLock()
                    }
                }
            }

            mp.setOnErrorListener { _, what, extra ->
                if (!activeTerminalLogged && activePlayId == playId && activeRequestId == requestId) {
                    activeTerminalLogged = true
                    val nowMs = System.currentTimeMillis()
                    val elapsedMs = (nowMs - activeStartedAtMs).coerceAtLeast(0L)
                    cancelFadeIn()
                    releaseMediaPlayerOnly()
                    abandonAlarmAudioFocus()
                    try {
                        AthanAlarmPlugin.logRingDiagEvent(
                            context = applicationContext,
                            source = "NATIVE",
                            alarmType = alarmType,
                            alarmId = alarmId,
                            stage = "native_mp_error",
                            timeMs = nowMs,
                            details = RingDiagLogFormatter.formatPlaybackTerminalDetails(
                                track = resolvedTrack,
                                prayerLogKey = prayerLogKey,
                                reason = "mp_error_${what}_${extra}",
                                elapsedMs = elapsedMs,
                                playId = playId,
                                triggerId = triggerId,
                                requestId = requestId
                            )
                        )
                    } catch (_: Exception) {}
                    val errAthanSource = activeAthanSource
                    val errAthanTrack = activeAthanTrack
                    val wasStartedBeforeError = activePlaybackStarted
                    activePlaybackStarted = false
                    activeAlarmType = ""
                    activeAthanSource = ""
                    activeAthanTrack = ""
                    activeRequestId = ""
                    activePlayId = 0L
                    if (wasStartedBeforeError) {
                        writeAthanLastPlayIfAthan(
                            alarmType = alarmType,
                            prayerLogKey = prayerLogKey,
                            source = errAthanSource,
                            track = errAthanTrack,
                            timestampMs = nowMs
                        )
                    }
                    try {
                        playbackListener?.onPlaybackError(requestId, playId, "mp_error_${what}_${extra}", wasStartedBeforeError)
                    } finally {
                        releaseWakeLock()
                    }
                }
                true
            }

            mediaPlayer = mp
            mp.start()
            activeStartedAtMs = System.currentTimeMillis()
            activePlaybackStarted = true
            writeAthanLastPlayIfAthan(
                alarmType = alarmType,
                prayerLogKey = prayerLogKey,
                source = activeAthanSource,
                track = activeAthanTrack,
                timestampMs = activeStartedAtMs
            )

            if (fadeInMs > 0L) {
                startLinearFadeIn(mp, playId, fadeInMs)
            }

            try {
                AthanAlarmPlugin.logRingDiagEvent(
                    context = applicationContext,
                    source = "NATIVE",
                    alarmType = alarmType,
                    alarmId = alarmId,
                    stage = "native_mp_start",
                    timeMs = activeStartedAtMs,
                    details = RingDiagLogFormatter.formatPlaybackStartDetails(
                        track = resolvedTrack,
                        prayerLogKey = prayerLogKey,
                        playId = playId,
                        triggerId = triggerId,
                        requestId = requestId
                    )
                )
                if (alarmType == "athan") {
                    com.salahpro.app.plugins.KhushuOverlapSuiteStore.recordAthanStage(
                        context = applicationContext,
                        alarmId = alarmId,
                        prayerKey = prayerLogKey,
                        stage = "native_mp_start",
                        timeMs = activeStartedAtMs
                    )
                }
            } catch (_: Exception) {}

            Log.d(TAG, "Playback started: req=$requestId playId=$playId track=$resolvedTrack fadeInMs=$fadeInMs title=$title")
            playbackListener?.onPlaybackStarted(requestId, playId)
        } catch (e: Exception) {
            Log.e(TAG, "Playback failed for req=$requestId playId=$playId", e)
            val wasStartedBeforeError = activePlaybackStarted
            activePlaybackStarted = false
            try {
                mp?.release()
            } catch (_: Exception) {}
            mediaPlayer = null
            cancelFadeIn()
            abandonAlarmAudioFocus()

            try {
                if (!activeTerminalLogged && activePlayId == playId) {
                    activeTerminalLogged = true
                    val nowMs = System.currentTimeMillis()
                    val errReason = "${e.javaClass.simpleName}: ${e.message ?: "prepare_failed"}"
                    try {
                        AthanAlarmPlugin.logRingDiagEvent(
                            context = applicationContext,
                            source = "NATIVE",
                            alarmType = alarmType,
                            alarmId = alarmId,
                            stage = "native_mp_error",
                            timeMs = nowMs,
                            details = RingDiagLogFormatter.formatPlaybackTerminalDetails(
                                track = activeTrackLabel,
                                prayerLogKey = prayerLogKey,
                                reason = errReason,
                                elapsedMs = 0L,
                                playId = playId,
                                triggerId = triggerId,
                                requestId = requestId
                            )
                        )
                    } catch (_: Exception) {}
                    activeRequestId = ""
                    activePlayId = 0L
                    playbackListener?.onPlaybackError(requestId, playId, errReason, wasStartedBeforeError)
                }
            } finally {
                releaseWakeLock()
            }
        }
    }

    private fun configureDataSource(
        mp: MediaPlayer,
        sourceKind: String,
        sourceValue: String,
        alarmType: String,
        isFajr: Boolean,
        prayerLogKey: String
    ): String {
        return when (sourceKind) {
            SOURCE_KIND_LOCAL_FILE -> {
                val file = File(sourceValue)
                if (file.exists() && file.isFile && file.length() > 0L) {
                    mp.setDataSource(file.absolutePath)
                    "file:${file.name}"
                } else if (alarmType.equals("athan", ignoreCase = true)) {
                    val fallbackRaw = if (isFajr || prayerLogKey == "fajr") "athan_fajr" else "athan_default"
                    setRawOrSystemFallback(mp, fallbackRaw)
                } else {
                    throw IllegalStateException("Local audio file missing or empty: $sourceValue")
                }
            }
            SOURCE_KIND_RAW -> {
                setRawOrSystemFallback(mp, sourceValue)
            }
            SOURCE_KIND_SYSTEM_ALARM -> {
                val alarmUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
                    ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
                    ?: throw IllegalStateException("No default system alarm URI")
                mp.setDataSource(applicationContext, alarmUri)
                "system:default_alarm"
            }
            else -> {
                throw IllegalStateException("Unsupported or silent sound source: $sourceKind")
            }
        }
    }

    private fun setRawOrSystemFallback(mp: MediaPlayer, rawName: String): String {
        val cleanRaw = rawName.trim().ifEmpty { "athan_default" }
        var resId = resources.getIdentifier(cleanRaw, "raw", packageName)
        var usedName = cleanRaw
        if (resId == 0 && cleanRaw != "athan_default") {
            resId = resources.getIdentifier("athan_default", "raw", packageName)
            usedName = "athan_default"
        }
        if (resId != 0) {
            resources.openRawResourceFd(resId)?.use { afd ->
                mp.setDataSource(afd.fileDescriptor, afd.startOffset, afd.length)
                return "raw:$usedName"
            }
        }
        val alarmUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
            ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
            ?: throw IllegalStateException("Raw resource $cleanRaw missing and no system URI")
        mp.setDataSource(applicationContext, alarmUri)
        return "system:fallback"
    }

    private fun startLinearFadeIn(mp: MediaPlayer, playId: Long, fadeInMs: Long) {
        cancelFadeIn()
        val fadeStartMs = System.currentTimeMillis()
        val runnable = object : Runnable {
            override fun run() {
                if (activePlayId != playId || mediaPlayer !== mp) return
                val elapsed = (System.currentTimeMillis() - fadeStartMs).coerceAtLeast(0L)
                val fraction = (elapsed.toFloat() / fadeInMs.toFloat()).coerceIn(0f, 1f)
                val vol = FADE_MIN_VOLUME + (1.0f - FADE_MIN_VOLUME) * fraction
                try {
                    mp.setVolume(vol, vol)
                } catch (_: Exception) {
                    return
                }
                if (fraction < 1.0f) {
                    mainHandler.postDelayed(this, FADE_STEP_INTERVAL_MS)
                }
            }
        }
        fadeRunnable = runnable
        mainHandler.postDelayed(runnable, FADE_STEP_INTERVAL_MS)
    }

    private fun cancelFadeIn() {
        fadeRunnable?.let { mainHandler.removeCallbacks(it) }
        fadeRunnable = null
    }

    private fun stopActivePlayer(reason: String) {
        cancelFadeIn()
        val mp = mediaPlayer
        val wasPlaying = try {
            mp?.isPlaying == true
        } catch (_: Exception) {
            false
        }

        if ((wasPlaying || activePlayId > 0L) && !activeTerminalLogged && activePlayId > 0L) {
            activeTerminalLogged = true
            val nowMs = System.currentTimeMillis()
            val elapsedMs = (nowMs - activeStartedAtMs).coerceAtLeast(0L)
            try {
                AthanAlarmPlugin.logRingDiagEvent(
                    context = applicationContext,
                    source = "NATIVE",
                    alarmType = activeAlarmType.ifEmpty { "unknown" },
                    alarmId = activeAlarmId.ifEmpty { activeRequestId },
                    stage = "native_mp_stop",
                    timeMs = nowMs,
                    details = RingDiagLogFormatter.formatPlaybackTerminalDetails(
                        track = activeTrackLabel,
                        prayerLogKey = activePrayerLogKey,
                        reason = reason,
                        elapsedMs = elapsedMs,
                        playId = activePlayId,
                        triggerId = activeTriggerId,
                        requestId = activeRequestId
                    )
                )
            } catch (_: Exception) {}
            if (activePlaybackStarted) {
                writeAthanLastPlayIfAthan(
                    alarmType = activeAlarmType,
                    prayerLogKey = activePrayerLogKey,
                    source = activeAthanSource,
                    track = activeAthanTrack,
                    timestampMs = nowMs
                )
            }
        }

        releaseMediaPlayerOnly()
        abandonAlarmAudioFocus()
        releaseWakeLock()

        activeRequestId = ""
        activeTriggerId = ""
        activeAlarmType = ""
        activeAlarmId = ""
        activePrayerLogKey = ""
        activeTrackLabel = ""
        activePlayId = 0L
        activeStartedAtMs = 0L
        activePlaybackStarted = false
        activeAthanSource = ""
        activeAthanTrack = ""
    }

    private fun releaseMediaPlayerOnly() {
        try {
            if (mediaPlayer?.isPlaying == true) {
                mediaPlayer?.stop()
            }
        } catch (_: Exception) {}
        try {
            mediaPlayer?.release()
        } catch (e: Exception) {
            Log.e(TAG, "Error releasing MediaPlayer", e)
        }
        mediaPlayer = null
    }

    private fun acquireWakeLock(timeoutMs: Long) {
        releaseWakeLock()
        try {
            val pm = getSystemService(Context.POWER_SERVICE) as? PowerManager
            wakeLock = pm?.newWakeLock(
                PowerManager.PARTIAL_WAKE_LOCK,
                "SalahPro:RingPlaybackWakeLock"
            )?.apply {
                setReferenceCounted(false)
                acquire(timeoutMs)
            }
        } catch (e: Exception) {
            Log.e(TAG, "Error acquiring WakeLock", e)
        }
    }

    private fun releaseWakeLock() {
        try {
            if (wakeLock?.isHeld == true) {
                wakeLock?.release()
            }
        } catch (e: Exception) {
            Log.e(TAG, "Error releasing WakeLock", e)
        }
        wakeLock = null
    }

    private fun requestAlarmAudioFocus() {
        try {
            val audioManager = getSystemService(Context.AUDIO_SERVICE) as? AudioManager ?: return
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val attrs = AudioAttributes.Builder()
                    .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .build()
                val req = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
                    .setAudioAttributes(attrs)
                    .setAcceptsDelayedFocusGain(false)
                    .setOnAudioFocusChangeListener(audioFocusChangeListener, mainHandler)
                    .build()
                audioFocusRequest = req
                audioManager.requestAudioFocus(req)
            } else {
                @Suppress("DEPRECATION")
                audioManager.requestAudioFocus(
                    audioFocusChangeListener,
                    AudioManager.STREAM_ALARM,
                    AudioManager.AUDIOFOCUS_GAIN_TRANSIENT
                )
            }
        } catch (e: Exception) {
            Log.w(TAG, "Non-fatal: failed requesting audio focus", e)
        }
    }

    private fun abandonAlarmAudioFocus() {
        try {
            val audioManager = getSystemService(Context.AUDIO_SERVICE) as? AudioManager ?: return
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                audioFocusRequest?.let { audioManager.abandonAudioFocusRequest(it) }
                audioFocusRequest = null
            } else {
                @Suppress("DEPRECATION")
                audioManager.abandonAudioFocus(audioFocusChangeListener)
            }
        } catch (e: Exception) {
            Log.w(TAG, "Non-fatal: failed abandoning audio focus", e)
        }
    }

    private fun startForegroundCompat(notification: Notification) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(
                NOTIFICATION_ID,
                notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK
            )
        } else {
            startForeground(NOTIFICATION_ID, notification)
        }
    }

    private fun stopForegroundCompat() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            stopForeground(STOP_FOREGROUND_REMOVE)
        } else {
            @Suppress("DEPRECATION")
            stopForeground(true)
        }
    }

    private fun shutdownService() {
        cancelFadeIn()
        releaseMediaPlayerOnly()
        abandonAlarmAudioFocus()
        releaseWakeLock()
        activeNotificationTitle = ""
        activeNotificationBody = ""
        isServiceRunning = false
        stopForegroundCompat()
        stopSelf()
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                CHANNEL_NAME,
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "قناة صامتة لتشغيل صوت الأذان والمنبهات في الخلفية"
                setSound(null, null)
                enableVibration(false)
                setShowBadge(false)
            }
            val manager = getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
            manager?.createNotificationChannel(channel)
        }
    }

    private fun createAthanNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                ATHAN_CHANNEL_ID,
                ATHAN_CHANNEL_NAME,
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "تنبيهات أذان الصلاة في الوقت المحدد"
                setBypassDnd(true)
                setSound(null, null)
                lockscreenVisibility = Notification.VISIBILITY_PUBLIC
                enableVibration(true)
            }
            val manager = getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
            manager?.createNotificationChannel(channel)
        }
    }

    private fun buildNotification(title: String, body: String): Notification {
        val openAppIntent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
        }
        val pendingFlags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        } else {
            PendingIntent.FLAG_UPDATE_CURRENT
        }
        val openPendingIntent = PendingIntent.getActivity(this, 0, openAppIntent, pendingFlags)

        val stopIntent = buildStopIntent(this, reason = "user_stop", fromUser = true)
        val stopPendingIntent = PendingIntent.getService(this, 1, stopIntent, pendingFlags)

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle(title)
            .setContentText(body.ifBlank { "جاري تشغيل التنبيه الصوتي..." })
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setCategory(NotificationCompat.CATEGORY_SERVICE)
            .setSilent(true)
            .setOnlyAlertOnce(true)
            .setOngoing(true)
            .setAutoCancel(false)
            .setContentIntent(openPendingIntent)
            .addAction(
                android.R.drawable.ic_menu_close_clear_cancel,
                "إيقاف",
                stopPendingIntent
            )
            .build()
    }

    private fun buildAthanNotification(title: String, body: String): Notification {
        val openAppIntent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
            putExtra(MainActivity.EXTRA_ATHAN_OVERLAY, true)
            putExtra(MainActivity.EXTRA_ATHAN_PRAYER_NAME, title)
        }
        val pendingFlags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        } else {
            PendingIntent.FLAG_UPDATE_CURRENT
        }
        val openAppPendingIntent = PendingIntent.getActivity(this, 0, openAppIntent, pendingFlags)

        val stopIntent = buildStopIntent(this, reason = "user_stop", fromUser = true)
        val stopPendingIntent = PendingIntent.getService(this, 1, stopIntent, pendingFlags)

        val contentTitle = if (title.startsWith("حان الآن وقت صلاة")) {
            title
        } else {
            "حان الآن وقت صلاة $title"
        }

        return NotificationCompat.Builder(this, ATHAN_CHANNEL_ID)
            .setContentTitle(contentTitle)
            .setContentText(body.ifBlank { "الله أكبر - الله أكبر" })
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setOnlyAlertOnce(true)
            .setOngoing(true)
            .setAutoCancel(false)
            .setContentIntent(openAppPendingIntent)
            .setFullScreenIntent(openAppPendingIntent, true)
            .addAction(
                android.R.drawable.ic_menu_close_clear_cancel,
                "إيقاف الأذان",
                stopPendingIntent
            )
            .build()
    }

    private fun resolveAthanLastPlayFields(
        resolvedTrack: String,
        sourceValue: String,
        prayerLogKey: String,
        isFajr: Boolean,
        soundSourceSlot: String = ""
    ): Pair<String, String> {
        val cleanSlot = soundSourceSlot.trim()
        val hasExplicitFileSlot = resolvedTrack.startsWith("file:") && cleanSlot.isNotEmpty() && cleanSlot != "raw"
        val athanFileBySlot = if (hasExplicitFileSlot || !resolvedTrack.startsWith("file:")) {
            emptyMap()
        } else {
            val prefs = getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
            val slots = mutableMapOf<String, String?>()
            if (prayerLogKey.isNotEmpty() && prayerLogKey != "general") {
                slots[prayerLogKey] = prefs.getString("athan_file_$prayerLogKey", null)
            }
            if (isFajr || prayerLogKey == "fajr") {
                slots["fajr"] = prefs.getString("athan_file_fajr", null)
            }
            slots["general"] = prefs.getString("athan_file_general", null)
            slots
        }
        return AthanLastPlayRecorder.resolveSourceAndTrack(
            resolvedTrack = resolvedTrack,
            sourceValue = sourceValue,
            prayerLogKey = prayerLogKey,
            isFajr = isFajr,
            athanFileBySlot = athanFileBySlot,
            soundSourceSlot = soundSourceSlot
        )
    }

    private fun writeAthanLastPlayIfAthan(
        alarmType: String,
        prayerLogKey: String,
        source: String,
        track: String,
        timestampMs: Long
    ) {
        if (RingPriority.fromAlarmType(alarmType) != RingPriority.ATHAN) return
        try {
            val prefs = getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
            val json = AthanLastPlayRecorder.buildJson(
                prayerLogKey = prayerLogKey,
                source = source,
                track = track,
                timestampMs = timestampMs
            )
            prefs.edit().putString(AthanLastPlayRecorder.PREF_KEY, json).apply()
        } catch (e: Exception) {
            Log.e(TAG, "Failed to write athan_last_play pref", e)
        }
    }

    override fun onDestroy() {
        val reqId = activeRequestId
        val playId = activePlayId
        val wasUnexpected = reqId.isNotEmpty() && !activeTerminalLogged && playId > 0L
        val wasStartedBeforeDestroy = activePlaybackStarted
        stopActivePlayer("service_destroyed")
        if (wasUnexpected) {
            playbackListener?.onPlaybackError(reqId, playId, "service_destroyed", wasStartedBeforeDestroy)
        }
        isServiceRunning = false
        super.onDestroy()
    }
}
