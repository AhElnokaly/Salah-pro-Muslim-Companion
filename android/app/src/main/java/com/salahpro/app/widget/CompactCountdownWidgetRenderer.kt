package com.salahpro.app.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.Context
import android.os.Bundle
import android.os.SystemClock
import android.view.View
import android.widget.RemoteViews
import com.salahpro.app.R

/**
 * Isolated RemoteViews renderer for the Compact Countdown (2x2) widget.
 * Uses only the shared read-only core (WidgetRenderHelper, WidgetAppearanceResolver,
 * WidgetAppearancePrefs, WidgetSurfaceRenderer) so changes here never affect other widgets.
 *
 * Enforces:
 * - Minimum visible text size of 12sp (progressive hiding instead of shrinking fonts).
 * - Explicit Day/Night flat surface palette per appWidgetId with WCAG >= 4.5:1 contrast.
 * - Count-up (+MM:SS) hero switching during the first 25% of current obligatory prayer (cap 60m, Sunrise excluded).
 * - Unified 4-stage Hero Card progress bar bitmap.
 */
object CompactCountdownWidgetRenderer {

    fun buildRemoteViews(
        context: Context,
        appWidgetId: Int,
        options: Bundle?,
        appLaunchIntent: PendingIntent,
        refreshIntent: PendingIntent,
        markPrayedIntent: PendingIntent
    ): RemoteViews {
        val views = RemoteViews(context.packageName, R.layout.salah_compact_widget_layout)
        val s = WidgetRenderHelper.loadSnapshot(context)
        val intervalState = NextPrayerProgressWidgetRenderer.resolveIntervalState(s)
        val sky = NextPrayerProgressWidgetRenderer.skyPaletteFor(intervalState.currentKey)
        val primaryBtnBg = if (sky.isBrightSky) 0xFF0B4F7A.toInt() else sky.crest
        val primaryBtnFg = if (sky.isBrightSky) 0xFFFFFFFF.toInt() else 0xFF0B1123.toInt()
        val trackColor = if (sky.isBrightSky) 0x2E0F2233 else 0x38FFFFFF

        val minWidthDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0) ?: 0
        val minHeightDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 0) ?: 0
        val isNarrow = minWidthDp in 1..138
        val showNextTime = minHeightDp == 0 || minHeightDp >= 132
        val showProgress = s.showProgressBar && (minHeightDp == 0 || minHeightDp >= 152)
        val showKicker = minHeightDp == 0 || minHeightDp >= 172

        // Live 5-stop Sky's Palette diagonal gradient surface
        val cardSurface = NextPrayerProgressWidgetRenderer.renderSkyGradientSurface(
            widthPx = 360,
            heightPx = 320,
            radiusPx = 44f,
            sky = sky,
            diagonal = true
        )
        views.setImageViewBitmap(R.id.compact_surface_bg, cardSurface)

        // Intentional click targets only (tapping prayer name when prayed toggles/undoes!)
        views.setOnClickPendingIntent(R.id.compact_hero_box, appLaunchIntent)
        views.setOnClickPendingIntent(
            R.id.compact_next_name,
            if (s.isCurrentPrayed) markPrayedIntent else appLaunchIntent
        )
        views.setOnClickPendingIntent(R.id.compact_refresh_btn, refreshIntent)
        views.setOnClickPendingIntent(R.id.compact_mark_prayed_btn, markPrayedIntent)

        // Header: Short Hijri + Daily completion + borderless Refresh icon
        views.setTextViewText(R.id.compact_hijri_badge, s.shortHijriDate)
        views.setTextColor(R.id.compact_hijri_badge, sky.mutedInk)
        views.setViewVisibility(R.id.compact_hijri_badge, if (isNarrow) View.GONE else View.VISIBLE)

        val showDaily = s.showDailyCompletion
        views.setViewVisibility(R.id.compact_daily_badge_wrap, if (showDaily) View.VISIBLE else View.GONE)
        if (showDaily) {
            val dailyBg = WidgetSurfaceRenderer.roundedSurface(
                widthPx = 88,
                heightPx = 44,
                radiusPx = 14f,
                fillColor = sky.controlBg
            )
            views.setImageViewBitmap(R.id.compact_daily_badge_bg, dailyBg)
            views.setTextViewText(
                R.id.compact_daily_badge,
                "${WidgetRenderHelper.toArabicDigits(s.dailyPrayedCount)}/٥"
            )
            views.setTextColor(R.id.compact_daily_badge, sky.ink)
        }

        // Borderless floating refresh glyph (full 36dp tap hitbox preserved)
        views.setViewVisibility(R.id.compact_refresh_btn_bg, View.GONE)
        views.setInt(R.id.compact_refresh_icon, "setColorFilter", sky.ink)

        // Hero switching: count-up (+MM:SS) during early obligatory window vs countdown
        val kickerText = when {
            s.isCountUp -> "الوقت الحالي"
            s.activePrayer == "sunrise" -> "الوقت القادم"
            else -> "الصلاة القادمة"
        }
        views.setViewVisibility(R.id.compact_kicker, if (showKicker) View.VISIBLE else View.GONE)
        views.setTextViewText(R.id.compact_kicker, kickerText)
        views.setTextColor(R.id.compact_kicker, sky.mutedInk)

        val heroName = if (s.isCountUp && s.currentPrayerDisplayLabel.isNotBlank()) {
            s.currentPrayerDisplayLabel
        } else {
            s.nextPrayerShortTitle
        }
        views.setTextViewText(R.id.compact_next_name, heroName)
        views.setTextColor(R.id.compact_next_name, sky.ink)
        views.setViewVisibility(R.id.compact_prayed_check_icon, if (s.isCurrentPrayed) View.VISIBLE else View.GONE)
        if (s.isCurrentPrayed) {
            views.setInt(R.id.compact_prayed_check_icon, "setColorFilter", primaryBtnBg)
        }

        views.setTextColor(R.id.compact_chronometer, sky.ink)
        views.setTextColor(R.id.compact_remaining_text, sky.ink)
        bindHeroTimer(views, s)

        val nextPrayerLabel = s.nextPrayerShortTitle.removePrefix("صلاة ").trim().ifEmpty { s.nextPrayerShortTitle }
        val metaText = if (s.isCountUp) {
            "التالية: $nextPrayerLabel ${s.nextPrayerTime}"
        } else {
            s.nextPrayerTime
        }
        views.setViewVisibility(R.id.compact_next_time, if (showNextTime) View.VISIBLE else View.GONE)
        views.setTextViewText(R.id.compact_next_time, metaText)
        views.setTextColor(R.id.compact_next_time, if (s.isCountUp) sky.mutedInk else sky.accent)

        // Luminous Sky Progress Seam
        views.setViewVisibility(R.id.compact_progress_bar_img, if (showProgress) View.VISIBLE else View.GONE)
        if (showProgress) {
            val pbBmp = SalahWidgetLookRenderer.buildProgressSeamBitmap(
                widthPx = 300,
                heightPx = 16,
                progressPercent = s.progressPercent,
                panelColor = 0x00000000,
                trackColor = trackColor,
                fillColor = sky.accent,
                glowColor = sky.crest,
                isRtl = true
            )
            views.setImageViewBitmap(R.id.compact_progress_bar_img, pbBmp)
        }

        // Bottom Mark Prayed button (hidden cleanly once prayed — undo via prayer name or app)
        if (s.isCurrentPrayed) {
            views.setViewVisibility(R.id.compact_mark_prayed_btn, View.GONE)
        } else {
            views.setViewVisibility(R.id.compact_mark_prayed_btn, View.VISIBLE)
            val btnBg = WidgetSurfaceRenderer.roundedSurface(
                widthPx = 320,
                heightPx = 68,
                radiusPx = 20f,
                fillColor = primaryBtnBg
            )
            views.setImageViewBitmap(R.id.compact_mark_prayed_btn_bg, btnBg)
            val label = if (isNarrow) "توثيق" else "توثيق ${s.currentObligatoryArabic}"
            views.setTextViewText(R.id.compact_mark_prayed_btn_text, label)
            views.setTextColor(R.id.compact_mark_prayed_btn_text, primaryBtnFg)
        }

        return views
    }

    private fun bindHeroTimer(views: RemoteViews, snapshot: WidgetRenderHelper.WidgetSnapshot) {
        if (snapshot.isCountUp) {
            if (snapshot.showLiveChronometer) {
                val base = SystemClock.elapsedRealtime() - snapshot.currentPrayerElapsedMs.coerceAtLeast(0L)
                views.setViewVisibility(R.id.compact_chronometer, View.VISIBLE)
                views.setViewVisibility(R.id.compact_remaining_text, View.GONE)
                views.setChronometerCountDown(R.id.compact_chronometer, false)
                views.setChronometer(R.id.compact_chronometer, base, "\u200E+%s\u200E", true)
            } else {
                views.setViewVisibility(R.id.compact_chronometer, View.GONE)
                views.setViewVisibility(R.id.compact_remaining_text, View.VISIBLE)
                views.setTextViewText(R.id.compact_remaining_text, snapshot.countUpText.ifBlank { "دخل الوقت الآن" })
            }
            return
        }

        val useChronometer = snapshot.showLiveChronometer && snapshot.remainingMinutes in 1..90
        if (useChronometer && snapshot.remainingMs > 0L) {
            val base = SystemClock.elapsedRealtime() + snapshot.remainingMs
            views.setViewVisibility(R.id.compact_chronometer, View.VISIBLE)
            views.setViewVisibility(R.id.compact_remaining_text, View.GONE)
            views.setChronometerCountDown(R.id.compact_chronometer, true)
            views.setChronometer(R.id.compact_chronometer, base, "%s", true)
        } else {
            views.setViewVisibility(R.id.compact_chronometer, View.GONE)
            views.setViewVisibility(R.id.compact_remaining_text, View.VISIBLE)
            views.setTextViewText(R.id.compact_remaining_text, snapshot.remainingText)
        }
    }
}
