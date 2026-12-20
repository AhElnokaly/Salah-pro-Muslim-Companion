package com.salahpro.app.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.PorterDuff
import android.graphics.PorterDuffXfermode
import android.graphics.Rect
import android.graphics.RectF
import android.graphics.Shader
import android.os.Bundle
import android.os.SystemClock
import android.view.View
import android.widget.RemoteViews
import com.salahpro.app.R
import java.util.Calendar
import java.util.TimeZone

/**
 * Dedicated RemoteViews renderer for the standalone Prayer Hub Premium (مركز الصلاة) widget.
 * Reuses shared read-only prayer snapshot and completion helpers from WidgetRenderHelper
 * without modifying or depending on any existing widget provider or layout.
 */
object PrayerHubPremiumRenderer {

    private const val COLOR_PRIMARY_TEXT = 0xFFF8FAFC.toInt()
    private const val COLOR_SECONDARY_TEXT = 0xFFB8C5C9.toInt()
    private const val COLOR_MUTED_TEXT = 0xFF7D8E95.toInt()
    private const val COLOR_GOLD = 0xFFEABF55.toInt()
    private const val COLOR_EMERALD = 0xFF10B981.toInt()
    private const val COLOR_EMERALD_SOFT = 0xFF6EE7B7.toInt()
    private const val COLOR_DARK_NAVY = 0xFF071827.toInt()

    enum class SizeTier {
        COMPACT,
        STANDARD,
        EXPANDED
    }

    private data class TimelineSlot(
        val key: String,
        val canonicalKey: String,
        val label: String,
        val timeText: String,
        val containerId: Int,
        val nameId: Int,
        val timeId: Int,
        val stateId: Int,
        val requestOffset: Int
    )

