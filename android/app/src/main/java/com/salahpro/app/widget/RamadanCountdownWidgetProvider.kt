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
import java.util.Calendar

/**
 * Native Android Home Screen AppWidgetProvider for the tactile stitched Ramadan Countdown Widget.
 * - Uses unique broadcast actions & request codes (5000–5015) so it never collides with other widgets.
 * - Schedules an inexact midnight alarm to roll the day count over automatically at 00:00.
 * - Tapping the main surface opens Hemmaty; tapping the bottom-left fabric dot cycles colors live!
 */
class RamadanCountdownWidgetProvider : AppWidgetProvider() {

    companion object {
        private const val TAG = "RamadanWidgetProvider"

        const val ACTION_RAMADAN_REFRESH = "com.salahpro.app.widget.ACTION_RAMADAN_REFRESH"
        const val ACTION_RAMADAN_CYCLE_COLOR = "com.salahpro.app.widget.ACTION_RAMADAN_CYCLE_COLOR"
        const val ACTION_RAMADAN_TOGGLE_MODE = "com.salahpro.app.widget.ACTION_RAMADAN_TOGGLE_MODE"
        const val ACTION_RAMADAN_MIDNIGHT_TICK = "com.salahpro.app.widget.ACTION_RAMADAN_MIDNIGHT_TICK"

        private const val REQ_LAUNCH_APP = 5000
        private const val REQ_REFRESH = 5001
        private const val REQ_CYCLE_COLOR = 5002
        private const val REQ_MIDNIGHT = 5003
        private const val REQ_TOGGLE_MODE = 5004

        fun updateAllWidgets(context: Context) {
            try {
                val manager = AppWidgetManager.getInstance(context)
                val component = ComponentName(context, RamadanCountdownWidgetProvider::class.java)
                val ids = manager.getAppWidgetIds(component)
                if (ids.isNotEmpty()) {
                    for (id in ids) {
                        val options = manager.getAppWidgetOptions(id)
                        updateWidget(context, manager, id, options)
                    }
                    scheduleMidnightRefresh(context)
                }
            } catch (e: Exception) {
                Log.e(TAG, "Failed updating all Ramadan widgets", e)
            }
        }

        private fun updateWidget(
            context: Context,
            manager: AppWidgetManager,
            widgetId: Int,
            options: Bundle?
        ) {
            try {
                val minWidthDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 160) ?: 160
                val minHeightDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 160) ?: 160
                val isWide = minWidthDp >= 220 && minWidthDp > (minHeightDp * 1.35f)

                val views = RemoteViews(context.packageName, R.layout.ramadan_countdown_widget_layout)
                val flags = WidgetRenderHelper.pendingIntentFlags()

                val model = RamadanWidgetRenderer.resolveModel(context)
                val bitmap = RamadanWidgetRenderer.renderBitmap(
                    context = context,
                    isWide = isWide,
                    minWidthDp = minWidthDp,
                    minHeightDp = minHeightDp,
                    preResolvedModel = model
                )
                views.setImageViewBitmap(R.id.ramadan_widget_canvas, bitmap)

                views.setContentDescription(
                    R.id.ramadan_widget_root,
                    "المناسبات القادمة: ${model.heroText} ${model.subText}"
                )

                // Tap center/body to launch app
                views.setOnClickPendingIntent(
                    R.id.ramadan_widget_canvas,
                    WidgetRenderHelper.launchAppPendingIntent(context, REQ_LAUNCH_APP)
                )

                // Tap top-left corner hotspot to toggle Next Events / Ramadan mode directly
                views.setOnClickPendingIntent(
                    R.id.ramadan_widget_toggle_mode_hit,
                    PendingIntent.getBroadcast(
                        context,
                        REQ_TOGGLE_MODE,
                        Intent(context, RamadanCountdownWidgetProvider::class.java).apply {
                            action = ACTION_RAMADAN_TOGGLE_MODE
                        },
                        flags
                    )
                )

                // Tap bottom-left corner hotspot to cycle fabric color directly on home screen
                views.setOnClickPendingIntent(
                    R.id.ramadan_widget_cycle_color_hit,
                    PendingIntent.getBroadcast(
                        context,
                        REQ_CYCLE_COLOR,
                        Intent(context, RamadanCountdownWidgetProvider::class.java).apply {
                            action = ACTION_RAMADAN_CYCLE_COLOR
                        },
                        flags
                    )
                )

                // Tap top-right corner hotspot to force instant refresh
                views.setOnClickPendingIntent(
                    R.id.ramadan_widget_refresh_hit,
                    PendingIntent.getBroadcast(
                        context,
                        REQ_REFRESH,
                        Intent(context, RamadanCountdownWidgetProvider::class.java).apply {
                            action = ACTION_RAMADAN_REFRESH
                        },
                        flags
                    )
                )

                manager.updateAppWidget(widgetId, views)
            } catch (e: Exception) {
                Log.e(TAG, "Error rendering Ramadan widget $widgetId", e)
            }
        }

        private fun scheduleMidnightRefresh(context: Context) {
            try {
                val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
                val intent = Intent(context, RamadanCountdownWidgetProvider::class.java).apply {
                    action = ACTION_RAMADAN_MIDNIGHT_TICK
                }
                val pi = PendingIntent.getBroadcast(
                    context,
                    REQ_MIDNIGHT,
                    intent,
                    WidgetRenderHelper.pendingIntentFlags()
                )
                val cal = Calendar.getInstance().apply {
                    add(Calendar.DAY_OF_YEAR, 1)
                    set(Calendar.HOUR_OF_DAY, 0)
                    set(Calendar.MINUTE, 1)
                    set(Calendar.SECOND, 0)
                    set(Calendar.MILLISECOND, 0)
                }
                // Inexact RTC alarm — no special permission needed, battery friendly
                alarmManager.set(AlarmManager.RTC, cal.timeInMillis, pi)
            } catch (e: Exception) {
                Log.w(TAG, "Could not schedule midnight refresh alarm", e)
            }
        }

        private fun cancelMidnightRefresh(context: Context) {
            try {
                val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
                val intent = Intent(context, RamadanCountdownWidgetProvider::class.java).apply {
                    action = ACTION_RAMADAN_MIDNIGHT_TICK
                }
                val pi = PendingIntent.getBroadcast(
                    context,
                    REQ_MIDNIGHT,
                    intent,
                    WidgetRenderHelper.pendingIntentFlags()
                )
                alarmManager.cancel(pi)
            } catch (_: Exception) {
            }
        }
    }

    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        for (id in appWidgetIds) {
            val options = appWidgetManager.getAppWidgetOptions(id)
            updateWidget(context, appWidgetManager, id, options)
        }
        scheduleMidnightRefresh(context)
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

    override fun onDisabled(context: Context) {
        super.onDisabled(context)
        cancelMidnightRefresh(context)
    }

    override fun onReceive(context: Context, intent: Intent) {
        when (intent.action) {
            ACTION_RAMADAN_REFRESH, ACTION_RAMADAN_MIDNIGHT_TICK -> {
                updateAllWidgets(context)
            }
            ACTION_RAMADAN_CYCLE_COLOR -> {
                RamadanWidgetPrefs.cycleColor(context)
                updateAllWidgets(context)
            }
            ACTION_RAMADAN_TOGGLE_MODE -> {
                RamadanWidgetPrefs.toggleMode(context)
                updateAllWidgets(context)
            }
            else -> super.onReceive(context, intent)
        }
    }
}
