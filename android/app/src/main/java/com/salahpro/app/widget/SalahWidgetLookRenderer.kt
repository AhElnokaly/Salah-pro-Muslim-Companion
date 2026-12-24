package com.salahpro.app.widget

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Rect
import android.graphics.Shader
import android.net.Uri
import android.os.Bundle
import android.util.Log
import android.util.LruCache
import android.view.View
import android.widget.RemoteViews
import com.salahpro.app.R
import com.salahpro.app.plugins.KhushuRestoreReceiver
import java.util.Calendar
import java.util.TimeZone

/**
 * Shared renderer for the two optional mosque-art looks of `SalahWidgetProvider`:
 * - [WidgetLook.LOOK_B] (wide): faded mosque photo beside the next-prayer countdown + daily progress.
 * - [WidgetLook.LOOK_A] (tall): faded mosque photo behind the centered next-prayer hero + rounded prayer cards.
 *
 * Uses XML shape drawables for card surfaces, buttons, and cells (0 bytes Binder bitmap IPC)
 * and keeps the downsampled mosque backdrop small (< 220 KB ARGB_8888) for RemoteViews safety.
 */
object SalahWidgetLookRenderer {

    private const val TAG = "SalahWidgetLookRenderer"

    private val mosqueCache = object : LruCache<String, Bitmap>(1024) {
        override fun sizeOf(key: String, value: Bitmap): Int {
            return (value.byteCount / 1024).coerceAtLeast(1)
        }
    }

    internal data class LookPalette(
        val isDark: Boolean,
        val surfaceColor: Int,
        val primaryText: Int,
        val secondaryText: Int,
        val mutedText: Int,
        val accentFill: Int,
        val onAccentFg: Int,
        val accentText: Int,
        val activeCellTitle: Int,
        val activeCellTime: Int,
        val goldText: Int,
        val warningText: Int,
        val dividerColor: Int,
        val progressTrack: Int,
        val secondaryBtnText: Int,
        val headerIconTint: Int,
        val surfaceBgRes: Int,
        val ctrlBgRes: Int,
        val cellActiveBgRes: Int,
        val cellIdleBgRes: Int,
        val kickerBgRes: Int,
        val btnPrimaryBgRes: Int,
        val btnDoneBgRes: Int,
        val btnSecondaryBgRes: Int,
        val mosqueResId: Int
    )

    internal fun paletteFor(isDark: Boolean): LookPalette {
        return if (isDark) {
            LookPalette(
                isDark = true,
                surfaceColor = 0xFF081C20.toInt(),
                primaryText = 0xFFF2F7F6.toInt(),
                secondaryText = 0xFFAEC7C6.toInt(),
                mutedText = 0xFF87A4A5.toInt(),
                accentFill = 0xFF18C794.toInt(),
                onAccentFg = 0xFF04211B.toInt(),
                accentText = 0xFF2AE3AA.toInt(),
                activeCellTitle = 0xFF7AF2C9.toInt(),
                activeCellTime = 0xFFFFFFFF.toInt(),
                goldText = 0xFFF0C674.toInt(),
                warningText = 0xFFFCA5A5.toInt(),
                dividerColor = 0xFF1A3A40.toInt(),
                progressTrack = 0xFF1D3B41.toInt(),
                secondaryBtnText = 0xFFE8F3F1.toInt(),
                headerIconTint = 0xFFCBE0DF.toInt(),
                surfaceBgRes = R.drawable.widget_look_surface_night,
                ctrlBgRes = R.drawable.widget_look_ctrl_night,
                cellActiveBgRes = R.drawable.widget_look_cell_active_night,
                cellIdleBgRes = R.drawable.widget_look_cell_idle_night,
                kickerBgRes = R.drawable.widget_look_kicker_night,
                btnPrimaryBgRes = R.drawable.widget_look_btn_primary_night,
                btnDoneBgRes = R.drawable.widget_look_btn_done_night,
                btnSecondaryBgRes = R.drawable.widget_look_btn_secondary_night,
                mosqueResId = R.drawable.widget_backdrop_hero
            )
        } else {
            LookPalette(
                isDark = false,
                surfaceColor = 0xFFF6F7F5.toInt(),
                primaryText = 0xFF0F2A28.toInt(),
                secondaryText = 0xFF3A5451.toInt(),
                mutedText = 0xFF4F6865.toInt(),
                accentFill = 0xFF0B6E5C.toInt(),
                onAccentFg = 0xFFFFFFFF.toInt(),
                accentText = 0xFF0B6E5C.toInt(),
                activeCellTitle = 0xFF095C4C.toInt(),
                activeCellTime = 0xFF0F2A28.toInt(),
                goldText = 0xFF92400E.toInt(),
                warningText = 0xFFB91C1C.toInt(),
                dividerColor = 0xFFD7E0DC.toInt(),
                progressTrack = 0xFFDCE4E1.toInt(),
                secondaryBtnText = 0xFF0F2A28.toInt(),
                headerIconTint = 0xFF23403D.toInt(),
                surfaceBgRes = R.drawable.widget_look_surface_day,
                ctrlBgRes = R.drawable.widget_look_ctrl_day,
                cellActiveBgRes = R.drawable.widget_look_cell_active_day,
                cellIdleBgRes = R.drawable.widget_look_cell_idle_day,
                kickerBgRes = R.drawable.widget_look_kicker_day,
                btnPrimaryBgRes = R.drawable.widget_look_btn_primary_day,
                btnDoneBgRes = R.drawable.widget_look_btn_done_day,
                btnSecondaryBgRes = R.drawable.widget_look_btn_secondary_day,
                mosqueResId = R.drawable.widget_backdrop_light
            )
        }
    }

