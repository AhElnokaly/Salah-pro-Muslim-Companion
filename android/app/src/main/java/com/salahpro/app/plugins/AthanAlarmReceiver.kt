package com.salahpro.app.plugins

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.media.AudioManager
import android.media.MediaMetadataRetriever
import android.net.Uri
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import com.salahpro.app.ring.AthanRingRequestBuilder
import com.salahpro.app.ring.AthanRoute
import com.salahpro.app.ring.AthanRouteDecision
import com.salahpro.app.ring.CustomAlarmStopNotificationPolicy
import com.salahpro.app.ring.CustomRingRequestBuilder
import com.salahpro.app.ring.RingCoordinator
import com.salahpro.app.ring.RingFlags
import com.salahpro.app.ring.RingRequest
import org.json.JSONArray
import org.json.JSONObject

class AthanAlarmReceiver : BroadcastReceiver() {

    companion object {
        const val TAG = "AthanAlarmReceiver"
        const val ACTION_ATHAN_ALARM = "com.salahpro.app.ACTION_ATHAN_ALARM"
        const val ACTION_STOP_CUSTOM_ALARM = "com.salahpro.app.ACTION_STOP_CUSTOM_ALARM"
        const val EXTRA_PRAYER_NAME = "extra_prayer_name"
        const val EXTRA_IS_FAJR = "extra_is_fajr"
        const val EXTRA_PRAYER_KEY = "extra_prayer_key"
        const val EXTRA_PRAYER_TIME = "extra_prayer_time"
        const val EXTRA_ALARM_TYPE = "extra_alarm_type"
        const val EXTRA_DURATION_MINUTES = "extra_duration_minutes"
        const val EXTRA_KHUSHU_MODE = "extra_khushu_mode"
        const val EXTRA_NOTIF_ID = "extra_notif_id"

        const val PREALERT_CHANNEL_ID = "athan_prealert_channel_v3"
        const val POSTALERT_CHANNEL_ID = "athan_postalert_channel_v3"
        const val KHUSHU_CHANNEL_ID = "athan_khushu_channel"
        const val CUSTOM_ALARM_CHANNEL_ID = "athan_custom_alarm_channel_v3"
        const val CUSTOM_ALARM_SILENT_CHANNEL_ID = "athan_custom_silent_channel_v3"

        fun logFireEvent(
            context: Context,
            prayerName: String,
            prayerKey: String,
            alarmType: String,
            decision: String,
            reason: String
        ) {
            try {
                val prefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
                val rawJson = prefs.getString("athan_fire_events", "[]") ?: "[]"
                val existingArray = JSONArray(rawJson)
                val newEvent = JSONObject().apply {
                    put("timestampMs", System.currentTimeMillis())
                    put("prayerName", prayerName)
                    put("prayerKey", prayerKey)
                    put("alarmType", alarmType)
                    put("decision", decision)
                    put("reason", reason)
                }
                val updatedArray = JSONArray()
                updatedArray.put(newEvent)
                val maxEvents = 25
                for (i in 0 until Math.min(existingArray.length(), maxEvents - 1)) {
                    updatedArray.put(existingArray.getJSONObject(i))
                }
                prefs.edit().putString("athan_fire_events", updatedArray.toString()).apply()
            } catch (e: Exception) {
                Log.e(TAG, "Failed to log athan fire event", e)
            }
        }

        fun getRawName(soundType: String): String = CustomRingRequestBuilder.getRawName(soundType)

        fun getSoundResId(context: Context, soundType: String): Int {
            val rawName = getRawName(soundType)
            val resId = context.resources.getIdentifier(rawName, "raw", context.packageName)
            return if (resId != 0) resId else com.salahpro.app.R.raw.reminder
        }

        fun getSoundDurationMs(context: Context, soundType: String): Long? {
            val clean = soundType.lowercase().trim()
            if (clean == "silent" || clean == "vibrate") return 0L
            return try {
                val rawName = getRawName(soundType)
                val resId = context.resources.getIdentifier(rawName, "raw", context.packageName)
                if (resId == 0) return null
                val afd = context.resources.openRawResourceFd(resId) ?: return null
                val retriever = MediaMetadataRetriever()
                try {
                    retriever.setDataSource(afd.fileDescriptor, afd.startOffset, afd.length)
                    val durationStr = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)
                    durationStr?.toLongOrNull()
                } finally {
                    try { retriever.release() } catch (_: Exception) {}
                    try { afd.close() } catch (_: Exception) {}
                }
            } catch (e: Exception) {
                Log.w(TAG, "Failed to measure raw audio duration for $soundType", e)
                null
            }
        }

        fun showKhushuActivatedNotification(context: Context, prayerName: String, durationMinutes: Int, prayerKey: String) {
            val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager ?: return

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val channel = NotificationChannel(
                    KHUSHU_CHANNEL_ID,
                    "وضع الخشوع التلقائي",
                    NotificationManager.IMPORTANCE_DEFAULT
                ).apply {
                    description = "إشعارات تفعيل وإلغاء كتم الأصوات أثناء إقامة الصلاة"
                    setShowBadge(true)
                }
                notificationManager.createNotificationChannel(channel)
            }

