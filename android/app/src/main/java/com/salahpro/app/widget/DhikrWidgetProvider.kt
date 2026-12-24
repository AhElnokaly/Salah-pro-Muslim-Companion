package com.salahpro.app.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.util.Log
import android.view.View
import android.widget.RemoteViews
import com.salahpro.app.R
import com.salahpro.app.plugins.AthanAlarmPlugin

class DhikrWidgetProvider : AppWidgetProvider() {

    companion object {
        private const val TAG = "DhikrWidgetProvider"
        const val ACTION_DHIKR_TASBEEH = "com.salahpro.app.widget.ACTION_DHIKR_TASBEEH"
        const val ACTION_DHIKR_RESET = "com.salahpro.app.widget.ACTION_DHIKR_RESET"
        const val ACTION_DHIKR_CYCLE = "com.salahpro.app.widget.ACTION_DHIKR_CYCLE"

        private const val REQ_LAUNCH_APP = 6000
        private const val REQ_CYCLE = 6001
        private const val REQ_TASBEEH = 6002
        private const val REQ_RESET = 6003

        fun updateAllWidgets(context: Context) {
            try {
                val manager = AppWidgetManager.getInstance(context)
                val ids = manager.getAppWidgetIds(ComponentName(context, DhikrWidgetProvider::class.java))
                for (id in ids) {
                    val options = manager.getAppWidgetOptions(id)
                    updateWidget(context, manager, id, options)
                }
            } catch (e: Exception) {
                Log.e(TAG, "Failed updating dhikr widgets", e)
            }
        }

        private fun updateWidget(
            context: Context,
            manager: AppWidgetManager,
            widgetId: Int,
            options: Bundle? = null
        ) {
            try {
                val views = RemoteViews(context.packageName, R.layout.salah_dhikr_widget_layout)
                val flags = WidgetRenderHelper.pendingIntentFlags()
                val s = WidgetRenderHelper.loadSnapshot(context)

                val minWidthDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0) ?: 0
                val minHeightDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 0) ?: 0
                val isNarrow = minWidthDp in 1..209
                val isShort = minHeightDp in 1..104

                views.setOnClickPendingIntent(R.id.dhikr_widget_root, WidgetRenderHelper.launchAppPendingIntent(context, REQ_LAUNCH_APP))

                val cycleIntent = PendingIntent.getBroadcast(
                    context,
                    REQ_CYCLE,
                    Intent(context, DhikrWidgetProvider::class.java).apply { action = ACTION_DHIKR_CYCLE },
                    flags
                )
                views.setOnClickPendingIntent(R.id.dhikr_widget_quote, cycleIntent)
                views.setOnClickPendingIntent(R.id.dhikr_widget_cycle_btn, cycleIntent)

                views.setOnClickPendingIntent(
                    R.id.dhikr_widget_tasbeeh_btn,
                    PendingIntent.getBroadcast(
                        context,
                        REQ_TASBEEH,
                        Intent(context, DhikrWidgetProvider::class.java).apply { action = ACTION_DHIKR_TASBEEH },
                        flags
                    )
                )

                views.setOnClickPendingIntent(
                    R.id.dhikr_widget_reset_btn,
                    PendingIntent.getBroadcast(
                        context,
                        REQ_RESET,
                        Intent(context, DhikrWidgetProvider::class.java).apply { action = ACTION_DHIKR_RESET },
                        flags
                    )
                )

                // Honor all selected themes including auto (day/night/sunset/friday) and material_you
                views.setImageViewResource(R.id.dhikr_mosque_bg, s.backdropResId)
                views.setInt(R.id.dhikr_widget_root, "setBackgroundResource", s.bgResId)
                val showPhoto = !s.widgetTheme.equals("material_you", ignoreCase = true) && !s.widgetTheme.equals("system", ignoreCase = true)
                views.setViewVisibility(R.id.dhikr_mosque_bg, if (showPhoto) View.VISIBLE else View.GONE)

                views.setTextViewText(R.id.dhikr_widget_badge, s.dhikrPeriodLabel)
                views.setTextViewText(R.id.dhikr_widget_quote, s.dhikrText)
                views.setViewVisibility(R.id.dhikr_widget_next_prayer, if (isNarrow) View.GONE else View.VISIBLE)
                views.setTextViewText(R.id.dhikr_widget_next_prayer, "${s.nextPrayerShortTitle} • ${s.nextPrayerTime}")

                // Dedicated prominent counter
                views.setTextViewText(R.id.dhikr_counter_value, WidgetRenderHelper.toArabicDigits(s.tasbeehCount))
                val hitMilestone = s.tasbeehCount > 0 && (s.tasbeehCount % 33 == 0 || s.tasbeehCount % 100 == 0)
                val targetLabel = if (hitMilestone) "أتممت ${WidgetRenderHelper.toArabicDigits(s.tasbeehCount)}" else "من ${WidgetRenderHelper.toArabicDigits(s.tasbeehTarget)}"
                views.setTextViewText(R.id.dhikr_counter_target, targetLabel)
                views.setTextColor(R.id.dhikr_counter_value, if (hitMilestone) 0xFF34D399.toInt() else 0xFFF0C674.toInt())
                views.setViewVisibility(R.id.dhikr_counter_target, if (isShort) View.GONE else View.VISIBLE)
                views.setViewVisibility(R.id.dhikr_counter_box, View.VISIBLE)
                views.setViewVisibility(R.id.dhikr_counter_divider, View.VISIBLE)

                views.setTextViewText(R.id.dhikr_tasbeeh_btn_text, "سبّح الآن")
                views.setTextViewText(R.id.dhikr_cycle_btn_text, if (isNarrow) "تبديل" else "تبديل الذكر")
                views.setViewVisibility(R.id.dhikr_widget_reset_btn, if (s.tasbeehCount > 0) View.VISIBLE else View.GONE)

                manager.updateAppWidget(widgetId, views)
            } catch (e: Exception) {
                Log.e(TAG, "Error rendering dhikr widget", e)
            }
        }
    }

    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        for (id in appWidgetIds) {
            val options = appWidgetManager.getAppWidgetOptions(id)
            updateWidget(context, appWidgetManager, id, options)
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

    override fun onReceive(context: Context, intent: Intent) {
        val prefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
        when (intent.action) {
            ACTION_DHIKR_TASBEEH -> {
                WidgetRenderHelper.recordTasbeehIncrement(context, 1)
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            ACTION_DHIKR_RESET -> {
                prefs.edit().putInt("widget_tasbeeh_count", 0).apply()
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            ACTION_DHIKR_CYCLE -> {
                WidgetRenderHelper.cycleDhikr(context)
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            else -> super.onReceive(context, intent)
        }
    }
}
