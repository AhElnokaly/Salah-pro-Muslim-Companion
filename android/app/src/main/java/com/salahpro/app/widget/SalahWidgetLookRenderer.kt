package com.salahpro.app.widget

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.ColorMatrix
import android.graphics.ColorMatrixColorFilter
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.Rect
import android.graphics.RectF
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
 * - [WidgetLook.LOOK_B] (wide): full-bleed twilight mosque scene with sky header,
 *   open-sky countdown pill, glowing emerald progress seam, and connected prayer timeline.
 * - [WidgetLook.LOOK_A] (tall): full-bleed editorial mosque sanctuary hero with
 *   progress caption, connected prayer timeline, dhikr quote, and action pills.
 *
 * Uses XML shape/layer-list drawables for all pills, badges, and buttons (0 bytes Binder IPC)
 * and keeps the rounded-top scenic hero bitmap compact (< 310 KB ARGB_8888) for RemoteViews safety.
 */
object SalahWidgetLookRenderer {

    private const val TAG = "SalahWidgetLookRenderer"

    private val artCache = object : LruCache<String, Bitmap>(1536) {
        override fun sizeOf(key: String, value: Bitmap): Int {
            return (value.byteCount / 1024).coerceAtLeast(1)
        }
    }

    internal data class LookPalette(
        val isDark: Boolean,
        val panelColor: Int,
        val skyPrimaryText: Int,
        val skySecondaryText: Int,
        val skyIconTint: Int,
        val skyCtrlBgRes: Int,
        val pillBgRes: Int,
        val pillTextColor: Int,
        val pillIconTint: Int,
        val kickerBgRes: Int,
        val surfaceBgRes: Int,
        val bottomPanelBgRes: Int,
        val primaryText: Int,
        val secondaryText: Int,
        val mutedText: Int,
        val accentFill: Int,
        val accentGlow: Int,
        val onAccentFg: Int,
        val accentText: Int,
        val activeCellTitle: Int,
        val goldText: Int,
        val warningText: Int,
        val dividerColor: Int,
        val progressTrack: Int,
        val secondaryBtnText: Int,
        val badgePrayedBgRes: Int,
        val badgeActiveBgRes: Int,
        val badgeArrivedBgRes: Int,
        val badgeFutureBgRes: Int,
        val checkIconTint: Int,
        val sunriseIconTint: Int,
        val btnPrimaryBgRes: Int,
        val btnDoneBgRes: Int,
        val btnSecondaryBgRes: Int,
        val ctrlBgRes: Int,
        val cellActiveBgRes: Int,
        val mosqueResId: Int
    )

    internal fun paletteFor(isDark: Boolean): LookPalette {
        return if (isDark) {
            LookPalette(
                isDark = true,
                panelColor = 0xFF052024.toInt(),
                skyPrimaryText = 0xFFFFFFFF.toInt(),
                skySecondaryText = 0xFFE6F2F0.toInt(),
                skyIconTint = 0xFFF2F7F6.toInt(),
                skyCtrlBgRes = R.drawable.widget_look_sky_ctrl_night,
                pillBgRes = R.drawable.widget_look_pill_countdown_night,
                pillTextColor = 0xFF052024.toInt(),
                pillIconTint = 0xFF0B6E5C.toInt(),
                kickerBgRes = R.drawable.widget_look_kicker_night,
                surfaceBgRes = R.drawable.widget_look_surface_night,
                bottomPanelBgRes = R.drawable.widget_look_bottom_night,
                primaryText = 0xFFFFFFFF.toInt(),
                secondaryText = 0xFFB8D2D0.toInt(),
                mutedText = 0xFF8FB0B0.toInt(),
                accentFill = 0xFF18C794.toInt(),
                accentGlow = 0xFF7AF2C9.toInt(),
                onAccentFg = 0xFF04211B.toInt(),
                accentText = 0xFF2AE3AA.toInt(),
                activeCellTitle = 0xFF7AF2C9.toInt(),
                goldText = 0xFFF0C674.toInt(),
                warningText = 0xFFFCA5A5.toInt(),
                dividerColor = 0xFF234B50.toInt(),
                progressTrack = 0xFF163A3F.toInt(),
                secondaryBtnText = 0xFFE8F3F1.toInt(),
                badgePrayedBgRes = R.drawable.widget_look_badge_prayed_night,
                badgeActiveBgRes = R.drawable.widget_look_badge_active_night,
                badgeArrivedBgRes = R.drawable.widget_look_badge_arrived_night,
                badgeFutureBgRes = R.drawable.widget_look_badge_future_night,
                checkIconTint = 0xFFFFFFFF.toInt(),
                sunriseIconTint = 0xFFF0C674.toInt(),
                btnPrimaryBgRes = R.drawable.widget_look_btn_primary_night,
                btnDoneBgRes = R.drawable.widget_look_btn_done_night,
                btnSecondaryBgRes = R.drawable.widget_look_btn_secondary_night,
                ctrlBgRes = R.drawable.widget_look_ctrl_night,
                cellActiveBgRes = R.drawable.widget_look_cell_active_night,
                mosqueResId = R.drawable.widget_look_mosque_scene
            )
        } else {
            LookPalette(
                isDark = false,
                panelColor = 0xFFEFF6F3.toInt(),
                skyPrimaryText = 0xFF0A2C29.toInt(),
                skySecondaryText = 0xFF1F4742.toInt(),
                skyIconTint = 0xFF0B6E5C.toInt(),
                skyCtrlBgRes = R.drawable.widget_look_sky_ctrl_day,
                pillBgRes = R.drawable.widget_look_pill_countdown_day,
                pillTextColor = 0xFF0A2C29.toInt(),
                pillIconTint = 0xFF0B6E5C.toInt(),
                kickerBgRes = R.drawable.widget_look_kicker_day,
                surfaceBgRes = R.drawable.widget_look_surface_day,
                bottomPanelBgRes = R.drawable.widget_look_bottom_day,
                primaryText = 0xFF0B2C29.toInt(),
                secondaryText = 0xFF355854.toInt(),
                mutedText = 0xFF4D6E6A.toInt(),
                accentFill = 0xFF0B6E5C.toInt(),
                accentGlow = 0xFF28B591.toInt(),
                onAccentFg = 0xFFFFFFFF.toInt(),
                accentText = 0xFF0B6E5C.toInt(),
                activeCellTitle = 0xFF07594A.toInt(),
                goldText = 0xFFB45309.toInt(),
                warningText = 0xFFB91C1C.toInt(),
                dividerColor = 0xFFC5DBD3.toInt(),
                progressTrack = 0xFFD0E3DC.toInt(),
                secondaryBtnText = 0xFF0F2A28.toInt(),
                badgePrayedBgRes = R.drawable.widget_look_badge_prayed_day,
                badgeActiveBgRes = R.drawable.widget_look_badge_active_day,
                badgeArrivedBgRes = R.drawable.widget_look_badge_arrived_day,
                badgeFutureBgRes = R.drawable.widget_look_badge_future_day,
                checkIconTint = 0xFFFFFFFF.toInt(),
                sunriseIconTint = 0xFFB45309.toInt(),
                btnPrimaryBgRes = R.drawable.widget_look_btn_primary_day,
                btnDoneBgRes = R.drawable.widget_look_btn_done_day,
                btnSecondaryBgRes = R.drawable.widget_look_btn_secondary_day,
                ctrlBgRes = R.drawable.widget_look_ctrl_day,
                cellActiveBgRes = R.drawable.widget_look_cell_active_day,
                mosqueResId = R.drawable.widget_look_mosque_scene
            )
        }
    }