            val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
            val pIntent = if (launchIntent != null) {
                val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                } else {
                    PendingIntent.FLAG_UPDATE_CURRENT
                }
                PendingIntent.getActivity(context, (System.currentTimeMillis() % 10000).toInt(), launchIntent, flags)
            } else null

            val title = "تم تفعيل وضع الخشوع — صلاة $prayerName 🕌"
            val body = "تم كتم أصوات وإشعارات الجهاز لمدة $durationMinutes دقيقة لأداء الصلاة بسكينة."

            val restoreIntent = Intent(context, KhushuRestoreReceiver::class.java).apply {
                action = KhushuRestoreReceiver.ACTION_RESTORE_KHUSHU
            }
            val restorePendingIntent = PendingIntent.getBroadcast(
                context,
                KhushuRestoreReceiver.KHUSHU_RESTORE_REQUEST_CODE,
                restoreIntent,
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                } else {
                    PendingIntent.FLAG_UPDATE_CURRENT
                }
            )

            val notifBuilder = NotificationCompat.Builder(context, KHUSHU_CHANNEL_ID)
                .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(NotificationCompat.BigTextStyle().bigText(body))
                .setPriority(NotificationCompat.PRIORITY_DEFAULT)
                .setCategory(NotificationCompat.CATEGORY_STATUS)
                .setAutoCancel(true)
                .addAction(android.R.drawable.ic_menu_close_clear_cancel, "إلغاء الكتم واستعادة الصوت", restorePendingIntent)

            if (pIntent != null) {
                notifBuilder.setContentIntent(pIntent)
            }

            val notifId = KhushuRestoreReceiver.KHUSHU_NOTIFICATION_ID
            notificationManager.notify(notifId, notifBuilder.build())
            Log.d(TAG, "Khushu notification displayed for $prayerName (id=$notifId)")
        }

        fun showCustomAlarmNotification(
            context: Context,
            alarmTitle: String,
            alarmKey: String,
            soundType: String,
            notifyMode: String,
            isKhushuActive: Boolean = false,
            ringCoordinatorEnabled: Boolean = false,
            khushuOrigin: String? = null,
            forceSilentForCoordinator: Boolean = false,
            forceLegacySound: Boolean = false,
            routedToCoordinator: Boolean = false
        ): Boolean {
            val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager ?: return false

            val policy = AlertDuringKhushuPolicy.evaluate(
                AlertDuringKhushuPolicy.AlertPolicyInput(
                    alarmType = "custom",
                    soundType = soundType,
                    notifyMode = notifyMode,
                    isKhushuActive = isKhushuActive,
                    ringCoordinatorEnabled = ringCoordinatorEnabled,
                    khushuOrigin = khushuOrigin
                )
            )

            val isSilent = (forceSilentForCoordinator && !forceLegacySound) || policy.effectiveIsSilent
            val soundUriRequired = !isSilent
            val rawName = CustomRingRequestBuilder.getRawName(soundType)
            val soundUri = if (soundUriRequired) Uri.parse("android.resource://${context.packageName}/raw/$rawName") else null
            val cleanSound = soundType.lowercase().trim().replace("-", "_")
            val channelId = if (isSilent) AlertDuringKhushuPolicy.CUSTOM_ALARM_SILENT_CHANNEL_ID else policy.channelId

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                try {
                    notificationManager.deleteNotificationChannel("athan_custom_alarm_channel_v2")
                    notificationManager.deleteNotificationChannel("athan_custom_alarm_channel_v2_$cleanSound")
                    notificationManager.deleteNotificationChannel("athan_custom_silent_channel_v2")
                } catch (_: Exception) {}
                val audioAttributes = AudioAttributes.Builder()
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .build()

                val channel = NotificationChannel(
                    channelId,
                    if (isSilent) "تنبيهات المنبهات المخصصة (صامت)" else "تنبيهات المنبهات المخصصة ($cleanSound)",
                    NotificationManager.IMPORTANCE_HIGH
                ).apply {
                    description = "إشعارات ومنبهات العبادات المخصصة مثل قيام الليل والسنن"
                    enableVibration(true)
                    vibrationPattern = longArrayOf(0, 500, 300, 500)
                    if (soundUri != null) {
                        setSound(soundUri, audioAttributes)
                    } else {
                        setSound(null, null)
                    }
                    setShowBadge(true)
                }
                notificationManager.createNotificationChannel(channel)
            }

            val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
            val pIntent = if (launchIntent != null) {
                val lowerKey = alarmKey.lowercase()
                val targetTab = when {
                    lowerKey.contains("sys_adhkar_") ||
                        lowerKey.contains("sys_sleep_") ||
                        lowerKey.contains("alarm_morning_adhkar") ||
                        lowerKey.contains("alarm_evening_adhkar") -> "adhkar"
                    lowerKey.contains("sys_friday_kahf") ||
                        lowerKey.contains("sys_reading_") ||
                        lowerKey.contains("sys_listening_") -> "quran"
                    else -> null
                }
                if (targetTab != null) {
                    launchIntent.putExtra("hemmaty_target_tab", targetTab)
                    launchIntent.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)
                }
                val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                } else {
                    PendingIntent.FLAG_UPDATE_CURRENT
                }
                val reqCode = ((alarmKey.hashCode() and 0x7FFFFFFF) % 10000) + 8000
                PendingIntent.getActivity(context, reqCode, launchIntent, flags)
            } else null

            val notifBuilder = NotificationCompat.Builder(context, channelId)
                .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
                .setContentTitle("⏰ $alarmTitle")
                .setContentText("تذكير منبه العبادة: $alarmTitle")
                .setStyle(NotificationCompat.BigTextStyle().bigText("حان الآن موعد: $alarmTitle"))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setCategory(NotificationCompat.CATEGORY_ALARM)
                .setAutoCancel(true)

            if (soundUri != null) {
                notifBuilder.setSound(soundUri)
            }
            notifBuilder.setVibrate(longArrayOf(0, 500, 300, 500))

            if (pIntent != null) {
                notifBuilder.setContentIntent(pIntent)
            }

            val notifId = CustomAlarmStopNotificationPolicy.computeNotificationId(alarmKey)

            if (CustomAlarmStopNotificationPolicy.shouldAttachStopAction(
                    ringCoordinatorEnabled = ringCoordinatorEnabled,
                    routedToCoordinator = routedToCoordinator,
                    forceLegacySound = forceLegacySound,
                    soundType = soundType,
                    notifyMode = notifyMode
                )
            ) {
                val stopIntent = Intent(context, AthanAlarmReceiver::class.java).apply {
                    action = ACTION_STOP_CUSTOM_ALARM
                    putExtra(EXTRA_PRAYER_KEY, alarmKey)
                    putExtra(EXTRA_NOTIF_ID, notifId)
                }
                val stopFlags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                } else {
                    PendingIntent.FLAG_UPDATE_CURRENT
                }
                val stopReqCode = CustomAlarmStopNotificationPolicy.computeStopActionRequestCode(alarmKey)
                val stopPendingIntent = PendingIntent.getBroadcast(context, stopReqCode, stopIntent, stopFlags)
                notifBuilder.addAction(
                    android.R.drawable.ic_menu_close_clear_cancel,
                    "إيقاف",
                    stopPendingIntent
                )
            }

            return try {
                if (forceLegacySound && !isSilent) {
                    try {
                        notificationManager.cancel(notifId)
                    } catch (_: Exception) {}
                }
                notificationManager.notify(notifId, notifBuilder.build())
                Log.d(TAG, "Custom alarm notification displayed for $alarmTitle (id=$notifId)")
                true
            } catch (e: Exception) {
                Log.e(TAG, "Failed to display custom alarm notification for $alarmTitle", e)
                false
            }
        }
    }

    override fun onReceive(context: Context, intent: Intent) {
        Log.d(TAG, "Received alarm trigger: ${intent.action}")

        if (intent.action == ACTION_STOP_CUSTOM_ALARM) {
            handleStopCustomAlarmAction(context, intent)
            return
        }

        try {
            com.salahpro.app.widget.WidgetRenderHelper.updateAllHemmatyWidgets(context)
        } catch (_: Exception) {}

        val prayerName = intent.getStringExtra(EXTRA_PRAYER_NAME) ?: "الصلاة"
        val isFajr = intent.getBooleanExtra(EXTRA_IS_FAJR, false)
        val prayerKey = intent.getStringExtra(EXTRA_PRAYER_KEY) ?: ""
        val alarmType = intent.getStringExtra(EXTRA_ALARM_TYPE) ?: if (prayerKey.startsWith("custom_")) "custom" else if (prayerKey.contains("prealert")) "prealert" else if (prayerKey.contains("postalert") || prayerKey.contains("worship")) "postalert" else if (prayerKey.contains("khushu")) "khushu" else "athan"
        val requestCode = intent.getIntExtra("requestCode", -1)
        val soundType = intent.getStringExtra("soundType") ?: "reminder"
        val notifyMode = intent.getStringExtra("notifyMode") ?: "both"
        val autoKhushu = intent.getBooleanExtra("autoKhushu", false)

        val audioManager = context.getSystemService(Context.AUDIO_SERVICE) as? AudioManager
        val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
        var currentRingerMode = -1

        var volAlarm = -1
        var maxAlarm = -1
        var volNotif = -1
        var maxNotif = -1
        var volRing = -1
        var maxRing = -1

        var interruptionFilter = -1
        var expectedNotifId = -1
        var hasDuplicateActive = false
        var activeTotal = -1

        var targetChannelId = "unknown"
        var chanImportance = -1
        var chanSoundUri = "unknown"
        var canBypassDnd = false
        var chanExists = false

        var earlyIsKhushuActiveForLog = false
        var earlyKhushuOriginForLog = "none"
        var earlyPersistedOriginForLog = "none"

        try {
            currentRingerMode = audioManager?.ringerMode ?: -1
            volAlarm = audioManager?.getStreamVolume(AudioManager.STREAM_ALARM) ?: -1
            maxAlarm = audioManager?.getStreamMaxVolume(AudioManager.STREAM_ALARM) ?: -1
            volNotif = audioManager?.getStreamVolume(AudioManager.STREAM_NOTIFICATION) ?: -1
            maxNotif = audioManager?.getStreamMaxVolume(AudioManager.STREAM_NOTIFICATION) ?: -1
            volRing = audioManager?.getStreamVolume(AudioManager.STREAM_RING) ?: -1
            maxRing = audioManager?.getStreamMaxVolume(AudioManager.STREAM_RING) ?: -1

            expectedNotifId = (prayerKey.hashCode() and 0x7FFFFFFF) % 10000 + 7000

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && notificationManager != null) {
                interruptionFilter = notificationManager.currentInterruptionFilter
                try {
                    val activeNotifs = notificationManager.activeNotifications ?: emptyArray()
                    hasDuplicateActive = activeNotifs.any { it.id == expectedNotifId }
                    activeTotal = activeNotifs.size
                } catch (ne: Throwable) {
                    Log.w(TAG, "Failed reading activeNotifications", ne)
                }
            }

            val earlyPersistedOrigin = KhushuRestoreReceiver.getPersistedKhushuOrigin(context)
            val isKhushuActiveEarly = KhushuRestoreReceiver.isKhushuActive(context)
            val earlyRingCoordinatorEnabled = RingFlags.isCoordinatorEnabled(context)
            val earlyKhushuOrigin = if (isKhushuActiveEarly) KhushuRestoreReceiver.getActiveKhushuOrigin(context) else null
            earlyIsKhushuActiveForLog = isKhushuActiveEarly
            earlyKhushuOriginForLog = earlyKhushuOrigin ?: "none"
            earlyPersistedOriginForLog = earlyPersistedOrigin ?: "none"
            val earlyPolicy = AlertDuringKhushuPolicy.evaluate(
                AlertDuringKhushuPolicy.AlertPolicyInput(
                    alarmType = if (prayerKey.startsWith("custom_")) "custom" else alarmType,
                    soundType = soundType,
                    notifyMode = notifyMode,
                    isKhushuActive = isKhushuActiveEarly,
                    autoKhushu = autoKhushu,
                    ringerMode = currentRingerMode,
                    ringCoordinatorEnabled = earlyRingCoordinatorEnabled,
                    khushuOrigin = earlyKhushuOrigin
                )
            )
            targetChannelId = earlyPolicy.channelId

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && notificationManager != null) {
                val ch = notificationManager.getNotificationChannel(targetChannelId)
                if (ch != null) {
                    chanExists = true
                    chanImportance = ch.importance
                    chanSoundUri = ch.sound?.toString() ?: "silent"
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                        canBypassDnd = ch.canBypassDnd()
                    }
                } else {
                    chanExists = false
                    chanSoundUri = "not_created"
                }
            }
        } catch (te: Throwable) {
            Log.w(TAG, "Failed gathering telemetry snapshot", te)
        }

        try {
            AthanAlarmPlugin.logNativeEvent(
                context,
                "fire_received",
                "prayerKey=$prayerKey, alarmType=$alarmType, requestCode=$requestCode, soundType=$soundType, notifyMode=$notifyMode, autoKhushu=$autoKhushu, " +
                    "isKhushuActive=$earlyIsKhushuActiveForLog, khushuOrigin=$earlyKhushuOriginForLog, persistedOrigin=$earlyPersistedOriginForLog, " +
                    "volAlarm=$volAlarm/$maxAlarm, volNotif=$volNotif/$maxNotif, volRing=$volRing/$maxRing, ringerMode=$currentRingerMode, " +
                    "filter=$interruptionFilter, notifId=$expectedNotifId, dupActive=$hasDuplicateActive, activeTotal=$activeTotal, " +
                    "chanId=$targetChannelId, chanExists=$chanExists, chanImp=$chanImportance, chanSound=$chanSoundUri, bypassDnd=$canBypassDnd"
            )
        } catch (e: Exception) {
            Log.w(TAG, "Failed logging fire_received", e)
        }
        try {
            AthanAlarmPlugin.logRingDiagEvent(
                context = context,
                source = "NATIVE",
                alarmType = alarmType,
                alarmId = prayerKey,
                stage = "receiver_on_receive",
                details = "requestCode=$requestCode, soundType=$soundType, notifyMode=$notifyMode, channelId=$targetChannelId"
            )
        } catch (_: Exception) {}

        if (alarmType == "custom" || prayerKey.startsWith("custom_")) {
            val soundType = intent.getStringExtra("soundType") ?: "reminder"
            val notifyMode = intent.getStringExtra("notifyMode") ?: "both"
            val autoKhushu = intent.getBooleanExtra("autoKhushu", false)
            val durationMinutes = intent.getIntExtra(EXTRA_DURATION_MINUTES, 15)
            val khushuMode = intent.getStringExtra(EXTRA_KHUSHU_MODE) ?: "silent"

            val isKhushuActive = KhushuRestoreReceiver.isKhushuActive(context)
            val hasPendingDeferredA = KhushuRestoreReceiver.hasPendingDeferredKhushu(context)
            val durationMs = getSoundDurationMs(context, soundType)

            val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager
            val canScheduleExact = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                alarmManager?.canScheduleExactAlarms() ?: false
            } else true

            val decisionInput = CustomAlarmKhushuDecision.DecisionInput(
                autoKhushu = autoKhushu,
                soundType = soundType,
                notifyMode = notifyMode,
                measuredDurationMs = durationMs,
                isKhushuAlreadyActive = isKhushuActive,
                alarmManagerExactAllowed = canScheduleExact
            )

            // Overlap resolution with pending deferred Alarm A if present
            val overlapResolution = CustomAlarmKhushuDecision.resolveOverlap(
                hasPendingDeferredA = hasPendingDeferredA,
                incomingAlarmB = decisionInput
            )

            var cancelledPendingA = false
            when (overlapResolution) {
                CustomAlarmKhushuDecision.OverlapResolution.MAINTAIN_PENDING_A -> {
                    // Maintain pending deferred alarm A
                }
                CustomAlarmKhushuDecision.OverlapResolution.PREEMPT_IMMEDIATE_B -> {
                    KhushuRestoreReceiver.cancelDeferredKhushu(context)
                    cancelledPendingA = true
                }
                CustomAlarmKhushuDecision.OverlapResolution.RESCHEDULE_FOR_B -> {
                    KhushuRestoreReceiver.cancelDeferredKhushu(context)
                    cancelledPendingA = true
                }
                CustomAlarmKhushuDecision.OverlapResolution.PROCEED_NORMAL -> {
                    // Normal single alarm flow
                }
            }

            // Pure decision logic evaluation
            val decisionResult = CustomAlarmKhushuDecision.evaluate(decisionInput)

            // Post notification for Custom Alarm
            try {
                AthanAlarmPlugin.logNativeEvent(
                    context,
                    "AUDIO_START_REQUESTED",
                    "prayerKey=$prayerKey, soundType=$soundType, notifyMode=$notifyMode, overlap=${overlapResolution.name}, cancelledPendingA=$cancelledPendingA, khushuDecision=${decisionResult.reason}"
                )
            } catch (e: Exception) {
                Log.w(TAG, "Failed logging AUDIO_START_REQUESTED", e)
            }

            val ringCoordinatorEnabled = RingFlags.isCoordinatorEnabled(context)
            val persistedKhushuOrigin = KhushuRestoreReceiver.getPersistedKhushuOrigin(context)
            val khushuOrigin = if (isKhushuActive) KhushuRestoreReceiver.getActiveKhushuOrigin(context) else null
            val listOrder = intent.getIntExtra(AthanAlarmPlugin.EXTRA_LIST_ORDER, 0)
            val scheduledTimeMs = intent.getLongExtra(EXTRA_PRAYER_TIME, 0L)

            val customPolicy = AlertDuringKhushuPolicy.evaluate(
                AlertDuringKhushuPolicy.AlertPolicyInput(
                    alarmType = "custom",
                    soundType = soundType,
                    notifyMode = notifyMode,
                    isKhushuActive = isKhushuActive,
                    autoKhushu = autoKhushu,
                    ringerMode = currentRingerMode,
                    ringCoordinatorEnabled = ringCoordinatorEnabled,
                    khushuOrigin = khushuOrigin
                )
            )

            val shouldRouteAudioToCoordinator = ringCoordinatorEnabled && !customPolicy.effectiveIsSilent
            var enqueueSucceeded = false
            var fallbackClaimed = false
            if (shouldRouteAudioToCoordinator) {
                var builtRequest: RingRequest? = null
                try {
                    builtRequest = CustomRingRequestBuilder.buildCustomRingRequest(
                        prayerKey = prayerKey,
                        prayerName = prayerName,
                        scheduledTimeMs = scheduledTimeMs,
                        soundType = soundType,
                        notifyMode = notifyMode,
                        listOrder = listOrder,
                        isFajr = isFajr
                    )
                    RingCoordinator.enqueue(context, builtRequest)
                    enqueueSucceeded = true
                } catch (enqueueEx: Throwable) {
                    enqueueSucceeded = false
                    val req = builtRequest
                    fallbackClaimed = if (req != null) RingCoordinator.tryClaimCustomEnqueueFallback(req) else true
                    Log.e(TAG, "Custom RingCoordinator enqueue failed (fallbackClaimed=$fallbackClaimed); falling back to legacy notification", enqueueEx)
                    try {
                        AthanAlarmPlugin.logRingDiagEvent(
                            context = context,
                            source = "NATIVE",
                            alarmType = "custom",
                            alarmId = prayerKey,
                            stage = "ring_enqueue_fallback",
                            details = "claimed=$fallbackClaimed, error=${enqueueEx.javaClass.simpleName}:${enqueueEx.message ?: "unknown"}"
                        )
                    } catch (_: Exception) {}
                }
            }

            val postSilentForCoordinator = enqueueSucceeded
            val forceLegacySoundOnEnqueueError = shouldRouteAudioToCoordinator && !enqueueSucceeded && fallbackClaimed
            val effectiveSilentNotification = (postSilentForCoordinator && !forceLegacySoundOnEnqueueError) || customPolicy.effectiveIsSilent
            val channelId = if (effectiveSilentNotification) AlertDuringKhushuPolicy.CUSTOM_ALARM_SILENT_CHANNEL_ID else customPolicy.channelId

            try {
                AthanAlarmPlugin.logRingDiagEvent(
                    context = context,
                    source = "NATIVE",
                    alarmType = "custom",
                    alarmId = prayerKey,
                    stage = "custom_notif_post",
                    details = "soundType=$soundType, notifyMode=$notifyMode, channelId=$channelId, isKhushuActive=$isKhushuActive, khushuOrigin=${khushuOrigin ?: "none"}, persistedOrigin=${persistedKhushuOrigin ?: "none"}, policyReason=${customPolicy.reason}, silent=$effectiveSilentNotification, coordinator=$enqueueSucceeded, flag=$ringCoordinatorEnabled"
                )
            } catch (_: Exception) {}

            val notifPosted = showCustomAlarmNotification(
                context = context,
                alarmTitle = prayerName,
                alarmKey = prayerKey,
                soundType = soundType,
                notifyMode = notifyMode,
                isKhushuActive = isKhushuActive,
                ringCoordinatorEnabled = ringCoordinatorEnabled,
                khushuOrigin = khushuOrigin,
                forceSilentForCoordinator = postSilentForCoordinator || (shouldRouteAudioToCoordinator && !enqueueSucceeded && !fallbackClaimed),
                forceLegacySound = forceLegacySoundOnEnqueueError,
                routedToCoordinator = enqueueSucceeded
            )
            if (customPolicy.shouldTriggerDirectVibrate) {
                vibrateDirectlyForKhushu(context)
            }
            if (notifPosted) {
                try {
                    AthanAlarmPlugin.logNativeEvent(
                        context,
                        "NOTIFICATION_POSTED",
                        "prayerKey=$prayerKey, soundType=$soundType, channelId=$channelId"
                    )
                } catch (e: Exception) {
                    Log.w(TAG, "Failed logging NOTIFICATION_POSTED", e)
                }
            } else {
                try {
                    AthanAlarmPlugin.logNativeEvent(
                        context,
                        "AUDIO_ERROR",
                        "prayerKey=$prayerKey, soundType=$soundType, error=notify_failed"
                    )
                } catch (e: Exception) {
                    Log.w(TAG, "Failed logging AUDIO_ERROR", e)
                }

                // If notification posting failed and autoKhushu was requested, activate immediately as safe fallback
                if (autoKhushu && !isKhushuActive) {
                    val activatedAtMs = System.currentTimeMillis()
                    val result = KhushuRestoreReceiver.activateKhushuDirectly(context, khushuMode, durationMinutes, sourceKey = prayerKey, origin = "native_fallback_notify_failed")
                    if (result == KhushuActivationResult.ACTIVATED) {
                        showKhushuActivatedNotification(context, prayerName, durationMinutes, prayerKey)
                        try {
                            AthanAlarmPlugin.logNativeEvent(
                                context,
                                "KHUSHU_ACTIVATED",
                                "prayerKey=$prayerKey, mode=$khushuMode, durationMinutes=$durationMinutes, activatedAtMs=$activatedAtMs, reason=fallback_immediate_notify_failed"
                            )
                        } catch (e: Exception) {
                            Log.w(TAG, "Failed logging KHUSHU_ACTIVATED", e)
                        }
                    } else if (result != KhushuActivationResult.ALREADY_ACTIVE) {
                        try {
                            AthanAlarmPlugin.logNativeEvent(
                                context,
                                "KHUSHU_ACTIVATION_FAILED",
                                "prayerKey=$prayerKey, reason=fallback_immediate_notify_failed, result=$result"
                            )
                        } catch (_: Exception) {}
                    }
                }
                logFireEvent(context, prayerName, prayerKey, "custom", "failed", "custom_alarm_notification_failed (sound: $soundType)")
                return
            }

            // Execute decision on Khushu activation / deferral
            if (!decisionResult.shouldScheduleKhushu) {
                Log.d(TAG, "No khushu scheduled for $prayerKey: ${decisionResult.reason}")
            } else if (decisionResult.isImmediate) {
                // Immediate activation (silent, vibrate, or notification-only mode)
                val activatedAtMs = System.currentTimeMillis()
                val result = KhushuRestoreReceiver.activateKhushuDirectly(context, khushuMode, durationMinutes, sourceKey = prayerKey, origin = "native_immediate_custom_alarm")
                if (result == KhushuActivationResult.ACTIVATED) {
                    showKhushuActivatedNotification(context, prayerName, durationMinutes, prayerKey)
                    try {
                        AthanAlarmPlugin.logNativeEvent(
                            context,
                            "KHUSHU_ACTIVATED",
                            "prayerKey=$prayerKey, mode=$khushuMode, durationMinutes=$durationMinutes, activatedAtMs=$activatedAtMs, immediate=true, reason=${decisionResult.reason}"
                        )
                    } catch (e: Exception) {
                        Log.w(TAG, "Failed logging KHUSHU_ACTIVATED", e)
                    }
                } else if (result != KhushuActivationResult.ALREADY_ACTIVE) {
                    try {
                        AthanAlarmPlugin.logNativeEvent(
                            context,
                            "KHUSHU_ACTIVATION_FAILED",
                            "prayerKey=$prayerKey, reason=immediate_custom_alarm, result=$result"
                        )
                    } catch (_: Exception) {}
                }
            } else {
                // Deferred activation: schedule AlarmManager intent after estimated audio delay
                val scheduledAtMs = System.currentTimeMillis()
                val fireAtMs = scheduledAtMs + decisionResult.delayMs
                val soundDurationMs = durationMs ?: 0L
                val marginMs = CustomAlarmKhushuDecision.AUDIO_BUFFER_MARGIN_MS

                if (decisionResult.logEvent == "AUDIO_ERROR") {
                    try {
                        AthanAlarmPlugin.logNativeEvent(
                            context,
                            "AUDIO_ERROR",
                            "prayerKey=$prayerKey, soundType=$soundType, error=duration_unavailable_fallback_${decisionResult.delayMs}ms"
                        )
                    } catch (e: Exception) {
                        Log.w(TAG, "Failed logging AUDIO_ERROR", e)
                    }
                    try {
                        AthanAlarmPlugin.logNativeEvent(
                            context,
                            "KHUSHU_DEFERRED",
                            "prayerKey=$prayerKey, delayMs=${decisionResult.delayMs}, soundDurationMs=$soundDurationMs, marginMs=$marginMs, scheduledAtMs=$scheduledAtMs, fireAtMs=$fireAtMs, estimated=true, reason=${decisionResult.reason}"
                        )
                    } catch (e: Exception) {
                        Log.w(TAG, "Failed logging KHUSHU_DEFERRED", e)
                    }
                } else {
                    try {
                        AthanAlarmPlugin.logNativeEvent(
                            context,
                            "KHUSHU_DEFERRED",
                            "prayerKey=$prayerKey, delayMs=${decisionResult.delayMs}, soundDurationMs=$soundDurationMs, marginMs=$marginMs, scheduledAtMs=$scheduledAtMs, fireAtMs=$fireAtMs, estimated=${decisionResult.isEstimated}, reason=${decisionResult.reason}"
                        )
                    } catch (e: Exception) {
                        Log.w(TAG, "Failed logging KHUSHU_DEFERRED", e)
                    }
                }

                val scheduled = KhushuRestoreReceiver.scheduleDeferredKhushu(
                    context = context,
                    delayMs = decisionResult.delayMs,
                    mode = khushuMode,
                    durationMinutes = durationMinutes,
                    prayerName = prayerName,
                    prayerKey = prayerKey,
                    isEstimated = decisionResult.isEstimated
                )

                if (!scheduled) {
                    // Fallback to immediate activation if scheduling threw an exception or returned null
                    try {
                        AthanAlarmPlugin.logNativeEvent(
                            context,
                            "AUDIO_ERROR",
                            "prayerKey=$prayerKey, error=deferred_scheduling_failed"
                        )
                    } catch (e: Exception) {
                        Log.w(TAG, "Failed logging AUDIO_ERROR", e)
                    }

                    val activatedAtMs = System.currentTimeMillis()
                    val result = KhushuRestoreReceiver.activateKhushuDirectly(context, khushuMode, durationMinutes, sourceKey = prayerKey, origin = "native_fallback_scheduling_failed")
                    if (result == KhushuActivationResult.ACTIVATED) {
                        showKhushuActivatedNotification(context, prayerName, durationMinutes, prayerKey)
                        try {
                            AthanAlarmPlugin.logNativeEvent(
                                context,
                                "KHUSHU_ACTIVATED",
                                "prayerKey=$prayerKey, mode=$khushuMode, durationMinutes=$durationMinutes, activatedAtMs=$activatedAtMs, reason=fallback_immediate"
                            )
                        } catch (e: Exception) {
                            Log.w(TAG, "Failed logging KHUSHU_ACTIVATED fallback", e)
                        }
                    } else if (result != KhushuActivationResult.ALREADY_ACTIVE) {
                        try {
                            AthanAlarmPlugin.logNativeEvent(
                                context,
                                "KHUSHU_ACTIVATION_FAILED",
                                "prayerKey=$prayerKey, reason=fallback_scheduling_failed, result=$result"
                            )
                        } catch (_: Exception) {}
                    }
                }
            }

            val customVibDesc = if (customPolicy.shouldTriggerDirectVibrate) ", vibration: direct (khushu + ringer silent)" else ""
            val customSoundDesc = if (customPolicy.reason == "muted_for_khushu") "sound muted for khushu$customVibDesc" else "sound: $soundType"
            logFireEvent(context, prayerName, prayerKey, "custom", "played", "custom_alarm_notification ($customSoundDesc)")
            return
        }

        if (alarmType == "prealert" || prayerKey.contains("prealert")) {
            val soundType = intent.getStringExtra("soundType") ?: "reminder"
            val notifyMode = intent.getStringExtra("notifyMode") ?: "both"
            try {
                AthanAlarmPlugin.logRingDiagEvent(
                    context = context,
                    source = "NATIVE",
                    alarmType = "prealert",
                    alarmId = prayerKey,
                    stage = "prealert_notif_post",
                    details = "soundType=$soundType, notifyMode=$notifyMode"
                )
            } catch (_: Exception) {}
            showPreAlertNotification(context, prayerName, prayerKey, soundType, notifyMode)
            logFireEvent(context, prayerName, prayerKey, "prealert", "played", "prealert_notification (sound: $soundType)")
            return
        }

        if (alarmType == "postalert" || prayerKey.contains("postalert") || prayerKey.contains("worship")) {
            val soundType = intent.getStringExtra("soundType") ?: "reminder"
            val notifyMode = intent.getStringExtra("notifyMode") ?: "both"
            val isKhushuActive = KhushuRestoreReceiver.isKhushuActive(context)
            val postPolicy = AlertDuringKhushuPolicy.evaluate(
                AlertDuringKhushuPolicy.AlertPolicyInput(
                    alarmType = "postalert",
                    soundType = soundType,
                    notifyMode = notifyMode,
                    isKhushuActive = isKhushuActive,
                    ringerMode = currentRingerMode
                )
            )
            try {
                AthanAlarmPlugin.logRingDiagEvent(
                    context = context,
                    source = "NATIVE",
                    alarmType = "postalert",
                    alarmId = prayerKey,
                    stage = "postalert_notif_post",
                    details = "soundType=$soundType, notifyMode=$notifyMode, isKhushuActive=$isKhushuActive, channelId=${postPolicy.channelId}"
                )
            } catch (_: Exception) {}
            showPostAlertNotification(context, prayerName, prayerKey, soundType, notifyMode, isKhushuActive)
            if (postPolicy.shouldTriggerDirectVibrate) {
                vibrateDirectlyForKhushu(context)
            }
            val postVibDesc = if (postPolicy.shouldTriggerDirectVibrate) ", vibration: direct (khushu + ringer silent)" else ""
            val postSoundDesc = if (postPolicy.reason == "muted_for_khushu") "sound muted for khushu$postVibDesc" else "sound: $soundType"
            logFireEvent(context, prayerName, prayerKey, "postalert", "played", "postalert_notification ($postSoundDesc)")
            return
        }

        if (alarmType == "khushu" || prayerKey.contains("khushu")) {
            val durationMinutes = intent.getIntExtra(EXTRA_DURATION_MINUTES, 15)
            val khushuMode = intent.getStringExtra(EXTRA_KHUSHU_MODE) ?: "silent"
            val result = KhushuRestoreReceiver.activateKhushuDirectly(context, khushuMode, durationMinutes, sourceKey = prayerKey, origin = "native_alarm_action")
            if (result == KhushuActivationResult.ACTIVATED) {
                showKhushuActivatedNotification(context, prayerName, durationMinutes, prayerKey)
                logFireEvent(context, prayerName, prayerKey, "khushu", "played", "khushu_activated (mode: $khushuMode, duration: ${durationMinutes}m)")
            } else if (result == KhushuActivationResult.ALREADY_ACTIVE) {
                logFireEvent(context, prayerName, prayerKey, "khushu", "skipped", "khushu_already_active")
            } else {
                logFireEvent(context, prayerName, prayerKey, "khushu", "failed", "khushu_activation_failed (result: $result)")
            }
            return
        }

        val prefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
        val ongoingBarEnabled = prefs.getBoolean("ongoing_prayer_bar_enabled", false)
        if (ongoingBarEnabled) {
            updateOngoingPrayerNotificationAtPrayerTime(context, prayerName)
        }

        // Fire-time guard: verify that athan is enabled for this prayer
        val canonicalPrayer = prayerKey.lowercase().replaceFirstChar { it.uppercase() }
        val isAthanEnabled = prefs.getBoolean("athan_enabled_$canonicalPrayer", true)
        if (!isAthanEnabled) {
            Log.d(TAG, "Athan is disabled for prayer $canonicalPrayer ($prayerKey); skipping AthanForegroundService.")
            logFireEvent(context, prayerName, prayerKey, "athan", "skipped", "athan_disabled_in_prefs (athan_enabled_$canonicalPrayer is false)")
            return
        }

        val ringCoordinatorEnabled = RingFlags.isCoordinatorEnabled(context)
        var enqueuedTriggerId = ""
        val routeResult = AthanRouteDecision.executeAthanRoute(ringCoordinatorEnabled) {
            val scheduledTimeMs = intent.getLongExtra(EXTRA_PRAYER_TIME, 0L)
            val normalizedPrayer = AthanRingRequestBuilder.normalizePrayerKey(prayerKey, isFajr)
            val athanFileBySlot = mutableMapOf<String, String?>()
            if (normalizedPrayer.isNotEmpty()) {
                athanFileBySlot[normalizedPrayer] = prefs.getString("athan_file_$normalizedPrayer", null)
            }
            if (isFajr || normalizedPrayer == "fajr") {
                athanFileBySlot["fajr"] = prefs.getString("athan_file_fajr", null)
            }
            athanFileBySlot["general"] = prefs.getString("athan_file_general", null)

            val ringRequest = AthanRingRequestBuilder.buildAthanRingRequest(
                prayerKey = prayerKey,
                prayerName = prayerName,
                isFajr = isFajr,
                scheduledTimeMs = scheduledTimeMs,
                athanFileBySlot = athanFileBySlot
            )
            enqueuedTriggerId = ringRequest.triggerId
            RingCoordinator.enqueue(context, ringRequest)
        }

        when (routeResult.route) {
            AthanRoute.RING -> {
                logFireEvent(context, prayerName, prayerKey, "athan", "ring_enqueued", "triggerId=$enqueuedTriggerId")
                return
            }
            AthanRoute.LEGACY_FALLBACK -> {
                val err = routeResult.error
                val errDesc = "${err?.javaClass?.simpleName ?: "Exception"}: ${err?.message ?: "unknown"}"
                Log.e(TAG, "RingCoordinator enqueue failed; falling back to AthanForegroundService", err)
                logFireEvent(context, prayerName, prayerKey, "athan", "ring_enqueue_failed", errDesc)
            }
            AthanRoute.LEGACY -> {
                // Flag disabled: proceed identically to the legacy AthanForegroundService path below.
            }
        }

        // Legacy and LEGACY_FALLBACK path -> AthanForegroundService
        val serviceIntent = Intent(context, AthanForegroundService::class.java).apply {
            putExtra(EXTRA_PRAYER_NAME, prayerName)
            putExtra(EXTRA_IS_FAJR, isFajr)
            putExtra(EXTRA_PRAYER_KEY, prayerKey)
        }

        try {
            AthanAlarmPlugin.logRingDiagEvent(
                context = context,
                source = "NATIVE",
                alarmType = "athan",
                alarmId = prayerKey,
                stage = "start_foreground_service",
                details = "isFajr=$isFajr, prayerName=$prayerName"
            )
        } catch (_: Exception) {}

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                ContextCompat.startForegroundService(context, serviceIntent)
            } else {
                context.startService(serviceIntent)
            }
            logFireEvent(context, prayerName, prayerKey, "athan", "played", "foreground_service_started")
        } catch (e: Exception) {
            Log.e(TAG, "Failed to start AthanForegroundService", e)
            logFireEvent(context, prayerName, prayerKey, "athan", "skipped", "foreground_service_failed: ${e.javaClass.simpleName}: ${e.message}")
        }
    }

    private fun handleStopCustomAlarmAction(context: Context, intent: Intent) {
        val alarmKey = intent.getStringExtra(EXTRA_PRAYER_KEY)?.trim().orEmpty()
        val explicitNotifId = intent.getIntExtra(EXTRA_NOTIF_ID, -1)
        val coordinatorEnabled = RingFlags.isCoordinatorEnabled(context)
        val decision = CustomAlarmStopNotificationPolicy.decideStopIntentHandling(
            ringCoordinatorEnabled = coordinatorEnabled,
            alarmKey = alarmKey,
            explicitNotifId = explicitNotifId
        )

        if (decision.shouldCallCoordinator) {
            try {
                RingCoordinator.stopOrDropCustomAlarm(
                    context = context,
                    alarmId = decision.targetAlarmId,
                    snoozeOf = null,
                    reason = decision.diagReason
                )
            } catch (e: Exception) {
                Log.w(TAG, "Non-fatal: failed stopping custom alarm ${decision.targetAlarmId}", e)
            }
        }

        decision.dismissNotifId?.let { id ->
            try {
                val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
                notificationManager?.cancel(id)
            } catch (e: Exception) {
                Log.w(TAG, "Non-fatal: failed dismissing custom alarm notification $id", e)
            }
        }

        try {
            AthanAlarmPlugin.logRingDiagEvent(
                context = context,
                source = "NATIVE",
                alarmType = "custom",
                alarmId = alarmKey.ifEmpty { "unknown" },
                stage = "custom_notif_stop",
                details = "notifId=${decision.dismissNotifId ?: -1}, coordinatorEnabled=$coordinatorEnabled, reason=${decision.diagReason}"
            )
        } catch (_: Exception) {}
    }

    private fun vibrateDirectlyForKhushu(context: Context) {
        var vibratorAvailable = false
        try {
            val vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                val vibratorManager = context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
                vibratorManager?.defaultVibrator
            } else {
                @Suppress("DEPRECATION")
                context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
            }

            vibratorAvailable = vibrator?.hasVibrator() == true
            if (!vibratorAvailable || vibrator == null) {
                Log.d(TAG, "Device has no vibrator hardware available")
                try {
                    AthanAlarmPlugin.logNativeEvent(
                        context,
                        "VIBRATE_REQUESTED",
                        "success=false, hasVibrator=false, error=no_hardware"
                    )
                } catch (_: Exception) {}
                return
            }

            val pattern = longArrayOf(0, 300, 200, 300)
            val path = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) "vibration_effect_alarm" else "legacy_vibrate"
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val effect = VibrationEffect.createWaveform(pattern, -1)
                val attributes = AudioAttributes.Builder()
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .build()
                vibrator.vibrate(effect, attributes)
            } else {
                @Suppress("DEPRECATION")
                vibrator.vibrate(pattern, -1)
            }

            // Note: VIBRATE_REQUESTED logs that the Android vibrator API call succeeded without an uncaught exception.
            // Actual tactile/physical vibration perception must be verified by the user.
            try {
                AthanAlarmPlugin.logNativeEvent(
                    context,
                    "VIBRATE_REQUESTED",
                    "success=true, hasVibrator=true, path=$path, hasPattern=true"
                )
            } catch (logErr: Exception) {
                Log.w(TAG, "Failed logging VIBRATE_REQUESTED", logErr)
            }
            Log.d(TAG, "Direct vibration requested for Khushu under silent ringer (path=$path)")
        } catch (e: Exception) {
            Log.w(TAG, "Failed triggering direct vibration for Khushu", e)
            try {
                AthanAlarmPlugin.logNativeEvent(
                    context,
                    "VIBRATE_REQUESTED",
                    "success=false, hasVibrator=$vibratorAvailable, error=${e.javaClass.simpleName}: ${e.message}"
                )
            } catch (logErr: Exception) {
                Log.w(TAG, "Failed logging VIBRATE_REQUESTED failure", logErr)
            }
        }
    }

    private fun showPreAlertNotification(
        context: Context,
        prayerName: String,
        prayerKey: String,
        soundType: String = "reminder",
        notifyMode: String = "both"
    ) {
        val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager ?: return

        val isSilent = soundType == "silent" || notifyMode == "notification"
        val rawName = getRawName(soundType)
        val soundUri = if (!isSilent) Uri.parse("android.resource://${context.packageName}/raw/$rawName") else null
        val cleanSound = soundType.lowercase().trim().replace("-", "_")
        val channelId = if (isSilent) "athan_prealert_silent_channel_v3" else "${PREALERT_CHANNEL_ID}_$cleanSound"

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            try {
                notificationManager.deleteNotificationChannel("athan_prealert_channel_v2")
                notificationManager.deleteNotificationChannel("athan_prealert_channel_v2_$cleanSound")
                notificationManager.deleteNotificationChannel("athan_prealert_silent_channel_v2")
            } catch (_: Exception) {}
            val audioAttributes = AudioAttributes.Builder()
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .setUsage(AudioAttributes.USAGE_ALARM)
                .build()

            val channel = NotificationChannel(
                channelId,
                if (isSilent) "تنبيهات اقتراب وقت الصلاة (صامت)" else "تنبيهات اقتراب وقت الصلاة ($cleanSound)",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "تنبيهات تذكيرية بقرب دخول وقت الصلاة"
                enableVibration(true)
                vibrationPattern = longArrayOf(0, 300, 200, 300)
                if (soundUri != null) {
                    setSound(soundUri, audioAttributes)
                } else {
                    setSound(null, null)
                }
                setShowBadge(true)
            }
            notificationManager.createNotificationChannel(channel)
        }

        val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
        val pIntent = if (launchIntent != null) {
            val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            } else {
                PendingIntent.FLAG_UPDATE_CURRENT
            }
            PendingIntent.getActivity(context, (System.currentTimeMillis() % 10000).toInt(), launchIntent, flags)
        } else null

        val title = "اقتراب موعد صلاة $prayerName ⏳"
        val body = "استعد للوضوء وأداء فريضة $prayerName"

        val notifBuilder = NotificationCompat.Builder(context, channelId)
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setAutoCancel(true)

        if (soundUri != null) {
            notifBuilder.setSound(soundUri)
            notifBuilder.setVibrate(longArrayOf(0, 300, 200, 300))
        }

        if (pIntent != null) {
            notifBuilder.setContentIntent(pIntent)
        }

        val notifId = (prayerKey.hashCode() and 0x7FFFFFFF) % 10000 + 5000
        notificationManager.notify(notifId, notifBuilder.build())
        Log.d(TAG, "Pre-alert notification displayed for $prayerName (id=$notifId)")
    }

    private fun showPostAlertNotification(
        context: Context,
        prayerName: String,
        prayerKey: String,
        soundType: String = "reminder",
        notifyMode: String = "both",
        isKhushuActive: Boolean = false
    ) {
        val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager ?: return

        val policy = AlertDuringKhushuPolicy.evaluate(
            AlertDuringKhushuPolicy.AlertPolicyInput(
                alarmType = "postalert",
                soundType = soundType,
                notifyMode = notifyMode,
                isKhushuActive = isKhushuActive
            )
        )

        val isSilent = policy.effectiveIsSilent
        val rawName = getRawName(soundType)
        val soundUri = if (policy.soundUriRequired) Uri.parse("android.resource://${context.packageName}/raw/$rawName") else null
        val cleanSound = soundType.lowercase().trim().replace("-", "_")
        val channelId = policy.channelId

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            try {
                notificationManager.deleteNotificationChannel("athan_postalert_channel_v2")
                notificationManager.deleteNotificationChannel("athan_postalert_channel_v2_$cleanSound")
                notificationManager.deleteNotificationChannel("athan_postalert_silent_channel_v2")
            } catch (_: Exception) {}
            val audioAttributes = AudioAttributes.Builder()
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .setUsage(AudioAttributes.USAGE_ALARM)
                .build()

            val channel = NotificationChannel(
                channelId,
                if (isSilent) "تنبيهات بعد دخول الوقت والسنن (صامت)" else "تنبيهات بعد دخول الوقت والسنن ($cleanSound)",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "تنبيهات تذكيرية بالسنن البعدية وأذكار الصلاة"
                enableVibration(true)
                vibrationPattern = longArrayOf(0, 300, 200, 300)
                if (soundUri != null) {
                    setSound(soundUri, audioAttributes)
                } else {
                    setSound(null, null)
                }
                setShowBadge(true)
            }
            notificationManager.createNotificationChannel(channel)
        }

        val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
        val pIntent = if (launchIntent != null) {
            val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            } else {
                PendingIntent.FLAG_UPDATE_CURRENT
            }
            PendingIntent.getActivity(context, (System.currentTimeMillis() % 10000).toInt(), launchIntent, flags)
        } else null

        val title = "تذكير بسنن وأذكار صلاة $prayerName 📿"
        val body = "حافظ على السنن الرواتب وأذكار بعد الصلاة لتمام الأجر"

        val notifBuilder = NotificationCompat.Builder(context, channelId)
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setAutoCancel(true)

        if (soundUri != null) {
            notifBuilder.setSound(soundUri)
        }
        notifBuilder.setVibrate(longArrayOf(0, 300, 200, 300))

        if (pIntent != null) {
            notifBuilder.setContentIntent(pIntent)
        }

        val notifId = (prayerKey.hashCode() and 0x7FFFFFFF) % 10000 + 6000
        notificationManager.notify(notifId, notifBuilder.build())
        Log.d(TAG, "Post-alert notification displayed for $prayerName (id=$notifId)")
    }

    private fun updateOngoingPrayerNotificationAtPrayerTime(context: Context, prayerName: String) {
        val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager ?: return
        val channelId = "athan_ongoing_prayer_bar"
        val notificationId = 888801

        val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
        val pIntent = if (launchIntent != null) {
            val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            } else {
                PendingIntent.FLAG_UPDATE_CURRENT
            }
            PendingIntent.getActivity(context, 0, launchIntent, flags)
        } else null

        val notifBuilder = NotificationCompat.Builder(context, channelId)
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle("🕌 حان الآن موعد أذان صلاة $prayerName")
            .setContentText("حي على الصلاة • حي على الفلاح")
            .setStyle(NotificationCompat.BigTextStyle().bigText("حان الآن موعد أذان $prayerName • تقبل الله طاعتكم"))
            .setOngoing(true)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setOnlyAlertOnce(true)
            .setShowWhen(false)
            .setUsesChronometer(false)

        if (pIntent != null) {
            notifBuilder.setContentIntent(pIntent)
        }

        notificationManager.notify(notificationId, notifBuilder.build())
        Log.d(TAG, "Updated ongoing prayer notification at prayer time for $prayerName")
    }
}
