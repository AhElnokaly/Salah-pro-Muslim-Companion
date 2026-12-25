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
import com.salahpro.app.plugins.KhushuAudioService
import com.salahpro.app.plugins.KhushuRestoreReceiver

/**
 * Isolated AppWidgetProvider for the Slim Strip (4x1) widget.
 * Delegates all view binding to StripWidgetRenderer and uses its own
 * request-code namespace (3000-3009) so it never collides with other widgets.
 */
class StripWidgetProvider : AppWidgetProvider() {

    companion object {
        private const val TAG = "StripWidgetProvider"
        const val ACTION_STRIP_TOGGLE_KHUSHU = "com.salahpro.app.widget.ACTION_STRIP_TOGGLE_KHUSHU"
        const val ACTION_STRIP_MARK_PRAYED = "com.salahpro.app.widget.ACTION_STRIP_MARK_PRAYED"
        const val ACTION_STRIP_REFRESH = "com.salahpro.app.widget.ACTION_STRIP_REFRESH"

        private const val REQ_LAUNCH_APP = 3000
        private const val REQ_MARK_PRAYED = 3001
        private const val REQ_TOGGLE_KHUSHU = 3002
        private const val REQ_REFRESH = 3003
        private const val REQ_COUNT_UP_END = 3004

        fun updateAllWidgets(context: Context) {
            try {
                val manager = AppWidgetManager.getInstance(context)
                val ids = manager.getAppWidgetIds(ComponentName(context, StripWidgetProvider::class.java))
                for (id in ids) {
                    val options = manager.getAppWidgetOptions(id)
                    updateWidget(context, manager, id, options)
                }
                scheduleCountUpTransition(context, ids.isNotEmpty())
            } catch (e: Exception) {
                Log.e(TAG, "Failed updating strip widgets", e)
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
                val views = StripWidgetRenderer.buildRemoteViews(
                    context = context,
                    appWidgetId = widgetId,
                    options = options,
                    appLaunchIntent = WidgetRenderHelper.launchAppPendingIntent(context, REQ_LAUNCH_APP),
                    markPrayedIntent = PendingIntent.getBroadcast(
                        context,
                        REQ_MARK_PRAYED,
                        Intent(context, StripWidgetProvider::class.java).apply { action = ACTION_STRIP_MARK_PRAYED },
                        flags
                    ),
                    khushuIntent = PendingIntent.getBroadcast(
                        context,
                        REQ_TOGGLE_KHUSHU,
                        Intent(context, StripWidgetProvider::class.java).apply { action = ACTION_STRIP_TOGGLE_KHUSHU },
                        flags
                    ),
                    refreshIntent = PendingIntent.getBroadcast(
                        context,
                        REQ_REFRESH,
                        Intent(context, StripWidgetProvider::class.java).apply { action = ACTION_STRIP_REFRESH },
                        flags
                    )
                )
                manager.updateAppWidget(widgetId, views)
            } catch (e: Exception) {
                Log.e(TAG, "Error rendering strip widget $widgetId, using safe fallback", e)
                try {
                    manager.updateAppWidget(widgetId, RemoteViews(context.packageName, R.layout.salah_strip_widget_layout))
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
                    Intent(context, StripWidgetProvider::class.java).apply { action = ACTION_STRIP_REFRESH },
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
                Log.w(TAG, "Failed scheduling strip count-up transition", e)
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
            ACTION_STRIP_MARK_PRAYED -> {
                WidgetRenderHelper.toggleCurrentPrayerPrayed(context)
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            ACTION_STRIP_REFRESH -> updateAllWidgets(context)
            ACTION_STRIP_TOGGLE_KHUSHU -> {
                val isActive = KhushuRestoreReceiver.isKhushuActive(context)
                if (isActive) {
                    KhushuAudioService.startRestore(context, source = "widget_strip")
                } else {
                    KhushuAudioService.startActivate(
                        context = context,
                        mode = "silent",
                        durationMinutes = 30,
                        sourceKey = "",
                        origin = "widget_strip",
                        showNotification = false
                    )
                }
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            else -> super.onReceive(context, intent)
        }
    }
}