    private data class LookCellSpec(
        val key: String,
        val canonicalKey: String,
        val label: String,
        val timeRaw: String,
        val containerId: Int,
        val nameId: Int,
        val timeId: Int,
        val stateId: Int,
        val requestOffset: Int
    )

    internal fun buildLookRemoteViews(
        context: Context,
        appWidgetId: Int,
        look: WidgetLook,
        options: Bundle?,
        resolvedTheme: WidgetThemeMode,
        snapshot: WidgetRenderHelper.WidgetSnapshot,
        forPreview: Boolean
    ): RemoteViews {
        val isLookA = look == WidgetLook.LOOK_A
        val layoutRes = if (isLookA) R.layout.salah_widget_look_a_layout else R.layout.salah_widget_look_b_layout
        val views = RemoteViews(context.packageName, layoutRes)
        val p = paletteFor(resolvedTheme == WidgetThemeMode.NIGHT)

        val minWidthDp = options?.getInt(android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0) ?: 0
        val minHeightDp = options?.getInt(android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 0) ?: 0
        val isWidthNarrow = minWidthDp in 1..219
        val isWidthWide = minWidthDp == 0 || minWidthDp >= 250
        val showDhikrRoom = if (isLookA) {
            minHeightDp == 0 || minHeightDp >= 280
        } else {
            minHeightDp == 0 || minHeightDp >= 200
        }
        val showScheduleHeadingRoom = isLookA && (minHeightDp == 0 || minHeightDp >= 260)
        val showPrayersRoom = minHeightDp == 0 || minHeightDp >= 145
        val showBottomRoom = minHeightDp == 0 || minHeightDp >= 165

        // Root card surface (zero Binder IPC bitmap memory)
        views.setInt(R.id.widget_root, "setBackgroundResource", p.surfaceBgRes)

        // Wire exact same tap actions as SalahWidgetProvider (skipped during live config preview)
        val flags = WidgetRenderHelper.pendingIntentFlags()
        val appPendingIntent = if (!forPreview) WidgetRenderHelper.launchAppPendingIntent(context, 0) else null
        if (!forPreview && appPendingIntent != null) {
            views.setOnClickPendingIntent(R.id.widget_root, appPendingIntent)
            views.setOnClickPendingIntent(R.id.widget_next_prayer_box, appPendingIntent)

            val settingsIntent = Intent(context, SalahWidgetConfigActivity::class.java).apply {
                action = android.appwidget.AppWidgetManager.ACTION_APPWIDGET_CONFIGURE
                data = Uri.parse("hemmaty://widget/salah_config/$appWidgetId")
                putExtra(android.appwidget.AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId)
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
            }
            views.setOnClickPendingIntent(
                R.id.widget_settings_btn,
                PendingIntent.getActivity(
                    context,
                    1100 + (appWidgetId and 0xFFFF),
                    settingsIntent,
                    flags
                )
            )
            views.setOnClickPendingIntent(
                R.id.widget_refresh_btn,
                PendingIntent.getBroadcast(
                    context,
                    1005,
                    Intent(context, SalahWidgetProvider::class.java).apply {
                        action = SalahWidgetProvider.ACTION_REFRESH_WIDGET
                    },
                    flags
                )
            )
            views.setOnClickPendingIntent(
                R.id.widget_mark_prayed_btn,
                PendingIntent.getBroadcast(
                    context,
                    1006,
                    Intent(context, SalahWidgetProvider::class.java).apply {
                        action = SalahWidgetProvider.ACTION_TOGGLE_MARK_PRAYED
                    },
                    flags
                )
            )
            views.setOnClickPendingIntent(
                R.id.widget_tasbeeh_btn,
                PendingIntent.getBroadcast(
                    context,
                    1002,
                    Intent(context, SalahWidgetProvider::class.java).apply {
                        action = SalahWidgetProvider.ACTION_INCREMENT_TASBEEH
                    },
                    flags
                )
            )
            views.setOnClickPendingIntent(
                R.id.widget_tasbeeh_reset_btn,
                PendingIntent.getBroadcast(
                    context,
                    1003,
                    Intent(context, SalahWidgetProvider::class.java).apply {
                        action = SalahWidgetProvider.ACTION_RESET_TASBEEH
                    },
                    flags
                )
            )
            views.setOnClickPendingIntent(
                R.id.widget_khushu_btn,
                PendingIntent.getBroadcast(
                    context,
                    1001,
                    Intent(context, SalahWidgetProvider::class.java).apply {
                        action = SalahWidgetProvider.ACTION_TOGGLE_KHUSHU
                    },
                    flags
                )
            )
            views.setOnClickPendingIntent(
                R.id.widget_dhikr_text,
                PendingIntent.getBroadcast(
                    context,
                    1004,
                    Intent(context, SalahWidgetProvider::class.java).apply {
                        action = SalahWidgetProvider.ACTION_CYCLE_DHIKR
                    },
                    flags
                )
            )
        }

        // A. Header
        val tz = if (snapshot.widgetTimeZone.isNotBlank()) TimeZone.getTimeZone(snapshot.widgetTimeZone) else TimeZone.getDefault()
        val cal = Calendar.getInstance(tz)
        val isFriday = snapshot.isJumuah || cal.get(Calendar.DAY_OF_WEEK) == Calendar.FRIDAY
        val nowMin = cal.get(Calendar.HOUR_OF_DAY) * 60 + cal.get(Calendar.MINUTE)
        val hijriDay = WidgetRenderHelper.extractHijriDay(snapshot.hijriDate) ?: 1

        views.setViewVisibility(R.id.widget_moon_icon, if (snapshot.showMoonPhase) View.VISIBLE else View.GONE)
        if (snapshot.showMoonPhase) {
            views.setImageViewBitmap(
                R.id.widget_moon_icon,
                WidgetSurfaceRenderer.moonPhaseBitmap(hijriDay = hijriDay, sizePx = 56, isDarkSurface = p.isDark)
            )
        }

        val showCity = snapshot.cityName.isNotEmpty() && snapshot.cityName != "مواقيت الصلاة" && isWidthWide
        views.setViewVisibility(R.id.widget_city_group, if (showCity) View.VISIBLE else View.GONE)
        views.setTextViewText(R.id.widget_city_text, snapshot.cityName)
        views.setTextColor(R.id.widget_city_text, p.secondaryText)
        views.setInt(R.id.widget_city_icon, "setColorFilter", p.accentText)

        views.setViewVisibility(R.id.widget_header_sep_city, if (showCity && snapshot.showDate) View.VISIBLE else View.GONE)
        views.setInt(R.id.widget_header_sep_city, "setBackgroundColor", p.dividerColor)

        views.setViewVisibility(R.id.widget_date_text, if (snapshot.showDate) View.VISIBLE else View.GONE)
        views.setTextViewText(R.id.widget_date_text, snapshot.shortHijriDate.ifBlank { snapshot.hijriDate })
        views.setTextColor(R.id.widget_date_text, p.secondaryText)

        val isWhiteDays = hijriDay in listOf(13, 14, 15)
        val showOccasionDot = snapshot.showDate && (isFriday || isWhiteDays)
        views.setViewVisibility(R.id.widget_header_occasion_dot, if (showOccasionDot) View.VISIBLE else View.GONE)
        if (showOccasionDot) {
            views.setInt(R.id.widget_header_occasion_dot, "setColorFilter", p.goldText)
            views.setContentDescription(R.id.widget_header_occasion_dot, if (isFriday) "يوم الجمعة" else "الأيام البيض")
        }

        views.setInt(R.id.widget_refresh_btn, "setBackgroundResource", p.ctrlBgRes)
        views.setInt(R.id.widget_settings_btn, "setBackgroundResource", p.ctrlBgRes)
        views.setInt(R.id.widget_refresh_icon, "setColorFilter", p.headerIconTint)
        views.setInt(R.id.widget_settings_icon, "setColorFilter", p.headerIconTint)
        views.setInt(R.id.widget_header_divider, "setBackgroundColor", p.dividerColor)

        // B. Hero Mosque Art (downsampled & smoothly faded into card surface)
        val mosqueBmp = if (isLookA) {
            mosqueHeroBitmap(context, p.mosqueResId, p.surfaceColor, p.isDark, isWideSide = false, targetW = 320, targetH = 160)
        } else {
            mosqueHeroBitmap(context, p.mosqueResId, p.surfaceColor, p.isDark, isWideSide = true, targetW = 240, targetH = 150)
        }
        if (mosqueBmp != null) {
            views.setViewVisibility(R.id.widget_look_mosque_img, View.VISIBLE)
            views.setImageViewBitmap(R.id.widget_look_mosque_img, mosqueBmp)
        } else {
            views.setViewVisibility(R.id.widget_look_mosque_img, View.GONE)
        }

        if (!isLookA) {
            views.setInt(R.id.widget_hero_side_divider, "setBackgroundColor", p.dividerColor)
        }

        val nextPrayerLabel = snapshot.nextPrayerShortTitle
            .removePrefix("صلاة ")
            .trim()
            .ifEmpty { snapshot.nextPrayerShortTitle }
        val kickerLabel = when {
            snapshot.isCountUp -> "الوقت الحالي"
            snapshot.activePrayer.equals("sunrise", ignoreCase = true) -> "الوقت القادم"
            else -> "الصلاة القادمة"
        }
        views.setTextViewText(R.id.widget_next_prayer_kicker, kickerLabel)
        if (isLookA) {
            views.setInt(R.id.widget_next_prayer_kicker, "setBackgroundResource", p.kickerBgRes)
            views.setTextColor(R.id.widget_next_prayer_kicker, if (snapshot.isCountUp) p.accentText else p.secondaryBtnText)
        } else {
            views.setTextColor(R.id.widget_next_prayer_kicker, if (snapshot.isCountUp) p.accentText else p.secondaryText)
        }

        val heroPrayerName = if (snapshot.isCountUp && snapshot.currentPrayerDisplayLabel.isNotBlank()) {
            snapshot.currentPrayerDisplayLabel
        } else {
            nextPrayerLabel
        }
        views.setTextViewText(R.id.widget_next_prayer_title, heroPrayerName)
        views.setTextColor(R.id.widget_next_prayer_title, p.primaryText)

        val timerColor = if (snapshot.isCountUp) p.accentText else p.primaryText
        views.setInt(R.id.widget_clock_icon, "setColorFilter", p.accentText)
        views.setTextColor(R.id.widget_chronometer, timerColor)
        views.setTextColor(R.id.widget_remaining_text, timerColor)
        SalahWidgetProvider.bindCountdown(views, snapshot)
        if (!forPreview) {
            SalahWidgetProvider.scheduleCountUpTransition(context, snapshot)
        }

        val metaTimeText = if (snapshot.isCountUp) {
            "التالية: $nextPrayerLabel ${snapshot.nextPrayerTime}"
        } else {
            snapshot.nextPrayerTime
        }
        views.setTextViewText(R.id.widget_next_prayer_time_badge, metaTimeText)
        views.setTextColor(R.id.widget_next_prayer_time_badge, p.secondaryText)

        val contextText = snapshot.prohibitedWindowBadge
        val showContext = snapshot.showContextBadge && contextText.isNotEmpty() && isWidthWide
        views.setViewVisibility(R.id.widget_context_badge, if (showContext) View.VISIBLE else View.GONE)
        if (showContext) {
            views.setTextViewText(R.id.widget_context_badge, "• $contextText")
            views.setTextColor(R.id.widget_context_badge, p.warningText)
        }

        // C. Daily Progress ("X من 5 صلوات" + emerald rounded bar)
        val showProgress = snapshot.showProgressBar
        views.setViewVisibility(R.id.widget_progress_bar, if (showProgress) View.VISIBLE else View.GONE)
        if (showProgress) {
            val doneCount = snapshot.dailyPrayedCount.coerceIn(0, 5)
            val pct = (doneCount * 100) / 5
            views.setTextColor(R.id.widget_progress_title, p.secondaryText)
            views.setTextViewText(
                R.id.widget_progress_percent,
                "${WidgetRenderHelper.toArabicDigits(doneCount)} من ٥ صلوات"
            )
            views.setTextColor(R.id.widget_progress_percent, p.accentText)
            views.setImageViewBitmap(
                R.id.widget_progress_bar_img,
                WidgetSurfaceRenderer.progressBar(
                    widthPx = if (isLookA) 360 else 200,
                    heightPx = 16,
                    progressPercent = pct,
                    trackColor = p.progressTrack,
                    fillColor = p.accentFill,
                    isRtl = true
                )
            )
        }

        // Diamond divider
        val showPrayers = showPrayersRoom && snapshot.prayerDisplay.equals("all_prayers", ignoreCase = true)
        views.setViewVisibility(R.id.widget_schedule_divider_row, if (showPrayers) View.VISIBLE else View.GONE)
        views.setInt(R.id.widget_schedule_divider_right, "setBackgroundColor", p.dividerColor)
        views.setInt(R.id.widget_schedule_divider_left, "setBackgroundColor", p.dividerColor)
        views.setInt(R.id.widget_schedule_diamond, "setColorFilter", p.accentText)

        if (isLookA) {
            views.setViewVisibility(
                R.id.widget_schedule_heading_row,
                if (showPrayers && showScheduleHeadingRoom) View.VISIBLE else View.GONE
            )
            views.setInt(R.id.widget_schedule_heading_icon, "setColorFilter", p.accentText)
            views.setTextColor(R.id.widget_schedule_heading_text, p.secondaryText)
        }

        // D. 6-Prayer Row (same status marks ✓ / • and tap actions as current widget)
        views.setViewVisibility(R.id.widget_prayers_grid, if (showPrayers) View.VISIBLE else View.GONE)
        if (showPrayers) {
            if (!isLookA) {
                for (divId in intArrayOf(R.id.cell_div_1, R.id.cell_div_2, R.id.cell_div_3, R.id.cell_div_4, R.id.cell_div_5)) {
                    views.setInt(divId, "setBackgroundColor", p.dividerColor)
                }
            }

            val highlightedKey = if (snapshot.isCountUp) {
                snapshot.currentObligatoryPrayer.lowercase()
            } else {
                snapshot.activePrayer.lowercase()
            }

            val cells = listOf(
                LookCellSpec("fajr", "Fajr", "الفجر", snapshot.fajr, R.id.cell_fajr, R.id.text_fajr_name, R.id.widget_time_fajr, R.id.state_fajr, 1),
                LookCellSpec("sunrise", "Sunrise", "الشروق", snapshot.sunrise, R.id.cell_sunrise, R.id.text_sunrise_name, R.id.widget_time_sunrise, R.id.state_sunrise, 2),
                LookCellSpec("dhuhr", "Dhuhr", if (isFriday) "الجمعة" else "الظهر", snapshot.dhuhr, R.id.cell_dhuhr, R.id.text_dhuhr_name, R.id.widget_time_dhuhr, R.id.state_dhuhr, 3),
                LookCellSpec("asr", "Asr", "العصر", snapshot.asr, R.id.cell_asr, R.id.text_asr_name, R.id.widget_time_asr, R.id.state_asr, 4),
                LookCellSpec("maghrib", "Maghrib", "المغرب", snapshot.maghrib, R.id.cell_maghrib, R.id.text_maghrib_name, R.id.widget_time_maghrib, R.id.state_maghrib, 5),
                LookCellSpec("isha", "Isha", "العشاء", snapshot.isha, R.id.cell_isha, R.id.text_isha_name, R.id.widget_time_isha, R.id.state_isha, 6)
            )

            for (cell in cells) {
                val isActive = cell.key.equals(highlightedKey, ignoreCase = true)
                val isSunrise = cell.key == "sunrise"
                val isPrayed = !isSunrise && snapshot.prayedTodayMap[cell.canonicalKey] == true
                val isArrived = !isSunrise && WidgetRenderHelper.isPrayerTimeArrived(cell.canonicalKey, snapshot, nowMin)

                views.setTextViewText(cell.nameId, cell.label)
                views.setTextViewText(cell.timeId, stripMeridiem(cell.timeRaw))

                if (!forPreview) {
                    if (!isSunrise && (isArrived || isPrayed)) {
                        views.setOnClickPendingIntent(
                            cell.containerId,
                            PendingIntent.getBroadcast(
                                context,
                                1010 + cell.requestOffset,
                                Intent(context, SalahWidgetProvider::class.java).apply {
                                    action = SalahWidgetProvider.ACTION_TOGGLE_PRAYER_CELL
                                    putExtra(SalahWidgetProvider.EXTRA_PRAYER_KEY, cell.canonicalKey)
                                },
                                flags
                            )
                        )
                    } else if (appPendingIntent != null) {
                        views.setOnClickPendingIntent(cell.containerId, appPendingIntent)
                    }
                }

                when {
                    isActive -> {
                        views.setInt(cell.containerId, "setBackgroundResource", p.cellActiveBgRes)
                        views.setTextColor(cell.nameId, p.activeCellTitle)
                        views.setTextColor(cell.timeId, p.activeCellTime)
                        views.setViewVisibility(cell.stateId, View.VISIBLE)
                        views.setTextViewText(cell.stateId, if (isPrayed) "✓" else "•")
                        views.setTextColor(cell.stateId, p.activeCellTitle)
                    }
                    isPrayed -> {
                        views.setInt(cell.containerId, "setBackgroundResource", p.cellActiveBgRes)
                        views.setTextColor(cell.nameId, p.activeCellTitle)
                        views.setTextColor(cell.timeId, p.activeCellTime)
                        views.setViewVisibility(cell.stateId, View.VISIBLE)
                        views.setTextViewText(cell.stateId, "✓")
                        views.setTextColor(cell.stateId, p.activeCellTitle)
                    }
                    isSunrise -> {
                        views.setInt(cell.containerId, "setBackgroundResource", if (isLookA) p.cellIdleBgRes else 0)
                        views.setTextColor(cell.nameId, p.mutedText)
                        views.setTextColor(cell.timeId, p.secondaryText)
                        views.setViewVisibility(cell.stateId, View.INVISIBLE)
                    }
                    isArrived -> {
                        views.setInt(cell.containerId, "setBackgroundResource", if (isLookA) p.cellIdleBgRes else 0)
                        views.setTextColor(cell.nameId, p.goldText)
                        views.setTextColor(cell.timeId, p.primaryText)
                        views.setViewVisibility(cell.stateId, View.VISIBLE)
                        views.setTextViewText(cell.stateId, "•")
                        views.setTextColor(cell.stateId, p.goldText)
                    }
                    else -> {
                        views.setInt(cell.containerId, "setBackgroundResource", if (isLookA) p.cellIdleBgRes else 0)
                        views.setTextColor(cell.nameId, p.mutedText)
                        views.setTextColor(cell.timeId, p.secondaryText)
                        views.setViewVisibility(cell.stateId, View.INVISIBLE)
                    }
                }
            }
        }

        // E. Dhikr section
        val showDhikr = snapshot.showDhikr && snapshot.dhikrText.isNotBlank() && showDhikrRoom && !isWidthNarrow
        views.setViewVisibility(R.id.widget_dhikr_section, if (showDhikr) View.VISIBLE else View.GONE)
        if (showDhikr) {
            views.setInt(R.id.widget_dhikr_line_right, "setBackgroundColor", p.dividerColor)
            views.setInt(R.id.widget_dhikr_line_left, "setBackgroundColor", p.dividerColor)
            views.setInt(R.id.widget_dhikr_icon, "setColorFilter", p.accentText)
            views.setTextColor(R.id.widget_dhikr_label, p.secondaryText)
            views.setTextViewText(R.id.widget_dhikr_text, snapshot.dhikrText)
            views.setTextColor(R.id.widget_dhikr_text, p.primaryText)
        }

        // F. Bottom Action Bar
        val showMarkPrayed = snapshot.showMarkPrayedBtn && showBottomRoom
        val showTasbeeh = snapshot.showSubhaBtn && showBottomRoom
        val showKhushu = snapshot.showKhushuBtn && showBottomRoom && !isWidthNarrow
        val anyBottom = showMarkPrayed || showTasbeeh || showKhushu
        views.setViewVisibility(R.id.widget_bottom_actions_row, if (anyBottom) View.VISIBLE else View.GONE)

        if (showMarkPrayed) {
            views.setViewVisibility(R.id.widget_mark_prayed_btn, View.VISIBLE)
            val isDone = snapshot.isCurrentPrayed
            views.setInt(
                R.id.widget_mark_prayed_btn,
                "setBackgroundResource",
                if (isDone) p.btnDoneBgRes else p.btnPrimaryBgRes
            )
            val fg = if (isDone) p.activeCellTitle else p.onAccentFg
            views.setInt(R.id.widget_mark_prayed_icon, "setColorFilter", fg)
            views.setViewVisibility(R.id.widget_mark_prayed_icon, if (isDone) View.GONE else View.VISIBLE)
            val label = when {
                isDone && isWidthNarrow -> "✓ تم"
                isDone -> "✓ تم: ${snapshot.currentObligatoryArabic}"
                isWidthNarrow -> "تسجيل"
                else -> "تسجيل الصلاة"
            }
            views.setTextViewText(R.id.widget_mark_prayed_text, label)
            views.setTextColor(R.id.widget_mark_prayed_text, fg)
        } else {
            views.setViewVisibility(R.id.widget_mark_prayed_btn, View.GONE)
        }

        if (showTasbeeh) {
            views.setViewVisibility(R.id.widget_tasbeeh_btn, View.VISIBLE)
            val isMilestone = snapshot.tasbeehCount > 0 && (snapshot.tasbeehCount % 33 == 0 || snapshot.tasbeehCount % 100 == 0)
            views.setInt(
                R.id.widget_tasbeeh_btn,
                "setBackgroundResource",
                if (isMilestone) p.cellActiveBgRes else p.btnSecondaryBgRes
            )
            views.setInt(R.id.widget_tasbeeh_icon, "setColorFilter", p.accentText)
            val target = WidgetRenderHelper.tasbeehMilestoneTarget(snapshot.tasbeehCount)
            val tasbeehLabel = if (isWidthNarrow) {
                "${WidgetRenderHelper.toArabicDigits(snapshot.tasbeehCount)}/${WidgetRenderHelper.toArabicDigits(target)}"
            } else {
                "التسبيح ${WidgetRenderHelper.toArabicDigits(snapshot.tasbeehCount)}/${WidgetRenderHelper.toArabicDigits(target)}"
            }
            views.setTextViewText(R.id.widget_tasbeeh_text, tasbeehLabel)
            views.setTextColor(
                R.id.widget_tasbeeh_text,
                if (isMilestone) p.activeCellTitle else p.secondaryBtnText
            )

            val showReset = snapshot.tasbeehCount > 0 && !isWidthNarrow
            views.setViewVisibility(R.id.widget_tasbeeh_reset_btn, if (showReset) View.VISIBLE else View.GONE)
            if (showReset) {
                views.setInt(R.id.widget_tasbeeh_reset_btn, "setBackgroundResource", p.ctrlBgRes)
                views.setInt(R.id.widget_tasbeeh_reset_icon, "setColorFilter", p.secondaryBtnText)
            }
        } else {
            views.setViewVisibility(R.id.widget_tasbeeh_btn, View.GONE)
            views.setViewVisibility(R.id.widget_tasbeeh_reset_btn, View.GONE)
        }

        if (showKhushu) {
            views.setViewVisibility(R.id.widget_khushu_btn, View.VISIBLE)
            val active = KhushuRestoreReceiver.isKhushuActive(context)
            views.setInt(
                R.id.widget_khushu_btn,
                "setBackgroundResource",
                if (active) p.cellActiveBgRes else p.btnSecondaryBgRes
            )
            views.setTextViewText(R.id.widget_khushu_btn, if (active) "الخشوع نشط" else "الخشوع")
            views.setTextColor(R.id.widget_khushu_btn, if (active) p.activeCellTitle else p.secondaryBtnText)
        } else {
            views.setViewVisibility(R.id.widget_khushu_btn, View.GONE)
        }

        return views
    }

