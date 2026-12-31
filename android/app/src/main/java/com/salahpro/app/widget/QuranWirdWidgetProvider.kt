package com.salahpro.app.widget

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
 * Native Android AppWidgetProvider for the tactile stitched 4x2 Quran & Khatma Widget.
 * Uses unique broadcast actions & request codes (8000–8015) so it never collides with other widgets.
 */
class QuranWirdWidgetProvider : AppWidgetProvider() {

    companion object {
        private const val TAG = "QuranWirdWidget"

        const val ACTION_QURAN_COMPLETE_WIRD = "com.salahpro.app.widget.ACTION_QURAN_COMPLETE_WIRD"
        const val ACTION_QURAN_UNDO_WIRD = "com.salahpro.app.widget.ACTION_QURAN_UNDO_WIRD"
        const val ACTION_QURAN_CYCLE_KAHF = "com.salahpro.app.widget.ACTION_QURAN_CYCLE_KAHF"
        const val ACTION_QURAN_CYCLE_COLOR = "com.salahpro.app.widget.ACTION_QURAN_CYCLE_COLOR"
        const val ACTION_QURAN_CYCLE_VERSE = "com.salahpro.app.widget.ACTION_QURAN_CYCLE_VERSE"
        const val ACTION_QURAN_REFRESH = "com.salahpro.app.widget.ACTION_QURAN_REFRESH"

        private const val REQ_LAUNCH_APP = 8000
        private const val REQ_COMPLETE_WIRD = 8001
        private const val REQ_CYCLE_KAHF = 8002
        private const val REQ_CYCLE_COLOR = 8003
        private const val REQ_CYCLE_VERSE = 8004
        private const val REQ_UNDO_WIRD = 8005

        fun updateAllWidgets(context: Context) {
            try {
                val manager = AppWidgetManager.getInstance(context)
                val component = ComponentName(context, QuranWirdWidgetProvider::class.java)
                val ids = manager.getAppWidgetIds(component)
                for (id in ids) {
                    val options = manager.getAppWidgetOptions(id)
                    updateWidget(context, manager, id, options)
                }
            } catch (e: Exception) {
                Log.e(TAG, "Failed updating Quran Wird widgets", e)
            }
        }

        private fun updateWidget(
            context: Context,
            manager: AppWidgetManager,
            widgetId: Int,
            options: Bundle?
        ) {
            try {
                val minWidthDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 300) ?: 300
                val minHeightDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 140) ?: 140

                val views = RemoteViews(context.packageName, R.layout.quran_wird_widget_layout)
                val flags = WidgetRenderHelper.pendingIntentFlags()

                val bmp = QuranWirdWidgetRenderer.renderBitmap(context, minWidthDp, minHeightDp)
                views.setImageViewBitmap(R.id.quran_wird_widget_canvas, bmp)

                val state = QuranWirdWidgetPrefs.load(context)
                val appLaunch = WidgetRenderHelper.launchAppPendingIntent(context, REQ_LAUNCH_APP)
                views.setOnClickPendingIntent(R.id.quran_wird_widget_canvas, appLaunch)

                // Hide complete button hit zone once today's wird is done; undo via page readout hit zone!
                views.setViewVisibility(
                    R.id.quran_wird_complete_hit,
                    if (state.completedToday) android.view.View.GONE else android.view.View.VISIBLE
                )
                views.setOnClickPendingIntent(
                    R.id.quran_wird_complete_hit,
                    PendingIntent.getBroadcast(
                        context,
                        REQ_COMPLETE_WIRD,
                        Intent(context, QuranWirdWidgetProvider::class.java).apply { action = ACTION_QURAN_COMPLETE_WIRD },
                        flags
                    )
                )

                views.setOnClickPendingIntent(
                    R.id.quran_wird_undo_hit,
                    if (state.completedToday) {
                        PendingIntent.getBroadcast(
                            context,
                            REQ_UNDO_WIRD,
                            Intent(context, QuranWirdWidgetProvider::class.java).apply { action = ACTION_QURAN_UNDO_WIRD },
                            flags
                        )
                    } else {
                        appLaunch
                    }
                )

                views.setOnClickPendingIntent(
                    R.id.quran_wird_kahf_hit,
                    PendingIntent.getBroadcast(
                        context,
                        REQ_CYCLE_KAHF,
                        Intent(context, QuranWirdWidgetProvider::class.java).apply { action = ACTION_QURAN_CYCLE_KAHF },
                        flags
                    )
                )

                views.setOnClickPendingIntent(
                    R.id.quran_wird_verse_hit,
                    PendingIntent.getBroadcast(
                        context,
                        REQ_CYCLE_VERSE,
                        Intent(context, QuranWirdWidgetProvider::class.java).apply { action = ACTION_QURAN_CYCLE_VERSE },
                        flags
                    )
                )

                views.setOnClickPendingIntent(
                    R.id.quran_wird_color_hit,
                    PendingIntent.getBroadcast(
                        context,
                        REQ_CYCLE_COLOR,
                        Intent(context, QuranWirdWidgetProvider::class.java).apply { action = ACTION_QURAN_CYCLE_COLOR },
                        flags
                    )
                )

                manager.updateAppWidget(widgetId, views)
            } catch (e: Exception) {
                Log.e(TAG, "Error rendering Quran Wird widget $widgetId", e)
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
            ACTION_QURAN_COMPLETE_WIRD -> {
                QuranWirdWidgetPrefs.markWirdCompleted(context)
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            ACTION_QURAN_UNDO_WIRD -> {
                QuranWirdWidgetPrefs.undoWirdCompleted(context)
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            ACTION_QURAN_CYCLE_KAHF -> {
                val snapshot = WidgetRenderHelper.loadSnapshot(context)
                if (WidgetRenderHelper.isKahfWindow(java.util.Calendar.getInstance(), snapshot)) {
                    QuranWirdWidgetPrefs.cycleKahfStatus(context)
                } else {
                    QuranWirdWidgetPrefs.cycleVerse(context)
                }
                updateAllWidgets(context)
            }
            ACTION_QURAN_CYCLE_COLOR -> {
                QuranWirdWidgetPrefs.cycleColor(context)
                updateAllWidgets(context)
            }
            ACTION_QURAN_CYCLE_VERSE -> {
                QuranWirdWidgetPrefs.cycleVerse(context)
                updateAllWidgets(context)
            }
            ACTION_QURAN_REFRESH -> {
                updateAllWidgets(context)
            }
            else -> super.onReceive(context, intent)
        }
    }
}
