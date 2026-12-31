package com.salahpro.app.plugins

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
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
import org.json.JSONObject

class AthanForegroundService : Service() {

    companion object {
        const val TAG = "AthanForegroundService"
        const val CHANNEL_ID = "athan_alarm_channel_v2"
        const val CHANNEL_NAME = "أذان الصلاة - Salah Athan"
        const val NOTIFICATION_ID = 78601
        const val ACTION_STOP_ATHAN = "com.salahpro.app.ACTION_STOP_ATHAN"
        const val TIMEOUT_MS = 600000L // 10 minutes safety net; athan normally stops on completion

        @Volatile
        var isServiceRunning: Boolean = false
            private set

        @JvmStatic
        fun stopService(context: Context) {
            try {
                val intent = Intent(context, AthanForegroundService::class.java).apply {
                    action = ACTION_STOP_ATHAN
                }
                context.startService(intent)
            } catch (e: Exception) {
                Log.e(TAG, "Error stopping AthanForegroundService", e)
            }
        }
    }

    private var mediaPlayer: MediaPlayer? = null
    private var wakeLock: PowerManager.WakeLock? = null
    private var activePlayId: Long = 0L
    private var activeRingAlarmId: String = ""
    private var activeRingPrayer: String = ""
    private var activeRingTrack: String = ""
    private var activePlayTerminalLogged: Boolean = false
    private val handler = Handler(Looper.getMainLooper())
    private val stopRunnable = Runnable {
        Log.d(TAG, "Athan timeout reached, stopping service")
        stopAthanAndSelf("timeout", "timeout")
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_STOP_ATHAN) {
            Log.d(TAG, "User requested to stop athan")
            stopAthanAndSelf("user_stop", "legacy_stop_action")
            return START_NOT_STICKY
        }

        isServiceRunning = true

        val prayerName = intent?.getStringExtra(AthanAlarmReceiver.EXTRA_PRAYER_NAME) ?: "الصلاة"
        val isFajr = intent?.getBooleanExtra(AthanAlarmReceiver.EXTRA_IS_FAJR, false) ?: false
        val rawPrayerKey = intent?.getStringExtra(AthanAlarmReceiver.EXTRA_PRAYER_KEY) ?: ""

        Log.d(TAG, "Starting AthanForegroundService for $prayerName (prayerKey: $rawPrayerKey, isFajr: $isFajr)")
        AthanAlarmPlugin.logNativeEvent(
            applicationContext,
            "service_start",
            "prayerName=$prayerName, prayerKey=$rawPrayerKey, isFajr=$isFajr"
        )
        try {
            AthanAlarmPlugin.logRingDiagEvent(
                context = applicationContext,
                source = "NATIVE",
                alarmType = "athan",
                alarmId = rawPrayerKey.ifEmpty { prayerName },
                stage = "service_on_start",
                details = "prayerName=$prayerName, isFajr=$isFajr"
            )
        } catch (_: Exception) {}

        acquireWakeLock()
        createNotificationChannel()

        val notification = buildNotification(prayerName)
        startForeground(NOTIFICATION_ID, notification)

        playLocalAthanAudio(isFajr, rawPrayerKey)

        // Set safety timeout of 3 minutes
        handler.removeCallbacks(stopRunnable)
        handler.postDelayed(stopRunnable, TIMEOUT_MS)

