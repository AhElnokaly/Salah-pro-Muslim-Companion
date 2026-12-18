package com.salahpro.app.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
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

        fun updateAllWidgets(context: Context) {
            try {
                val manager = AppWidgetManager.getInstance(context)
                val ids = manager.getAppWidgetIds(ComponentName(context, DhikrWidgetProvider::class.java))
                for (id in ids) {
                    updateWidget(context, manager, id)
                }
            } catch (e: Exception) {
                Log.e(TAG, "Failed updating dhikr widgets", e)
            }
        }

        private fun updateWidget(context: Context, manager: AppWidgetManager, widgetId: Int) {
            try {
                val views = RemoteViews(context.packageName, R.layout.salah_dhikr_widget_layout)
                val flags = WidgetRenderHelper.pendingIntentFlags()
                val s = WidgetRenderHelper.loadSnapshot(context)

                views.setOnClickPendingIntent(R.id.dhikr_widget_root, WidgetRenderHelper.launchAppPendingIntent(context, 30))

                val cycleIntent = PendingIntent.getBroadcast(
                    context,
                    4001,
                    Intent(context, DhikrWidgetProvider::class.java).apply { action = ACTION_DHIKR_CYCLE },
                    flags
                )
                views.setOnClickPendingIntent(R.id.dhikr_widget_quote, cycleIntent)
                views.setOnClickPendingIntent(R.id.dhikr_widget_cycle_btn, cycleIntent)

                views.setOnClickPendingIntent(
                    R.id.dhikr_widget_tasbeeh_btn,
                    PendingIntent.getBroadcast(
                        context,
                        4002,
                        Intent(context, DhikrWidgetProvider::class.java).apply { action = ACTION_DHIKR_TASBEEH },
                        flags
                    )
                )

                views.setOnClickPendingIntent(
                    R.id.dhikr_widget_reset_btn,
                    PendingIntent.getBroadcast(
                        context,
                        4003,
                        Intent(context, DhikrWidgetProvider::class.java).apply { action = ACTION_DHIKR_RESET },
                        flags
                    )
                )

                views.setImageViewResource(R.id.dhikr_mosque_bg, s.backdropResId)
                val bg = if (s.widgetTheme.equals("material_you", ignoreCase = true) || s.widgetTheme.equals("system", ignoreCase = true)) {
                    R.drawable.widget_card_bg_material_you
                } else if (s.widgetTheme == "auto") {
                    R.drawable.widget_card_bg_green
                } else {
                    s.bgResId
                }
                views.setInt(R.id.dhikr_widget_root, "setBackgroundResource", bg)
                val showPhoto = !s.widgetTheme.equals("material_you", ignoreCase = true) && !s.widgetTheme.equals("system", ignoreCase = true)
                views.setViewVisibility(R.id.dhikr_mosque_bg, if (showPhoto) View.VISIBLE else View.GONE)

                views.setTextViewText(R.id.dhikr_widget_quote, s.dhikrText)
                views.setTextViewText(R.id.dhikr_widget_next_prayer, "${s.nextPrayerShortTitle} • ${s.nextPrayerTime}")

                val tasbeehLabel = if (s.tasbeehCount > 0 && (s.tasbeehCount % 33 == 0 || s.tasbeehCount % 100 == 0)) {
                    "📿 سبّح الآن (${WidgetRenderHelper.toArabicDigits(s.tasbeehCount)}) ✓"
                } else {
                    "📿 سبّح الآن (${WidgetRenderHelper.toArabicDigits(s.tasbeehCount)})"
                }
                views.setTextViewText(R.id.dhikr_widget_tasbeeh_btn, tasbeehLabel)
                views.setViewVisibility(R.id.dhikr_widget_reset_btn, if (s.tasbeehCount > 0) View.VISIBLE else View.GONE)

                manager.updateAppWidget(widgetId, views)
            } catch (e: Exception) {
                Log.e(TAG, "Error rendering dhikr widget", e)
            }
        }
    }

    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        for (id in appWidgetIds) updateWidget(context, appWidgetManager, id)
    }

    override fun onReceive(context: Context, intent: Intent) {
        val prefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
        when (intent.action) {
            ACTION_DHIKR_TASBEEH -> {
                val count = prefs.getInt("widget_tasbeeh_count", 0)
                prefs.edit().putInt("widget_tasbeeh_count", count + 1).apply()
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            ACTION_DHIKR_RESET -> {
                prefs.edit().putInt("widget_tasbeeh_count", 0).apply()
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            ACTION_DHIKR_CYCLE -> {
                val idx = prefs.getInt("widget_dhikr_index", 0)
                val next = (idx + 1) % WidgetRenderHelper.CURATED_ADHKAR.size
                prefs.edit().putInt("widget_dhikr_index", next).apply()
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            else -> super.onReceive(context, intent)
        }
    }
}