    /**
     * Decodes an existing mosque JPEG with `inSampleSize` downsampling, center-crops it to
     * a small RemoteViews-safe bitmap, and feathers it seamlessly into [surfaceColor].
     */
    internal fun mosqueHeroBitmap(
        context: Context,
        resId: Int,
        surfaceColor: Int,
        isDark: Boolean,
        isWideSide: Boolean,
        targetW: Int,
        targetH: Int
    ): Bitmap? {
        val w = targetW.coerceIn(120, 360)
        val h = targetH.coerceIn(80, 200)
        val key = "m|$resId|$surfaceColor|$isDark|$isWideSide|$w|$h"
        mosqueCache.get(key)?.let { if (!it.isRecycled) return it }

        return try {
            val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
            BitmapFactory.decodeResource(context.resources, resId, bounds)
            val sampleSize = calculateInSampleSize(bounds.outWidth, bounds.outHeight, w, h)
            val opts = BitmapFactory.Options().apply {
                inSampleSize = sampleSize
                inPreferredConfig = Bitmap.Config.ARGB_8888
            }
            val raw = BitmapFactory.decodeResource(context.resources, resId, opts) ?: return null

            val out = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(out)
            canvas.drawColor(surfaceColor)

            // Center-crop source rect to avoid distortion
            val srcRatio = raw.width.toFloat() / raw.height.toFloat().coerceAtLeast(1f)
            val dstRatio = w.toFloat() / h.toFloat()
            val srcRect = if (srcRatio > dstRatio) {
                val cropW = (raw.height * dstRatio).toInt().coerceIn(1, raw.width)
                val left = (raw.width - cropW) / 2
                Rect(left, 0, left + cropW, raw.height)
            } else {
                val cropH = (raw.width / dstRatio).toInt().coerceIn(1, raw.height)
                val top = (raw.height - cropH) / 2
                Rect(0, top, raw.width, top + cropH)
            }

            val imgPaint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG).apply {
                alpha = if (isDark) {
                    if (isWideSide) 168 else 120
                } else {
                    if (isWideSide) 140 else 95
                }
            }
            canvas.drawBitmap(raw, srcRect, Rect(0, 0, w, h), imgPaint)
            if (raw != out) {
                raw.recycle()
            }

            val fadePaint = Paint(Paint.ANTI_ALIAS_FLAG)
            if (isWideSide) {
                // Fade heavily from RIGHT (toward countdown text) to clear mosque on LEFT
                fadePaint.shader = LinearGradient(
                    0f, 0f, w.toFloat(), 0f,
                    intArrayOf(
                        withAlpha(surfaceColor, 40),
                        withAlpha(surfaceColor, 90),
                        withAlpha(surfaceColor, 225),
                        surfaceColor
                    ),
                    floatArrayOf(0f, 0.42f, 0.80f, 1f),
                    Shader.TileMode.CLAMP
                )
                canvas.drawRect(0f, 0f, w.toFloat(), h.toFloat(), fadePaint)
            } else {
                // Look A: wash center behind centered text for high readability, show silhouette on sides
                fadePaint.shader = LinearGradient(
                    0f, 0f, w.toFloat(), 0f,
                    intArrayOf(
                        withAlpha(surfaceColor, 60),
                        withAlpha(surfaceColor, 185),
                        withAlpha(surfaceColor, 200),
                        withAlpha(surfaceColor, 110)
                    ),
                    floatArrayOf(0f, 0.30f, 0.70f, 1f),
                    Shader.TileMode.CLAMP
                )
                canvas.drawRect(0f, 0f, w.toFloat(), h.toFloat(), fadePaint)
            }

            // Soft top & bottom vertical feathering into card surface
            val topFade = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                shader = LinearGradient(
                    0f, 0f, 0f, h * 0.28f,
                    intArrayOf(surfaceColor, withAlpha(surfaceColor, 0)),
                    null,
                    Shader.TileMode.CLAMP
                )
            }
            canvas.drawRect(0f, 0f, w.toFloat(), h * 0.28f, topFade)

