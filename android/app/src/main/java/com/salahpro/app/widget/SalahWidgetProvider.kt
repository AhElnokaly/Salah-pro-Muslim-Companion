package com.salahpro.app.widget

import android.app.AlarmManager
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
import com.salahpro.app.plugins.KhushuAudioService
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
        const val ACTION_TOGGLE_THEME_MODE = "com.salahpro.app.widget.ACTION_TOGGLE_THEME_MODE"
        const val ACTION_ACCEPT_CITY_CHANGE = "com.salahpro.app.widget.ACTION_ACCEPT_CITY_CHANGE"
        const val EXTRA_PRAYER_KEY = "extra_prayer_key"
        const val EXTRA_THEME_WIDGET_ID = "extra_theme_widget_id"

        private const val KHUSHU_TOGGLE_REQUEST_CODE = 1001
        private const val TASBEEH_REQUEST_CODE = 1002
        private const val TASBEEH_RESET_REQUEST_CODE = 1003
        private const val CYCLE_DHIKR_REQUEST_CODE = 1004
        private const val REFRESH_WIDGET_REQUEST_CODE = 1005
        private const val MARK_PRAYED_REQUEST_CODE = 1006
        private const val PRAYER_CELL_BASE_REQUEST_CODE = 1010
        private const val SETTINGS_BASE_REQUEST_CODE = 1100
        private const val COUNT_UP_END_REQUEST_CODE = 1201
        private const val PROGRESS_TICK_REQUEST_CODE = 1202
        private const val PROGRESS_TICK_INTERVAL_MS = 5 * 60_000L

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
         * Single shared rendering path used by BOTH the real home-screen widget
         * AND SalahWidgetConfigActivity's live preview (via RemoteViews.apply).
         *
         * Guarantees 100% visual parity between preview and home-screen widget:
         * - Passing [overrideTheme] previews draft Day/Night without saving.
         * - Passing [forPreview] = true skips wiring click PendingIntents so
         *   tapping the preview cannot trigger broadcasts or close the screen.
         */
        internal fun buildRemoteViews(
            context: Context,
            appWidgetId: Int,
            options: Bundle? = null,
            overrideTheme: WidgetThemeMode? = null,
            overrideLook: WidgetLook? = null,
            overrideShowPhoto: Boolean? = null,
            overrideScene: WidgetBackdropScene? = null,
            forPreview: Boolean = false
        ): RemoteViews {
            val s = WidgetRenderHelper.loadSnapshot(context)

            // Explicit Day / Night theme & visual look saved independently per appWidgetId
            val resolvedTheme = WidgetAppearanceResolver.normalizeExplicitTheme(
                context,
                overrideTheme ?: WidgetAppearancePrefs.resolveEffectiveThemeMode(context, appWidgetId, s)
            )
            val resolvedLook = overrideLook ?: WidgetAppearancePrefs.loadLook(context, appWidgetId)
            val resolvedShowPhoto = overrideShowPhoto ?: WidgetAppearancePrefs.loadShowPhoto(context, appWidgetId)
            val resolvedScene = overrideScene ?: WidgetAppearancePrefs.loadBackdropScene(context, appWidgetId)
            if (resolvedLook == WidgetLook.LOOK_A || resolvedLook == WidgetLook.LOOK_B) {
                return SalahWidgetLookRenderer.buildLookRemoteViews(
                    context = context,
                    appWidgetId = appWidgetId,
                    look = resolvedLook,
                    options = options,
                    resolvedTheme = resolvedTheme,
                    snapshot = s,
                    forPreview = forPreview,
                    showPhoto = resolvedShowPhoto,
                    backdropScene = resolvedScene,
                    actionTargetClass = if (resolvedLook == WidgetLook.LOOK_B) {
                        PrayerHubPremiumWidgetProvider::class.java
                    } else {
                        SalahWidgetProvider::class.java
                    }
                )
            }

            val views = RemoteViews(context.packageName, R.layout.salah_widget_layout)
            val palette = WidgetAppearanceResolver.resolveMainDayNight(resolvedTheme)

            val minWidthDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0) ?: 0
            val minHeightDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 0) ?: 0
            val effectiveW = if (minWidthDp > 0) minWidthDp else 300
            val effectiveH = if (minHeightDp > 0) minHeightDp else 210

            // Responsive Content Priority Tiers (tuned for 12/13/24sp fonts on Samsung One UI 4x3)
            // Hide order when height is tight: (1) digital clock, (2) dhikr, (3) schedule heading.
            val isVeryTightHeight = minHeightDp in 1..114
            val isCompactHeight = minHeightDp in 1..144
            val isTallHeight = minHeightDp == 0 || minHeightDp >= 180
            val isHeadingRoomAvailable = minHeightDp == 0 || minHeightDp >= 320
            val isVeryTallHeight = minHeightDp == 0 || minHeightDp >= 360
            val isWidthNarrow = minWidthDp in 1..219
            val isWidthWide = minWidthDp == 0 || minWidthDp >= 250

            // Single Flat Rounded Card Surface (Day or Night, subtle 1dp hairline border)
            val cardW = (effectiveW * 1.6f).toInt().coerceIn(280, 680)
            val cardH = (effectiveH * 1.6f).toInt().coerceIn(160, 480)
            val cardRadiusPx = 20f * (cardW.toFloat() / effectiveW.toFloat())
            val strokePx = 1f * (cardW.toFloat() / effectiveW.toFloat())
            val cardBg = WidgetSurfaceRenderer.roundedSurface(
                widthPx = cardW,
                heightPx = cardH,
                radiusPx = cardRadiusPx,
                fillColor = palette.surfaceBg,
                strokeColor = palette.surfaceBorder,
                strokeWidthPx = strokePx
            )
            views.setImageViewBitmap(R.id.widget_backdrop_layer, cardBg)

            // Wire actions ONLY for real home-screen widget (preserved untouched)
            val flags = WidgetRenderHelper.pendingIntentFlags()
            val appPendingIntent = if (!forPreview) WidgetRenderHelper.launchAppPendingIntent(context, 0) else null
            if (!forPreview && appPendingIntent != null) {
                // Only intentional targets open the app (prevents accidental launches when tapping margins or near icons)
                views.setOnClickPendingIntent(R.id.widget_clock_box, appPendingIntent)
                views.setOnClickPendingIntent(R.id.widget_next_prayer_box, appPendingIntent)

                // Unique per-instance Settings intent (instance A never opens instance B's config)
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
            }

            // A. Refined Header: Lunar Phase + Hijri Date + Quiet Occasion Dot | Location + Outlined Controls
            val tz = if (s.widgetTimeZone.isNotBlank()) TimeZone.getTimeZone(s.widgetTimeZone) else TimeZone.getDefault()
            val cal = Calendar.getInstance(tz)
            val isFriday = s.isJumuah || cal.get(Calendar.DAY_OF_WEEK) == Calendar.FRIDAY
            val nowMin = cal.get(Calendar.HOUR_OF_DAY) * 60 + cal.get(Calendar.MINUTE)
            val hijriDay = WidgetRenderHelper.extractHijriDay(s.hijriDate) ?: 1

            views.setTextViewText(R.id.widget_date_text, s.shortHijriDate.ifBlank { s.hijriDate })
            views.setTextColor(R.id.widget_date_text, palette.secondaryText)
            views.setViewVisibility(R.id.widget_date_text, if (s.showDate) View.VISIBLE else View.GONE)

            val isWhiteDays = hijriDay in listOf(13, 14, 15)
            val showOccasionDot = s.showDate && (isFriday || isWhiteDays)
            views.setViewVisibility(R.id.widget_header_occasion_dot, if (showOccasionDot) View.VISIBLE else View.GONE)
            if (showOccasionDot) {
                views.setInt(R.id.widget_header_occasion_dot, "setColorFilter", palette.goldColor)
                val desc = if (isFriday) "يوم الجمعة" else "الأيام البيض"
                views.setContentDescription(R.id.widget_header_occasion_dot, desc)
            }

            views.setViewVisibility(R.id.widget_moon_icon, if (s.showMoonPhase) View.VISIBLE else View.GONE)
            if (s.showMoonPhase) {
                val moonBmp = WidgetSurfaceRenderer.moonPhaseBitmap(
                    hijriDay = hijriDay,
                    sizePx = 64,
                    isDarkSurface = palette.isDark
                )
                views.setImageViewBitmap(R.id.widget_moon_icon, moonBmp)
            }

            val showCity = s.cityName.isNotEmpty() && s.cityName != "مواقيت الصلاة" && isWidthWide
            views.setViewVisibility(R.id.widget_city_group, if (showCity) View.VISIBLE else View.GONE)
            views.setViewVisibility(R.id.widget_header_sep_city, if (showCity && s.showDate) View.VISIBLE else View.GONE)
            views.setInt(R.id.widget_header_sep_city, "setBackgroundColor", palette.dividerColor)
            views.setTextViewText(R.id.widget_city_text, s.cityName)
            views.setTextColor(R.id.widget_city_text, palette.secondaryText)
            views.setInt(R.id.widget_city_icon, "setColorFilter", palette.accentText)

            val controlBtnBmp = WidgetSurfaceRenderer.roundedSurface(
                widthPx = 64,
                heightPx = 64,
                radiusPx = 32f,
                fillColor = palette.controlBtnBg,
                strokeColor = palette.controlBtnBorder,
                strokeWidthPx = 2f
            )
            views.setImageViewBitmap(R.id.widget_settings_bg, controlBtnBmp)
            views.setImageViewBitmap(R.id.widget_refresh_bg, controlBtnBmp)
            views.setInt(R.id.widget_settings_icon, "setColorFilter", palette.headerIconTint)
            views.setInt(R.id.widget_refresh_icon, "setColorFilter", palette.headerIconTint)

            // Subtle horizontal hairline separating header from hero
            views.setInt(R.id.widget_header_divider, "setBackgroundColor", palette.dividerColor)

            // Optional Digital Clock (lowest height priority — hidden on tight 4x3 heights)
            if (s.widgetTimeZone.isNotEmpty()) {
                try {
                    views.setString(R.id.widget_clock_time, "setTimeZone", s.widgetTimeZone)
                } catch (_: Exception) {
                }
            }
            // Digital clock is hidden FIRST when height is tight (requires extra-tall space above 4x3)
            val isExtraTallHeight = minHeightDp >= 390
            val isClockVisible = s.clockStyle.equals("digital", ignoreCase = true) && isExtraTallHeight && !isWidthNarrow
            views.setViewVisibility(R.id.widget_clock_box, if (isClockVisible) View.VISIBLE else View.GONE)
            views.setTextColor(R.id.widget_clock_time, palette.primaryText)
            views.setTextColor(R.id.widget_clock_label, palette.mutedText)

            // B. Primary Hero Focus: Count-Up (+) for first 25% (max 60m) then Next Prayer Countdown
            val isNextPrayerVisible = !s.prayerDisplay.equals("none", ignoreCase = true)
            views.setViewVisibility(R.id.widget_next_prayer_box, if (isNextPrayerVisible) View.VISIBLE else View.GONE)

            val nextPrayerLabel = s.nextPrayerShortTitle
                .removePrefix("صلاة ")
                .trim()
                .ifEmpty { s.nextPrayerShortTitle }

            val kickerLabel = when {
                s.isCountUp -> "الوقت الحالي"
                s.activePrayer.equals("sunrise", ignoreCase = true) -> "الوقت القادم"
                else -> "الصلاة القادمة"
            }
            views.setTextViewText(R.id.widget_next_prayer_kicker, kickerLabel)
            views.setTextColor(R.id.widget_next_prayer_kicker, if (s.isCountUp) palette.accentText else palette.secondaryText)

            val heroPrayerName = if (s.isCountUp && s.currentPrayerDisplayLabel.isNotBlank()) {
                s.currentPrayerDisplayLabel
            } else {
                nextPrayerLabel
            }
            val heroPrayerKey = if (s.isCountUp) s.currentObligatoryPrayer.lowercase() else s.activePrayer.lowercase()
            views.setImageViewResource(R.id.widget_next_prayer_icon, resolvePrayerIconRes(heroPrayerKey))
            views.setInt(R.id.widget_next_prayer_icon, "setColorFilter", palette.accentText)
            views.setTextViewText(R.id.widget_next_prayer_title, heroPrayerName)
            views.setTextColor(R.id.widget_next_prayer_title, palette.primaryText)

            val timerColor = if (s.isCountUp) palette.accentText else palette.primaryText
            views.setInt(R.id.widget_clock_icon, "setColorFilter", palette.accentText)
            views.setTextColor(R.id.widget_chronometer, timerColor)
            views.setTextColor(R.id.widget_remaining_text, timerColor)
            bindCountdown(views, s)
            if (!forPreview) {
                scheduleCountUpTransition(context, s)
            }

            // Quiet Secondary Meta Line (next prayer time during count-up, or current next time; daily count lives in section C)
            val showMetaRow = isNextPrayerVisible && !isVeryTightHeight
            views.setViewVisibility(R.id.widget_meta_row, if (showMetaRow) View.VISIBLE else View.GONE)
            val metaTimeText = if (s.isCountUp) {
                "التالية: $nextPrayerLabel ${s.nextPrayerTime}"
            } else {
                s.nextPrayerTime
            }
            views.setTextViewText(R.id.widget_next_prayer_time_badge, metaTimeText)
            views.setTextColor(R.id.widget_next_prayer_time_badge, palette.secondaryText)
            views.setViewVisibility(R.id.widget_daily_separator, View.GONE)
            views.setViewVisibility(R.id.widget_daily_badge, View.GONE)

            // Only show concise prohibited-window warnings here; Friday & White Days moved to quiet gold header dot
            val contextText = s.prohibitedWindowBadge
            val showContext = s.showContextBadge && contextText.isNotEmpty() && isWidthWide && !isCompactHeight
            views.setViewVisibility(R.id.widget_context_badge, if (showContext) View.VISIBLE else View.GONE)
            if (showContext) {
                views.setTextViewText(R.id.widget_context_badge, "• $contextText")
                views.setTextColor(R.id.widget_context_badge, palette.warningText)
            }

            // C. Hero-style 4-stage color-coded quarter progress track with milestone dots
            val isProgressVisible = s.showProgressBar && isNextPrayerVisible
            views.setViewVisibility(R.id.widget_progress_bar, if (isProgressVisible) View.VISIBLE else View.GONE)
            if (isProgressVisible) {
                views.setViewVisibility(
                    R.id.widget_progress_header_row,
                    if (s.showDailyCompletion && !isVeryTightHeight) View.VISIBLE else View.GONE
                )
                val currentLabel = s.currentPrayerDisplayLabel.ifBlank { s.currentObligatoryArabic }
                views.setTextViewText(R.id.widget_progress_title, "الحالية: $currentLabel")
                views.setTextColor(R.id.widget_progress_title, palette.accentText)
                views.setTextViewText(R.id.widget_progress_percent, "التالية: $nextPrayerLabel")
                views.setTextColor(R.id.widget_progress_percent, palette.goldColor)

                val pbBmp = WidgetSurfaceRenderer.fourStageProgressBar(
                    widthPx = 560,
                    heightPx = 30,
                    progressPercent = s.progressPercent,
                    palette = palette,
                    isRtl = true
                )
                views.setImageViewBitmap(R.id.widget_progress_bar_img, pbBmp)
            }

            // Ornamental Hairline Divider with Centered Diamond
            val isAllPrayersVisible = !isCompactHeight && s.prayerDisplay.equals("all_prayers", ignoreCase = true)
            views.setViewVisibility(R.id.widget_schedule_divider_row, if (isAllPrayersVisible) View.VISIBLE else View.GONE)
            views.setInt(R.id.widget_schedule_divider_right, "setBackgroundColor", palette.dividerColor)
            views.setInt(R.id.widget_schedule_divider_left, "setBackgroundColor", palette.dividerColor)
            views.setInt(R.id.widget_schedule_diamond, "setColorFilter", palette.diamondAccent)

            // D. Prayer Schedule Heading + Open 6-Prayer Row with Subtle Vertical Hairlines
            val showScheduleHeading = isAllPrayersVisible && isHeadingRoomAvailable && !isWidthNarrow
            views.setViewVisibility(R.id.widget_schedule_heading_row, if (showScheduleHeading) View.VISIBLE else View.GONE)
            views.setInt(R.id.widget_schedule_heading_icon, "setColorFilter", palette.accentText)
            views.setTextColor(R.id.widget_schedule_heading_text, palette.secondaryText)

            views.setViewVisibility(R.id.widget_prayers_grid, if (isAllPrayersVisible) View.VISIBLE else View.GONE)
            if (isAllPrayersVisible) {
                val cellDividerIds = intArrayOf(
                    R.id.cell_div_1,
                    R.id.cell_div_2,
                    R.id.cell_div_3,
                    R.id.cell_div_4,
                    R.id.cell_div_5
                )
                for (divId in cellDividerIds) {
                    views.setInt(divId, "setBackgroundColor", palette.dividerColor)
                }

                // Solid accent fill for the highlighted prayer column (current during count-up, next during countdown)
                val activeCellBg = WidgetSurfaceRenderer.roundedSurface(
                    widthPx = 104,
                    heightPx = 110,
                    radiusPx = 18f,
                    fillColor = palette.accentBg
                )
                val highlightedPrayerKey = if (s.isCountUp) {
                    s.currentObligatoryPrayer.lowercase()
                } else {
                    s.activePrayer.lowercase()
                }

                val prayers = listOf(
                    PrayerCellInfo("fajr", "Fajr", "الفجر", s.fajr, R.id.cell_fajr, R.id.cell_fajr_bg, R.id.cell_fajr_top_bar, R.id.text_fajr_name, R.id.widget_time_fajr, R.id.state_fajr, 1),
                    PrayerCellInfo("sunrise", "Sunrise", "الشروق", s.sunrise, R.id.cell_sunrise, R.id.cell_sunrise_bg, R.id.cell_sunrise_top_bar, R.id.text_sunrise_name, R.id.widget_time_sunrise, R.id.state_sunrise, 2),
                    PrayerCellInfo("dhuhr", "Dhuhr", if (isFriday) "الجمعة" else "الظهر", s.dhuhr, R.id.cell_dhuhr, R.id.cell_dhuhr_bg, R.id.cell_dhuhr_top_bar, R.id.text_dhuhr_name, R.id.widget_time_dhuhr, R.id.state_dhuhr, 3),
                    PrayerCellInfo("asr", "Asr", "العصر", s.asr, R.id.cell_asr, R.id.cell_asr_bg, R.id.cell_asr_top_bar, R.id.text_asr_name, R.id.widget_time_asr, R.id.state_asr, 4),
                    PrayerCellInfo("maghrib", "Maghrib", "المغرب", s.maghrib, R.id.cell_maghrib, R.id.cell_maghrib_bg, R.id.cell_maghrib_top_bar, R.id.text_maghrib_name, R.id.widget_time_maghrib, R.id.state_maghrib, 5),
                    PrayerCellInfo("isha", "Isha", "العشاء", s.isha, R.id.cell_isha, R.id.cell_isha_bg, R.id.cell_isha_top_bar, R.id.text_isha_name, R.id.widget_time_isha, R.id.state_isha, 6)
                )

                for (cell in prayers) {
                    val isActive = cell.key.equals(highlightedPrayerKey, ignoreCase = true)
                    val isSunrise = cell.key == "sunrise"
                    val isPrayed = !isSunrise && s.prayedTodayMap[cell.canonicalKey] == true
                    val isArrived = !isSunrise && WidgetRenderHelper.isPrayerTimeArrived(cell.canonicalKey, s, nowMin)

                    views.setTextViewText(cell.nameId, cell.label)
                    views.setTextViewText(cell.timeId, stripMeridiem(cell.timeRaw))

                    if (!forPreview) {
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
                        } else if (appPendingIntent != null) {
                            views.setOnClickPendingIntent(cell.containerId, appPendingIntent)
                        }
                    }

                    if (isActive) {
                        views.setViewVisibility(cell.bgId, View.VISIBLE)
                        views.setImageViewBitmap(cell.bgId, activeCellBg)
                        // Hide top bar on solid accent fill (same-color bar would be invisible/redundant)
                        views.setViewVisibility(cell.topBarId, View.INVISIBLE)
                        views.setTextColor(cell.nameId, palette.onAccentFg)
                        views.setTextColor(cell.timeId, palette.onAccentFg)
                        views.setViewVisibility(cell.stateId, View.VISIBLE)
                        views.setTextViewText(cell.stateId, if (isPrayed) "✓" else "•")
                        views.setTextColor(cell.stateId, palette.onAccentFg)
                    } else {
                        views.setViewVisibility(cell.bgId, View.INVISIBLE)
                        views.setViewVisibility(cell.topBarId, View.INVISIBLE)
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
                                views.setTextColor(cell.timeId, palette.mutedText)
                                views.setViewVisibility(cell.stateId, View.INVISIBLE)
                            }
                            isArrived -> {
                                // Calm muted amber-gold tint for arrived obligatory prayers not yet logged
                                views.setTextColor(cell.nameId, palette.goldColor)
                                views.setTextColor(cell.timeId, palette.primaryText)
                                views.setViewVisibility(cell.stateId, View.VISIBLE)
                                views.setTextViewText(cell.stateId, "•")
                                views.setTextColor(cell.stateId, palette.goldColor)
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

            // E. Decorated Dhikr Section (flanking thin hairlines + leaf icon + heading)
            val isDhikrVisible = s.showDhikr && s.dhikrText.isNotBlank() && isVeryTallHeight && !isWidthNarrow
            views.setViewVisibility(R.id.widget_dhikr_section, if (isDhikrVisible) View.VISIBLE else View.GONE)
            if (isDhikrVisible) {
                views.setInt(R.id.widget_dhikr_line_right, "setBackgroundColor", palette.dividerColor)
                views.setInt(R.id.widget_dhikr_line_left, "setBackgroundColor", palette.dividerColor)
                views.setInt(R.id.widget_dhikr_icon, "setColorFilter", palette.accentText)
                views.setTextColor(R.id.widget_dhikr_label, palette.secondaryText)
                views.setTextViewText(R.id.widget_dhikr_text, s.dhikrText)
                views.setTextColor(R.id.widget_dhikr_text, palette.mutedText)
            }

            // F. Flat Bottom Action Bar (hide Mark Prayed button completely once prayer is recorded)
            val showMarkPrayed = s.showMarkPrayedBtn && !isVeryTightHeight && !s.isCurrentPrayed
            val showTasbeehControls = s.showSubhaBtn && isTallHeight
            val showKhushuControl = s.showKhushuBtn && isTallHeight && !isWidthNarrow
            val isBottomActionsVisible = showMarkPrayed || showTasbeehControls || showKhushuControl
            views.setViewVisibility(R.id.widget_bottom_actions_row, if (isBottomActionsVisible) View.VISIBLE else View.GONE)

            if (showMarkPrayed) {
                views.setViewVisibility(R.id.widget_mark_prayed_btn, View.VISIBLE)
                val markBmp = WidgetSurfaceRenderer.roundedSurface(
                    widthPx = 260,
                    heightPx = 72,
                    radiusPx = 20f,
                    fillColor = palette.accentBg
                )
                views.setImageViewBitmap(R.id.widget_mark_prayed_bg, markBmp)
                val label = if (isWidthNarrow) "تسجيل" else "تسجيل الصلاة"
                views.setTextViewText(R.id.widget_mark_prayed_text, label)
                views.setTextColor(R.id.widget_mark_prayed_text, palette.onAccentFg)
            } else {
                views.setViewVisibility(R.id.widget_mark_prayed_btn, View.GONE)
            }

            val secondaryBtnBmp = WidgetSurfaceRenderer.roundedSurface(
                widthPx = 220,
                heightPx = 72,
                radiusPx = 24f,
                fillColor = palette.secondaryBtnBg,
                strokeColor = palette.secondaryBtnBorder,
                strokeWidthPx = 2f
            )

            if (showTasbeehControls) {
                views.setViewVisibility(R.id.widget_tasbeeh_btn, View.VISIBLE)
                val isMilestone = s.tasbeehCount > 0 && (s.tasbeehCount % 33 == 0 || s.tasbeehCount % 100 == 0)
                val tasbeehBtnBmp = if (isMilestone) {
                    WidgetSurfaceRenderer.roundedSurface(
                        widthPx = 220,
                        heightPx = 72,
                        radiusPx = 24f,
                        fillColor = palette.activeCellBg,
                        strokeColor = palette.accentText,
                        strokeWidthPx = 3f
                    )
                } else {
                    secondaryBtnBmp
                }
                views.setImageViewBitmap(R.id.widget_tasbeeh_bg, tasbeehBtnBmp)
                views.setInt(R.id.widget_tasbeeh_icon, "setColorFilter", palette.accentText)
                val target = WidgetRenderHelper.tasbeehMilestoneTarget(s.tasbeehCount)
                val tasbeehLabel = if (isWidthNarrow) {
                    "${WidgetRenderHelper.toArabicDigits(s.tasbeehCount)}/${WidgetRenderHelper.toArabicDigits(target)}"
                } else {
                    "التسبيح ${WidgetRenderHelper.toArabicDigits(s.tasbeehCount)}/${WidgetRenderHelper.toArabicDigits(target)}"
                }
                views.setTextViewText(R.id.widget_tasbeeh_text, tasbeehLabel)
                views.setTextColor(
                    R.id.widget_tasbeeh_text,
                    if (isMilestone) palette.activeCellText else palette.secondaryBtnText
                )

                val showReset = s.tasbeehCount > 0 && !isWidthNarrow
                views.setViewVisibility(R.id.widget_tasbeeh_reset_btn, if (showReset) View.VISIBLE else View.GONE)
                if (showReset) {
                    val resetBmp = WidgetSurfaceRenderer.roundedSurface(
                        widthPx = 68,
                        heightPx = 72,
                        radiusPx = 24f,
                        fillColor = palette.secondaryBtnBg,
                        strokeColor = palette.secondaryBtnBorder,
                        strokeWidthPx = 2f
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
                        radiusPx = 24f,
                        fillColor = palette.activeCellBg
                    )
                    views.setImageViewBitmap(R.id.widget_khushu_bg, khushuActiveBmp)
                    views.setTextViewText(R.id.widget_khushu_text, "الخشوع نشط")
                    views.setTextColor(R.id.widget_khushu_text, palette.activeCellText)
                } else {
                    views.setImageViewBitmap(R.id.widget_khushu_bg, secondaryBtnBmp)
                    views.setTextViewText(R.id.widget_khushu_text, "الخشوع")
                    views.setTextColor(R.id.widget_khushu_text, palette.secondaryBtnText)
                }
            } else {
                views.setViewVisibility(R.id.widget_khushu_btn, View.GONE)
            }

            return views
        }

        private fun updateWidget(
            context: Context,
            appWidgetManager: AppWidgetManager,
            appWidgetId: Int,
            options: Bundle? = null
        ) {
            try {
                val views = buildRemoteViews(context, appWidgetId, options)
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

        internal fun bindCountdown(views: RemoteViews, snapshot: WidgetRenderHelper.WidgetSnapshot) {
            if (snapshot.isCountUp) {
                if (snapshot.showLiveChronometer) {
                    val base = SystemClock.elapsedRealtime() - snapshot.currentPrayerElapsedMs.coerceAtLeast(0L)
                    views.setViewVisibility(R.id.widget_chronometer, View.VISIBLE)
                    views.setViewVisibility(R.id.widget_remaining_text, View.GONE)
                    views.setChronometerCountDown(R.id.widget_chronometer, false)
                    views.setChronometer(R.id.widget_chronometer, base, "\u200E+%s\u200E", true)
                } else {
                    views.setViewVisibility(R.id.widget_chronometer, View.GONE)
                    views.setViewVisibility(R.id.widget_remaining_text, View.VISIBLE)
                    views.setTextViewText(R.id.widget_remaining_text, snapshot.countUpText.ifBlank { "دخل الوقت الآن" })
                }
                return
            }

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

        internal fun scheduleCountUpTransition(context: Context, snapshot: WidgetRenderHelper.WidgetSnapshot) {
            try {
                val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
                val intent = Intent(context, SalahWidgetProvider::class.java).apply {
                    action = ACTION_REFRESH_WIDGET
                }
                val pi = PendingIntent.getBroadcast(
                    context,
                    COUNT_UP_END_REQUEST_CODE,
                    intent,
                    WidgetRenderHelper.pendingIntentFlags()
                )
                if (snapshot.isCountUp && snapshot.countUpRemainingMs > 0L) {
                    val triggerAt = System.currentTimeMillis() + snapshot.countUpRemainingMs + 1_500L
                    alarmManager.set(AlarmManager.RTC, triggerAt, pi)
                } else {
                    alarmManager.cancel(pi)
                }

                // Battery-friendly live progress seam refresh (every 5 min, at 10-min pre-Athan golden switch, or at next prayer boundary)
                val tickPi = PendingIntent.getBroadcast(
                    context,
                    PROGRESS_TICK_REQUEST_CODE,
                    Intent(context, SalahWidgetProvider::class.java).apply {
                        action = ACTION_REFRESH_WIDGET
                    },
                    WidgetRenderHelper.pendingIntentFlags()
                )
                val remMs = snapshot.remainingMs
                if (remMs > 0L) {
                    val preAthanMs = remMs - (10 * 60_000L)
                    val nextDelayMs = when {
                        !snapshot.isCountUp && preAthanMs in 1_000L until PROGRESS_TICK_INTERVAL_MS -> preAthanMs + 1_000L
                        remMs <= PROGRESS_TICK_INTERVAL_MS -> remMs + 1_500L
                        else -> PROGRESS_TICK_INTERVAL_MS
                    }
                    alarmManager.set(AlarmManager.RTC, System.currentTimeMillis() + nextDelayMs, tickPi)
                } else {
                    alarmManager.cancel(tickPi)
                }
            } catch (e: Exception) {
                Log.w(TAG, "Failed scheduling count-up end transition", e)
            }
        }

        private fun resolvePrayerIconRes(prayerKey: String): Int {
            return when (prayerKey.lowercase()) {
                "sunrise" -> R.drawable.ic_widget_prayer_sunrise
                "dhuhr", "jumuah", "asr" -> R.drawable.ic_widget_prayer_sun
                "maghrib" -> R.drawable.ic_widget_prayer_sunset
                else -> R.drawable.ic_widget_prayer_moon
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
        val topBarId: Int,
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
                    KhushuAudioService.startRestore(context, source = "widget_ui")
                } else {
                    KhushuAudioService.startActivate(
                        context = context,
                        mode = "silent",
                        durationMinutes = 30,
                        sourceKey = "",
                        origin = "widget_ui",
                        showNotification = false
                    )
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
            ACTION_TOGGLE_THEME_MODE -> {
                val widgetId = intent.getIntExtra(EXTRA_THEME_WIDGET_ID, AppWidgetManager.INVALID_APPWIDGET_ID)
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
            ACTION_ACCEPT_CITY_CHANGE -> {
                val accepted = WidgetRenderHelper.acceptSuggestedCity(context)
                if (accepted != null) {
                    WidgetRenderHelper.updateAllHemmatyWidgets(context)
                }
            }
            else -> {
                super.onReceive(context, intent)
            }
        }
    }
}