        return START_NOT_STICKY
    }

    private fun playLocalAthanAudio(isFajr: Boolean, rawPrayerKey: String = "") {
        try {
            mediaPlayer?.release()
            mediaPlayer = null

            val prefs = getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)

            val lowerKey = rawPrayerKey.lowercase().trim()
            val normalizedPrayer = when {
                lowerKey.contains("fajr") -> "fajr"
                lowerKey.contains("dhuhr") -> "dhuhr"
                lowerKey.contains("asr") -> "asr"
                lowerKey.contains("maghrib") -> "maghrib"
                lowerKey.contains("isha") -> "isha"
                isFajr -> "fajr"
                else -> ""
            }

            // Resolution order:
            // 1. athan_file_<prayer>
            // 2. athan_file_fajr (only if fajr)
            // 3. athan_file_general
            val candidateKeys = mutableListOf<String>()
            if (normalizedPrayer.isNotEmpty()) {
                candidateKeys.add("athan_file_$normalizedPrayer")
            }
            if ((isFajr || normalizedPrayer == "fajr") && !candidateKeys.contains("athan_file_fajr")) {
                candidateKeys.add("athan_file_fajr")
            }
            if (!candidateKeys.contains("athan_file_general")) {
                candidateKeys.add("athan_file_general")
            }

            var playedCustom = false
            val prayerLogKey = if (normalizedPrayer.isNotEmpty()) normalizedPrayer else if (isFajr) "fajr" else "general"

            for (candidateKey in candidateKeys) {
                val customFilePath = prefs.getString(candidateKey, null)
                if (customFilePath.isNullOrEmpty()) continue

                val file = java.io.File(customFilePath)
                if (!file.exists() || file.length() <= 0) continue

                var localMp: MediaPlayer? = null
                try {
                    localMp = MediaPlayer()
                    localMp.setAudioAttributes(
                        AudioAttributes.Builder()
                            .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                            .setUsage(AudioAttributes.USAGE_ALARM)
                            .build()
                    )
                    localMp.setDataSource(file.absolutePath)
                    localMp.prepare()
                    localMp.isLooping = false
                    val playId = System.currentTimeMillis()
                    val ringAlarmId = rawPrayerKey.ifEmpty { prayerLogKey }
                    val ringTrack = "file:${file.name}"
                    activePlayId = playId
                    activeRingAlarmId = ringAlarmId
                    activeRingPrayer = prayerLogKey
                    activeRingTrack = ringTrack
                    activePlayTerminalLogged = false

                    localMp.setOnCompletionListener {
                        Log.d(TAG, "Custom athan audio finished playing")
                        try {
                            if (!activePlayTerminalLogged && activePlayId == playId) {
                                activePlayTerminalLogged = true
                                val nowMs = System.currentTimeMillis()
                                val elapsedMs = (nowMs - playId).coerceAtLeast(0L)
                                AthanAlarmPlugin.logRingDiagEvent(
                                    context = applicationContext,
                                    source = "NATIVE",
                                    alarmType = "athan",
                                    alarmId = ringAlarmId,
                                    stage = "native_mp_complete",
                                    timeMs = nowMs,
                                    details = "track=$ringTrack, prayer=$prayerLogKey, reason=completed, elapsedMs=$elapsedMs, playId=$playId"
                                )
                                KhushuOverlapSuiteStore.recordAthanStage(
                                    context = applicationContext,
                                    alarmId = ringAlarmId,
                                    prayerKey = prayerLogKey,
                                    stage = "native_mp_complete",
                                    timeMs = nowMs
                                )
                            }
                        } catch (_: Exception) {}
                        stopAthanAndSelf("completed")
                    }
                    localMp.setOnErrorListener { _, what, extra ->
                        Log.e(TAG, "MediaPlayer error on custom file: what=$what, extra=$extra")
                        try {
                            if (!activePlayTerminalLogged && activePlayId == playId) {
                                activePlayTerminalLogged = true
                                val nowMs = System.currentTimeMillis()
                                val elapsedMs = (nowMs - playId).coerceAtLeast(0L)
                                AthanAlarmPlugin.logRingDiagEvent(
                                    context = applicationContext,
                                    source = "NATIVE",
                                    alarmType = "athan",
                                    alarmId = ringAlarmId,
                                    stage = "native_mp_error",
                                    timeMs = nowMs,
                                    details = "track=$ringTrack, prayer=$prayerLogKey, reason=error, elapsedMs=$elapsedMs, playId=$playId"
                                )
                            }
                        } catch (_: Exception) {}
                        stopAthanAndSelf("error")
                        true
                    }
                    mediaPlayer = localMp
                    localMp.start()
                    playedCustom = true
                    Log.d(TAG, "[ATHAN] SOURCE=NATIVE ACTION=START TRACK=file:${file.name} PRAYER=$prayerLogKey")
                    try {
                        AthanAlarmPlugin.logRingDiagEvent(
                            context = applicationContext,
                            source = "NATIVE",
                            alarmType = "athan",
                            alarmId = ringAlarmId,
                            stage = "native_mp_start",
                            timeMs = playId,
                            details = "track=$ringTrack, prayer=$prayerLogKey, playId=$playId"
                        )
                        KhushuOverlapSuiteStore.recordAthanStage(
                            context = applicationContext,
                            alarmId = ringAlarmId,
                            prayerKey = prayerLogKey,
                            stage = "native_mp_start",
                            timeMs = playId
                        )
                    } catch (_: Exception) {}

                    val sourceStr = when (candidateKey) {
                        "athan_file_$normalizedPrayer" -> "per-prayer"
                        "athan_file_fajr" -> "fajr"
                        "athan_file_general" -> "general"
                        else -> "general"
                    }
                    try {
                        val recordObj = JSONObject().apply {
                            put("prayer", prayerLogKey)
                            put("source", sourceStr)
                            put("track", file.name)
                            put("timestampMs", System.currentTimeMillis())
                        }
                        prefs.edit().putString("athan_last_play", recordObj.toString()).apply()
                    } catch (e: Exception) {
                        Log.e(TAG, "Failed to write athan_last_play pref", e)
                    }

                    break
                } catch (e: Exception) {
                    Log.e(TAG, "Failed to play custom athan audio from file: $customFilePath, falling back", e)
                    activePlayId = 0L
                    activePlayTerminalLogged = false
                    try {
                        localMp?.release()
                    } catch (_: Exception) {}
                    mediaPlayer = null
                }
            }

            if (!playedCustom) {
                val packageName = packageName
                val isFajrPrayer = isFajr || normalizedPrayer == "fajr"
                val rawResName = if (isFajrPrayer) "athan_fajr" else "athan_default"
                var resId = resources.getIdentifier(rawResName, "raw", packageName)
                
                if (resId == 0) {
                    // Fallback to athan_default if fajr resId isn't found
                    resId = resources.getIdentifier("athan_default", "raw", packageName)
                }

                if (resId == 0) {
                    Log.w(TAG, "Raw athan audio not found in R.raw, falling back to system alarm ringtone")
                    val alarmUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
                        ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
                    mediaPlayer = MediaPlayer.create(this, alarmUri)
                } else {
                    mediaPlayer = MediaPlayer.create(this, resId)
                }

                Log.d(TAG, "[ATHAN] SOURCE=NATIVE ACTION=START TRACK=raw:$rawResName PRAYER=$prayerLogKey")

                try {
                    val recordObj = JSONObject().apply {
                        put("prayer", prayerLogKey)
                        put("source", "raw")
                        put("track", rawResName)
                        put("timestampMs", System.currentTimeMillis())
                    }
                    prefs.edit().putString("athan_last_play", recordObj.toString()).apply()
                } catch (e: Exception) {
                    Log.e(TAG, "Failed to write athan_last_play pref for raw track", e)
                }

                mediaPlayer?.apply {
                    val playId = System.currentTimeMillis()
                    val ringAlarmId = rawPrayerKey.ifEmpty { prayerLogKey }
                    val ringTrack = "raw:$rawResName"
                    activePlayId = playId
                    activeRingAlarmId = ringAlarmId
                    activeRingPrayer = prayerLogKey
                    activeRingTrack = ringTrack
                    activePlayTerminalLogged = false

                    setAudioAttributes(
                        AudioAttributes.Builder()
                            .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                            .setUsage(AudioAttributes.USAGE_ALARM)
                            .build()
                    )
                    isLooping = false
                    setOnCompletionListener {
                        Log.d(TAG, "Athan audio finished playing")
                        try {
                            if (!activePlayTerminalLogged && activePlayId == playId) {
                                activePlayTerminalLogged = true
                                val nowMs = System.currentTimeMillis()
                                val elapsedMs = (nowMs - playId).coerceAtLeast(0L)
                                AthanAlarmPlugin.logRingDiagEvent(
                                    context = applicationContext,
                                    source = "NATIVE",
                                    alarmType = "athan",
                                    alarmId = ringAlarmId,
                                    stage = "native_mp_complete",
                                    timeMs = nowMs,
                                    details = "track=$ringTrack, prayer=$prayerLogKey, reason=completed, elapsedMs=$elapsedMs, playId=$playId"
                                )
                                KhushuOverlapSuiteStore.recordAthanStage(
                                    context = applicationContext,
                                    alarmId = ringAlarmId,
                                    prayerKey = prayerLogKey,
                                    stage = "native_mp_complete",
                                    timeMs = nowMs
                                )
                            }
                        } catch (_: Exception) {}
                        stopAthanAndSelf("completed")
                    }
                    setOnErrorListener { _, what, extra ->
                        Log.e(TAG, "MediaPlayer error: what=$what, extra=$extra")
                        try {
                            if (!activePlayTerminalLogged && activePlayId == playId) {
                                activePlayTerminalLogged = true
                                val nowMs = System.currentTimeMillis()
                                val elapsedMs = (nowMs - playId).coerceAtLeast(0L)
                                AthanAlarmPlugin.logRingDiagEvent(
                                    context = applicationContext,
                                    source = "NATIVE",
                                    alarmType = "athan",
                                    alarmId = ringAlarmId,
                                    stage = "native_mp_error",
                                    timeMs = nowMs,
                                    details = "track=$ringTrack, prayer=$prayerLogKey, reason=error, elapsedMs=$elapsedMs, playId=$playId"
                                )
                            }
                        } catch (_: Exception) {}
                        stopAthanAndSelf("error")
                        true
                    }
                    start()
                    try {
                        AthanAlarmPlugin.logRingDiagEvent(
                            context = applicationContext,
                            source = "NATIVE",
                            alarmType = "athan",
                            alarmId = ringAlarmId,
                            stage = "native_mp_start",
                            timeMs = playId,
                            details = "track=$ringTrack, prayer=$prayerLogKey, playId=$playId"
                        )
                        KhushuOverlapSuiteStore.recordAthanStage(
                            context = applicationContext,
                            alarmId = ringAlarmId,
                            prayerKey = prayerLogKey,
                            stage = "native_mp_start",
                            timeMs = playId
                        )
                    } catch (_: Exception) {}
                }
            }
        } catch (e: Exception) {
            Log.e(TAG, "Error playing athan audio in ForegroundService", e)
        }
    }

    private fun buildNotification(prayerName: String): Notification {
        val openAppIntent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
            putExtra(MainActivity.EXTRA_ATHAN_OVERLAY, true)
            putExtra(MainActivity.EXTRA_ATHAN_PRAYER_NAME, prayerName)
        }

        val pendingFlags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        } else {
            PendingIntent.FLAG_UPDATE_CURRENT
        }

        val openAppPendingIntent = PendingIntent.getActivity(this, 0, openAppIntent, pendingFlags)

        val stopIntent = Intent(this, AthanForegroundService::class.java).apply {
            action = ACTION_STOP_ATHAN
        }
        val stopPendingIntent = PendingIntent.getService(this, 1, stopIntent, pendingFlags)

        val canOverlay = Build.VERSION.SDK_INT < Build.VERSION_CODES.M ||
            android.provider.Settings.canDrawOverlays(this)
        if (canOverlay) {
            try {
                startActivity(openAppIntent)
            } catch (_: Throwable) {
                // Fallback gracefully to fullScreenIntent notification
            }
        }

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("حان الآن وقت صلاة $prayerName")
            .setContentText("الله أكبر - الله أكبر")
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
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

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                CHANNEL_NAME,
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "تنبيهات أذان الصلاة في الوقت المحدد"
                setBypassDnd(true)
                lockscreenVisibility = Notification.VISIBILITY_PUBLIC
                enableVibration(true)
            }

            val manager = getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
            manager?.createNotificationChannel(channel)
        }
    }

    private fun acquireWakeLock() {
        try {
            val pm = getSystemService(Context.POWER_SERVICE) as? PowerManager
            wakeLock = pm?.newWakeLock(
                PowerManager.PARTIAL_WAKE_LOCK,
                "SalahPro:AthanWakeLock"
            )?.apply {
                acquire(TIMEOUT_MS)
            }
        } catch (e: Exception) {
            Log.e(TAG, "Error acquiring WakeLock", e)
        }
    }

    private fun stopAthanAndSelf(reason: String = "user_stop", stopSource: String = reason) {
        if (isServiceRunning) {
            AthanAlarmPlugin.logNativeEvent(
                applicationContext,
                "service_stop",
                "reason=stop_or_completed"
            )
        }
        try {
            val mp = mediaPlayer
            val wasPlaying = try { mp?.isPlaying == true } catch (_: Exception) { false }
            if (wasPlaying && !activePlayTerminalLogged && activePlayId > 0L) {
                activePlayTerminalLogged = true
                val nowMs = System.currentTimeMillis()
                val elapsedMs = (nowMs - activePlayId).coerceAtLeast(0L)
                AthanAlarmPlugin.logRingDiagEvent(
                    context = applicationContext,
                    source = "NATIVE",
                    alarmType = "athan",
                    alarmId = activeRingAlarmId,
                    stage = "native_mp_stop",
                    timeMs = nowMs,
                    details = "track=$activeRingTrack, prayer=$activeRingPrayer, reason=$reason, elapsedMs=$elapsedMs, playId=$activePlayId"
                )
                KhushuOverlapSuiteStore.recordAthanStage(
                    context = applicationContext,
                    alarmId = activeRingAlarmId,
                    prayerKey = activeRingPrayer,
                    stage = "native_mp_stop",
                    timeMs = nowMs,
                    stopReason = reason,
                    stopSource = stopSource
                )
            }
        } catch (_: Exception) {}
        activePlayId = 0L
        isServiceRunning = false
        handler.removeCallbacks(stopRunnable)
        try {
            if (mediaPlayer?.isPlaying == true) {
                mediaPlayer?.stop()
            }
            mediaPlayer?.release()
            mediaPlayer = null
        } catch (e: Exception) {
            Log.e(TAG, "Error stopping MediaPlayer", e)
        }

        try {
            if (wakeLock?.isHeld == true) {
                wakeLock?.release()
            }
        } catch (e: Exception) {
            Log.e(TAG, "Error releasing WakeLock", e)
        }

        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
    }

    override fun onDestroy() {
        stopAthanAndSelf("user_stop", "service_destroyed")
        super.onDestroy()
    }
}
