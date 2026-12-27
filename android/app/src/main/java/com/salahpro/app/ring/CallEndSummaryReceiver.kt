package com.salahpro.app.ring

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

/**
 * Posts ONE silent, vibrating summary notification ("أثناء المكالمة") after a call ends
 * listing every athan or alarm that fired during the call. No replay.
 *
 * Decision #6: Follow-up checks after RingPlaybackService stops use an INEXACT alarm
 * (setAndAllowWhileIdle / set) so they never compete with exact prayer alarms.
 */
class CallEndSummaryReceiver : BroadcastReceiver() {

    companion object {
        private const val TAG = "CallEndSummaryReceiver"
        const val ACTION_CHECK_CALL_ENDED = "com.salahpro.app.ring.ACTION_CHECK_CALL_ENDED"
        const val CHANNEL_ID = "ring_call_summary_channel_v1"
        const val CHANNEL_NAME = "ملخص التنبيهات أثناء المكالمة"
        const val NOTIFICATION_ID = 786025
        const val REQUEST_CODE = 998921

        fun tryFlushOrSchedule(context: Context) {
            val appCtx = context.applicationContext
            val items = CallFiredStore.getPendingItems(appCtx)
            if (items.isEmpty()) {
                cancelFollowUp(appCtx)
                return
            }

            val audioMode = readAudioMode(appCtx)
            if (CallAudioPolicy.shouldPostSummaryNow(items.size, audioMode)) {
                val body = CallAudioPolicy.formatPostCallSummaryBody(items)
                if (!body.isNullOrBlank()) {
                    postSummaryNotification(appCtx, body)
                }
                CallFiredStore.clearPendingItems(appCtx)
                cancelFollowUp(appCtx)
            } else if (CallAudioPolicy.shouldScheduleFollowUp(items.size, audioMode)) {
                scheduleInexactFollowUp(appCtx, CallAudioPolicy.POST_CALL_FOLLOWUP_INTERVAL_MS)
            }
        }

        fun scheduleInexactFollowUp(context: Context, delayMs: Long) {
            val appCtx = context.applicationContext
            val am = appCtx.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
            val flags = PendingIntent.FLAG_UPDATE_CURRENT or
                (if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0)
            val intent = Intent(appCtx, CallEndSummaryReceiver::class.java).apply {
                action = ACTION_CHECK_CALL_ENDED
            }
            val pi = PendingIntent.getBroadcast(appCtx, REQUEST_CODE, intent, flags) ?: return
            val triggerAtMs = System.currentTimeMillis() + delayMs.coerceAtLeast(10_000L)

            try {
                // Decision #6: Strictly INEXACT alarm so it does not compete with prayer alarms.
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMs, pi)
                } else {
                    am.set(AlarmManager.RTC_WAKEUP, triggerAtMs, pi)
                }
            } catch (e: Exception) {
                Log.w(TAG, "Failed scheduling inexact post-call summary check", e)
            }
        }

        fun cancelFollowUp(context: Context) {
            val appCtx = context.applicationContext
            val am = appCtx.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
            val flags = PendingIntent.FLAG_NO_CREATE or
                (if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0)
            val intent = Intent(appCtx, CallEndSummaryReceiver::class.java).apply {
                action = ACTION_CHECK_CALL_ENDED
            }
            val pi = PendingIntent.getBroadcast(appCtx, REQUEST_CODE, intent, flags)
            if (pi != null) {
                am.cancel(pi)
                pi.cancel()
            }
        }

        private fun postSummaryNotification(context: Context, body: String) {
            try {
                val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager ?: return
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    val channel = NotificationChannel(
                        CHANNEL_ID,
                        CHANNEL_NAME,
                        NotificationManager.IMPORTANCE_HIGH
                    ).apply {
                        description = "إشعار واحد بعد انتهاء المكالمة يوضح الأذان أو المنبه الذي حان وقته أثناء المكالمة"
                        setSound(null, null)
                        enableVibration(true)
                        vibrationPattern = longArrayOf(0, 300, 150, 300)
                        setShowBadge(true)
                    }
                    nm.createNotificationChannel(channel)
                }

                val openIntent = Intent(context, MainActivity::class.java).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)
                }
                val flags = PendingIntent.FLAG_UPDATE_CURRENT or
                    (if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0)
                val openPi = PendingIntent.getActivity(context, NOTIFICATION_ID, openIntent, flags)

                // Decision #5: One notification, vibration, no sound, exact title "أثناء المكالمة"
                val notification = NotificationCompat.Builder(context, CHANNEL_ID)
                    .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
                    .setContentTitle(CallAudioPolicy.POST_CALL_NOTIFICATION_TITLE)
                    .setContentText(body.replace("\n", " • "))
                    .setStyle(NotificationCompat.BigTextStyle().bigText(body))
                    .setPriority(NotificationCompat.PRIORITY_HIGH)
                    .setCategory(NotificationCompat.CATEGORY_REMINDER)
                    .setSound(null)
                    .setVibrate(longArrayOf(0, 300, 150, 300))
                    .setAutoCancel(true)
                    .setContentIntent(openPi)
                    .build()

                nm.notify(NOTIFICATION_ID, notification)
            } catch (e: Exception) {
                Log.e(TAG, "Failed posting post-call summary notification", e)
            }
        }

        private fun readAudioMode(context: Context): Int {
            return try {
                (context.getSystemService(Context.AUDIO_SERVICE) as? AudioManager)?.mode
                    ?: CallAudioPolicy.AUDIO_MODE_NORMAL
            } catch (_: Exception) {
                CallAudioPolicy.AUDIO_MODE_NORMAL
            }
        }
    }

    override fun onReceive(context: Context, intent: Intent?) {
        if (intent?.action != ACTION_CHECK_CALL_ENDED) return
        tryFlushOrSchedule(context)
    }
}
