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
        const val ACTION_DHIKR_TOGGLE_CONTENT = "com.salahpro.app.widget.ACTION_DHIKR_TOGGLE_CONTENT"

        private const val PREF_SHOW_VERSE_MODE = "widget_dhikr_show_verse_mode"
        private const val PREF_VERSE_OFFSET = "widget_dhikr_verse_offset"

        private const val REQ_LAUNCH_APP = 6000
        private const val REQ_CYCLE = 6001
        private const val REQ_TASBEEH = 6002
        private const val REQ_RESET = 6003
        private const val REQ_TOGGLE_CONTENT = 6004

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
                val prefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
                val showVerseMode = prefs.getBoolean(PREF_SHOW_VERSE_MODE, false)
                val verseOffset = prefs.getInt(PREF_VERSE_OFFSET, 0)

                val views = RemoteViews(context.packageName, R.layout.salah_dhikr_widget_layout)
                val flags = WidgetRenderHelper.pendingIntentFlags()
                val s = WidgetRenderHelper.loadSnapshot(context)
                val explicitMode = WidgetAppearancePrefs.resolveEffectiveThemeMode(context, widgetId, s)
                val p = SalahWidgetLookRenderer.paletteFor(explicitMode == WidgetThemeMode.NIGHT || explicitMode == WidgetThemeMode.PERIOD)

                val minWidthDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0) ?: 0
                val minHeightDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 0) ?: 0
                val isNarrow = minWidthDp in 1..209
                val isShort = minHeightDp in 1..104

                // Intentional tap targets only (no blanket root launch hijack)
                views.setOnClickPendingIntent(
                    R.id.dhikr_widget_next_prayer,
                    WidgetRenderHelper.launchAppPendingIntent(context, REQ_LAUNCH_APP)
                )

                val toggleContentIntent = PendingIntent.getBroadcast(
                    context,
                    REQ_TOGGLE_CONTENT,
                    Intent(context, DhikrWidgetProvider::class.java).apply { action = ACTION_DHIKR_TOGGLE_CONTENT },
                    flags
                )
                views.setOnClickPendingIntent(R.id.dhikr_widget_badge, toggleContentIntent)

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

                // Serene Day/Night emerald/mint surface + soft tonal backdrop matching Look A/B
                views.setInt(R.id.dhikr_widget_root, "setBackgroundResource", p.surfaceBgRes)
                val tonalBmp = SalahWidgetLookRenderer.buildTonalNoPhotoHeroBitmap(
                    panelColor = p.panelColor,
                    isDark = p.isDark,
                    accentColor = p.accentFill,
                    targetW = 360,
                    targetH = 180
                )
                views.setImageViewBitmap(R.id.dhikr_mosque_bg, tonalBmp)
                views.setViewVisibility(R.id.dhikr_mosque_bg, View.VISIBLE)

                val periodVerse = WidgetRenderHelper.resolvePeriodVerse(
                    cal = java.util.Calendar.getInstance(),
                    snapshot = s,
                    rotationOffset = verseOffset
                )

                // Top row: Tap badge to switch between Dhikr and calm period-matched Quran Verse
                views.setInt(R.id.dhikr_widget_badge, "setBackgroundResource", p.kickerBgRes)
                val badgeText = if (showVerseMode) {
                    "${periodVerse.periodLabel} · ⇆"
                } else {
                    "${s.dhikrPeriodLabel} · ⇆"
                }
                views.setTextViewText(R.id.dhikr_widget_badge, badgeText)
                views.setTextColor(R.id.dhikr_widget_badge, p.activeCellTitle)

                views.setViewVisibility(R.id.dhikr_widget_next_prayer, if (isNarrow) View.GONE else View.VISIBLE)
                views.setInt(R.id.dhikr_widget_next_prayer, "setBackgroundResource", p.btnSecondaryBgRes)
                val nextLine = if (showVerseMode) {
                    periodVerse.reference
                } else if (s.quranWirdLabel.isNotBlank()) {
                    "${s.quranWirdLabel} • ${s.nextPrayerShortTitle} ${s.nextPrayerTime}"
                } else {
                    "${s.nextPrayerShortTitle} • ${s.nextPrayerTime}"
                }
                views.setTextViewText(R.id.dhikr_widget_next_prayer, nextLine)
                views.setTextColor(R.id.dhikr_widget_next_prayer, p.goldText)

                // Center quote + prominent counter
                views.setTextViewText(R.id.dhikr_widget_quote, if (showVerseMode) periodVerse.text else s.dhikrText)
                views.setTextColor(R.id.dhikr_widget_quote, p.primaryText)
                views.setInt(R.id.dhikr_counter_divider, "setBackgroundColor", p.dividerColor)

                val hitMilestone = s.tasbeehCount > 0 && (s.tasbeehCount % 33 == 0 || s.tasbeehCount % 100 == 0)
                views.setInt(
                    R.id.dhikr_counter_box,
                    "setBackgroundResource",
                    if (hitMilestone) p.cellActiveBgRes else p.btnSecondaryBgRes
                )
                views.setTextColor(R.id.dhikr_counter_label, p.secondaryText)
                views.setTextViewText(R.id.dhikr_counter_value, WidgetRenderHelper.toArabicDigits(s.tasbeehCount))
                views.setTextColor(R.id.dhikr_counter_value, if (hitMilestone) p.activeCellTitle else p.accentText)
                val targetLabel = if (hitMilestone) {
                    "أتممت ${WidgetRenderHelper.toArabicDigits(s.tasbeehCount)}"
                } else {
                    "من ${WidgetRenderHelper.toArabicDigits(s.tasbeehTarget)}"
                }
                views.setTextViewText(R.id.dhikr_counter_target, targetLabel)
                views.setTextColor(R.id.dhikr_counter_target, if (hitMilestone) p.activeCellTitle else p.secondaryText)
                views.setViewVisibility(R.id.dhikr_counter_target, if (isShort) View.GONE else View.VISIBLE)

                // Action bar
                views.setInt(R.id.dhikr_widget_tasbeeh_btn, "setBackgroundResource", p.btnPrimaryBgRes)
                views.setInt(R.id.dhikr_tasbeeh_icon, "setColorFilter", p.onAccentFg)
                views.setTextViewText(R.id.dhikr_tasbeeh_btn_text, "سبّح الآن")
                views.setTextColor(R.id.dhikr_tasbeeh_btn_text, p.onAccentFg)

                views.setInt(R.id.dhikr_widget_cycle_btn, "setBackgroundResource", p.btnSecondaryBgRes)
                views.setInt(R.id.dhikr_cycle_icon, "setColorFilter", p.accentText)
                val cycleLabel = when {
                    isNarrow -> "تبديل"
                    showVerseMode -> "آية أخرى"
                    else -> "تبديل الذكر"
                }
                views.setTextViewText(R.id.dhikr_cycle_btn_text, cycleLabel)
                views.setTextColor(R.id.dhikr_cycle_btn_text, p.secondaryBtnText)

                views.setViewVisibility(R.id.dhikr_widget_reset_btn, if (s.tasbeehCount > 0) View.VISIBLE else View.GONE)
                views.setInt(R.id.dhikr_widget_reset_btn, "setBackgroundResource", p.ctrlBgRes)
                views.setInt(R.id.dhikr_reset_icon, "setColorFilter", p.secondaryBtnText)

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
                val showVerseMode = prefs.getBoolean(PREF_SHOW_VERSE_MODE, false)
                if (showVerseMode) {
                    prefs.edit().putInt(PREF_VERSE_OFFSET, prefs.getInt(PREF_VERSE_OFFSET, 0) + 1).apply()
                } else {
                    WidgetRenderHelper.cycleDhikr(context)
                }
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            ACTION_DHIKR_TOGGLE_CONTENT -> {
                val nextMode = !prefs.getBoolean(PREF_SHOW_VERSE_MODE, false)
                prefs.edit().putBoolean(PREF_SHOW_VERSE_MODE, nextMode).apply()
                updateAllWidgets(context)
            }
            else -> super.onReceive(context, intent)
        }
    }
}
