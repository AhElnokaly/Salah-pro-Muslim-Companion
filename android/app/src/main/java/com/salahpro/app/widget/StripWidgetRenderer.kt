package com.salahpro.app.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.Context
import android.os.Bundle
import android.os.SystemClock
import android.view.View
import android.widget.RemoteViews
import com.salahpro.app.R
import com.salahpro.app.plugins.KhushuRestoreReceiver

/**
 * Isolated RemoteViews renderer for the Slim Strip (4x1) widget.
 * Uses only the shared read-only core (WidgetRenderHelper, WidgetAppearanceResolver,
 * WidgetAppearancePrefs, WidgetSurfaceRenderer) so changes here never affect other widgets.
 *
 * Enforces:
 * - Minimum visible text size of 12sp (progressive hiding instead of shrinking fonts).
 * - Explicit Day/Night flat surface palette per appWidgetId with WCAG >= 4.5:1 contrast.
 * - Count-up (+MM:SS) switching during early obligatory prayer window (first 25%, cap 60m, Sunrise excluded).
 * - Unified 4-stage Hero Card progress bar bitmap when height permits.
 */
object StripWidgetRenderer {

    fun buildRemoteViews(
        context: Context,
        appWidgetId: Int,
        options: Bundle?,
        appLaunchIntent: PendingIntent,
        markPrayedIntent: PendingIntent,
        khushuIntent: PendingIntent,
        refreshIntent: PendingIntent
    ): RemoteViews {
        val views = RemoteViews(context.packageName, R.layout.salah_strip_widget_layout)
        val s = WidgetRenderHelper.loadSnapshot(context)
        val intervalState = NextPrayerProgressWidgetRenderer.resolveIntervalState(s)
        val sky = NextPrayerProgressWidgetRenderer.skyPaletteFor(intervalState.currentKey)
        val doneSoftFill = if (sky.isBrightSky) 0x240F2233 else 0x30FFFFFF
        val primaryBtnBg = if (sky.isBrightSky) 0xFF0B4F7A.toInt() else sky.crest
        val primaryBtnFg = if (sky.isBrightSky) 0xFFFFFFFF.toInt() else 0xFF0B1123.toInt()
        val trackColor = if (sky.isBrightSky) 0x2E0F2233 else 0x38FFFFFF

        val minWidthDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0) ?: 0
        val minHeightDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 0) ?: 0
        val isVeryNarrow = minWidthDp in 1..208
        val isNarrow = minWidthDp in 1..268
        val showProgress = s.showProgressBar && (minHeightDp == 0 || minHeightDp >= 68)

        // Live 5-stop Sky's Palette surface harmonizing with Progress Bar & Compact Countdown
        val stripSurface = NextPrayerProgressWidgetRenderer.renderSkyGradientSurface(
            widthPx = 640,
            heightPx = 152,
            radiusPx = 42f,
            sky = sky,
            diagonal = false
        )
        views.setImageViewBitmap(R.id.strip_surface_bg, stripSurface)

        // Intentional click targets only (tapping prayer title when prayed toggles/undoes!)
        views.setOnClickPendingIntent(R.id.strip_info_box, appLaunchIntent)
        views.setOnClickPendingIntent(
            R.id.strip_prayer_title,
            if (s.isCurrentPrayed) markPrayedIntent else appLaunchIntent
        )
        views.setOnClickPendingIntent(R.id.strip_mark_prayed_btn, markPrayedIntent)
        views.setOnClickPendingIntent(R.id.strip_khushu_btn, khushuIntent)
        views.setOnClickPendingIntent(R.id.strip_refresh_btn, refreshIntent)

        // Leading prayer icon
        views.setViewVisibility(R.id.strip_accent_icon, if (isVeryNarrow) View.GONE else View.VISIBLE)
        val heroKey = if (s.isCountUp) s.currentObligatoryPrayer.lowercase() else s.activePrayer.lowercase()
        views.setImageViewResource(R.id.strip_accent_icon, resolvePrayerIconRes(heroKey))
        views.setInt(R.id.strip_accent_icon, "setColorFilter", sky.accent)

        // Title & time (count-up aware) + smart completion check indicator
        val titleText = if (s.isCountUp && s.currentPrayerDisplayLabel.isNotBlank()) {
            s.currentPrayerDisplayLabel
        } else {
            s.nextPrayerShortTitle
        }
        views.setTextViewText(R.id.strip_prayer_title, titleText)
        views.setTextColor(R.id.strip_prayer_title, sky.ink)
        views.setViewVisibility(R.id.strip_prayed_check_icon, if (s.isCurrentPrayed) View.VISIBLE else View.GONE)
        if (s.isCurrentPrayed) {
            views.setInt(R.id.strip_prayed_check_icon, "setColorFilter", primaryBtnBg)
        }

        val nextShort = s.nextPrayerShortTitle.removePrefix("صلاة ").trim().ifEmpty { s.nextPrayerShortTitle }
        val metaText = if (s.isCountUp) "$nextShort ${s.nextPrayerTime}" else s.nextPrayerTime
        views.setViewVisibility(R.id.strip_prayer_time, if (isNarrow) View.GONE else View.VISIBLE)
        views.setTextViewText(R.id.strip_prayer_time, metaText)
        views.setTextColor(R.id.strip_prayer_time, if (s.isCountUp) sky.mutedInk else sky.accent)

        views.setViewVisibility(R.id.strip_daily_badge, if (isVeryNarrow) View.GONE else View.VISIBLE)
        val prayedDigits = WidgetRenderHelper.toArabicDigits(s.dailyPrayedCount.coerceIn(0, 5))
        views.setTextViewText(R.id.strip_daily_badge, "$prayedDigits/٥")
        views.setTextColor(R.id.strip_daily_badge, if (s.dailyPrayedCount >= 5) primaryBtnBg else sky.accent)
        views.setInt(
            R.id.strip_daily_badge,
            "setBackgroundResource",
            if (sky.isBrightSky) R.drawable.widget_look_kicker_day else R.drawable.widget_look_kicker_night
        )

        views.setTextColor(R.id.strip_remaining_text, sky.mutedInk)
        views.setTextColor(R.id.strip_chronometer, sky.ink)
        bindTimer(views, s, isNarrow)

        // Luminous Sky Progress Seam
        views.setViewVisibility(R.id.strip_progress_bar_img, if (showProgress) View.VISIBLE else View.GONE)
        if (showProgress) {
            val pbBmp = SalahWidgetLookRenderer.buildProgressSeamBitmap(
                widthPx = 480,
                heightPx = 14,
                progressPercent = s.progressPercent,
                panelColor = 0x00000000,
                trackColor = trackColor,
                fillColor = sky.accent,
                glowColor = sky.crest,
                isRtl = true
            )
            views.setImageViewBitmap(R.id.strip_progress_bar_img, pbBmp)
        }

        // Primary Action: Mark Prayed (hidden cleanly once prayed — undo via prayer title or app)
        if (s.isCurrentPrayed) {
            views.setViewVisibility(R.id.strip_mark_prayed_btn, View.GONE)
        } else {
            views.setViewVisibility(R.id.strip_mark_prayed_btn, View.VISIBLE)
            val markBmp = WidgetSurfaceRenderer.roundedSurface(
                widthPx = 156,
                heightPx = 68,
                radiusPx = 20f,
                fillColor = primaryBtnBg
            )
            views.setImageViewBitmap(R.id.strip_mark_prayed_btn_bg, markBmp)
            views.setTextViewText(R.id.strip_mark_prayed_btn_text, "توثيق")
            views.setTextColor(R.id.strip_mark_prayed_btn_text, primaryBtnFg)
        }

        // Optional Action: Khushu Toggle (calm borderless translucent tonal fill)
        val showKhushu = s.showKhushuBtn && !isNarrow
        views.setViewVisibility(R.id.strip_khushu_btn, if (showKhushu) View.VISIBLE else View.GONE)
        if (showKhushu) {
            val isKhushuActive = KhushuRestoreReceiver.isKhushuActive(context)
            val khushuFill = if (isKhushuActive) doneSoftFill else sky.controlBg
            val khushuBmp = WidgetSurfaceRenderer.roundedSurface(
                widthPx = 136,
                heightPx = 68,
                radiusPx = 20f,
                fillColor = khushuFill
            )
            views.setImageViewBitmap(R.id.strip_khushu_btn_bg, khushuBmp)
            views.setTextViewText(R.id.strip_khushu_btn_text, if (isKhushuActive) "نشط" else "خشوع")
            views.setTextColor(R.id.strip_khushu_btn_text, if (isKhushuActive) sky.accent else sky.ink)
        }

        // Optional Action: Refresh (borderless floating minimal glyph with full 36dp hitbox)
        views.setViewVisibility(R.id.strip_refresh_btn, if (isVeryNarrow) View.GONE else View.VISIBLE)
        if (!isVeryNarrow) {
            views.setViewVisibility(R.id.strip_refresh_btn_bg, View.GONE)
            views.setInt(R.id.strip_refresh_icon, "setColorFilter", sky.ink)
        }

        return views
    }

    private fun bindTimer(
        views: RemoteViews,
        snapshot: WidgetRenderHelper.WidgetSnapshot,
        hidePrefixWhenLive: Boolean
    ) {
        if (snapshot.isCountUp) {
            if (snapshot.showLiveChronometer) {
                val base = SystemClock.elapsedRealtime() - snapshot.currentPrayerElapsedMs.coerceAtLeast(0L)
                views.setViewVisibility(R.id.strip_chronometer, View.VISIBLE)
                views.setChronometerCountDown(R.id.strip_chronometer, false)
                views.setChronometer(R.id.strip_chronometer, base, "\u200E+%s\u200E", true)
                if (hidePrefixWhenLive) {
                    views.setViewVisibility(R.id.strip_remaining_text, View.GONE)
                } else {
                    views.setViewVisibility(R.id.strip_remaining_text, View.VISIBLE)
                    views.setTextViewText(R.id.strip_remaining_text, "مضى:")
                }
            } else {
                views.setViewVisibility(R.id.strip_chronometer, View.GONE)
                views.setViewVisibility(R.id.strip_remaining_text, View.VISIBLE)
                views.setTextViewText(R.id.strip_remaining_text, snapshot.countUpText.ifBlank { "دخل الوقت الآن" })
            }
            return
        }

        val useChronometer = snapshot.showLiveChronometer && snapshot.remainingMinutes in 1..90
        if (useChronometer && snapshot.remainingMs > 0L) {
            val base = SystemClock.elapsedRealtime() + snapshot.remainingMs
            views.setViewVisibility(R.id.strip_chronometer, View.VISIBLE)
            views.setChronometerCountDown(R.id.strip_chronometer, true)
            views.setChronometer(R.id.strip_chronometer, base, "%s", true)
            if (hidePrefixWhenLive) {
                views.setViewVisibility(R.id.strip_remaining_text, View.GONE)
            } else {
                views.setViewVisibility(R.id.strip_remaining_text, View.VISIBLE)
                views.setTextViewText(R.id.strip_remaining_text, "متبقي:")
            }
        } else {
            views.setViewVisibility(R.id.strip_chronometer, View.GONE)
            views.setViewVisibility(R.id.strip_remaining_text, View.VISIBLE)
            views.setTextViewText(R.id.strip_remaining_text, snapshot.remainingText)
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
}
