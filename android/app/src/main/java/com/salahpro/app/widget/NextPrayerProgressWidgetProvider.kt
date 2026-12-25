package com.salahpro.app.widget

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.util.Log
import android.widget.RemoteViews
import com.salahpro.app.R

/**
 * Isolated AppWidgetProvider for the Next Prayer Full-Surface Progress Widget (4x1).
 *
 * - Dedicated request-code namespace: 7000–7009 (zero overlap with existing widgets).
 * - Efficient event-driven scheduling via inexact AlarmManager.RTC:
 *     * Fires at the next prayer transition (+1s buffer to prevent stale reads)
 *     * OR at the end of the 25%/60m count-up window
 *     * OR every ~2% of the interval (clamped to 2–10 min) so the full surface fills smoothly
 *       without any per-second background loop.
 * - Cleans up alarms on onDisabled() and per-instance appearance prefs on onDeleted().
 * - Handles boot, time, date, and timezone broadcasts so it stays accurate after restarts/travel.
 */
class NextPrayerProgressWidgetProvider : AppWidgetProvider() {

    companion object {
        private const val TAG = "NextPrayerProgressW"

        const val ACTION_NPP_REFRESH = "com.salahpro.app.widget.ACTION_NPP_REFRESH"
        const val ACTION_NPP_TICK = "com.salahpro.app.widget.ACTION_NPP_TICK"

        private const val REQ_LAUNCH_APP = 7000
        private const val REQ_NEXT_TICK = 7001
        private const val REQ_COUNT_UP_END = 7002
        private const val REQ_PRAYER_TRANSITION = 7003

        private const val MIN_STEP_MS = 2L * 60L * 1000L // 2 min
        private const val MAX_STEP_MS = 10L * 60L * 1000L // 10 min

        fun updateAllWidgets(context: Context) {
            try {
                val manager = AppWidgetManager.getInstance(context)
                val component = ComponentName(context, NextPrayerProgressWidgetProvider::class.java)
                val ids = manager.getAppWidgetIds(component)
                if (ids.isEmpty()) {
                    cancelScheduledAlarms(context)
                    return
                }
                for (id in ids) {
                    val options = manager.getAppWidgetOptions(id)
                    updateWidget(context, manager, id, options)
                }
                scheduleNextUpdates(context)
            } catch (e: Exception) {
                Log.e(TAG, "Failed updating NextPrayerProgress widgets", e)
            }
        }

        private fun updateWidget(
            context: Context,
            manager: AppWidgetManager,
            widgetId: Int,
            options: Bundle?
        ) {
            try {
                val views = NextPrayerProgressWidgetRenderer.buildRemoteViews(
                    context = context,
                    appWidgetId = widgetId,
                    options = options,
                    appLaunchIntent = WidgetRenderHelper.launchAppPendingIntent(context, REQ_LAUNCH_APP)
                )
                manager.updateAppWidget(widgetId, views)
            } catch (e: Exception) {
                Log.e(TAG, "Error rendering NextPrayerProgress widget $widgetId, using safe fallback", e)
                try {
                    manager.updateAppWidget(
                        widgetId,
                        RemoteViews(context.packageName, R.layout.next_prayer_progress_widget_layout)
                    )
                } catch (_: Exception) {
                }
            }
        }

        private fun scheduleNextUpdates(context: Context) {
            try {
                val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
                val snapshot = WidgetRenderHelper.loadSnapshot(context)
                val state = NextPrayerProgressWidgetRenderer.resolveIntervalState(snapshot)
                if (!state.hasValidSchedule) {
                    cancelScheduledAlarms(context)
                    return
                }

                val now = System.currentTimeMillis()
                val flags = WidgetRenderHelper.pendingIntentFlags()

                // 1. Exact prayer interval boundary transition (+1.2s safety margin to avoid stale state)
                val transitionPi = PendingIntent.getBroadcast(
                    context,
                    REQ_PRAYER_TRANSITION,
                    Intent(context, NextPrayerProgressWidgetProvider::class.java).apply { action = ACTION_NPP_REFRESH },
                    flags
                )
                alarmManager.set(AlarmManager.RTC, now + state.remainingMs.coerceAtLeast(1_000L) + 1_200L, transitionPi)

                // 2. Count-up -> Countdown switch boundary
                val countUpPi = PendingIntent.getBroadcast(
                    context,
                    REQ_COUNT_UP_END,
                    Intent(context, NextPrayerProgressWidgetProvider::class.java).apply { action = ACTION_NPP_REFRESH },
                    flags
                )
                if (state.isCountUp && state.countUpRemainingMs > 0L) {
                    alarmManager.set(AlarmManager.RTC, now + state.countUpRemainingMs + 1_200L, countUpPi)
                } else {
                    alarmManager.cancel(countUpPi)
                }

                // 3. Battery-friendly progress fill step (~2% of interval, clamped 2-10 min)
                val stepMs = (state.totalMs / 50L).coerceIn(MIN_STEP_MS, MAX_STEP_MS)
                val tickPi = PendingIntent.getBroadcast(
                    context,
                    REQ_NEXT_TICK,
                    Intent(context, NextPrayerProgressWidgetProvider::class.java).apply { action = ACTION_NPP_TICK },
                    flags
                )
                val nextTickDelay = minOf(stepMs, state.remainingMs.coerceAtLeast(30_000L))
                alarmManager.set(AlarmManager.RTC, now + nextTickDelay, tickPi)
            } catch (e: Exception) {
                Log.w(TAG, "Failed scheduling NextPrayerProgress alarms", e)
            }
        }

        private fun cancelScheduledAlarms(context: Context) {
            try {
                val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
                val flags = WidgetRenderHelper.pendingIntentFlags()
                for ((reqCode, action) in listOf(
                    REQ_NEXT_TICK to ACTION_NPP_TICK,
                    REQ_COUNT_UP_END to ACTION_NPP_REFRESH,
                    REQ_PRAYER_TRANSITION to ACTION_NPP_REFRESH
                )) {
                    val pi = PendingIntent.getBroadcast(
                        context,
                        reqCode,
                        Intent(context, NextPrayerProgressWidgetProvider::class.java).apply { this.action = action },
                        flags
                    )
                    alarmManager.cancel(pi)
                }
            } catch (_: Exception) {
            }
        }
    }

    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        for (id in appWidgetIds) {
            updateWidget(context, appWidgetManager, id, appWidgetManager.getAppWidgetOptions(id))
        }
        if (appWidgetIds.isNotEmpty()) {
            scheduleNextUpdates(context)
        }
    }

    override fun onAppWidgetOptionsChanged(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetId: Int,
        newOptions: Bundle
    ) {
        super.onAppWidgetOptionsChanged(context, appWidgetManager, appWidgetId, newOptions)
        updateWidget(context, appWidgetManager, appWidgetId, newOptions)
    }

    override fun onDeleted(context: Context, appWidgetIds: IntArray) {
        super.onDeleted(context, appWidgetIds)
        WidgetAppearancePrefs.deleteAll(context, appWidgetIds)
    }

    override fun onDisabled(context: Context) {
        super.onDisabled(context)
        cancelScheduledAlarms(context)
    }

    override fun onReceive(context: Context, intent: Intent) {
        when (intent.action) {
            ACTION_NPP_REFRESH,
            ACTION_NPP_TICK,
            Intent.ACTION_BOOT_COMPLETED,
            Intent.ACTION_TIME_CHANGED,
            Intent.ACTION_TIMEZONE_CHANGED,
            Intent.ACTION_DATE_CHANGED -> updateAllWidgets(context)
            else -> super.onReceive(context, intent)
        }
    }
}
