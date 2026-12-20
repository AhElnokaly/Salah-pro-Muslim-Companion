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
 * Completely standalone AppWidgetProvider for Prayer Hub Premium (مركز الصلاة).
 * Uses unique broadcast actions and PendingIntent request codes (4000–4020)
 * so interactions never collide with existing Hemmaty widgets.
 */
class PrayerHubPremiumWidgetProvider : AppWidgetProvider() {

    companion object {
        private const val TAG = "PrayerHubPremiumWidget"

        const val ACTION_PHP_REFRESH = "com.salahpro.app.widget.ACTION_PHP_REFRESH"
        const val ACTION_PHP_MARK_PRAYED = "com.salahpro.app.widget.ACTION_PHP_MARK_PRAYED"
        const val ACTION_PHP_TOGGLE_PRAYER_CELL = "com.salahpro.app.widget.ACTION_PHP_TOGGLE_PRAYER_CELL"
        const val EXTRA_PHP_PRAYER_KEY = "extra_php_prayer_key"

        private const val REQ_LAUNCH_APP = 4000
        private const val REQ_REFRESH = 4001
        private const val REQ_MARK_PRAYED = 4002
        private const val REQ_CELL_BASE = 4010

        fun updateAllWidgets(context: Context) {
            try {
                val manager = AppWidgetManager.getInstance(context)
                val component = ComponentName(context, PrayerHubPremiumWidgetProvider::class.java)
                val ids = manager.getAppWidgetIds(component)
                for (id in ids) {
                    val options = manager.getAppWidgetOptions(id)
                    updateWidget(context, manager, id, options)
                }
            } catch (e: Exception) {
                Log.e(TAG, "Failed updating all Prayer Hub Premium widgets", e)
            }
        }

        private fun updateWidget(
            context: Context,
            appWidgetManager: AppWidgetManager,
            appWidgetId: Int,
            options: Bundle?
        ) {
            try {
                val flags = WidgetRenderHelper.pendingIntentFlags()
                val appLaunchIntent = WidgetRenderHelper.launchAppPendingIntent(context, REQ_LAUNCH_APP)

                val refreshIntent = PendingIntent.getBroadcast(
                    context,
                    REQ_REFRESH,
                    Intent(context, PrayerHubPremiumWidgetProvider::class.java).apply {
                        action = ACTION_PHP_REFRESH
                    },
                    flags
                )

                val markPrayedIntent = PendingIntent.getBroadcast(
                    context,
                    REQ_MARK_PRAYED,
                    Intent(context, PrayerHubPremiumWidgetProvider::class.java).apply {
                        action = ACTION_PHP_MARK_PRAYED
                    },
                    flags
                )

                val views = PrayerHubPremiumRenderer.buildRemoteViews(
                    context = context,
                    options = options,
                    appLaunchIntent = appLaunchIntent,
                    refreshIntent = refreshIntent,
                    markPrayedIntent = markPrayedIntent,
                    prayerCellIntentFactory = { canonicalKey, offset ->
                        PendingIntent.getBroadcast(
                            context,
                            REQ_CELL_BASE + offset,
                            Intent(context, PrayerHubPremiumWidgetProvider::class.java).apply {
                                action = ACTION_PHP_TOGGLE_PRAYER_CELL
                                putExtra(EXTRA_PHP_PRAYER_KEY, canonicalKey)
                            },
                            flags
                        )
                    }
                )

                appWidgetManager.updateAppWidget(appWidgetId, views)
            } catch (e: Exception) {
                Log.e(TAG, "Error rendering Prayer Hub Premium widget $appWidgetId, using safe fallback", e)
                try {
                    val fallback = RemoteViews(context.packageName, R.layout.prayer_hub_premium_standard_layout)
                    appWidgetManager.updateAppWidget(appWidgetId, fallback)
                } catch (inner: Exception) {
                    Log.e(TAG, "Fallback render failed for Prayer Hub Premium widget", inner)
                }
            }
        }
    }

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            val options = appWidgetManager.getAppWidgetOptions(appWidgetId)
            updateWidget(context, appWidgetManager, appWidgetId, options)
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
            ACTION_PHP_REFRESH -> {
                updateAllWidgets(context)
            }
            ACTION_PHP_MARK_PRAYED -> {
                WidgetRenderHelper.toggleCurrentPrayerPrayed(context)
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            ACTION_PHP_TOGGLE_PRAYER_CELL -> {
                val prayerKey = intent.getStringExtra(EXTRA_PHP_PRAYER_KEY) ?: return
                WidgetRenderHelper.togglePrayerByKey(context, prayerKey)
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            else -> {
                super.onReceive(context, intent)
            }
        }
    }
}
