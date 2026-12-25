package com.salahpro.app.widget

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.os.Bundle
import android.util.Log
import android.widget.RemoteViews
import com.salahpro.app.R

/**
 * Standalone Wide Design B (4×2) Home Screen Widget («هِمَّتي • المسجد العريض»).
 *
 * Reuses the existing [PrayerHubPremiumWidgetProvider] class name & manifest receiver
 * so installed apps never lose a widget slot or experience duplication with Main Look A (4×3).
 * Uses per-instance appearance prefs (Day/Night, With Photo / No Photo, Occasion Scene)
 * configured via [SalahWidgetConfigActivity].
 */
class PrayerHubPremiumWidgetProvider : AppWidgetProvider() {

    companion object {
        private const val TAG = "WideLookBWidget"

        const val ACTION_PHP_REFRESH = "com.salahpro.app.widget.ACTION_PHP_REFRESH"
        const val ACTION_PHP_MARK_PRAYED = "com.salahpro.app.widget.ACTION_PHP_MARK_PRAYED"
        const val ACTION_PHP_TOGGLE_PRAYER_CELL = "com.salahpro.app.widget.ACTION_PHP_TOGGLE_PRAYER_CELL"
        const val EXTRA_PHP_PRAYER_KEY = "extra_php_prayer_key"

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
                Log.e(TAG, "Failed updating all Wide Look B widgets", e)
            }
        }

        fun updateSingleWidget(context: Context, appWidgetId: Int) {
            if (appWidgetId == AppWidgetManager.INVALID_APPWIDGET_ID) return
            try {
                val manager = AppWidgetManager.getInstance(context)
                val options = manager.getAppWidgetOptions(appWidgetId)
                updateWidget(context, manager, appWidgetId, options)
            } catch (e: Exception) {
                Log.e(TAG, "Failed updating Wide Look B widget id=$appWidgetId", e)
            }
        }

        internal fun buildRemoteViews(
            context: Context,
            appWidgetId: Int,
            options: Bundle? = null,
            overrideTheme: WidgetThemeMode? = null,
            overrideShowPhoto: Boolean? = null,
            overrideScene: WidgetBackdropScene? = null,
            forPreview: Boolean = false
        ): RemoteViews {
            val snapshot = WidgetRenderHelper.loadSnapshot(context)
            val resolvedTheme = WidgetAppearanceResolver.normalizeExplicitTheme(
                context,
                overrideTheme ?: WidgetAppearancePrefs.resolveEffectiveThemeMode(context, appWidgetId, snapshot)
            )
            val resolvedShowPhoto = overrideShowPhoto ?: WidgetAppearancePrefs.loadShowPhoto(context, appWidgetId)
            val resolvedScene = overrideScene ?: WidgetAppearancePrefs.loadBackdropScene(context, appWidgetId)

            return SalahWidgetLookRenderer.buildLookRemoteViews(
                context = context,
                appWidgetId = appWidgetId,
                look = WidgetLook.LOOK_B,
                options = options,
                resolvedTheme = resolvedTheme,
                snapshot = snapshot,
                forPreview = forPreview,
                showPhoto = resolvedShowPhoto,
                backdropScene = resolvedScene,
                actionTargetClass = PrayerHubPremiumWidgetProvider::class.java
            )
        }

        private fun updateWidget(
            context: Context,
            appWidgetManager: AppWidgetManager,
            appWidgetId: Int,
            options: Bundle?
        ) {
            try {
                val views = buildRemoteViews(context, appWidgetId, options)
                appWidgetManager.updateAppWidget(appWidgetId, views)
            } catch (e: Exception) {
                Log.e(TAG, "Error rendering Wide Look B widget $appWidgetId, using safe fallback", e)
                try {
                    val fallback = RemoteViews(context.packageName, R.layout.salah_widget_look_b_layout)
                    appWidgetManager.updateAppWidget(appWidgetId, fallback)
                } catch (inner: Exception) {
                    Log.e(TAG, "Fallback render failed for Wide Look B widget", inner)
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

    override fun onDeleted(context: Context, appWidgetIds: IntArray) {
        super.onDeleted(context, appWidgetIds)
        WidgetAppearancePrefs.deleteAll(context, appWidgetIds)
    }

    override fun onReceive(context: Context, intent: android.content.Intent) {
        when (intent.action) {
            ACTION_PHP_REFRESH,
            SalahWidgetProvider.ACTION_REFRESH_WIDGET -> {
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
            SalahWidgetProvider.ACTION_TOGGLE_THEME_MODE -> {
                val widgetId = intent.getIntExtra(
                    SalahWidgetProvider.EXTRA_THEME_WIDGET_ID,
                    AppWidgetManager.INVALID_APPWIDGET_ID
                )
                if (widgetId != AppWidgetManager.INVALID_APPWIDGET_ID) {
                    val snapshot = WidgetRenderHelper.loadSnapshot(context)
                    val current = WidgetAppearancePrefs.resolveEffectiveThemeMode(context, widgetId, snapshot)
                    val next = when (current) {
                        WidgetThemeMode.DAY -> WidgetThemeMode.NIGHT
                        WidgetThemeMode.NIGHT -> WidgetThemeMode.PERIOD
                        else -> WidgetThemeMode.DAY
                    }
                    WidgetAppearancePrefs.saveThemeMode(context, widgetId, next)
                    updateSingleWidget(context, widgetId)
                }
            }
            else -> super.onReceive(context, intent)
        }
    }
}
