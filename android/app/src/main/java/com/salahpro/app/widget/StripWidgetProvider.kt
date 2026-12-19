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
import com.salahpro.app.plugins.KhushuActivationResult
import com.salahpro.app.plugins.KhushuRestoreReceiver

class StripWidgetProvider : AppWidgetProvider() {

    companion object {
        private const val TAG = "StripWidgetProvider"
        const val ACTION_STRIP_TOGGLE_KHUSHU = "com.salahpro.app.widget.ACTION_STRIP_TOGGLE_KHUSHU"
        const val ACTION_STRIP_MARK_PRAYED = "com.salahpro.app.widget.ACTION_STRIP_MARK_PRAYED"
        const val ACTION_STRIP_REFRESH = "com.salahpro.app.widget.ACTION_STRIP_REFRESH"

        fun updateAllWidgets(context: Context) {
            try {
                val manager = AppWidgetManager.getInstance(context)
                val ids = manager.getAppWidgetIds(ComponentName(context, StripWidgetProvider::class.java))
                for (id in ids) {
                    updateWidget(context, manager, id)
                }
            } catch (e: Exception) {
                Log.e(TAG, "Failed updating strip widgets", e)
            }
        }

        private fun updateWidget(context: Context, manager: AppWidgetManager, widgetId: Int) {
            try {
                val views = RemoteViews(context.packageName, R.layout.salah_strip_widget_layout)
                val flags = WidgetRenderHelper.pendingIntentFlags()
                val s = WidgetRenderHelper.loadSnapshot(context)

                views.setOnClickPendingIntent(R.id.strip_widget_root, WidgetRenderHelper.launchAppPendingIntent(context, 20))
                views.setOnClickPendingIntent(
                    R.id.strip_mark_prayed_btn,
                    PendingIntent.getBroadcast(
                        context,
                        3001,
                        Intent(context, StripWidgetProvider::class.java).apply { action = ACTION_STRIP_MARK_PRAYED },
                        flags
                    )
                )
                views.setOnClickPendingIntent(
                    R.id.strip_khushu_btn,
                    PendingIntent.getBroadcast(
                        context,
                        3002,
                        Intent(context, StripWidgetProvider::class.java).apply { action = ACTION_STRIP_TOGGLE_KHUSHU },
                        flags
                    )
                )
                views.setOnClickPendingIntent(
                    R.id.strip_refresh_btn,
                    PendingIntent.getBroadcast(
                        context,
                        3003,
                        Intent(context, StripWidgetProvider::class.java).apply { action = ACTION_STRIP_REFRESH },
                        flags
                    )
                )

                // Honor all selected themes (emerald, gold, amber, onyx, auto, material_you, dark-blue)
                views.setInt(R.id.strip_widget_root, "setBackgroundResource", s.bgResId)

                views.setTextViewText(R.id.strip_prayer_title, s.nextPrayerShortTitle)
                views.setTextViewText(R.id.strip_prayer_time, s.nextPrayerTime)
                WidgetRenderHelper.bindChronometer(views, R.id.strip_chronometer, R.id.strip_remaining_text, s, prefixOnlyText = true)

                // 2dp 4-stage progress bar along bottom edge
                views.setViewVisibility(R.id.strip_progress_bar, if (s.showProgressBar) View.VISIBLE else View.GONE)
                WidgetRenderHelper.bindFourStageProgress(
                    views,
                    s.progressPercent,
                    intArrayOf(R.id.strip_pb_q1, R.id.strip_pb_q2, R.id.strip_pb_q3, R.id.strip_pb_q4),
                    null
                )

                if (s.isCurrentPrayed) {
                    views.setTextViewText(R.id.strip_mark_prayed_btn, "✓ تم")
                    views.setInt(R.id.strip_mark_prayed_btn, "setBackgroundResource", R.drawable.widget_prayed_active_btn_bg)
                    views.setTextColor(R.id.strip_mark_prayed_btn, 0xFF0F172A.toInt())
                } else {
                    views.setTextViewText(R.id.strip_mark_prayed_btn, "✓ صليت")
                    views.setInt(R.id.strip_mark_prayed_btn, "setBackgroundResource", R.drawable.widget_prayed_btn_bg)
                    views.setTextColor(R.id.strip_mark_prayed_btn, 0xFFA7F3D0.toInt())
                }

                val isKhushuActive = KhushuRestoreReceiver.isKhushuActive(context)
                if (isKhushuActive) {
                    views.setTextViewText(R.id.strip_khushu_btn, "نشط 🔕")
                    views.setInt(R.id.strip_khushu_btn, "setBackgroundResource", R.drawable.widget_khushu_active_btn_bg)
                    views.setTextColor(R.id.strip_khushu_btn, 0xFF0F172A.toInt())
                } else {
                    views.setTextViewText(R.id.strip_khushu_btn, "🔔 خشوع")
                    views.setInt(R.id.strip_khushu_btn, "setBackgroundResource", R.drawable.widget_khushu_btn_bg)
                    views.setTextColor(R.id.strip_khushu_btn, 0xFFFFFFFF.toInt())
                }

                manager.updateAppWidget(widgetId, views)
            } catch (e: Exception) {
                Log.e(TAG, "Error rendering strip widget", e)
            }
        }
    }

    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        for (id in appWidgetIds) updateWidget(context, appWidgetManager, id)
    }

    override fun onReceive(context: Context, intent: Intent) {
        when (intent.action) {
            ACTION_STRIP_MARK_PRAYED -> {
                WidgetRenderHelper.toggleCurrentPrayerPrayed(context)
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            ACTION_STRIP_REFRESH -> {
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            ACTION_STRIP_TOGGLE_KHUSHU -> {
                val isActive = KhushuRestoreReceiver.isKhushuActive(context)
                if (isActive) {
                    KhushuRestoreReceiver.restoreOriginalState(context)
                } else {
                    val result = KhushuRestoreReceiver.activateKhushuDirectly(context, "silent", 30, sourceKey = "", origin = "widget_strip")
                    if (result != KhushuActivationResult.ACTIVATED && result != KhushuActivationResult.ALREADY_ACTIVE) {
                        Log.e(TAG, "Failed activating Khushu from strip widget: $result")
                    }
                }
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            else -> super.onReceive(context, intent)
        }
    }
}
