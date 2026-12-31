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
 * Isolated AppWidgetProvider for the Compact Countdown (2x2) widget.
 * Delegates all view binding to CompactCountdownWidgetRenderer and uses
 * its own request-code namespace (2000-2009) so it never collides with other widgets.
 */
class CompactCountdownWidgetProvider : AppWidgetProvider() {

    companion object {
        private const val TAG = "CompactWidgetProvider"
        const val ACTION_COMPACT_REFRESH = "com.salahpro.app.widget.ACTION_COMPACT_REFRESH"
        const val ACTION_COMPACT_MARK_PRAYED = "com.salahpro.app.widget.ACTION_COMPACT_MARK_PRAYED"

        private const val REQ_LAUNCH_APP = 2000
        private const val REQ_REFRESH = 2001
        private const val REQ_MARK_PRAYED = 2002
        private const val REQ_COUNT_UP_END = 2003

        fun updateAllWidgets(context: Context) {
            try {
                val manager = AppWidgetManager.getInstance(context)
                val ids = manager.getAppWidgetIds(ComponentName(context, CompactCountdownWidgetProvider::class.java))
                for (id in ids) {
                    val options = manager.getAppWidgetOptions(id)
                    updateWidget(context, manager, id, options)
                }
                scheduleCountUpTransition(context, ids.isNotEmpty())
            } catch (e: Exception) {
                Log.e(TAG, "Failed updating compact widgets", e)
            }
        }

        private fun updateWidget(
            context: Context,
            manager: AppWidgetManager,
            widgetId: Int,
            options: Bundle? = null
        ) {
            try {
                val flags = WidgetRenderHelper.pendingIntentFlags()
                val views = CompactCountdownWidgetRenderer.buildRemoteViews(
                    context = context,
                    appWidgetId = widgetId,
                    options = options,
                    appLaunchIntent = WidgetRenderHelper.launchAppPendingIntent(context, REQ_LAUNCH_APP),
                    refreshIntent = PendingIntent.getBroadcast(
                        context,
                        REQ_REFRESH,
                        Intent(context, CompactCountdownWidgetProvider::class.java).apply { action = ACTION_COMPACT_REFRESH },
                        flags
                    ),
                    markPrayedIntent = PendingIntent.getBroadcast(
                        context,
                        REQ_MARK_PRAYED,
                        Intent(context, CompactCountdownWidgetProvider::class.java).apply { action = ACTION_COMPACT_MARK_PRAYED },
                        flags
                    )
                )
                manager.updateAppWidget(widgetId, views)
            } catch (e: Exception) {
                Log.e(TAG, "Error rendering compact widget $widgetId, using safe fallback", e)
                try {
                    manager.updateAppWidget(widgetId, RemoteViews(context.packageName, R.layout.salah_compact_widget_layout))
                } catch (_: Exception) {
                }
            }
        }

        private fun scheduleCountUpTransition(context: Context, hasWidgets: Boolean) {
            try {
                val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
                val pi = PendingIntent.getBroadcast(
                    context,
                    REQ_COUNT_UP_END,
                    Intent(context, CompactCountdownWidgetProvider::class.java).apply { action = ACTION_COMPACT_REFRESH },
                    WidgetRenderHelper.pendingIntentFlags()
                )
                if (!hasWidgets) {
                    alarmManager.cancel(pi)
                    return
                }
                val s = WidgetRenderHelper.loadSnapshot(context)
                if (s.isCountUp && s.countUpRemainingMs > 0L) {
                    alarmManager.set(AlarmManager.RTC, System.currentTimeMillis() + s.countUpRemainingMs + 1_500L, pi)
                } else {
                    alarmManager.cancel(pi)
                }
            } catch (e: Exception) {
                Log.w(TAG, "Failed scheduling compact count-up transition", e)
            }
        }
    }

    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        for (id in appWidgetIds) {
            updateWidget(context, appWidgetManager, id, appWidgetManager.getAppWidgetOptions(id))
        }
        scheduleCountUpTransition(context, appWidgetIds.isNotEmpty())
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
        scheduleCountUpTransition(context, false)
    }

    override fun onReceive(context: Context, intent: Intent) {
        when (intent.action) {
            ACTION_COMPACT_REFRESH -> updateAllWidgets(context)
            ACTION_COMPACT_MARK_PRAYED -> {
                WidgetRenderHelper.toggleCurrentPrayerPrayed(context)
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            else -> super.onReceive(context, intent)
        }
    }
}
