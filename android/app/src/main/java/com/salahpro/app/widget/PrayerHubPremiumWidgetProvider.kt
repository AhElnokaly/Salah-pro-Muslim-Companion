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

/** Independent premium presentation over Hemmaty's existing prayer data and logging. */
class PrayerHubPremiumWidgetProvider : AppWidgetProvider() {
    companion object {
        private const val TAG = "PrayerHubPremium"
        const val ACTION_REFRESH = "com.salahpro.app.widget.premium.ACTION_REFRESH"
        const val ACTION_MARK_CURRENT = "com.salahpro.app.widget.premium.ACTION_MARK_CURRENT"
        const val ACTION_TOGGLE_PRAYER = "com.salahpro.app.widget.premium.ACTION_TOGGLE_PRAYER"
        private const val REQUEST_ROOT = 4700
        private const val REQUEST_REFRESH = 4701
        private const val REQUEST_MARK = 4702
        private const val REQUEST_PRAYER_BASE = 4710

        private data class Cell(val key: String, val label: String, val time: String,
            val box: Int, val name: Int, val timeView: Int, val offset: Int)

        fun updateAllWidgets(context: Context) {
            try {
                val manager = AppWidgetManager.getInstance(context)
                val component = ComponentName(context, PrayerHubPremiumWidgetProvider::class.java)
                manager.getAppWidgetIds(component).forEach { id ->
                    render(context, manager, id, manager.getAppWidgetOptions(id))
                }
            } catch (e: Exception) { Log.e(TAG, "Widget refresh failed", e) }
        }

        private fun render(context: Context, manager: AppWidgetManager, id: Int, options: Bundle?) {
            try {
                val s = WidgetRenderHelper.loadSnapshot(context)
                val v = RemoteViews(context.packageName, R.layout.prayer_hub_premium_widget_layout)
                val flags = WidgetRenderHelper.pendingIntentFlags()

                v.setOnClickPendingIntent(R.id.hub_root, WidgetRenderHelper.launchAppPendingIntent(context, REQUEST_ROOT))
                v.setOnClickPendingIntent(R.id.hub_refresh, PendingIntent.getBroadcast(context, REQUEST_REFRESH,
                    Intent(context, PrayerHubPremiumWidgetProvider::class.java).setAction(ACTION_REFRESH), flags))
                v.setOnClickPendingIntent(R.id.hub_mark_prayed, PendingIntent.getBroadcast(context, REQUEST_MARK,
                    Intent(context, PrayerHubPremiumWidgetProvider::class.java).setAction(ACTION_MARK_CURRENT), flags))

                val width = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0) ?: 0
                val height = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 0) ?: 0
                val compact = height in 1..139
                v.setViewVisibility(R.id.hub_header, if (compact) View.GONE else View.VISIBLE)
                v.setViewVisibility(R.id.hub_prayer_timeline,
                    if (width >= 320 && height >= 145) View.VISIBLE else View.GONE)

                v.setTextViewText(R.id.hub_date, s.shortHijriDate)
                v.setTextViewText(R.id.hub_city, s.cityName.ifBlank { "مواقيت الصلاة" })
                v.setTextViewText(R.id.hub_next_prayer, s.nextPrayerShortTitle)
                v.setTextViewText(R.id.hub_next_time, s.nextPrayerTime)
                v.setTextViewText(R.id.hub_daily_count, WidgetRenderHelper.toArabicDigits(s.dailyPrayedCount) + " / ٥")
                v.setTextViewText(R.id.hub_daily_label,
                    if (s.dailyPrayedCount >= 5) "اكتملت صلوات اليوم" else "صلوات اليوم")
                v.setProgressBar(R.id.hub_progress, 100, s.progressPercent.coerceIn(0, 100), false)

                val photo = !s.widgetTheme.equals("material_you", true) &&
                    !s.widgetTheme.equals("system", true) && !s.widgetTheme.equals("dynamic", true)
                v.setViewVisibility(R.id.hub_mosque_image, if (photo) View.VISIBLE else View.GONE)
                if (photo) v.setImageViewResource(R.id.hub_mosque_image, s.backdropResId)

                WidgetRenderHelper.bindChronometer(v, R.id.hub_chronometer, R.id.hub_remaining_text,
                    s, prefixOnlyText = false, hideRemainingWhenLive = false)

                if (s.isCurrentPrayed) {
                    v.setTextViewText(R.id.hub_mark_prayed, "تم التوثيق ✓")
                    v.setInt(R.id.hub_mark_prayed, "setBackgroundResource", R.drawable.widget_hub_prayer_done_bg)
                    v.setTextColor(R.id.hub_mark_prayed, 0xFFD1FAE5.toInt())
                } else {
                    v.setTextViewText(R.id.hub_mark_prayed, "تسجيل الصلاة")
                    v.setInt(R.id.hub_mark_prayed, "setBackgroundResource", R.drawable.widget_hub_prayer_active_bg)
                    v.setTextColor(R.id.hub_mark_prayed, 0xFF06251F.toInt())
                }

                val cells = listOf(
                    Cell("Fajr", "الفجر", s.fajr, R.id.hub_cell_fajr, R.id.hub_name_fajr, R.id.hub_time_fajr, 1),
                    Cell("Sunrise", "الشروق", s.sunrise, R.id.hub_cell_sunrise, R.id.hub_name_sunrise, R.id.hub_time_sunrise, 2),
                    Cell("Dhuhr", if (s.isJumuah) "الجمعة" else "الظهر", s.dhuhr, R.id.hub_cell_dhuhr, R.id.hub_name_dhuhr, R.id.hub_time_dhuhr, 3),
                    Cell("Asr", "العصر", s.asr, R.id.hub_cell_asr, R.id.hub_name_asr, R.id.hub_time_asr, 4),
                    Cell("Maghrib", "المغرب", s.maghrib, R.id.hub_cell_maghrib, R.id.hub_name_maghrib, R.id.hub_time_maghrib, 5),
                    Cell("Isha", "العشاء", s.isha, R.id.hub_cell_isha, R.id.hub_name_isha, R.id.hub_time_isha, 6)
                )
                cells.forEach { c ->
                    val active = c.key.equals(s.activePrayer, true)
                    val done = c.key != "Sunrise" && s.prayedTodayMap[c.key] == true
                    v.setTextViewText(c.name, c.label)
                    v.setTextViewText(c.timeView, c.time)
                    when {
                        active -> {
                            v.setInt(c.box, "setBackgroundResource", R.drawable.widget_hub_prayer_active_bg)
                            v.setTextColor(c.name, 0xFF06251F.toInt())
                            v.setTextColor(c.timeView, 0xFF06251F.toInt())
                        }
                        done -> {
                            v.setInt(c.box, "setBackgroundResource", R.drawable.widget_hub_prayer_done_bg)
                            v.setTextColor(c.name, 0xFF9AE6C8.toInt())
                            v.setTextColor(c.timeView, 0xFFE2F7EF.toInt())
                        }
                        else -> {
                            v.setInt(c.box, "setBackgroundResource", R.drawable.widget_hub_prayer_bg)
                            v.setTextColor(c.name, 0xFFD5E0E2.toInt())
                            v.setTextColor(c.timeView, 0xFFAAB9BE.toInt())
                        }
                    }
                    if (c.key != "Sunrise") {
                        v.setOnClickPendingIntent(c.box, PendingIntent.getBroadcast(context,
                            REQUEST_PRAYER_BASE + c.offset,
                            Intent(context, PrayerHubPremiumWidgetProvider::class.java)
                                .setAction(ACTION_TOGGLE_PRAYER).putExtra("premium_prayer_key", c.key), flags))
                    }
                }
                manager.updateAppWidget(id, v)
            } catch (e: Exception) { Log.e(TAG, "Render failed for widget " + id, e) }
        }
    }

    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
        ids.forEach { render(context, manager, it, manager.getAppWidgetOptions(it)) }
    }

    override fun onAppWidgetOptionsChanged(context: Context, manager: AppWidgetManager,
        appWidgetId: Int, newOptions: Bundle) {
        render(context, manager, appWidgetId, newOptions)
    }

    override fun onReceive(context: Context, intent: Intent) {
        when (intent.action) {
            ACTION_REFRESH -> updateAllWidgets(context)
            ACTION_MARK_CURRENT -> {
                WidgetRenderHelper.toggleCurrentPrayerPrayed(context)
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            ACTION_TOGGLE_PRAYER -> {
                intent.getStringExtra("premium_prayer_key")?.let {
                    WidgetRenderHelper.togglePrayerByKey(context, it)
                    WidgetRenderHelper.updateAllHemmatyWidgets(context)
                }
            }
            else -> super.onReceive(context, intent)
        }
    }
}