            val bottomFade = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                shader = LinearGradient(
                    0f, h * 0.72f, 0f, h.toFloat(),
                    intArrayOf(withAlpha(surfaceColor, 0), surfaceColor),
                    null,
                    Shader.TileMode.CLAMP
                )
            }
            canvas.drawRect(0f, h * 0.72f, w.toFloat(), h.toFloat(), bottomFade)

            mosqueCache.put(key, out)
            out
        } catch (e: Exception) {
            Log.w(TAG, "Failed rendering mosque hero bitmap", e)
            null
        }
    }

    private fun calculateInSampleSize(srcW: Int, srcH: Int, reqW: Int, reqH: Int): Int {
        var inSampleSize = 1
        if (srcH > reqH || srcW > reqW) {
            val halfH = srcH / 2
            val halfW = srcW / 2
            while ((halfH / inSampleSize) >= reqH && (halfW / inSampleSize) >= reqW) {
                inSampleSize *= 2
            }
        }
        return inSampleSize.coerceAtLeast(1)
    }

    private fun withAlpha(color: Int, alpha: Int): Int {
        return Color.argb(alpha.coerceIn(0, 255), Color.red(color), Color.green(color), Color.blue(color))
    }

    private fun stripMeridiem(raw: String): String {
        return raw.replace(Regex("""\s*[صم]\s*$"""), "")
            .replace(Regex("""\s*(AM|PM)\s*$""", RegexOption.IGNORE_CASE), "")
            .trim()
    }
}
