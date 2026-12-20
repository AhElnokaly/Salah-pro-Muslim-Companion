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
                    val options = manager.getAppWidgetOptions(id)
                    updateWidget(context, manager, id, options)
                }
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
                val views = RemoteViews(context.packageName, R.layout.salah_strip_widget_layout)
                val flags = WidgetRenderHelper.pendingIntentFlags()
                val s = WidgetRenderHelper.loadSnapshot(context)

                val minWidthDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0) ?: 0
                val minHeightDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 0) ?: 0
                val isVeryNarrow = minWidthDp in 1..204
                val isNarrow = minWidthDp in 1..244
                val isVeryShort = minHeightDp in 1..47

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

                views.setViewVisibility(R.id.strip_accent_icon, if (isVeryNarrow) View.GONE else View.VISIBLE)
                views.setTextViewText(R.id.strip_prayer_title, s.nextPrayerShortTitle)
                views.setTextViewText(R.id.strip_prayer_time, s.nextPrayerTime)
                WidgetRenderHelper.bindChronometer(
                    views,
                    R.id.strip_chronometer,
                    R.id.strip_remaining_text,
                    s,
                    prefixOnlyText = true,
                    hideRemainingWhenLive = isNarrow
                )

                // Hide bottom progress bar on very short heights so prayer title/countdown never clip
                views.setViewVisibility(R.id.strip_progress_bar, if (s.showProgressBar && !isVeryShort) View.VISIBLE else View.GONE)
                WidgetRenderHelper.bindFourStageProgress(
                    views,
                    s.progressPercent,
                    intArrayOf(R.id.strip_pb_q1, R.id.strip_pb_q2, R.id.strip_pb_q3, R.id.strip_pb_q4),
                    null
                )

                // Primary Mark Prayed button
                if (s.isCurrentPrayed) {
                    views.setTextViewText(R.id.strip_mark_prayed_btn, "تم")
                    views.setInt(R.id.strip_mark_prayed_btn, "setBackgroundResource", R.drawable.widget_prayed_active_btn_bg)
                    views.setTextColor(R.id.strip_mark_prayed_btn, 0xFF07111F.toInt())
                } else {
                    views.setTextViewText(R.id.strip_mark_prayed_btn, "توثيق")
                    views.setInt(R.id.strip_mark_prayed_btn, "setBackgroundResource", R.drawable.widget_prayed_btn_bg)
                    views.setTextColor(R.id.strip_mark_prayed_btn, 0xFF6EE7B7.toInt())
                }

                // Optional Khushu button: adaptively hidden when width is too narrow
                val showKhushu = s.showKhushuBtn && !isNarrow
                views.setViewVisibility(R.id.strip_khushu_btn, if (showKhushu) View.VISIBLE else View.GONE)
                val isKhushuActive = KhushuRestoreReceiver.isKhushuActive(context)
                if (isKhushuActive) {
                    views.setTextViewText(R.id.strip_khushu_btn, "نشط")
                    views.setInt(R.id.strip_khushu_btn, "setBackgroundResource", R.drawable.widget_khushu_active_btn_bg)
                    views.setTextColor(R.id.strip_khushu_btn, 0xFF07111F.toInt())
                } else {
                    views.setTextViewText(R.id.strip_khushu_btn, "خشوع")
                    views.setInt(R.id.strip_khushu_btn, "setBackgroundResource", R.drawable.widget_khushu_btn_bg)
                    views.setTextColor(R.id.strip_khushu_btn, 0xFFFFFFFF.toInt())
                }

                views.setViewVisibility(R.id.strip_refresh_btn, if (isVeryNarrow) View.GONE else View.VISIBLE)

                manager.updateAppWidget(widgetId, views)
            } catch (e: Exception) {
                Log.e(TAG, "Error rendering strip widget", e)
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