    internal data class TimelineCellSpec(
        val key: String,
        val canonicalKey: String,
        val label: String,
        val timeRaw: String,
        val containerId: Int,
        val badgeId: Int,
        val checkId: Int,
        val nameId: Int,
        val timeId: Int,
        val requestOffset: Int
    )

    internal fun buildTimelineCells(
        snapshot: WidgetRenderHelper.WidgetSnapshot,
        isFriday: Boolean
    ): List<TimelineCellSpec> = listOf(
        TimelineCellSpec("fajr", "Fajr", "الفجر", snapshot.fajr, R.id.cell_fajr, R.id.badge_fajr, R.id.check_fajr, R.id.text_fajr_name, R.id.widget_time_fajr, 1),
        TimelineCellSpec("sunrise", "Sunrise", "الشروق", snapshot.sunrise, R.id.cell_sunrise, R.id.badge_sunrise, R.id.check_sunrise, R.id.text_sunrise_name, R.id.widget_time_sunrise, 2),
        TimelineCellSpec("dhuhr", "Dhuhr", if (isFriday) "الجمعة" else "الظهر", snapshot.dhuhr, R.id.cell_dhuhr, R.id.badge_dhuhr, R.id.check_dhuhr, R.id.text_dhuhr_name, R.id.widget_time_dhuhr, 3),
        TimelineCellSpec("asr", "Asr", "العصر", snapshot.asr, R.id.cell_asr, R.id.badge_asr, R.id.check_asr, R.id.text_asr_name, R.id.widget_time_asr, 4),
        TimelineCellSpec("maghrib", "Maghrib", "المغرب", snapshot.maghrib, R.id.cell_maghrib, R.id.badge_maghrib, R.id.check_maghrib, R.id.text_maghrib_name, R.id.widget_time_maghrib, 5),
        TimelineCellSpec("isha", "Isha", "العشاء", snapshot.isha, R.id.cell_isha, R.id.badge_isha, R.id.check_isha, R.id.text_isha_name, R.id.widget_time_isha, 6)
    )

    internal fun resolveScene(
        requested: WidgetBackdropScene,
        snapshot: WidgetRenderHelper.WidgetSnapshot,
        cal: Calendar
    ): WidgetBackdropScene {
        if (requested != WidgetBackdropScene.AUTO) return requested
        val hijri = snapshot.hijriDate
        val day = WidgetRenderHelper.extractHijriDay(hijri) ?: 0
        val isFriday = snapshot.isJumuah || cal.get(Calendar.DAY_OF_WEEK) == Calendar.FRIDAY
        return when {
            hijri.contains("رمضان") -> WidgetBackdropScene.RAMADAN
            (hijri.contains("شوال") && day in 1..3) || (hijri.contains("ذو الحجة") && day in 10..13) -> WidgetBackdropScene.EID
            hijri.contains("ذو الحجة") && day in 1..9 -> WidgetBackdropScene.NIGHT_MOSQUE
            isFriday -> WidgetBackdropScene.FRIDAY
            day in 13..15 -> WidgetBackdropScene.DAY_MOSQUE
            else -> WidgetBackdropScene.DEFAULT
        }
    }