    fun resolveSizeTier(options: Bundle?, config: PrayerHubPremiumPrefs.Config): SizeTier {
        when (config.presentationMode) {
            PrayerHubPremiumPrefs.MODE_COMPACT -> return SizeTier.COMPACT
            PrayerHubPremiumPrefs.MODE_STANDARD -> return SizeTier.STANDARD
            PrayerHubPremiumPrefs.MODE_EXPANDED -> return SizeTier.EXPANDED
        }
        val minW = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 250) ?: 250
        val minH = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 180) ?: 180
        return when {
            minW < 230 || minH < 105 -> SizeTier.COMPACT
            minH < 168 -> SizeTier.STANDARD
            else -> SizeTier.EXPANDED
        }
    }

    fun buildRemoteViews(
        context: Context,
        options: Bundle?,
        appLaunchIntent: PendingIntent,
        refreshIntent: PendingIntent,
        markPrayedIntent: PendingIntent,
        prayerCellIntentFactory: (canonicalKey: String, requestOffset: Int) -> PendingIntent
    ): RemoteViews {
        val snapshot = WidgetRenderHelper.loadSnapshot(context)
        val config = PrayerHubPremiumPrefs.load(context)
        val tier = resolveSizeTier(options, config)

        val layoutRes = when (tier) {
            SizeTier.COMPACT -> R.layout.prayer_hub_premium_compact_layout
            SizeTier.STANDARD -> R.layout.prayer_hub_premium_standard_layout
            SizeTier.EXPANDED -> R.layout.prayer_hub_premium_expanded_layout
        }
        val views = RemoteViews(context.packageName, layoutRes)

        val tz = if (snapshot.widgetTimeZone.isNotBlank()) {
            TimeZone.getTimeZone(snapshot.widgetTimeZone)
        } else {
            TimeZone.getDefault()
        }
        val cal = Calendar.getInstance(tz)
        val hour = cal.get(Calendar.HOUR_OF_DAY)
        val nowMin = hour * 60 + cal.get(Calendar.MINUTE)
        val isFriday = snapshot.isJumuah || cal.get(Calendar.DAY_OF_WEEK) == Calendar.FRIDAY

        val bgRes = resolveBackgroundDrawable(config.theme, hour, isFriday)
        views.setInt(R.id.php_root, "setBackgroundResource", bgRes)
        views.setOnClickPendingIntent(R.id.php_root, appLaunchIntent)

        val dailyCountLabel = "${WidgetRenderHelper.toArabicDigits(snapshot.dailyPrayedCount)} / ٥"
        val isCurrentArrived = WidgetRenderHelper.isPrayerTimeArrived(
            snapshot.currentObligatoryPrayer,
            snapshot,
            nowMin
        )

        // Hero section (common to all sizes)
        val heroTitle = cleanNextPrayerTitle(snapshot)
        views.setTextViewText(R.id.php_hero_prayer_name, heroTitle)
        views.setTextViewText(R.id.php_hero_prayer_time, snapshot.nextPrayerTime)
        bindCountdown(views, snapshot)

        when (tier) {
            SizeTier.COMPACT -> {
                bindCompactStatus(views, snapshot, dailyCountLabel, isCurrentArrived)
            }
            SizeTier.STANDARD -> {
                bindHeader(views, snapshot, config, refreshIntent, showCityFallback = true)
                bindMosqueImagePanel(
                    context = context,
                    views = views,
                    snapshot = snapshot,
                    config = config,
                    showPanel = config.showMosqueImage && (options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 280) ?: 280) >= 270,
                    isExpanded = false,
                    options = options
                )
                views.setTextViewText(R.id.php_daily_count, dailyCountLabel)
                views.setProgressBar(R.id.php_progress_bar, 100, snapshot.progressPercent.coerceIn(0, 100), false)
                bindTimelineIfVisible(
                    views,
                    snapshot,
                    config,
                    isFriday,
                    nowMin,
                    includeSunrise = false,
                    appLaunchIntent = appLaunchIntent,
                    prayerCellIntentFactory = prayerCellIntentFactory
                )
                bindPrimaryAction(views, snapshot, isCurrentArrived, markPrayedIntent, appLaunchIntent, compactLabel = true)
            }
            SizeTier.EXPANDED -> {
                bindHeader(views, snapshot, config, refreshIntent, showCityFallback = true)
                bindMosqueImagePanel(
                    context = context,
                    views = views,
                    snapshot = snapshot,
                    config = config,
                    showPanel = true,
                    isExpanded = true,
                    options = options
                )
                views.setTextViewText(R.id.php_daily_count, dailyCountLabel)
                views.setTextViewText(
                    R.id.php_daily_label,
                    if (snapshot.dailyPrayedCount >= 5) "اكتملت صلوات اليوم" else "الصلوات المكتملة اليوم"
                )
                views.setProgressBar(R.id.php_progress_bar, 100, snapshot.progressPercent.coerceIn(0, 100), false)
                bindTimelineIfVisible(
                    views,
                    snapshot,
                    config,
                    isFriday,
                    nowMin,
                    includeSunrise = true,
                    appLaunchIntent = appLaunchIntent,
                    prayerCellIntentFactory = prayerCellIntentFactory
                )
                bindPrimaryAction(views, snapshot, isCurrentArrived, markPrayedIntent, appLaunchIntent, compactLabel = false)
            }
        }

        return views
    }

    private fun resolveBackgroundDrawable(theme: String, hour: Int, isFriday: Boolean): Int {
        return when (theme) {
            PrayerHubPremiumPrefs.THEME_EMERALD -> R.drawable.php_bg_emerald
            PrayerHubPremiumPrefs.THEME_ONYX -> R.drawable.php_bg_onyx
            PrayerHubPremiumPrefs.THEME_NAVY -> R.drawable.php_bg_navy
            else -> when {
                isFriday && hour in 6..17 -> R.drawable.php_bg_friday
                hour in 4..6 -> R.drawable.php_bg_fajr
                hour in 7..15 -> R.drawable.php_bg_day
                hour in 16..18 -> R.drawable.php_bg_sunset
                else -> R.drawable.php_bg_navy
            }
        }
    }

    private fun cleanNextPrayerTitle(snapshot: WidgetRenderHelper.WidgetSnapshot): String {
        val raw = snapshot.nextPrayerShortTitle.trim()
        return raw.ifEmpty { "الصلاة القادمة" }
    }

    private fun bindCountdown(views: RemoteViews, snapshot: WidgetRenderHelper.WidgetSnapshot) {
        val useLiveChronometer = snapshot.showLiveChronometer && snapshot.remainingMinutes in 1..90
        if (useLiveChronometer) {
            val base = SystemClock.elapsedRealtime() + snapshot.remainingMs
            views.setViewVisibility(R.id.php_hero_chronometer, View.VISIBLE)
            views.setViewVisibility(R.id.php_hero_countdown_fallback, View.GONE)
            views.setChronometerCountDown(R.id.php_hero_chronometer, true)
            views.setChronometer(R.id.php_hero_chronometer, base, null, true)
            views.setTextViewText(R.id.php_hero_countdown_label, "متبقي للأذان")
        } else {
            views.setViewVisibility(R.id.php_hero_chronometer, View.GONE)
            views.setViewVisibility(R.id.php_hero_countdown_fallback, View.VISIBLE)
            val fallbackText = snapshot.remainingText
                .replace("متبقي ", "")
                .trim()
                .ifEmpty { "الآن" }
            views.setTextViewText(R.id.php_hero_countdown_fallback, fallbackText)
            views.setTextViewText(
                R.id.php_hero_countdown_label,
                if (snapshot.remainingMinutes <= 0) "دخل وقت الصلاة" else "متبقي للأذان"
            )
        }
    }

    private fun bindHeader(
        views: RemoteViews,
        snapshot: WidgetRenderHelper.WidgetSnapshot,
        config: PrayerHubPremiumPrefs.Config,
        refreshIntent: PendingIntent,
        showCityFallback: Boolean
    ) {
        val showDate = config.showHijriDate && snapshot.shortHijriDate.isNotBlank()
        val cityText = snapshot.cityName.ifBlank { if (showCityFallback) "مواقيت الصلاة" else "" }
        val showHeader = showDate || cityText.isNotBlank()
        views.setViewVisibility(R.id.php_header_row, if (showHeader) View.VISIBLE else View.GONE)

        views.setViewVisibility(R.id.php_header_hijri, if (showDate) View.VISIBLE else View.GONE)
        if (showDate) {
            views.setTextViewText(R.id.php_header_hijri, snapshot.shortHijriDate)
        }
        views.setViewVisibility(
            R.id.php_header_moon_icon,
            if (config.showMoonPhase && showDate) View.VISIBLE else View.GONE
        )
        views.setTextViewText(R.id.php_header_city, cityText)
        views.setOnClickPendingIntent(R.id.php_refresh_btn, refreshIntent)
    }

    private fun bindMosqueImagePanel(
        context: Context,
        views: RemoteViews,
        snapshot: WidgetRenderHelper.WidgetSnapshot,
        config: PrayerHubPremiumPrefs.Config,
        showPanel: Boolean,
        isExpanded: Boolean,
        options: Bundle?
    ) {
        if (!showPanel) {
            views.setViewVisibility(R.id.php_mosque_panel, View.GONE)
            return
        }
        views.setViewVisibility(R.id.php_mosque_panel, View.VISIBLE)
        if (config.showMosqueImage) {
            views.setViewVisibility(R.id.php_mosque_image, View.VISIBLE)
            views.setViewVisibility(R.id.php_mosque_fallback, View.GONE)
            val targetW: Int
            val targetH: Int
            if (isExpanded) {
                val minW = (options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 320) ?: 320).coerceIn(220, 560)
                val minH = (options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 240) ?: 240).coerceIn(160, 420)
                val panelW = (minW * 0.28f).coerceAtLeast(84f)
                val panelH = (minH - 120f).coerceAtLeast(108f)
                val ratio = (panelW / panelH).coerceIn(0.55f, 1.35f)
                targetH = 280
                targetW = (targetH * ratio).toInt().coerceIn(160, 360)
            } else {
                targetW = 180
                targetH = 124
            }
            val blended = createFeatheredMosqueBitmap(
                context = context,
                resId = snapshot.backdropResId,
                targetW = targetW,
                targetH = targetH
            )
            if (blended != null) {
                views.setImageViewBitmap(R.id.php_mosque_image, blended)
                // Blended bitmap already includes soft edge fade; hide rectangular scrim overlay.
                views.setViewVisibility(R.id.php_mosque_scrim, View.GONE)
            } else {
                views.setImageViewResource(R.id.php_mosque_image, snapshot.backdropResId)
                views.setViewVisibility(R.id.php_mosque_scrim, View.VISIBLE)
            }
        } else {
            views.setViewVisibility(R.id.php_mosque_image, View.GONE)
            views.setViewVisibility(R.id.php_mosque_scrim, View.GONE)
            views.setViewVisibility(R.id.php_mosque_fallback, View.VISIBLE)
        }
    }

    /**
     * Renders a compact RemoteViews-safe bitmap with an Islamic pointed arch silhouette
     * and horizontal feathered edge fade so the mosque photo dissolves organically into the card.
     */
    private fun createFeatheredMosqueBitmap(
        context: Context,
        resId: Int,
        targetW: Int,
        targetH: Int
    ): Bitmap? {
        return try {
            val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
            BitmapFactory.decodeResource(context.resources, resId, bounds)
            var sample = 1
            while (bounds.outWidth / sample > targetW * 2 && bounds.outHeight / sample > targetH * 2) {
                sample *= 2
            }
            val decodeOpts = BitmapFactory.Options().apply { inSampleSize = sample }
            val source = BitmapFactory.decodeResource(context.resources, resId, decodeOpts) ?: return null

            val out = Bitmap.createBitmap(targetW, targetH, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(out)
            val paint = Paint(Paint.ANTI_ALIAS_FLAG)

            // Center-crop source into target bounds
            val srcRatio = source.width.toFloat() / source.height.coerceAtLeast(1)
            val dstRatio = targetW.toFloat() / targetH.coerceAtLeast(1)
            val srcRect = if (srcRatio > dstRatio) {
                val cropW = (source.height * dstRatio).toInt()
                val left = (source.width - cropW) / 2
                Rect(left, 0, left + cropW, source.height)
            } else {
                val cropH = (source.width / dstRatio).toInt()
                val top = (source.height - cropH) / 2
                Rect(0, top, source.width, top + cropH)
            }
            val dstRect = RectF(0f, 0f, targetW.toFloat(), targetH.toFloat())

            val saveCount = canvas.saveLayer(dstRect, null)

            // Islamic mihrab-inspired soft arched mask (inset slightly so golden rim stroke never clips)
            val rimInset = 2f
            val archPath = Path().apply {
                val left = rimInset
                val top = rimInset
                val right = targetW.toFloat() - rimInset
                val bottom = targetH.toFloat() - rimInset
                val w = right - left
                val h = bottom - top
                val archShoulder = top + h * 0.34f
                val bottomRadius = w * 0.14f
                moveTo(left, bottom - bottomRadius)
                lineTo(left, archShoulder)
                quadTo(left + w * 0.04f, top + h * 0.07f, left + w * 0.5f, top)
                quadTo(left + w * 0.96f, top + h * 0.07f, right, archShoulder)
                lineTo(right, bottom - bottomRadius)
                quadTo(right, bottom, right - bottomRadius, bottom)
                lineTo(left + bottomRadius, bottom)
                quadTo(left, bottom, left, bottom - bottomRadius)
                close()
            }
            canvas.drawPath(archPath, paint)

            paint.xfermode = PorterDuffXfermode(PorterDuff.Mode.SRC_IN)
            canvas.drawBitmap(source, srcRect, dstRect, paint)

            // Horizontal feather dissolve on the inner (right/RTL) edge into the card body
            val maskPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                xfermode = PorterDuffXfermode(PorterDuff.Mode.DST_IN)
                shader = LinearGradient(
                    0f, 0f, targetW.toFloat(), 0f,
                    intArrayOf(0xFFFFFFFF.toInt(), 0xFFFFFFFF.toInt(), 0xCCFFFFFF.toInt(), 0x26FFFFFF),
                    floatArrayOf(0f, 0.56f, 0.80f, 1f),
                    Shader.TileMode.CLAMP
                )
            }
            canvas.drawRect(dstRect, maskPaint)
            canvas.restoreToCount(saveCount)

            // Subtle warm golden arch rim highlight for refined 3D edge separation
            val rimPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = 2.4f
                shader = LinearGradient(
                    0f, 0f, 0f, targetH.toFloat(),
                    intArrayOf(0x88FDE68A.toInt(), 0x44EABF55, 0x00EABF55),
                    floatArrayOf(0f, 0.45f, 1f),
                    Shader.TileMode.CLAMP
                )
            }
            canvas.drawPath(archPath, rimPaint)

            source.recycle()
            out
        } catch (_: Throwable) {
            null
        }
    }

    private fun bindCompactStatus(
        views: RemoteViews,
        snapshot: WidgetRenderHelper.WidgetSnapshot,
        dailyCountLabel: String,
        isCurrentArrived: Boolean
    ) {
        views.setTextViewText(R.id.php_compact_count, dailyCountLabel)
        val statusText = when {
            snapshot.isCurrentPrayed -> "✓ تمت ${snapshot.currentObligatoryArabic}"
            isCurrentArrived -> "لم تُصلَّ بعد"
            else -> "القادمة"
        }
        views.setTextViewText(R.id.php_compact_status, statusText)
        views.setTextColor(
            R.id.php_compact_status,
            when {
                snapshot.isCurrentPrayed -> COLOR_EMERALD_SOFT
                isCurrentArrived -> COLOR_GOLD
                else -> COLOR_SECONDARY_TEXT
            }
        )
    }

    private fun bindPrimaryAction(
        views: RemoteViews,
        snapshot: WidgetRenderHelper.WidgetSnapshot,
        isCurrentArrived: Boolean,
        markPrayedIntent: PendingIntent,
        appLaunchIntent: PendingIntent,
        compactLabel: Boolean
    ) {
        when {
            snapshot.isCurrentPrayed -> {
                views.setTextViewText(
                    R.id.php_primary_action_btn,
                    if (compactLabel) "✓ تمت" else "✓ تم توثيق ${snapshot.currentObligatoryArabic}"
                )
                views.setInt(R.id.php_primary_action_btn, "setBackgroundResource", R.drawable.php_action_btn_done)
                views.setTextColor(R.id.php_primary_action_btn, COLOR_EMERALD_SOFT)
                views.setOnClickPendingIntent(R.id.php_primary_action_btn, markPrayedIntent)
            }
            isCurrentArrived -> {
                views.setTextViewText(
                    R.id.php_primary_action_btn,
                    if (compactLabel) "تمت الصلاة" else "تمت الصلاة · ${snapshot.currentObligatoryArabic}"
                )
                views.setInt(R.id.php_primary_action_btn, "setBackgroundResource", R.drawable.php_action_btn)
                views.setTextColor(R.id.php_primary_action_btn, COLOR_DARK_NAVY)
                views.setOnClickPendingIntent(R.id.php_primary_action_btn, markPrayedIntent)
            }
            else -> {
                // Before Fajr (today's prayers have not entered yet): avoid premature logging.
                views.setTextViewText(
                    R.id.php_primary_action_btn,
                    if (compactLabel) "المواقيت" else "لم يدخل وقت الصلاة بعد"
                )
                views.setInt(R.id.php_primary_action_btn, "setBackgroundResource", R.drawable.php_action_btn_muted)
                views.setTextColor(R.id.php_primary_action_btn, COLOR_SECONDARY_TEXT)
                views.setOnClickPendingIntent(R.id.php_primary_action_btn, appLaunchIntent)
            }
        }
    }

    private fun bindTimelineIfVisible(
        views: RemoteViews,
        snapshot: WidgetRenderHelper.WidgetSnapshot,
        config: PrayerHubPremiumPrefs.Config,
        isFriday: Boolean,
        nowMin: Int,
        includeSunrise: Boolean,
        appLaunchIntent: PendingIntent,
        prayerCellIntentFactory: (canonicalKey: String, requestOffset: Int) -> PendingIntent
    ) {
        if (!config.showPrayerTimeline) {
            views.setViewVisibility(R.id.php_timeline_row, View.GONE)
            return
        }
        views.setViewVisibility(R.id.php_timeline_row, View.VISIBLE)

        val slots = buildList {
            add(TimelineSlot("fajr", "Fajr", "الفجر", stripMeridiem(snapshot.fajr), R.id.php_cell_fajr, R.id.php_name_fajr, R.id.php_time_fajr, R.id.php_state_fajr, 1))
            if (includeSunrise) {
                add(TimelineSlot("sunrise", "Sunrise", "الشروق", stripMeridiem(snapshot.sunrise), R.id.php_cell_sunrise, R.id.php_name_sunrise, R.id.php_time_sunrise, R.id.php_state_sunrise, 2))
            }
            add(TimelineSlot("dhuhr", "Dhuhr", if (isFriday) "الجمعة" else "الظهر", stripMeridiem(snapshot.dhuhr), R.id.php_cell_dhuhr, R.id.php_name_dhuhr, R.id.php_time_dhuhr, R.id.php_state_dhuhr, 3))
            add(TimelineSlot("asr", "Asr", "العصر", stripMeridiem(snapshot.asr), R.id.php_cell_asr, R.id.php_name_asr, R.id.php_time_asr, R.id.php_state_asr, 4))
            add(TimelineSlot("maghrib", "Maghrib", "المغرب", stripMeridiem(snapshot.maghrib), R.id.php_cell_maghrib, R.id.php_name_maghrib, R.id.php_time_maghrib, R.id.php_state_maghrib, 5))
            add(TimelineSlot("isha", "Isha", "العشاء", stripMeridiem(snapshot.isha), R.id.php_cell_isha, R.id.php_name_isha, R.id.php_time_isha, R.id.php_state_isha, 6))
        }

        for (slot in slots) {
            val isSunrise = slot.key == "sunrise"
            val isUpcoming = slot.key.equals(snapshot.activePrayer, ignoreCase = true)
            val isPrayed = !isSunrise && snapshot.prayedTodayMap[slot.canonicalKey] == true
            val isArrived = !isSunrise && WidgetRenderHelper.isPrayerTimeArrived(slot.canonicalKey, snapshot, nowMin)
            val isCurrentObligatory = !isSunrise && slot.canonicalKey == snapshot.currentObligatoryPrayer && isArrived

            views.setTextViewText(slot.nameId, slot.label)
            views.setTextViewText(slot.timeId, slot.timeText)

            // Non-color status indicator so state is clear without relying on color alone.
            val stateSymbol = when {
                isSunrise -> "شروق"
                isPrayed -> "✓"
                isUpcoming -> "قادم"
                isCurrentObligatory -> "•"
                isArrived -> "—"
                else -> "◷"
            }
            views.setTextViewText(slot.stateId, stateSymbol)

            when {
                isSunrise -> {
                    views.setInt(slot.containerId, "setBackgroundResource", R.drawable.php_cell_sunrise)
                    views.setTextColor(slot.nameId, COLOR_MUTED_TEXT)
                    views.setTextColor(slot.timeId, COLOR_SECONDARY_TEXT)
                    views.setTextColor(slot.stateId, COLOR_GOLD)
                    views.setOnClickPendingIntent(slot.containerId, appLaunchIntent)
                }
                isPrayed -> {
                    views.setInt(slot.containerId, "setBackgroundResource", R.drawable.php_cell_completed)
                    views.setTextColor(slot.nameId, COLOR_EMERALD_SOFT)
                    views.setTextColor(slot.timeId, COLOR_PRIMARY_TEXT)
                    views.setTextColor(slot.stateId, COLOR_EMERALD)
                    views.setOnClickPendingIntent(
                        slot.containerId,
                        prayerCellIntentFactory(slot.canonicalKey, slot.requestOffset)
                    )
                }
                isUpcoming || isCurrentObligatory -> {
                    views.setInt(slot.containerId, "setBackgroundResource", R.drawable.php_cell_active)
                    views.setTextColor(slot.nameId, COLOR_GOLD)
                    views.setTextColor(slot.timeId, COLOR_PRIMARY_TEXT)
                    views.setTextColor(slot.stateId, COLOR_GOLD)
                    if (isArrived) {
                        views.setOnClickPendingIntent(
                            slot.containerId,
                            prayerCellIntentFactory(slot.canonicalKey, slot.requestOffset)
                        )
                    } else {
                        views.setOnClickPendingIntent(slot.containerId, appLaunchIntent)
                    }
                }
                isArrived -> {
                    // Past obligatory prayer not yet recorded: subtle dashed outline, tappable to log.
                    views.setInt(slot.containerId, "setBackgroundResource", R.drawable.php_cell_unrecorded)
                    views.setTextColor(slot.nameId, COLOR_SECONDARY_TEXT)
                    views.setTextColor(slot.timeId, COLOR_PRIMARY_TEXT)
                    views.setTextColor(slot.stateId, COLOR_SECONDARY_TEXT)
                    views.setOnClickPendingIntent(
                        slot.containerId,
                        prayerCellIntentFactory(slot.canonicalKey, slot.requestOffset)
                    )
                }
                else -> {
                    // Future obligatory prayer: neutral dark surface, cannot log prematurely.
                    views.setInt(slot.containerId, "setBackgroundResource", R.drawable.php_cell_future)
                    views.setTextColor(slot.nameId, COLOR_MUTED_TEXT)
                    views.setTextColor(slot.timeId, COLOR_SECONDARY_TEXT)
                    views.setTextColor(slot.stateId, COLOR_MUTED_TEXT)
                    views.setOnClickPendingIntent(slot.containerId, appLaunchIntent)
                }
            }
        }
    }

    private fun stripMeridiem(raw: String): String {
        return raw.replace(Regex("""\s*[صم]\s*$"""), "")
            .replace(Regex("""\s*(AM|PM)\s*$""", RegexOption.IGNORE_CASE), "")
            .trim()
    }
}
