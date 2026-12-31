package com.salahpro.app.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.util.Log
import android.util.TypedValue
import android.view.View
import android.widget.RemoteViews
import com.salahpro.app.R
import com.salahpro.app.plugins.AthanAlarmPlugin

/**
 * Compact 1x1 / 2x1 Mini Tasbeeh-only home-screen widget.
 * Single tap on the main surface increments the shared Tasbeeh counter immediately.
 * Double tap on the top corner bead icon opens the app directly on the Athkar/Tasbeeh tab.
 */
class MiniTasbeehWidgetProvider : AppWidgetProvider() {

    companion object {
        private const val TAG = "MiniTasbeehWidget"
        const val ACTION_MINI_TASBEEH_INC = "com.salahpro.app.widget.ACTION_MINI_TASBEEH_INC"
        const val ACTION_MINI_TASBEEH_RESET = "com.salahpro.app.widget.ACTION_MINI_TASBEEH_RESET"

        private const val REQ_OPEN_APP = 9400
        private const val REQ_INC = 9401
        private const val REQ_RESET = 9402

        fun updateAllWidgets(context: Context) {
            try {
                val manager = AppWidgetManager.getInstance(context)
                val ids = manager.getAppWidgetIds(ComponentName(context, MiniTasbeehWidgetProvider::class.java))
                for (id in ids) {
                    val options = manager.getAppWidgetOptions(id)
                    updateWidget(context, manager, id, options)
                }
            } catch (e: Exception) {
                Log.e(TAG, "Failed updating mini tasbeeh widgets", e)
            }
        }

        private fun updateWidget(
            context: Context,
            manager: AppWidgetManager,
            widgetId: Int,
            options: Bundle? = null
        ) {
            try {
                val views = RemoteViews(context.packageName, R.layout.salah_mini_tasbeeh_widget_layout)
                val flags = WidgetRenderHelper.pendingIntentFlags()
                val s = WidgetRenderHelper.loadSnapshot(context)
                val explicitMode = WidgetAppearancePrefs.resolveEffectiveThemeMode(context, widgetId, s)
                val p = SalahWidgetLookRenderer.paletteFor(
                    explicitMode == WidgetThemeMode.NIGHT || explicitMode == WidgetThemeMode.PERIOD
                )

                val minWidthDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0) ?: 0
                val isWide = minWidthDp >= 120
                val count = s.tasbeehCount
                val target = s.tasbeehTarget.coerceAtLeast(1)
                val hitMilestone = count > 0 && (count % 33 == 0 || count % 100 == 0)
                val progressPct = if (hitMilestone) 100 else ((count % target) * 100 / target).coerceIn(0, 100)

                views.setInt(R.id.mini_tasbeeh_root, "setBackgroundResource", p.surfaceBgRes)

                views.setTextViewText(R.id.mini_tasbeeh_count, WidgetRenderHelper.toArabicDigits(count))
                views.setTextViewTextSize(
                    R.id.mini_tasbeeh_count,
                    TypedValue.COMPLEX_UNIT_SP,
                    if (isWide) 32f else 24f
                )
                views.setTextColor(
                    R.id.mini_tasbeeh_count,
                    if (hitMilestone) p.activeCellTitle else p.primaryText
                )

                val labelText = when {
                    hitMilestone -> "تمّت الدورة ✓"
                    isWide -> "سبّح · من ${WidgetRenderHelper.toArabicDigits(target)}"
                    else -> "سبّح"
                }
                views.setTextViewText(R.id.mini_tasbeeh_label, labelText)
                views.setTextColor(
                    R.id.mini_tasbeeh_label,
                    if (hitMilestone) p.activeCellTitle else p.accentText
                )

                views.setProgressBar(R.id.mini_tasbeeh_progress, 100, progressPct, false)

                views.setInt(R.id.mini_tasbeeh_open_btn, "setBackgroundResource", p.ctrlBgRes)
                views.setInt(R.id.mini_tasbeeh_open_btn, "setColorFilter", p.accentText)

                views.setViewVisibility(R.id.mini_tasbeeh_reset_btn, if (count > 0) View.VISIBLE else View.GONE)
                views.setInt(R.id.mini_tasbeeh_reset_btn, "setBackgroundResource", p.ctrlBgRes)
                views.setInt(R.id.mini_tasbeeh_reset_btn, "setColorFilter", p.secondaryBtnText)

                // Single-tap increments shared Tasbeeh counter immediately
                views.setOnClickPendingIntent(
                    R.id.mini_tasbeeh_tap_area,
                    PendingIntent.getBroadcast(
                        context,
                        REQ_INC,
                        Intent(context, MiniTasbeehWidgetProvider::class.java).apply { action = ACTION_MINI_TASBEEH_INC },
                        flags
                    )
                )

                // Double-tap top bead icon opens the app on the Athkar tab
                views.setOnClickPendingIntent(
                    R.id.mini_tasbeeh_open_btn,
                    WidgetDoubleTapReceiver.createPendingIntent(context, REQ_OPEN_APP, "adhkar")
                )

                // Reset counter button
                views.setOnClickPendingIntent(
                    R.id.mini_tasbeeh_reset_btn,
                    PendingIntent.getBroadcast(
                        context,
                        REQ_RESET,
                        Intent(context, MiniTasbeehWidgetProvider::class.java).apply { action = ACTION_MINI_TASBEEH_RESET },
                        flags
                    )
                )

                manager.updateAppWidget(widgetId, views)
            } catch (e: Exception) {
                Log.e(TAG, "Error rendering mini tasbeeh widget", e)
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
            ACTION_MINI_TASBEEH_INC -> {
                WidgetRenderHelper.recordTasbeehIncrement(context, 1)
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            ACTION_MINI_TASBEEH_RESET -> {
                val prefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
                prefs.edit().putInt("widget_tasbeeh_count", 0).apply()
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            else -> super.onReceive(context, intent)
        }
    }
}