    internal fun sceneDrawableRes(scene: WidgetBackdropScene): Int {
        return when (scene) {
            WidgetBackdropScene.FRIDAY -> R.drawable.widget_backdrop_friday
            WidgetBackdropScene.RAMADAN -> R.drawable.widget_scene_ramadan
            WidgetBackdropScene.EID -> R.drawable.widget_scene_eid
            WidgetBackdropScene.COURTYARD -> R.drawable.widget_scene_courtyard
            WidgetBackdropScene.NIGHT_MOSQUE -> R.drawable.widget_backdrop_hero
            WidgetBackdropScene.DAY_MOSQUE -> R.drawable.widget_backdrop_light
            WidgetBackdropScene.AUTO,
            WidgetBackdropScene.DEFAULT -> R.drawable.widget_look_mosque_scene
        }
    }

    internal fun buildLookRemoteViews(
        context: Context,
        appWidgetId: Int,
        look: WidgetLook,
        options: Bundle?,
        resolvedTheme: WidgetThemeMode,
        snapshot: WidgetRenderHelper.WidgetSnapshot,
        forPreview: Boolean,
        showPhoto: Boolean = true,
        backdropScene: WidgetBackdropScene = WidgetBackdropScene.AUTO,
        actionTargetClass: Class<*> = SalahWidgetProvider::class.java
    ): RemoteViews {
        val isLookA = look == WidgetLook.LOOK_A
        val layoutRes = if (isLookA) R.layout.salah_widget_look_a_layout else R.layout.salah_widget_look_b_layout
        val views = RemoteViews(context.packageName, layoutRes)
        val isPeriodMode = resolvedTheme == WidgetThemeMode.PERIOD
        val basePalette = paletteFor(resolvedTheme != WidgetThemeMode.DAY)
        val p = if (isPeriodMode) {
            val interval = NextPrayerProgressWidgetRenderer.resolveIntervalState(snapshot)
            val pc = NextPrayerProgressWidgetRenderer.periodColorsFor(interval.currentKey, isDark = true)
            basePalette.copy(
                panelColor = pc.remaining,
                accentFill = pc.elapsed,
                accentGlow = pc.crest,
                accentText = pc.crest,
                activeCellTitle = pc.crest
            )
        } else {
            basePalette
        }

        val minWidthDp = options?.getInt(android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0) ?: 0
        val minHeightDp = options?.getInt(android.appwidget.AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 0) ?: 0
        val isWidthNarrow = minWidthDp in 1..219
        val isWidthWide = minWidthDp == 0 || minWidthDp >= 250
        val showDhikrRoom = isLookA && (minHeightDp == 0 || minHeightDp >= 290)
        val showPrayersRoom = minHeightDp == 0 || minHeightDp >= 145
        // Keep Look B calm & faithful to the mockup at 4x2; reveal quick action bar when resized taller.
        val showBottomRoom = if (isLookA) {
            minHeightDp == 0 || minHeightDp >= 215
        } else {
            minHeightDp >= 220
        }

        // Root & lower seamless panel surfaces (zero Binder bitmap memory)
        if (isPeriodMode) {
            views.setInt(R.id.widget_root, "setBackgroundColor", p.panelColor)
            views.setInt(R.id.widget_bottom_panel, "setBackgroundColor", p.panelColor)
        } else {
            views.setInt(R.id.widget_root, "setBackgroundResource", p.surfaceBgRes)
            views.setInt(R.id.widget_bottom_panel, "setBackgroundResource", p.bottomPanelBgRes)
        }

        // Wire intentional tap actions ONLY (no blanket root/hero tap hijack so accidental touches never launch the app)
        val flags = WidgetRenderHelper.pendingIntentFlags()
        val reqOffset = if (isLookA) 0 else 4000
        val appPendingIntent = if (!forPreview) WidgetRenderHelper.launchAppPendingIntent(context, reqOffset) else null
        if (!forPreview && appPendingIntent != null) {
            views.setOnClickPendingIntent(R.id.widget_countdown_pill, appPendingIntent)
            views.setOnClickPendingIntent(R.id.widget_next_prayer_title, appPendingIntent)
            views.setOnClickPendingIntent(R.id.widget_look_clock, appPendingIntent)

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
                R.id.widget_theme_toggle_btn,
                PendingIntent.getBroadcast(
                    context,
                    (if (isLookA) 1300 else 4300) + (appWidgetId and 0xFF),
                    Intent(context, actionTargetClass).apply {
                        action = SalahWidgetProvider.ACTION_TOGGLE_THEME_MODE
                        putExtra(SalahWidgetProvider.EXTRA_THEME_WIDGET_ID, appWidgetId)
                    },
                    flags
                )
            )
            views.setOnClickPendingIntent(
                R.id.widget_refresh_btn,
                PendingIntent.getBroadcast(
                    context,
                    if (isLookA) 1005 else 4001,
                    Intent(context, actionTargetClass).apply {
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
            if (isLookA) {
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
        }

        // A. Floating Sky Header
        val tz = if (snapshot.widgetTimeZone.isNotBlank()) TimeZone.getTimeZone(snapshot.widgetTimeZone) else TimeZone.getDefault()
        val cal = Calendar.getInstance(tz)
        val isFriday = snapshot.isJumuah || cal.get(Calendar.DAY_OF_WEEK) == Calendar.FRIDAY
        val nowMin = cal.get(Calendar.HOUR_OF_DAY) * 60 + cal.get(Calendar.MINUTE)
        val hijriDay = WidgetRenderHelper.extractHijriDay(snapshot.hijriDate) ?: 1

        views.setTextColor(R.id.widget_look_clock, p.skyPrimaryText)
        views.setInt(R.id.widget_theme_toggle_bg, "setBackgroundResource", p.skyCtrlBgRes)
        views.setImageViewResource(
            R.id.widget_theme_toggle_icon,
            when (resolvedTheme) {
                WidgetThemeMode.DAY -> R.drawable.ic_widget_prayer_moon
                WidgetThemeMode.PERIOD -> R.drawable.ic_widget_dot
                else -> R.drawable.ic_widget_prayer_sun
            }
        )
        views.setInt(
            R.id.widget_theme_toggle_icon,
            "setColorFilter",
            if (isPeriodMode) p.accentGlow else if (p.isDark) p.goldText else p.skyPrimaryText
        )
        views.setContentDescription(
            R.id.widget_theme_toggle_btn,
            when (resolvedTheme) {
                WidgetThemeMode.DAY -> "التبديل للوضع المسائي"
                WidgetThemeMode.NIGHT -> "التبديل لألوان الأوقات"
                else -> "التبديل للوضع النهاري"
            }
        )
        views.setInt(R.id.widget_refresh_bg, "setBackgroundResource", p.skyCtrlBgRes)
        views.setInt(R.id.widget_settings_bg, "setBackgroundResource", p.skyCtrlBgRes)
        views.setInt(R.id.widget_refresh_icon, "setColorFilter", p.skyPrimaryText)
        views.setInt(R.id.widget_settings_icon, "setColorFilter", p.skyPrimaryText)

        if (isLookA) {
            views.setViewVisibility(R.id.widget_moon_icon, if (snapshot.showMoonPhase) View.VISIBLE else View.GONE)
            if (snapshot.showMoonPhase) {
                views.setImageViewBitmap(
                    R.id.widget_moon_icon,
                    WidgetSurfaceRenderer.moonPhaseBitmap(hijriDay = hijriDay, sizePx = 56, isDarkSurface = p.isDark)
                )
            }
        }

        views.setViewVisibility(R.id.widget_date_group, if (snapshot.showDate) View.VISIBLE else View.GONE)
        views.setTextViewText(R.id.widget_date_text, snapshot.shortHijriDate.ifBlank { snapshot.hijriDate })
        views.setTextColor(R.id.widget_date_text, p.skyPrimaryText)
        views.setInt(R.id.widget_date_icon, "setColorFilter", p.skyIconTint)

        val dow = cal.get(Calendar.DAY_OF_WEEK)
        val isWhiteDays = hijriDay in listOf(13, 14, 15)
        val isMonFast = dow == Calendar.MONDAY
        val isThuFast = dow == Calendar.THURSDAY
        val showOccasionDot = snapshot.showDate && (isFriday || isWhiteDays || isMonFast || isThuFast)
        views.setViewVisibility(R.id.widget_header_occasion_dot, if (showOccasionDot) View.VISIBLE else View.GONE)
        if (showOccasionDot) {
            views.setInt(R.id.widget_header_occasion_dot, "setColorFilter", p.goldText)
            val occasionDesc = when {
                isFriday -> "يوم الجمعة"
                isWhiteDays -> "الأيام البيض"
                isMonFast -> "صيام الإثنين"
                else -> "صيام الخميس"
            }
            views.setContentDescription(R.id.widget_header_occasion_dot, occasionDesc)
        }

        val showCity = snapshot.cityName.isNotEmpty() && snapshot.cityName != "مواقيت الصلاة" && isWidthWide
        views.setViewVisibility(R.id.widget_city_group, if (showCity) View.VISIBLE else View.GONE)
        views.setTextViewText(R.id.widget_city_text, snapshot.cityName)
        views.setTextColor(R.id.widget_city_text, p.skySecondaryText)
        views.setInt(R.id.widget_city_icon, "setColorFilter", p.skyIconTint)

        // B. Full-Bleed Scenic Hero OR Calm Tonal No-Photo Surface (exact same proportions — zero layout jump!)
        val effectiveW = if (minWidthDp > 0) minWidthDp else 320
        val lowerPanelEstDp = when {
            isLookA && showDhikrRoom && showBottomRoom -> 182
            isLookA && showBottomRoom -> 124
            showBottomRoom -> 114
            else -> 64
        }
        val heroEstDp = ((if (minHeightDp > 0) minHeightDp else if (isLookA) 320 else 190) - lowerPanelEstDp)
            .coerceAtLeast(if (isLookA) 138 else 116)
        val heroAspect = (effectiveW.toFloat() / heroEstDp.toFloat()).coerceIn(1.30f, 2.65f)
        val targetW = 384
        val targetH = (targetW / heroAspect).toInt().coerceIn(140, 250)

        val resolvedScene = resolveScene(backdropScene, snapshot, cal)
        val heroBmp = if (showPhoto) {
            buildScenicHeroBitmap(
                context = context,
                resId = sceneDrawableRes(resolvedScene),
                panelColor = p.panelColor,
                isDark = p.isDark,
                isLookA = isLookA,
                targetW = targetW,
                targetH = targetH,
                focusBiasX = resolvedScene.focusBiasX,
                focusBiasY = resolvedScene.focusBiasY
            )
        } else {
            buildTonalNoPhotoHeroBitmap(
                panelColor = p.panelColor,
                isDark = p.isDark,
                accentColor = p.accentFill,
                targetW = targetW,
                targetH = targetH
            )
        }
        if (heroBmp != null) {
            views.setViewVisibility(R.id.widget_look_mosque_img, View.VISIBLE)
            views.setImageViewBitmap(R.id.widget_look_mosque_img, heroBmp)
        } else {
            views.setViewVisibility(R.id.widget_look_mosque_img, View.GONE)
        }

        // Hero prayer text + floating frosted countdown pill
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
        views.setTextColor(R.id.widget_next_prayer_kicker, p.skyPrimaryText)
        if (isLookA) {
            views.setInt(R.id.widget_next_prayer_kicker, "setBackgroundResource", p.kickerBgRes)
        }

        val heroPrayerName = if (snapshot.isCountUp && snapshot.currentPrayerDisplayLabel.isNotBlank()) {
            snapshot.currentPrayerDisplayLabel
        } else {
            nextPrayerLabel
        }
        views.setTextViewText(R.id.widget_next_prayer_title, heroPrayerName)
        views.setTextColor(R.id.widget_next_prayer_title, p.skyPrimaryText)

        views.setInt(R.id.widget_countdown_pill, "setBackgroundResource", p.pillBgRes)
        views.setInt(R.id.widget_clock_icon, "setColorFilter", p.pillIconTint)
        views.setTextColor(R.id.widget_chronometer, p.pillTextColor)
        views.setTextColor(R.id.widget_remaining_text, p.pillTextColor)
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
        views.setTextColor(R.id.widget_next_prayer_time_badge, p.skySecondaryText)

        // Smart subtle travel city-change / fasting-eve reminder
        val contextText = snapshot.prohibitedWindowBadge
        val hasSuggestedCity = snapshot.suggestedCityName.isNotBlank()
        val maghribMin = WidgetRenderHelper.parseTimeStringToMinutes(snapshot.maghrib) ?: -1
        val isAfterMaghrib = maghribMin >= 0 && nowMin >= maghribMin
        val smartContextHint = when {
            contextText.isNotEmpty() -> contextText
            hasSuggestedCity -> "تغيّر موقعك إلى ${snapshot.suggestedCityName} · تحديث"
            isAfterMaghrib && (dow == Calendar.SUNDAY || dow == Calendar.WEDNESDAY || hijriDay == 12) ->
                if (hijriDay == 12) "غداً أول الأيام البيض · جهّز نيتك"
                else if (dow == Calendar.SUNDAY) "غداً صيام الإثنين · جهّز نيتك"
                else "غداً صيام الخميس · جهّز نيتك"
            isFriday && !isAfterMaghrib -> "لا تنسَ سورة الكهف"
            else -> ""
        }
        val showContext = (snapshot.showContextBadge || hasSuggestedCity) && smartContextHint.isNotEmpty() && isWidthWide
        views.setViewVisibility(R.id.widget_context_badge, if (showContext) View.VISIBLE else View.GONE)
        if (showContext) {
            views.setTextViewText(R.id.widget_context_badge, "• $smartContextHint")
            views.setTextColor(
                R.id.widget_context_badge,
                if (contextText.isNotEmpty()) p.warningText else p.goldText
            )
            if (!forPreview && hasSuggestedCity && contextText.isEmpty()) {
                views.setOnClickPendingIntent(
                    R.id.widget_context_badge,
                    PendingIntent.getBroadcast(
                        context,
                        (if (isLookA) 1350 else 4350) + (appWidgetId and 0xFF),
                        Intent(context, SalahWidgetProvider::class.java).apply {
                            action = SalahWidgetProvider.ACTION_ACCEPT_CITY_CHANGE
                        },
                        flags
                    )
                )
            }
        }

        // C. Edge-to-Edge Glowing Progress Seam (turns warm golden-amber inside last 10 mins before Athan!)
        val doneCount = snapshot.dailyPrayedCount.coerceIn(0, 5)
        val isAllPrayed = doneCount == 5
        val pct = (doneCount * 100) / 5
        val nextPrayerMin = WidgetRenderHelper.parseTimeStringToMinutes(snapshot.nextPrayerTime) ?: -1
        val minsUntilNext = if (nextPrayerMin >= 0) {
            val d = nextPrayerMin - nowMin
            if (d in 0..1440) d else if (d < 0) d + 1440 else 999
        } else 999
        val isPreAthanSoon = !snapshot.isCountUp && minsUntilNext in 1..10
        val seamFill = if (isPreAthanSoon || isAllPrayed) p.goldText else p.accentFill
        val seamGlow = if (isPreAthanSoon) 0xFFFFE6A3.toInt() else if (isAllPrayed) 0xFFFCE59B.toInt() else p.accentGlow

        views.setInt(R.id.widget_progress_bar_img, "setBackgroundColor", p.panelColor)
        val seamBmp = buildProgressSeamBitmap(
            widthPx = 360,
            heightPx = 16,
            progressPercent = pct,
            panelColor = p.panelColor,
            trackColor = p.progressTrack,
            fillColor = seamFill,
            glowColor = seamGlow,
            isRtl = true
        )
        views.setImageViewBitmap(R.id.widget_progress_bar_img, seamBmp)

        if (isLookA) {
            val showProgress = snapshot.showProgressBar
            views.setViewVisibility(R.id.widget_progress_bar, if (showProgress) View.VISIBLE else View.GONE)
            if (showProgress) {
                views.setTextColor(R.id.widget_progress_title, p.secondaryText)
                val showStreak = snapshot.prayerStreakDays >= 1
                views.setViewVisibility(R.id.widget_streak_text, if (showStreak) View.VISIBLE else View.GONE)
                if (showStreak) {
                    views.setTextViewText(
                        R.id.widget_streak_text,
                        "✦ ${WidgetRenderHelper.toArabicDigits(snapshot.prayerStreakDays)}"
                    )
                    views.setTextColor(R.id.widget_streak_text, p.goldText)
                }
                views.setTextViewText(
                    R.id.widget_progress_percent,
                    if (isAllPrayed) "ما شاء الله · أتممت ٥/٥"
                    else "${WidgetRenderHelper.toArabicDigits(doneCount)} من ٥ صلوات"
                )
                views.setTextColor(
                    R.id.widget_progress_percent,
                    if (isAllPrayed) p.goldText else p.accentText
                )

                val smartAction = WidgetRenderHelper.resolveSmartDailyAction(cal, snapshot)
                views.setViewVisibility(R.id.widget_smart_action_btn, if (isWidthNarrow) View.GONE else View.VISIBLE)
                if (!isWidthNarrow) {
                    views.setInt(R.id.widget_smart_action_btn, "setBackgroundResource", p.btnSecondaryBgRes)
                    views.setTextColor(R.id.widget_smart_action_btn, p.secondaryBtnText)
                    views.setTextViewText(R.id.widget_smart_action_btn, smartAction.label)
                    if (!forPreview && appPendingIntent != null) {
                        views.setOnClickPendingIntent(R.id.widget_smart_action_btn, appPendingIntent)
                    }
                }
            }
        }

        // D. Connected Timeline Prayer Strip
        val showPrayers = showPrayersRoom && snapshot.prayerDisplay.equals("all_prayers", ignoreCase = true)
        views.setViewVisibility(R.id.widget_prayers_grid, if (showPrayers) View.VISIBLE else View.GONE)
        if (showPrayers) {
            views.setInt(R.id.widget_timeline_line, "setBackgroundColor", p.dividerColor)

            val highlightedKey = if (snapshot.isCountUp) {
                snapshot.currentObligatoryPrayer.lowercase()
            } else {
                snapshot.activePrayer.lowercase()
            }

            val cells = buildTimelineCells(snapshot, isFriday)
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
                    isPrayed -> {
                        views.setInt(cell.badgeId, "setBackgroundResource", p.badgePrayedBgRes)
                        views.setViewVisibility(cell.checkId, View.VISIBLE)
                        views.setInt(cell.checkId, "setColorFilter", p.checkIconTint)
                        views.setTextColor(cell.nameId, p.activeCellTitle)
                        views.setTextColor(cell.timeId, p.primaryText)
                    }
                    isActive -> {
                        views.setInt(cell.badgeId, "setBackgroundResource", p.badgeActiveBgRes)
                        views.setViewVisibility(cell.checkId, if (isSunrise) View.VISIBLE else View.GONE)
                        if (isSunrise) {
                            views.setInt(cell.checkId, "setColorFilter", p.sunriseIconTint)
                        }
                        views.setTextColor(cell.nameId, p.primaryText)
                        views.setTextColor(cell.timeId, p.accentText)
                    }
                    isSunrise -> {
                        views.setInt(cell.badgeId, "setBackgroundResource", p.badgeFutureBgRes)
                        views.setViewVisibility(cell.checkId, View.VISIBLE)
                        views.setInt(cell.checkId, "setColorFilter", p.sunriseIconTint)
                        views.setTextColor(cell.nameId, p.mutedText)
                        views.setTextColor(cell.timeId, p.mutedText)
                    }
                    isArrived -> {
                        views.setInt(cell.badgeId, "setBackgroundResource", p.badgeArrivedBgRes)
                        views.setViewVisibility(cell.checkId, View.GONE)
                        views.setTextColor(cell.nameId, p.goldText)
                        views.setTextColor(cell.timeId, p.primaryText)
                    }
                    else -> {
                        views.setInt(cell.badgeId, "setBackgroundResource", p.badgeFutureBgRes)
                        views.setViewVisibility(cell.checkId, View.GONE)
                        views.setTextColor(cell.nameId, p.secondaryText)
                        views.setTextColor(cell.timeId, p.mutedText)
                    }
                }
            }
        }

        // E. Dhikr section (Look A tall card)
        if (isLookA) {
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
        }

        // F. Bottom Action Bar (Look A default, Look B only when resized tall >= 220dp)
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
     * Renders the bespoke full-bleed twilight mosque scene with:
     * - Rounded top corners baked directly into the bitmap (clean on pre-API 31 AND API 31+).
     * - Night mode: moody deep-teal dusk glaze preserving golden arched lanterns + high-contrast top/left scrim.
     * - Day mode: luminous airy mint-morning lift keeping mosque silhouette crisp under dark emerald ink.
     * - Smooth bottom dissolve directly into [panelColor] so there is zero rectangular seam.
     */
    /**
     * Calm, serene emerald/mint tonal gradient hero used when "بدون صورة" is enabled.
     * Matches the exact geometry and rounded top corners of the photo hero so toggling
     * between photo and no-photo causes zero layout jump.
     */
    internal fun buildTonalNoPhotoHeroBitmap(
        panelColor: Int,
        isDark: Boolean,
        accentColor: Int,
        targetW: Int,
        targetH: Int
    ): Bitmap {
        val w = targetW.coerceIn(240, 420)
        val h = targetH.coerceIn(120, 260)
        val key = "tonal|$panelColor|$isDark|$accentColor|$w|$h"
        artCache.get(key)?.let { if (!it.isRecycled) return it }

        val out = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(out)
        val radius = (21f * (w / 320f)).coerceIn(16f, 32f)
        val clipPath = Path().apply {
            addRoundRect(
                RectF(0f, 0f, w.toFloat(), h.toFloat()),
                floatArrayOf(radius, radius, radius, radius, 0f, 0f, 0f, 0f),
                Path.Direction.CW
            )
        }
        canvas.save()
        canvas.clipPath(clipPath)

        val topColor = if (isDark) 0xFF0A3237.toInt() else 0xFFD9ECE6.toInt()
        val midColor = if (isDark) 0xFF07282C.toInt() else 0xFFE5F2EE.toInt()
        val bgPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            shader = LinearGradient(
                0f, 0f, w * 0.45f, h.toFloat(),
                intArrayOf(topColor, midColor, panelColor),
                floatArrayOf(0f, 0.56f, 1f),
                Shader.TileMode.CLAMP
            )
        }
        canvas.drawRect(0f, 0f, w.toFloat(), h.toFloat(), bgPaint)

        // Subtle serene geometric arch glow anchored gently in the upper horizon
        val glowPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = withAlpha(accentColor, if (isDark) 34 else 24)
        }
        canvas.drawCircle(w * 0.5f, h * 0.22f, h * 0.65f, glowPaint)
        val innerGlow = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = withAlpha(accentColor, if (isDark) 20 else 14)
        }
        canvas.drawCircle(w * 0.5f, h * 0.28f, h * 0.44f, innerGlow)

