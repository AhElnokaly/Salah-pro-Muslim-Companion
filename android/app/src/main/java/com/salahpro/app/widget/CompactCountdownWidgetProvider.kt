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

class CompactCountdownWidgetProvider : AppWidgetProvider() {

    companion object {
        private const val TAG = "CompactWidgetProvider"
        const val ACTION_COMPACT_REFRESH = "com.salahpro.app.widget.ACTION_COMPACT_REFRESH"
        const val ACTION_COMPACT_MARK_PRAYED = "com.salahpro.app.widget.ACTION_COMPACT_MARK_PRAYED"

        fun updateAllWidgets(context: Context) {
            try {
                val manager = AppWidgetManager.getInstance(context)
                val ids = manager.getAppWidgetIds(ComponentName(context, CompactCountdownWidgetProvider::class.java))
                for (id in ids) {
                    updateWidget(context, manager, id)
                }
            } catch (e: Exception) {
                Log.e(TAG, "Failed updating compact widgets", e)
            }
        }

        private fun updateWidget(context: Context, manager: AppWidgetManager, widgetId: Int) {
            try {
                val views = RemoteViews(context.packageName, R.layout.salah_compact_widget_layout)
                val flags = WidgetRenderHelper.pendingIntentFlags()
                val s = WidgetRenderHelper.loadSnapshot(context)

                views.setOnClickPendingIntent(R.id.compact_widget_root, WidgetRenderHelper.launchAppPendingIntent(context, 10))
                views.setOnClickPendingIntent(
                    R.id.compact_refresh_btn,
                    PendingIntent.getBroadcast(
                        context,
                        2001,
                        Intent(context, CompactCountdownWidgetProvider::class.java).apply { action = ACTION_COMPACT_REFRESH },
                        flags
                    )
                )
                views.setOnClickPendingIntent(
                    R.id.compact_mark_prayed_btn,
                    PendingIntent.getBroadcast(
                        context,
                        2002,
                        Intent(context, CompactCountdownWidgetProvider::class.java).apply { action = ACTION_COMPACT_MARK_PRAYED },
                        flags
                    )
                )

                views.setImageViewResource(R.id.compact_mosque_bg, s.backdropResId)
                views.setInt(R.id.compact_widget_root, "setBackgroundResource", s.bgResId)
                val showPhoto = !s.widgetTheme.equals("material_you", ignoreCase = true) && !s.widgetTheme.equals("system", ignoreCase = true)
                views.setViewVisibility(R.id.compact_mosque_bg, if (showPhoto) View.VISIBLE else View.GONE)

                // Short Hijri date (e.g. "١٢ ربيع الآخر") + optional X/5 daily prayer count
                views.setTextViewText(R.id.compact_hijri_badge, s.shortHijriDate)
                views.setViewVisibility(R.id.compact_daily_badge, if (s.showDailyCompletion) View.VISIBLE else View.GONE)
                views.setTextViewText(
                    R.id.compact_daily_badge,
                    "${WidgetRenderHelper.toArabicDigits(s.dailyPrayedCount)}/٥"
                )
                views.setTextColor(
                    R.id.compact_daily_badge,
                    if (s.dailyPrayedCount >= 5) 0xFF34D399.toInt() else 0xFFA7F3D0.toInt()
                )

                views.setTextViewText(R.id.compact_next_name, s.nextPrayerShortTitle)
                views.setTextViewText(R.id.compact_next_time, s.nextPrayerTime)

                // Hide redundant text line when live chronometer seconds countdown is active
                WidgetRenderHelper.bindChronometer(
                    views,
                    R.id.compact_chronometer,
                    R.id.compact_remaining_text,
                    s,
                    prefixOnlyText = true,
                    hideRemainingWhenLive = true
                )
                WidgetRenderHelper.bindFourStageProgress(
                    views,
                    s.progressPercent,
                    intArrayOf(R.id.compact_pb_q1, R.id.compact_pb_q2, R.id.compact_pb_q3, R.id.compact_pb_q4),
                    intArrayOf(R.id.compact_dot_q1, R.id.compact_dot_q2, R.id.compact_dot_q3, R.id.compact_dot_q4)
                )

                if (s.isCurrentPrayed) {
                    views.setTextViewText(R.id.compact_mark_prayed_btn, "✓ تم (${s.currentObligatoryArabic})")
                    views.setInt(R.id.compact_mark_prayed_btn, "setBackgroundResource", R.drawable.widget_prayed_active_btn_bg)
                    views.setTextColor(R.id.compact_mark_prayed_btn, 0xFF0F172A.toInt())
                } else {
                    views.setTextViewText(R.id.compact_mark_prayed_btn, "✓ صليت ${s.currentObligatoryArabic}")
                    views.setInt(R.id.compact_mark_prayed_btn, "setBackgroundResource", R.drawable.widget_prayed_btn_bg)
                    views.setTextColor(R.id.compact_mark_prayed_btn, 0xFFA7F3D0.toInt())
                }

                manager.updateAppWidget(widgetId, views)
            } catch (e: Exception) {
                Log.e(TAG, "Error rendering compact widget", e)
            }
        }
    }

    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        for (id in appWidgetIds) updateWidget(context, appWidgetManager, id)
    }

    override fun onReceive(context: Context, intent: Intent) {
        when (intent.action) {
            ACTION_COMPACT_REFRESH -> WidgetRenderHelper.updateAllHemmatyWidgets(context)
            ACTION_COMPACT_MARK_PRAYED -> {
                WidgetRenderHelper.toggleCurrentPrayerPrayed(context)
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            else -> super.onReceive(context, intent)
        }
    }
}
