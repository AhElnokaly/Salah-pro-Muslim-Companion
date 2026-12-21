package com.salahpro.app.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.os.SystemClock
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
        private const val SETTINGS_BASE_REQUEST_CODE = 1100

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

        fun updateSingleWidget(context: Context, appWidgetId: Int) {
            if (appWidgetId == AppWidgetManager.INVALID_APPWIDGET_ID) return
            try {
                val manager = AppWidgetManager.getInstance(context)
                val options = manager.getAppWidgetOptions(appWidgetId)
                updateWidget(context, manager, appWidgetId, options)
            } catch (e: Exception) {
                Log.e(TAG, "Failed updating single widget id=$appWidgetId", e)
            }
        }

        /**
         * Resolves the appropriate mosque photo backdrop matching the widget's resolved
         * Day/Night theme so Day mode shows the bright daylight mosque and Night shows
         * the serene night mosque (with Friday daytime preserved).
         */
        internal fun resolveThemedBackdropResId(
            snapshot: WidgetRenderHelper.WidgetSnapshot,
            isDark: Boolean
        ): Int {
            val isFridayDay = snapshot.isJumuah && !isDark
            return when {
                isFridayDay -> R.drawable.widget_backdrop_friday
                isDark -> R.drawable.widget_backdrop_hero
                else -> R.drawable.widget_backdrop_light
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
                val s = WidgetRenderHelper.loadSnapshot(context)

                // Layer B & C: Per-instance appearance config (independent per appWidgetId)
                val config = WidgetAppearancePrefs.load(context, appWidgetId)
                val palette = WidgetAppearanceResolver.resolve(context, config)

                val minWidthDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0) ?: 0
                val minHeightDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 0) ?: 0
                val effectiveW = if (minWidthDp > 0) minWidthDp else 300
                val effectiveH = if (minHeightDp > 0) minHeightDp else 210

                // Responsive Content Priority Tiers
                val isVeryTightHeight = minHeightDp in 1..114
                val isCompactHeight = minHeightDp in 1..144
                val isTallHeight = minHeightDp == 0 || minHeightDp >= 180
                val isVeryTallHeight = minHeightDp == 0 || minHeightDp >= 210
                val isWidthNarrow = minWidthDp in 1..219
                val isWidthWide = minWidthDp == 0 || minWidthDp >= 250

                // Layer C: Card Backdrop (Solid / Gradient / Mosque COMPLETE or FILL + Scrim + Safe Fallback)
                val themedBackdropRes = resolveThemedBackdropResId(s, palette.isDark)
                val backdropBmp = WidgetBackdropRenderer.renderCardBackground(
                    context = context,
                    config = config,
                    palette = palette,
                    backdropResId = themedBackdropRes,
                    widthDp = effectiveW,
                    heightDp = effectiveH,
                    cornerRadiusDp = 20f
                )
                if (backdropBmp != null) {
                    views.setImageViewBitmap(R.id.widget_backdrop_layer, backdropBmp)
                } else {
                    views.setImageViewResource(R.id.widget_backdrop_layer, R.drawable.widget_main_surface_fallback)
                }

                // Wire existing actions (preserved untouched)
                val appPendingIntent = WidgetRenderHelper.launchAppPendingIntent(context, 0)
                views.setOnClickPendingIntent(R.id.widget_root, appPendingIntent)
                views.setOnClickPendingIntent(R.id.widget_clock_box, appPendingIntent)
                views.setOnClickPendingIntent(R.id.widget_next_prayer_box, appPendingIntent)

                // Unique per-instance Settings intent (guarantees instance A never opens instance B's config)
                val settingsIntent = Intent(context, SalahWidgetConfigActivity::class.java).apply {
                    action = AppWidgetManager.ACTION_APPWIDGET_CONFIGURE
                    data = Uri.parse("hemmaty://widget/salah_config/$appWidgetId")
                    putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId)
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
                }
                views.setOnClickPendingIntent(
                    R.id.widget_settings_btn,
                    PendingIntent.getActivity(
                        context,
                        SETTINGS_BASE_REQUEST_CODE + (appWidgetId and 0xFFFF),
                        settingsIntent,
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

                // 1. Calm Minimal Header
                views.setTextViewText(R.id.widget_date_text, s.shortHijriDate.ifBlank { s.hijriDate })
                views.setTextColor(R.id.widget_date_text, palette.secondaryText)
                views.setViewVisibility(R.id.widget_date_text, if (s.showDate) View.VISIBLE else View.GONE)

                views.setViewVisibility(R.id.widget_moon_icon, if (s.showMoonPhase) View.VISIBLE else View.GONE)
                views.setInt(R.id.widget_moon_icon, "setColorFilter", palette.accentTextOnSurface)

                val showCity = s.cityName.isNotEmpty() && s.cityName != "مواقيت الصلاة" && isWidthWide
                views.setViewVisibility(R.id.widget_city_group, if (showCity) View.VISIBLE else View.GONE)
                views.setTextViewText(R.id.widget_city_text, s.cityName)
                views.setTextColor(R.id.widget_city_text, palette.secondaryText)
                views.setInt(R.id.widget_city_icon, "setColorFilter", palette.accentTextOnSurface)

                views.setInt(R.id.widget_settings_icon, "setColorFilter", palette.headerIconTint)
                views.setInt(R.id.widget_refresh_icon, "setColorFilter", palette.headerIconTint)

                // 2. Optional Digital Clock (lowest height priority)
                if (s.widgetTimeZone.isNotEmpty()) {
                    try {
                        views.setString(R.id.widget_clock_time, "setTimeZone", s.widgetTimeZone)
                    } catch (_: Exception) {
                    }
                }
                val isClockVisible = s.clockStyle.equals("digital", ignoreCase = true) && isVeryTallHeight && !isWidthNarrow
                views.setViewVisibility(R.id.widget_clock_box, if (isClockVisible) View.VISIBLE else View.GONE)
                views.setTextColor(R.id.widget_clock_time, palette.primaryText)
                views.setTextColor(R.id.widget_clock_label, palette.mutedText)

                // 3. Primary Hero Focus: Next Prayer + Crisp Countdown Pill
                val isNextPrayerVisible = !s.prayerDisplay.equals("none", ignoreCase = true)
                views.setViewVisibility(R.id.widget_next_prayer_box, if (isNextPrayerVisible) View.VISIBLE else View.GONE)

                val kickerLabel = if (s.activePrayer.equals("sunrise", ignoreCase = true)) {
                    "الوقت القادم"
                } else {
                    "الصلاة القادمة"
                }
                views.setTextViewText(R.id.widget_next_prayer_kicker, kickerLabel)
                views.setTextColor(R.id.widget_next_prayer_kicker, palette.secondaryText)

                // Clean concise prayer name for hero display (strip redundant "صلاة " prefix)
                val heroPrayerName = s.nextPrayerShortTitle
                    .removePrefix("صلاة ")
                    .trim()
                    .ifEmpty { s.nextPrayerShortTitle }
                views.setTextViewText(R.id.widget_next_prayer_title, heroPrayerName)
                views.setTextColor(R.id.widget_next_prayer_title, palette.primaryText)

                // Crisp flat countdown pill background
                val pillBg = WidgetSurfaceRenderer.roundedSurface(
                    widthPx = 240,
                    heightPx = 56,
                    radiusPx = 28f,
                    fillColor = palette.countdownPillBg,
                    strokeColor = if (palette.isDark) 0 else palette.dividerColor,
                    strokeWidthPx = if (palette.isDark) 0f else 1.5f
                )
                views.setImageViewBitmap(R.id.widget_countdown_pill_bg, pillBg)
                views.setInt(R.id.widget_clock_icon, "setColorFilter", palette.countdownPillText)
                views.setTextColor(R.id.widget_chronometer, palette.countdownPillText)
                views.setTextColor(R.id.widget_remaining_text, palette.countdownPillText)

                // Battery-friendly API 24+ native Chronometer countdown
                bindCountdown(views, s)

                // Quiet Secondary Meta Line
                val showMetaRow = isNextPrayerVisible && !isVeryTightHeight
                views.setViewVisibility(R.id.widget_meta_row, if (showMetaRow) View.VISIBLE else View.GONE)
                views.setTextViewText(R.id.widget_next_prayer_time_badge, s.nextPrayerTime)
                views.setTextColor(R.id.widget_next_prayer_time_badge, palette.secondaryText)
                views.setTextColor(R.id.widget_daily_separator, palette.mutedText)

                val showDaily = s.showDailyCompletion && isWidthWide
                views.setViewVisibility(R.id.widget_daily_separator, if (showDaily) View.VISIBLE else View.GONE)
                views.setViewVisibility(R.id.widget_daily_badge, if (showDaily) View.VISIBLE else View.GONE)
                if (showDaily) {
                    views.setTextViewText(
                        R.id.widget_daily_badge,
                        "${WidgetRenderHelper.toArabicDigits(s.dailyPrayedCount)}/٥ اليوم"
                    )
                    views.setTextColor(
                        R.id.widget_daily_badge,
                        if (s.dailyPrayedCount >= 5) palette.doneText else palette.secondaryText
                    )
                }

                val contextText = s.prohibitedWindowBadge.ifEmpty { s.sunnahFastBadge }
                val showContext = s.showContextBadge && contextText.isNotEmpty() && isWidthWide && !isCompactHeight
                views.setViewVisibility(R.id.widget_context_badge, if (showContext) View.VISIBLE else View.GONE)
                if (showContext) {
                    views.setTextViewText(R.id.widget_context_badge, "• $contextText")
                    views.setTextColor(
                        R.id.widget_context_badge,
                        if (s.prohibitedWindowBadge.isNotEmpty()) palette.warningText else palette.secondaryText
                    )
                }

                // 4. Single Flat RTL Progress Bar
                val isProgressVisible = s.showProgressBar && isNextPrayerVisible
                views.setViewVisibility(R.id.widget_progress_bar, if (isProgressVisible) View.VISIBLE else View.GONE)
                if (isProgressVisible) {
                    val pbBmp = WidgetSurfaceRenderer.progressBar(
                        widthPx = 420,
                        heightPx = 10,
                        progressPercent = s.progressPercent,
                        trackColor = palette.progressTrack,
                        fillColor = palette.progressFill,
                        isRtl = true
                    )
                    views.setImageViewBitmap(R.id.widget_progress_bar_img, pbBmp)
                    val showPercent = isVeryTallHeight && !isWidthNarrow
                    views.setViewVisibility(R.id.widget_progress_percent, if (showPercent) View.VISIBLE else View.GONE)
                    views.setTextViewText(
                        R.id.widget_progress_percent,
                        "مضى ${WidgetRenderHelper.toArabicDigits(s.progressPercent)}٪ من الوقت"
                    )
                    views.setTextColor(R.id.widget_progress_percent, palette.mutedText)
                }

                // 5. Clean Open 6-Prayer Schedule Strip (no nested bordered cards per prayer)
                val isAllPrayersVisible = !isCompactHeight && s.prayerDisplay.equals("all_prayers", ignoreCase = true)
                views.setViewVisibility(R.id.widget_prayers_grid, if (isAllPrayersVisible) View.VISIBLE else View.GONE)
                if (isAllPrayersVisible) {
                    val stripBg = WidgetSurfaceRenderer.roundedSurface(
                        widthPx = 560,
                        heightPx = 96,
                        radiusPx = 22f,
                        fillColor = palette.scheduleStripBg,
                        strokeColor = palette.dividerColor,
                        strokeWidthPx = 1.2f
                    )
                    views.setImageViewBitmap(R.id.widget_prayers_strip_bg, stripBg)

                    val activeCellBg = WidgetSurfaceRenderer.roundedSurface(
                        widthPx = 108,
                        heightPx = 88,
                        radiusPx = 18f,
                        fillColor = palette.accentBg
                    )

                    val tz = if (s.widgetTimeZone.isNotBlank()) TimeZone.getTimeZone(s.widgetTimeZone) else TimeZone.getDefault()
                    val cal = Calendar.getInstance(tz)
                    val isFriday = s.isJumuah || cal.get(Calendar.DAY_OF_WEEK) == Calendar.FRIDAY
                    val nowMin = cal.get(Calendar.HOUR_OF_DAY) * 60 + cal.get(Calendar.MINUTE)

                    val prayers = listOf(
                        PrayerCellInfo("fajr", "Fajr", "الفجر", s.fajr, R.id.cell_fajr, R.id.cell_fajr_bg, R.id.text_fajr_name, R.id.widget_time_fajr, R.id.state_fajr, 1),
                        PrayerCellInfo("sunrise", "Sunrise", "الشروق", s.sunrise, R.id.cell_sunrise, R.id.cell_sunrise_bg, R.id.text_sunrise_name, R.id.widget_time_sunrise, R.id.state_sunrise, 2),
                        PrayerCellInfo("dhuhr", "Dhuhr", if (isFriday) "الجمعة" else "الظهر", s.dhuhr, R.id.cell_dhuhr, R.id.cell_dhuhr_bg, R.id.text_dhuhr_name, R.id.widget_time_dhuhr, R.id.state_dhuhr, 3),
                        PrayerCellInfo("asr", "Asr", "العصر", s.asr, R.id.cell_asr, R.id.cell_asr_bg, R.id.text_asr_name, R.id.widget_time_asr, R.id.state_asr, 4),
                        PrayerCellInfo("maghrib", "Maghrib", "المغرب", s.maghrib, R.id.cell_maghrib, R.id.cell_maghrib_bg, R.id.text_maghrib_name, R.id.widget_time_maghrib, R.id.state_maghrib, 5),
                        PrayerCellInfo("isha", "Isha", "العشاء", s.isha, R.id.cell_isha, R.id.cell_isha_bg, R.id.text_isha_name, R.id.widget_time_isha, R.id.state_isha, 6)
                    )

                    for (cell in prayers) {
                        val isActive = cell.key.equals(s.activePrayer, ignoreCase = true)
                        val isSunrise = cell.key == "sunrise"
                        val isPrayed = !isSunrise && s.prayedTodayMap[cell.canonicalKey] == true
                        val isArrived = !isSunrise && WidgetRenderHelper.isPrayerTimeArrived(cell.canonicalKey, s, nowMin)

                        views.setTextViewText(cell.nameId, cell.label)
                        views.setTextViewText(cell.timeId, stripMeridiem(cell.timeRaw))

                        if (!isSunrise && (isArrived || isPrayed)) {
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

                        // Highlight ONLY the active/next prayer; keep all others calm & open.
                        if (isActive) {
                            views.setViewVisibility(cell.bgId, View.VISIBLE)
                            views.setImageViewBitmap(cell.bgId, activeCellBg)
                            views.setTextColor(cell.nameId, palette.onAccentFg)
                            views.setTextColor(cell.timeId, palette.onAccentFg)
                            views.setViewVisibility(cell.stateId, View.VISIBLE)
                            views.setTextViewText(cell.stateId, if (isPrayed) "✓" else "•")
                            views.setTextColor(cell.stateId, palette.onAccentFg)
                        } else {
                            views.setViewVisibility(cell.bgId, View.INVISIBLE)
                            when {
                                isPrayed -> {
                                    views.setTextColor(cell.nameId, palette.doneText)
                                    views.setTextColor(cell.timeId, palette.primaryText)
                                    views.setViewVisibility(cell.stateId, View.VISIBLE)
                                    views.setTextViewText(cell.stateId, "✓")
                                    views.setTextColor(cell.stateId, palette.doneText)
                                }
                                isSunrise -> {
                                    views.setTextColor(cell.nameId, palette.mutedText)
                                    views.setTextColor(cell.timeId, palette.secondaryText)
                                    views.setViewVisibility(cell.stateId, View.INVISIBLE)
                                }
                                isArrived -> {
                                    views.setTextColor(cell.nameId, palette.secondaryText)
                                    views.setTextColor(cell.timeId, palette.primaryText)
                                    views.setViewVisibility(cell.stateId, View.INVISIBLE)
                                }
                                else -> {
                                    views.setTextColor(cell.nameId, palette.mutedText)
                                    views.setTextColor(cell.timeId, palette.secondaryText)
                                    views.setViewVisibility(cell.stateId, View.INVISIBLE)
                                }
                            }
                        }
                    }
                }

                // 6. Quiet Optional Dhikr Quote (hidden before primary actions when space tightens)
                val isDhikrVisible = s.showDhikr && isVeryTallHeight && !isWidthNarrow
                views.setViewVisibility(R.id.widget_dhikr_text, if (isDhikrVisible) View.VISIBLE else View.GONE)
                if (isDhikrVisible) {
                    views.setTextViewText(R.id.widget_dhikr_text, s.dhikrText)
                    views.setTextColor(R.id.widget_dhikr_text, palette.secondaryText)
                }

                // 7. Flat Bottom Action Bar
                val showMarkPrayed = s.showMarkPrayedBtn && !isVeryTightHeight
                val showTasbeehControls = s.showSubhaBtn && isTallHeight
                val showKhushuControl = s.showKhushuBtn && isTallHeight && !isWidthNarrow
                val isBottomActionsVisible = showMarkPrayed || showTasbeehControls || showKhushuControl
                views.setViewVisibility(R.id.widget_bottom_actions_row, if (isBottomActionsVisible) View.VISIBLE else View.GONE)

                if (showMarkPrayed) {
                    views.setViewVisibility(R.id.widget_mark_prayed_btn, View.VISIBLE)
                    val markBgColor = if (s.isCurrentPrayed) palette.doneSoftBg else palette.accentBg
                    val markFgColor = if (s.isCurrentPrayed) palette.doneText else palette.onAccentFg
                    val markBorderColor = if (s.isCurrentPrayed) WidgetAppearanceResolver.withAlpha(palette.doneText, 90) else 0
                    val markBmp = WidgetSurfaceRenderer.roundedSurface(
                        widthPx = 260,
                        heightPx = 72,
                        radiusPx = 22f,
                        fillColor = markBgColor,
                        strokeColor = markBorderColor,
                        strokeWidthPx = if (markBorderColor != 0) 1.5f else 0f
                    )
                    views.setImageViewBitmap(R.id.widget_mark_prayed_bg, markBmp)
                    val label = when {
                        s.isCurrentPrayed && isWidthNarrow -> "✓ تم"
                        s.isCurrentPrayed -> "✓ تم: ${s.currentObligatoryArabic}"
                        isWidthNarrow -> "تسجيل"
                        else -> "تسجيل الصلاة"
                    }
                    views.setTextViewText(R.id.widget_mark_prayed_text, label)
                    views.setTextColor(R.id.widget_mark_prayed_text, markFgColor)
                } else {
                    views.setViewVisibility(R.id.widget_mark_prayed_btn, View.GONE)
                }

                val secondaryBtnBmp = WidgetSurfaceRenderer.roundedSurface(
                    widthPx = 220,
                    heightPx = 72,
                    radiusPx = 22f,
                    fillColor = palette.secondaryBtnBg,
                    strokeColor = palette.secondaryBtnBorder,
                    strokeWidthPx = 1.5f
                )

                if (showTasbeehControls) {
                    views.setViewVisibility(R.id.widget_tasbeeh_btn, View.VISIBLE)
                    views.setImageViewBitmap(R.id.widget_tasbeeh_bg, secondaryBtnBmp)
                    val tasbeehLabel = if (isWidthNarrow) {
                        WidgetRenderHelper.toArabicDigits(s.tasbeehCount)
                    } else {
                        WidgetRenderHelper.formatTasbeehButtonLabel("التسبيح", s.tasbeehCount)
                    }
                    views.setTextViewText(R.id.widget_tasbeeh_text, tasbeehLabel)
                    views.setTextColor(R.id.widget_tasbeeh_text, palette.secondaryBtnText)

                    val showReset = s.tasbeehCount > 0 && !isWidthNarrow
                    views.setViewVisibility(R.id.widget_tasbeeh_reset_btn, if (showReset) View.VISIBLE else View.GONE)
                    if (showReset) {
                        val resetBmp = WidgetSurfaceRenderer.roundedSurface(
                            widthPx = 68,
                            heightPx = 72,
                            radiusPx = 22f,
                            fillColor = palette.secondaryBtnBg,
                            strokeColor = palette.secondaryBtnBorder,
                            strokeWidthPx = 1.5f
                        )
                        views.setImageViewBitmap(R.id.widget_tasbeeh_reset_bg, resetBmp)
                        views.setInt(R.id.widget_tasbeeh_reset_icon, "setColorFilter", palette.secondaryBtnText)
                    }
                } else {
                    views.setViewVisibility(R.id.widget_tasbeeh_btn, View.GONE)
                    views.setViewVisibility(R.id.widget_tasbeeh_reset_btn, View.GONE)
                }

                if (showKhushuControl) {
                    views.setViewVisibility(R.id.widget_khushu_btn, View.VISIBLE)
                    val isKhushuActive = KhushuRestoreReceiver.isKhushuActive(context)
                    if (isKhushuActive) {
                        val khushuActiveBmp = WidgetSurfaceRenderer.roundedSurface(
                            widthPx = 180,
                            heightPx = 72,
                            radiusPx = 22f,
                            fillColor = palette.accentBg
                        )
                        views.setImageViewBitmap(R.id.widget_khushu_bg, khushuActiveBmp)
                        views.setTextViewText(R.id.widget_khushu_text, "الخشوع نشط")
                        views.setTextColor(R.id.widget_khushu_text, palette.onAccentFg)
                    } else {
                        views.setImageViewBitmap(R.id.widget_khushu_bg, secondaryBtnBmp)
                        views.setTextViewText(R.id.widget_khushu_text, "الخشوع")
                        views.setTextColor(R.id.widget_khushu_text, palette.secondaryBtnText)
                    }
                } else {
                    views.setViewVisibility(R.id.widget_khushu_btn, View.GONE)
                }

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

        private fun bindCountdown(views: RemoteViews, snapshot: WidgetRenderHelper.WidgetSnapshot) {
            val useChronometer = snapshot.showLiveChronometer && snapshot.remainingMinutes in 1..90
            if (useChronometer && snapshot.remainingMs > 0L) {
                val base = SystemClock.elapsedRealtime() + snapshot.remainingMs
                views.setViewVisibility(R.id.widget_chronometer, View.VISIBLE)
                views.setViewVisibility(R.id.widget_remaining_text, View.GONE)
                views.setChronometerCountDown(R.id.widget_chronometer, true)
                views.setChronometer(R.id.widget_chronometer, base, "%s", true)
            } else {
                views.setViewVisibility(R.id.widget_chronometer, View.GONE)
                views.setViewVisibility(R.id.widget_remaining_text, View.VISIBLE)
                views.setTextViewText(R.id.widget_remaining_text, snapshot.remainingText)
            }
        }

        private fun stripMeridiem(raw: String): String {
            return raw.replace(Regex("""\s*[صم]\s*$"""), "")
                .replace(Regex("""\s*(AM|PM)\s*$""", RegexOption.IGNORE_CASE), "")
                .trim()
        }
    }

    private data class PrayerCellInfo(
        val key: String,
        val canonicalKey: String,
        val label: String,
        val timeRaw: String,
        val containerId: Int,
        val bgId: Int,
        val nameId: Int,
        val timeId: Int,
        val stateId: Int,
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

    override fun onDeleted(context: Context, appWidgetIds: IntArray) {
        super.onDeleted(context, appWidgetIds)
        // Clean up only the deleted widget instances' appearance preferences.
        WidgetAppearancePrefs.deleteAll(context, appWidgetIds)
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