        // Silky bottom dissolve directly into panelColor
        val bottomFade = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            shader = LinearGradient(
                0f, h * 0.66f, 0f, h.toFloat(),
                intArrayOf(withAlpha(panelColor, 0), panelColor),
                floatArrayOf(0f, 1f),
                Shader.TileMode.CLAMP
            )
        }
        canvas.drawRect(0f, h * 0.66f, w.toFloat(), h.toFloat(), bottomFade)

        canvas.restore()
        artCache.put(key, out)
        return out
    }

    internal fun buildScenicHeroBitmap(
        context: Context,
        resId: Int,
        panelColor: Int,
        isDark: Boolean,
        isLookA: Boolean,
        targetW: Int,
        targetH: Int,
        focusBiasX: Float = 0.50f,
        focusBiasY: Float = 0.45f
    ): Bitmap? {
        val w = targetW.coerceIn(240, 420)
        val h = targetH.coerceIn(120, 260)
        val biasXKey = (focusBiasX * 100).toInt()
        val biasYKey = (focusBiasY * 100).toInt()
        val key = "scenic|$resId|$panelColor|$isDark|$isLookA|$w|$h|$biasXKey|$biasYKey"
        artCache.get(key)?.let { if (!it.isRecycled) return it }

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

            // Clip rounded top corners directly so pre-API 31 devices render cleanly without clipToOutline
            val radius = (21f * (w / 320f)).coerceIn(16f, 32f)
            val clipPath = Path().apply {
                addRoundRect(
                    RectF(0f, 0f, w.toFloat(), h.toFloat()),
                    floatArrayOf(radius, radius, radius, radius, 0f, 0f, 0f, 0f),
                    Path.Direction.CW
                )
            }
            canvas.save()
            canvas.clipPath(clipPath)
            canvas.drawColor(panelColor)

            // Aspect-matched crop using per-scene focal bias so domes & minarets remain cleanly framed
            val srcRatio = raw.width.toFloat() / raw.height.toFloat().coerceAtLeast(1f)
            val dstRatio = w.toFloat() / h.toFloat()
            val srcRect = if (srcRatio > dstRatio) {
                val cropW = (raw.height * dstRatio).toInt().coerceIn(1, raw.width)
                val left = ((raw.width - cropW) * focusBiasX.coerceIn(0f, 1f)).toInt().coerceIn(0, raw.width - cropW)
                Rect(left, 0, left + cropW, raw.height)
            } else {
                val cropH = (raw.width / dstRatio).toInt().coerceIn(1, raw.height)
                val top = ((raw.height - cropH) * focusBiasY.coerceIn(0f, 1f)).toInt().coerceIn(0, raw.height - cropH)
                Rect(0, top, raw.width, top + cropH)
            }

            // Day/Night harmonized tonal grading (zero muddy wash)
            val cm = if (isDark) {
                ColorMatrix(
                    floatArrayOf(
                        0.86f, 0f, 0f, 0f, -6f,
                        0f, 0.96f, 0f, 0f, 2f,
                        0f, 0f, 0.98f, 0f, 4f,
                        0f, 0f, 0f, 1f, 0f
                    )
                )
            } else {
                // Bright, airy mint-morning lift so dark emerald ink reads sharply over the sky
                ColorMatrix(
                    floatArrayOf(
                        0.72f, 0.08f, 0.06f, 0f, 62f,
                        0.06f, 0.78f, 0.08f, 0f, 68f,
                        0.05f, 0.09f, 0.74f, 0f, 66f,
                        0f, 0f, 0f, 1f, 0f
                    )
                )
            }
            val imgPaint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG).apply {
                colorFilter = ColorMatrixColorFilter(cm)
            }
            canvas.drawBitmap(raw, srcRect, Rect(0, 0, w, h), imgPaint)
            if (raw != out) {
                raw.recycle()
            }

            // 1. Subtle teal-harmonizing sky scrim for crisp header contrast
            val topScrimColor = if (isDark) 0xFF041A1E.toInt() else 0xFFEDF6F3.toInt()
            val topScrim = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                shader = LinearGradient(
                    0f, 0f, 0f, h * 0.42f,
                    intArrayOf(
                        withAlpha(topScrimColor, if (isDark) 138 else 160),
                        withAlpha(topScrimColor, if (isDark) 58 else 72),
                        withAlpha(topScrimColor, 0)
                    ),
                    floatArrayOf(0f, 0.55f, 1f),
                    Shader.TileMode.CLAMP
                )
            }
            canvas.drawRect(0f, 0f, w.toFloat(), h * 0.42f, topScrim)

            // 2. Gentle open-sky readability veil (keeps the mosque crisp & vivid!)
            val sideScrimColor = if (isDark) 0xFF052024.toInt() else 0xFFEEF6F3.toInt()
            val sideScrim = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                shader = if (isLookA) {
                    LinearGradient(
                        0f, h * 0.25f, 0f, h * 0.85f,
                        intArrayOf(
                            withAlpha(sideScrimColor, 0),
                            withAlpha(sideScrimColor, if (isDark) 78 else 96),
                            withAlpha(sideScrimColor, if (isDark) 96 else 112),
                            withAlpha(sideScrimColor, 0)
                        ),
                        floatArrayOf(0f, 0.35f, 0.72f, 1f),
                        Shader.TileMode.CLAMP
                    )
                } else {
                    LinearGradient(
                        0f, 0f, w.toFloat(), 0f,
                        intArrayOf(
                            withAlpha(sideScrimColor, if (isDark) 104 else 118),
                            withAlpha(sideScrimColor, if (isDark) 62 else 74),
                            withAlpha(sideScrimColor, 0)
                        ),
                        floatArrayOf(0f, 0.52f, 0.78f),
                        Shader.TileMode.CLAMP
                    )
                }
            }
            canvas.drawRect(0f, 0f, w.toFloat(), h.toFloat(), sideScrim)

            // 3. Silky-smooth bottom dissolve directly into the lower panel surface (zero hard seam)
            val bottomFade = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                shader = LinearGradient(
                    0f, h * 0.70f, 0f, h.toFloat(),
                    intArrayOf(
                        withAlpha(panelColor, 0),
                        withAlpha(panelColor, 145),
                        panelColor
                    ),
                    floatArrayOf(0f, 0.65f, 1f),
                    Shader.TileMode.CLAMP
                )
            }
            canvas.drawRect(0f, h * 0.70f, w.toFloat(), h.toFloat(), bottomFade)

            canvas.restore()
            artCache.put(key, out)
            out
        } catch (e: Exception) {
            Log.w(TAG, "Failed rendering scenic mosque hero bitmap", e)
            null
        }
    }

    /**
     * Draws the crisp edge-to-edge emerald progress seam with a glowing circular tip dot.
     * Size: ~23 KB ARGB_8888 (tiny IPC footprint).
     */
    internal fun buildProgressSeamBitmap(
        widthPx: Int,
        heightPx: Int,
        progressPercent: Int,
        panelColor: Int,
        trackColor: Int,
        fillColor: Int,
        glowColor: Int,
        isRtl: Boolean
    ): Bitmap {
        val w = widthPx.coerceIn(180, 480)
        val h = heightPx.coerceIn(12, 24)
        val pct = progressPercent.coerceIn(0, 100)
        val key = "seam|$w|$h|$pct|$panelColor|$trackColor|$fillColor|$glowColor|$isRtl"
        artCache.get(key)?.let { if (!it.isRecycled) return it }

        val out = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(out)
        canvas.drawColor(panelColor)

        val cy = h / 2f
        val barH = (h * 0.28f).coerceAtLeast(3.5f)
        val top = cy - barH / 2f
        val bottom = cy + barH / 2f
        val paint = Paint(Paint.ANTI_ALIAS_FLAG)

        // Track line edge-to-edge
        paint.color = trackColor
        canvas.drawRect(0f, top, w.toFloat(), bottom, paint)

        // Keep a tasteful minimal emerald stub (7%) so the glowing progress knob always anchors the seam
        val frac = (pct / 100f).coerceIn(0.07f, 0.985f)
        val tipX = if (isRtl) w * (1f - frac) else w * frac

        paint.color = fillColor
        if (isRtl) {
            canvas.drawRect(tipX, top, w.toFloat(), bottom, paint)
        } else {
            canvas.drawRect(0f, top, tipX, bottom, paint)
        }

        // Subtle luminous halo + bright knob at the progress tip
        paint.color = withAlpha(glowColor, 95)
        canvas.drawCircle(tipX, cy, h * 0.44f, paint)
        paint.color = glowColor
        canvas.drawCircle(tipX, cy, h * 0.27f, paint)

        artCache.put(key, out)
        return out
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

    internal fun stripMeridiem(raw: String): String {
        return raw.replace(Regex("""\s*[صم]\s*$"""), "")
            .replace(Regex("""\s*(AM|PM)\s*$""", RegexOption.IGNORE_CASE), "")
            .trim()
    }
}
