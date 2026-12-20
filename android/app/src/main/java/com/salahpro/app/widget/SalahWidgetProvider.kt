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
import com.salahpro.app.plugins.KhushuActivationResult
import com.salahpro.app.plugins.KhushuRestoreReceiver
import java.util.Calendar
import java.util.TimeZone

class SalahWidgetProvider : AppWidgetProvider() {

    companion object {
        private const val TAG = "SalahWidgetProvider"
        const val ACTION_TOGGLE_KHUSHU = "com.salahpro.app.widget.ACTION_TOGGLE_KHUSHU"
        const val ACTION_INCREMENT_TASBEEH = "com.salahpro.app.widget.ACTION_INCREMENT_TASBEEH"
        const val ACTION_RESET_TASBEEH = "com.salahpro.app.widget.ACTION_RESET_TASBEEH"
        const val ACTION_CYCLE_DHIKR = "com.salahpro.app.widget.ACTION_CYCLE_DHIKR"
        const val ACTION_REFRESH_WIDGET = "com.salahpro.app.widget.ACTION_REFRESH_WIDGET"
        const val ACTION_TOGGLE_MARK_PRAYED = "com.salahpro.app.widget.ACTION_TOGGLE_MARK_PRAYED"
        const val ACTION_TOGGLE_PRAYER_CELL = "com.salahpro.app.widget.ACTION_TOGGLE_PRAYER_CELL"
        const val EXTRA_PRAYER_KEY = "extra_prayer_key"

        private const val KHUSHU_TOGGLE_REQUEST_CODE = 1001
        private const val TASBEEH_REQUEST_CODE = 1002
        private const val TASBEEH_RESET_REQUEST_CODE = 1003
        private const val CYCLE_DHIKR_REQUEST_CODE = 1004
        private const val REFRESH_WIDGET_REQUEST_CODE = 1005
        private const val MARK_PRAYED_REQUEST_CODE = 1006
        private const val PRAYER_CELL_BASE_REQUEST_CODE = 1010

        fun updateAllWidgets(context: Context) {
            try {
                val appWidgetManager = AppWidgetManager.getInstance(context)
                val componentName = ComponentName(context, SalahWidgetProvider::class.java)
                val widgetIds = appWidgetManager.getAppWidgetIds(componentName)
                for (widgetId in widgetIds) {
                    val options = appWidgetManager.getAppWidgetOptions(widgetId)
                    updateWidget(context, appWidgetManager, widgetId, options)
                }
            } catch (e: Exception) {
                Log.e(TAG, "Failed updating all widgets", e)
            }
        }

        private fun updateWidget(
            context: Context,
            appWidgetManager: AppWidgetManager,
            appWidgetId: Int,
            options: Bundle? = null
        ) {
            try {
                val views = RemoteViews(context.packageName, R.layout.salah_widget_layout)
                val flags = WidgetRenderHelper.pendingIntentFlags()

                val appPendingIntent = WidgetRenderHelper.launchAppPendingIntent(context, 0)
                views.setOnClickPendingIntent(R.id.widget_root, appPendingIntent)
                views.setOnClickPendingIntent(R.id.widget_clock_box, appPendingIntent)
                views.setOnClickPendingIntent(R.id.widget_next_prayer_box, appPendingIntent)

                views.setOnClickPendingIntent(
                    R.id.widget_khushu_btn,
                    PendingIntent.getBroadcast(
                        context,
                        KHUSHU_TOGGLE_REQUEST_CODE,
                        Intent(context, SalahWidgetProvider::class.java).apply { action = ACTION_TOGGLE_KHUSHU },
                        flags
                    )
                )

                views.setOnClickPendingIntent(
                    R.id.widget_tasbeeh_btn,
                    PendingIntent.getBroadcast(
                        context,
                        TASBEEH_REQUEST_CODE,
                        Intent(context, SalahWidgetProvider::class.java).apply { action = ACTION_INCREMENT_TASBEEH },
                        flags
                    )
                )

                views.setOnClickPendingIntent(
                    R.id.widget_tasbeeh_reset_btn,
                    PendingIntent.getBroadcast(
                        context,
                        TASBEEH_RESET_REQUEST_CODE,
                        Intent(context, SalahWidgetProvider::class.java).apply { action = ACTION_RESET_TASBEEH },
                        flags
                    )
                )

                views.setOnClickPendingIntent(
                    R.id.widget_dhikr_text,
                    PendingIntent.getBroadcast(
                        context,
                        CYCLE_DHIKR_REQUEST_CODE,
                        Intent(context, SalahWidgetProvider::class.java).apply { action = ACTION_CYCLE_DHIKR },
                        flags
                    )
                )

                views.setOnClickPendingIntent(
                    R.id.widget_refresh_btn,
                    PendingIntent.getBroadcast(
                        context,
                        REFRESH_WIDGET_REQUEST_CODE,
                        Intent(context, SalahWidgetProvider::class.java).apply { action = ACTION_REFRESH_WIDGET },
                        flags
                    )
                )

                views.setOnClickPendingIntent(
                    R.id.widget_mark_prayed_btn,
                    PendingIntent.getBroadcast(
                        context,
                        MARK_PRAYED_REQUEST_CODE,
                        Intent(context, SalahWidgetProvider::class.java).apply { action = ACTION_TOGGLE_MARK_PRAYED },
                        flags
                    )
                )

                val s = WidgetRenderHelper.loadSnapshot(context)

                views.setImageViewResource(R.id.widget_mosque_bg, s.backdropResId)
                views.setInt(R.id.widget_root, "setBackgroundResource", s.bgResId)

                val showBackdropPhoto = !s.widgetTheme.equals("material_you", ignoreCase = true) &&
                    !s.widgetTheme.equals("system", ignoreCase = true)
                views.setViewVisibility(R.id.widget_mosque_bg, if (showBackdropPhoto) View.VISIBLE else View.GONE)

                val minWidthDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0) ?: 0
                val minHeightDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 0) ?: 0
                val isHeightTight = minHeightDp in 1..129
                val isWidthNarrow = minWidthDp in 1..219

                if (s.widgetTimeZone.isNotEmpty()) {
                    try {
                        views.setString(R.id.widget_clock_time, "setTimeZone", s.widgetTimeZone)
                    } catch (_: Exception) {
                    }
                }
                views.setTextViewText(R.id.widget_clock_label, "التوقيت المحلي")
                val isClockVisible = s.clockStyle.equals("digital", ignoreCase = true) && !isHeightTight
                views.setViewVisibility(R.id.widget_clock_box, if (isClockVisible) View.VISIBLE else View.GONE)

                // Calm Header: Hijri date + optional city (with vector pin) + clean crescent indicator
                views.setTextViewText(R.id.widget_date_text, s.hijriDate)
                views.setViewVisibility(R.id.widget_date_text, if (s.showDate) View.VISIBLE else View.GONE)

                val showCity = s.cityName.isNotEmpty() && s.cityName != "مواقيت الصلاة" && !isWidthNarrow
                views.setTextViewText(R.id.widget_city_text, s.cityName)
                views.setViewVisibility(R.id.widget_city_text, if (showCity) View.VISIBLE else View.GONE)
                views.setViewVisibility(R.id.widget_city_icon, if (showCity) View.VISIBLE else View.GONE)

                val cleanMoonLabel = s.moonPhase.replace(Regex("""^[^\p{L}\p{N}]+\s*"""), "").trim()
                views.setViewVisibility(R.id.widget_moon_badge, if (s.showMoonPhase) View.VISIBLE else View.GONE)
                views.setViewVisibility(R.id.widget_moon_icon, if (s.showMoonPhase) View.VISIBLE else View.GONE)
                val showMoonText = s.showMoonPhase && cleanMoonLabel.isNotEmpty() && !isWidthNarrow && minWidthDp >= 290
                views.setTextViewText(R.id.widget_moon_phase, cleanMoonLabel)
                views.setViewVisibility(R.id.widget_moon_phase, if (showMoonText) View.VISIBLE else View.GONE)
                views.setViewVisibility(R.id.widget_header_row, View.VISIBLE)

                // Hero Next Prayer Row + Daily Progress (X/5) + Context Badge
                val isNextPrayerVisible = !s.prayerDisplay.equals("none", ignoreCase = true)
                views.setViewVisibility(R.id.widget_next_prayer_box, if (isNextPrayerVisible) View.VISIBLE else View.GONE)
                views.setTextViewText(R.id.widget_next_prayer_title, s.nextPrayerShortTitle)
                views.setTextViewText(R.id.widget_next_prayer_time_badge, s.nextPrayerTime)

                val contextBadgeText = s.prohibitedWindowBadge.ifEmpty { s.sunnahFastBadge }
                val showContext = s.showContextBadge && contextBadgeText.isNotEmpty() && !isWidthNarrow
                views.setViewVisibility(R.id.widget_context_badge, if (showContext) View.VISIBLE else View.GONE)
                if (showContext) {
                    views.setTextViewText(R.id.widget_context_badge, contextBadgeText)
                    val ctxColor = if (s.prohibitedWindowBadge.isNotEmpty()) 0xFFFCA5A5.toInt() else 0xFFF0C674.toInt()
                    views.setTextColor(R.id.widget_context_badge, ctxColor)
                }

                val showDaily = s.showDailyCompletion && isNextPrayerVisible
                views.setViewVisibility(R.id.widget_daily_badge, if (showDaily) View.VISIBLE else View.GONE)
                if (showDaily) {
                    views.setTextViewText(
                        R.id.widget_daily_badge,
                        "${WidgetRenderHelper.toArabicDigits(s.dailyPrayedCount)}/٥"
                    )
                    val dailyColor = if (s.dailyPrayedCount >= 5) 0xFF34D399.toInt() else 0xFF6EE7B7.toInt()
                    views.setTextColor(R.id.widget_daily_badge, dailyColor)
                }

                // Live Chronometer countdown for <= 90m, or clean Arabic text otherwise
                WidgetRenderHelper.bindChronometer(
                    views,
                    R.id.widget_chronometer,
                    R.id.widget_remaining_text,
                    s,
                    prefixOnlyText = true,
                    hideRemainingWhenLive = true
                )

                val isProgressVisible = s.showProgressBar && isNextPrayerVisible
                views.setViewVisibility(R.id.widget_progress_bar, if (isProgressVisible) View.VISIBLE else View.GONE)
                views.setViewVisibility(R.id.widget_progress_percent, if (isProgressVisible && !isHeightTight) View.VISIBLE else View.GONE)
                views.setTextViewText(
                    R.id.widget_progress_percent,
                    "مضى ${WidgetRenderHelper.toArabicDigits(s.progressPercent)}٪ من الوقت"
                )
                WidgetRenderHelper.bindFourStageProgress(
                    views,
                    s.progressPercent,
                    intArrayOf(R.id.widget_pb_q1, R.id.widget_pb_q2, R.id.widget_pb_q3, R.id.widget_pb_q4),
                    intArrayOf(R.id.widget_dot_q1, R.id.widget_dot_q2, R.id.widget_dot_q3, R.id.widget_dot_q4)
                )

                val isAllPrayersVisible = !isHeightTight && s.prayerDisplay.equals("all_prayers", ignoreCase = true)
                views.setViewVisibility(R.id.widget_prayers_grid, if (isAllPrayersVisible) View.VISIBLE else View.GONE)

                views.setTextViewText(R.id.widget_time_fajr, s.fajr)
                views.setTextViewText(R.id.widget_time_sunrise, s.sunrise)
                views.setTextViewText(R.id.widget_time_dhuhr, s.dhuhr)
                views.setTextViewText(R.id.widget_time_asr, s.asr)
                views.setTextViewText(R.id.widget_time_maghrib, s.maghrib)
                views.setTextViewText(R.id.widget_time_isha, s.isha)

                val tz = if (s.widgetTimeZone.isNotBlank()) TimeZone.getTimeZone(s.widgetTimeZone) else TimeZone.getDefault()
                val cal = Calendar.getInstance(tz)
                val isFriday = s.isJumuah || cal.get(Calendar.DAY_OF_WEEK) == Calendar.FRIDAY

                val prayers = listOf(
                    PrayerCellInfo("fajr", "Fajr", "الفجر", R.id.cell_fajr, R.id.text_fajr_name, R.id.widget_time_fajr, 1),
                    PrayerCellInfo("sunrise", "Sunrise", "الشروق", R.id.cell_sunrise, R.id.text_sunrise_name, R.id.widget_time_sunrise, 2),
                    PrayerCellInfo("dhuhr", "Dhuhr", if (isFriday) "الجمعة" else "الظهر", R.id.cell_dhuhr, R.id.text_dhuhr_name, R.id.widget_time_dhuhr, 3),
                    PrayerCellInfo("asr", "Asr", "العصر", R.id.cell_asr, R.id.text_asr_name, R.id.widget_time_asr, 4),
                    PrayerCellInfo("maghrib", "Maghrib", "المغرب", R.id.cell_maghrib, R.id.text_maghrib_name, R.id.widget_time_maghrib, 5),
                    PrayerCellInfo("isha", "Isha", "العشاء", R.id.cell_isha, R.id.text_isha_name, R.id.widget_time_isha, 6)
                )

                val nowMin = cal.get(Calendar.HOUR_OF_DAY) * 60 + cal.get(Calendar.MINUTE)
                for (cell in prayers) {
                    val isActive = cell.key.equals(s.activePrayer, ignoreCase = true)
                    val isPrayed = s.prayedTodayMap[cell.canonicalKey] == true && cell.key != "sunrise"
                    val isArrived = cell.key != "sunrise" && WidgetRenderHelper.isPrayerTimeArrived(cell.canonicalKey, s, nowMin)
                    val isFutureUnprayed = cell.key != "sunrise" && !isArrived && !isPrayed
                    views.setTextViewText(cell.nameId, if (isPrayed) "✓ ${cell.label}" else cell.label)

                    // Only allow toggling arrived prayers or unmarking already-prayed legacy entries.
                    if (cell.key != "sunrise" && (isArrived || isPrayed)) {
                        views.setOnClickPendingIntent(
                            cell.containerId,
                            PendingIntent.getBroadcast(
                                context,
                                PRAYER_CELL_BASE_REQUEST_CODE + cell.requestOffset,
                                Intent(context, SalahWidgetProvider::class.java).apply {
                                    action = ACTION_TOGGLE_PRAYER_CELL
                                    putExtra(EXTRA_PRAYER_KEY, cell.canonicalKey)
                                },
                                flags
                            )
                        )
                    } else {
                        views.setOnClickPendingIntent(cell.containerId, appPendingIntent)
                    }

                    when {
                        isActive -> {
                            views.setInt(cell.containerId, "setBackgroundResource", R.drawable.widget_highlight_prayer_bg)
                            views.setTextColor(cell.nameId, 0xFF07111F.toInt())
                            views.setTextColor(cell.timeId, 0xFF07111F.toInt())
                        }
                        isPrayed -> {
                            views.setInt(cell.containerId, "setBackgroundResource", R.drawable.widget_prayed_cell_bg)
                            views.setTextColor(cell.nameId, 0xFF6EE7B7.toInt())
                            views.setTextColor(cell.timeId, 0xFFFFFFFF.toInt())
                        }
                        isFutureUnprayed -> {
                            views.setInt(cell.containerId, "setBackgroundResource", R.drawable.widget_normal_prayer_bg)
                            views.setTextColor(cell.nameId, 0xFF64748B.toInt())
                            views.setTextColor(cell.timeId, 0xFF94A3B8.toInt())
                        }
                        else -> {
                            views.setInt(cell.containerId, "setBackgroundResource", R.drawable.widget_normal_prayer_bg)
                            val nameColor = if (cell.key == "sunrise") 0xFFF0C674.toInt() else 0xFF94A3B8.toInt()
                            views.setTextColor(cell.nameId, nameColor)
                            views.setTextColor(cell.timeId, 0xFFFFFFFF.toInt())
                        }
                    }
                }

                // Optional Contextual Dhikr Quote (hidden only on tight height)
                val isDhikrVisible = s.showDhikr && !isHeightTight
                views.setViewVisibility(R.id.widget_dhikr_text, if (isDhikrVisible) View.VISIBLE else View.GONE)
                views.setTextViewText(R.id.widget_dhikr_text, s.dhikrText)

                // Optional Tasbeeh Button with Milestone Target (e.g. 12/33) & Reset
                val showTasbeehControls = s.showSubhaBtn && !isHeightTight
                views.setViewVisibility(R.id.widget_tasbeeh_btn, if (showTasbeehControls) View.VISIBLE else View.GONE)
                views.setViewVisibility(
                    R.id.widget_tasbeeh_reset_btn,
                    if (showTasbeehControls && s.tasbeehCount > 0) View.VISIBLE else View.GONE
                )
                views.setTextViewText(
                    R.id.widget_tasbeeh_btn,
                    WidgetRenderHelper.formatTasbeehButtonLabel("تسبيح", s.tasbeehCount)
                )

                // Quick Mark Prayed Button
                val showMarkPrayed = s.showMarkPrayedBtn && !isHeightTight
                views.setViewVisibility(R.id.widget_mark_prayed_btn, if (showMarkPrayed) View.VISIBLE else View.GONE)
                if (s.isCurrentPrayed) {
                    views.setTextViewText(R.id.widget_mark_prayed_btn, "تم: ${s.currentObligatoryArabic}")
                    views.setInt(R.id.widget_mark_prayed_btn, "setBackgroundResource", R.drawable.widget_prayed_active_btn_bg)
                    views.setTextColor(R.id.widget_mark_prayed_btn, 0xFF07111F.toInt())
                } else {
                    views.setTextViewText(R.id.widget_mark_prayed_btn, "توثيق ${s.currentObligatoryArabic}")
                    views.setInt(R.id.widget_mark_prayed_btn, "setBackgroundResource", R.drawable.widget_prayed_btn_bg)
                    views.setTextColor(R.id.widget_mark_prayed_btn, 0xFF6EE7B7.toInt())
                }

                // Khushu Button
                val showKhushuControl = s.showKhushuBtn && !isHeightTight
                views.setViewVisibility(R.id.widget_khushu_btn, if (showKhushuControl) View.VISIBLE else View.GONE)
                val isKhushuActive = KhushuRestoreReceiver.isKhushuActive(context)
                if (isKhushuActive) {
                    views.setTextViewText(R.id.widget_khushu_btn, "الخشوع نشط")
                    views.setInt(R.id.widget_khushu_btn, "setBackgroundResource", R.drawable.widget_khushu_active_btn_bg)
                    views.setTextColor(R.id.widget_khushu_btn, 0xFF07111F.toInt())
                } else {
                    views.setTextViewText(R.id.widget_khushu_btn, "الخشوع")
                    views.setInt(R.id.widget_khushu_btn, "setBackgroundResource", R.drawable.widget_khushu_btn_bg)
                    views.setTextColor(R.id.widget_khushu_btn, 0xFFFFFFFF.toInt())
                }

                val isBottomActionsVisible = showTasbeehControls || showKhushuControl || showMarkPrayed
                views.setViewVisibility(R.id.widget_bottom_actions_row, if (isBottomActionsVisible) View.VISIBLE else View.GONE)

                appWidgetManager.updateAppWidget(appWidgetId, views)
            } catch (e: Exception) {
                Log.e(TAG, "Error rendering SalahWidgetProvider, applying safe fallback", e)
                try {
                    val fallback = RemoteViews(context.packageName, R.layout.salah_widget_layout)
                    appWidgetManager.updateAppWidget(appWidgetId, fallback)
                } catch (inner: Exception) {
                    Log.e(TAG, "Fallback widget render failed", inner)
                }
            }
        }
    }

    private data class PrayerCellInfo(
        val key: String,
        val canonicalKey: String,
        val label: String,
        val containerId: Int,
        val nameId: Int,
        val timeId: Int,
        val requestOffset: Int
    )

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
            ACTION_TOGGLE_KHUSHU -> {
                val isActive = KhushuRestoreReceiver.isKhushuActive(context)
                if (isActive) {
                    KhushuRestoreReceiver.restoreOriginalState(context)
                } else {
                    val result = KhushuRestoreReceiver.activateKhushuDirectly(context, "silent", 30, sourceKey = "", origin = "widget_ui")
                    if (result != KhushuActivationResult.ACTIVATED && result != KhushuActivationResult.ALREADY_ACTIVE) {
                        Log.e(TAG, "Failed activating Khushu from widget: $result")
                    }
                }
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            ACTION_INCREMENT_TASBEEH -> {
                WidgetRenderHelper.recordTasbeehIncrement(context, 1)
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            ACTION_RESET_TASBEEH -> {
                val prefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
                prefs.edit().putInt("widget_tasbeeh_count", 0).apply()
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            ACTION_CYCLE_DHIKR -> {
                WidgetRenderHelper.cycleDhikr(context)
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            ACTION_TOGGLE_MARK_PRAYED -> {
                WidgetRenderHelper.toggleCurrentPrayerPrayed(context)
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            ACTION_TOGGLE_PRAYER_CELL -> {
                val prayerKey = intent.getStringExtra(EXTRA_PRAYER_KEY) ?: return
                WidgetRenderHelper.togglePrayerByKey(context, prayerKey)
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            ACTION_REFRESH_WIDGET -> {
                WidgetRenderHelper.updateAllHemmatyWidgets(context)
            }
            else -> {
                super.onReceive(context, intent)
            }
        }
    }
}
