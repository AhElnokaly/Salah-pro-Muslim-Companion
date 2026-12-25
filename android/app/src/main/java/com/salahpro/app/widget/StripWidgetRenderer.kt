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
        val explicitMode = WidgetAppearancePrefs.resolveEffectiveThemeMode(context, appWidgetId, s)
        val p = SalahWidgetLookRenderer.paletteFor(explicitMode == WidgetThemeMode.NIGHT || explicitMode == WidgetThemeMode.PERIOD)
        val controlFill = if (p.isDark) 0xFF103338.toInt() else 0xFFE2F0EB.toInt()
        val doneSoftFill = if (p.isDark) 0xFF0E3C35.toInt() else 0xFFD9F0E8.toInt()

        val minWidthDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0) ?: 0
        val minHeightDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 0) ?: 0
        val isVeryNarrow = minWidthDp in 1..208
        val isNarrow = minWidthDp in 1..268
        val showProgress = s.showProgressBar && (minHeightDp == 0 || minHeightDp >= 68)

        // Emerald/Mint Day/Night card surface matching Look A & Look B
        val stripSurface = WidgetSurfaceRenderer.roundedSurface(
            widthPx = 640,
            heightPx = 152,
            radiusPx = 42f,
            fillColor = p.panelColor,
            strokeColor = p.dividerColor,
            strokeWidthPx = 2.5f
        )
        views.setImageViewBitmap(R.id.strip_surface_bg, stripSurface)

        // Intentional click targets only
        views.setOnClickPendingIntent(R.id.strip_info_box, appLaunchIntent)
        views.setOnClickPendingIntent(R.id.strip_mark_prayed_btn, markPrayedIntent)
        views.setOnClickPendingIntent(R.id.strip_khushu_btn, khushuIntent)
        views.setOnClickPendingIntent(R.id.strip_refresh_btn, refreshIntent)

        // Leading prayer icon
        views.setViewVisibility(R.id.strip_accent_icon, if (isVeryNarrow) View.GONE else View.VISIBLE)
        val heroKey = if (s.isCountUp) s.currentObligatoryPrayer.lowercase() else s.activePrayer.lowercase()
        views.setImageViewResource(R.id.strip_accent_icon, resolvePrayerIconRes(heroKey))
        views.setInt(R.id.strip_accent_icon, "setColorFilter", p.accentText)

        // Title & time (count-up aware)
        val titleText = if (s.isCountUp && s.currentPrayerDisplayLabel.isNotBlank()) {
            s.currentPrayerDisplayLabel
        } else {
            s.nextPrayerShortTitle
        }
        views.setTextViewText(R.id.strip_prayer_title, titleText)
        views.setTextColor(R.id.strip_prayer_title, p.primaryText)

        val nextShort = s.nextPrayerShortTitle.removePrefix("صلاة ").trim().ifEmpty { s.nextPrayerShortTitle }
        val metaText = if (s.isCountUp) "$nextShort ${s.nextPrayerTime}" else s.nextPrayerTime
        views.setViewVisibility(R.id.strip_prayer_time, if (isNarrow) View.GONE else View.VISIBLE)
        views.setTextViewText(R.id.strip_prayer_time, metaText)
        views.setTextColor(R.id.strip_prayer_time, if (s.isCountUp) p.secondaryText else p.goldText)

        val timerColor = if (s.isCountUp) p.accentText else p.secondaryText
        views.setTextColor(R.id.strip_remaining_text, timerColor)
        views.setTextColor(R.id.strip_chronometer, if (s.isCountUp) p.accentText else p.primaryText)
        bindTimer(views, s, isNarrow)

        // Signature Glowing Emerald Progress Seam matching Look A & Look B
        views.setViewVisibility(R.id.strip_progress_bar_img, if (showProgress) View.VISIBLE else View.GONE)
        if (showProgress) {
            val pbBmp = SalahWidgetLookRenderer.buildProgressSeamBitmap(
                widthPx = 480,
                heightPx = 14,
                progressPercent = s.progressPercent,
                panelColor = p.panelColor,
                trackColor = p.progressTrack,
                fillColor = p.accentFill,
                glowColor = p.accentGlow,
                isRtl = true
            )
            views.setImageViewBitmap(R.id.strip_progress_bar_img, pbBmp)
        }

        // Primary Action: Mark Prayed
        val markFill = if (s.isCurrentPrayed) doneSoftFill else p.accentFill
        val markStroke = if (s.isCurrentPrayed) p.accentText else p.accentFill
        val markFg = if (s.isCurrentPrayed) p.activeCellTitle else p.onAccentFg
        val markBmp = WidgetSurfaceRenderer.roundedSurface(
            widthPx = 156,
            heightPx = 68,
            radiusPx = 22f,
            fillColor = markFill,
            strokeColor = markStroke,
            strokeWidthPx = 2f
        )
        views.setImageViewBitmap(R.id.strip_mark_prayed_btn_bg, markBmp)
        views.setTextViewText(R.id.strip_mark_prayed_btn_text, if (s.isCurrentPrayed) "تم ✓" else "توثيق")
        views.setTextColor(R.id.strip_mark_prayed_btn_text, markFg)

        // Optional Action: Khushu Toggle
        val showKhushu = s.showKhushuBtn && !isNarrow
        views.setViewVisibility(R.id.strip_khushu_btn, if (showKhushu) View.VISIBLE else View.GONE)
        if (showKhushu) {
            val isKhushuActive = KhushuRestoreReceiver.isKhushuActive(context)
            val khushuFill = if (isKhushuActive) doneSoftFill else controlFill
            val khushuStroke = if (isKhushuActive) p.accentText else p.dividerColor
            val khushuFg = if (isKhushuActive) p.activeCellTitle else p.secondaryBtnText
            val khushuBmp = WidgetSurfaceRenderer.roundedSurface(
                widthPx = 136,
                heightPx = 68,
                radiusPx = 22f,
                fillColor = khushuFill,
                strokeColor = khushuStroke,
                strokeWidthPx = 2f
            )
            views.setImageViewBitmap(R.id.strip_khushu_btn_bg, khushuBmp)
            views.setTextViewText(R.id.strip_khushu_btn_text, if (isKhushuActive) "نشط" else "خشوع")
            views.setTextColor(R.id.strip_khushu_btn_text, khushuFg)
        }

        // Optional Action: Refresh
        views.setViewVisibility(R.id.strip_refresh_btn, if (isVeryNarrow) View.GONE else View.VISIBLE)
        if (!isVeryNarrow) {
            val refreshBmp = WidgetSurfaceRenderer.roundedSurface(
                widthPx = 64,
                heightPx = 64,
                radiusPx = 32f,
                fillColor = controlFill,
                strokeColor = p.dividerColor,
                strokeWidthPx = 2f
            )
            views.setImageViewBitmap(R.id.strip_refresh_btn_bg, refreshBmp)
            views.setInt(R.id.strip_refresh_icon, "setColorFilter", p.primaryText)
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
