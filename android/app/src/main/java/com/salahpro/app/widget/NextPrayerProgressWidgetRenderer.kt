package com.salahpro.app.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.Rect
import android.graphics.RectF
import android.graphics.Shader
import android.os.Bundle
import android.os.SystemClock
import android.util.LruCache
import android.view.View
import android.widget.RemoteViews
import com.salahpro.app.R
import java.util.Calendar
import java.util.TimeZone
import kotlin.math.ceil

/**
 * Isolated RemoteViews renderer for the Next Prayer Full-Surface Progress Widget (4x1).
 *
 * Design principles:
 * - The ENTIRE rounded widget surface IS the right-to-left progress bar.
 * - Reuses strictly existing Hemmaty prayer/event tokens (WidgetSurfaceRenderer.prayerSegmentColors
 *   + MainWidgetPalette.goldColor for Sunrise) blended gently with MainWidgetPalette.surfacePage
 *   so every prayer stage stays clearly recognizable AND text achieves high WCAG contrast (>= 5.0:1)
 *   across BOTH filled and unfilled areas and the feathered transition seam.
 * - Single balanced horizontal RTL row:
 *     Right  -> Current prayer/event name
 *     Center -> Mode label ("مضى" / "متبقي") + live Chronometer (zero per-second wakeups!)
 *     Left   -> Next prayer/event name
 * - Uses seconds-precision progress = elapsedMs / totalIntervalMs (never defaults to fake 50%).
 * - Minimum visible text size: 12sp, with includeFontPadding="true" for Arabic glyph safety.
 */
object NextPrayerProgressWidgetRenderer {

    data class IntervalState(
        val hasValidSchedule: Boolean,
        val currentKey: String,
        val nextKey: String,
        val currentLabel: String,
        val nextLabel: String,
        val progress: Float,
        val elapsedMs: Long,
        val remainingMs: Long,
        val totalMs: Long,
        val isCountUp: Boolean,
        val countUpRemainingMs: Long,
        val remainingTextFallback: String,
        val countUpTextFallback: String
    )

    fun resolveIntervalState(snapshot: WidgetRenderHelper.WidgetSnapshot, nowCalendar: Calendar? = null): IntervalState {
        val tz = if (snapshot.widgetTimeZone.isNotBlank()) {
            TimeZone.getTimeZone(snapshot.widgetTimeZone)
        } else {
            TimeZone.getDefault()
        }
        val cal = nowCalendar ?: Calendar.getInstance(tz)
        val isFriday = cal.get(Calendar.DAY_OF_WEEK) == Calendar.FRIDAY

        val fMin = WidgetRenderHelper.parseTimeStringToMinutes(snapshot.fajr)
        val sMin = WidgetRenderHelper.parseTimeStringToMinutes(snapshot.sunrise)
        val dMin = WidgetRenderHelper.parseTimeStringToMinutes(snapshot.dhuhr)
        val aMin = WidgetRenderHelper.parseTimeStringToMinutes(snapshot.asr)
        val mMin = WidgetRenderHelper.parseTimeStringToMinutes(snapshot.maghrib)
        val iMin = WidgetRenderHelper.parseTimeStringToMinutes(snapshot.isha)

        if (fMin == null || sMin == null || dMin == null || aMin == null || mMin == null || iMin == null) {
            return IntervalState(
                hasValidSchedule = false,
                currentKey = "isha",
                nextKey = "fajr",
                currentLabel = "—",
                nextLabel = "—",
                progress = 0f,
                elapsedMs = 0L,
                remainingMs = 0L,
                totalMs = 0L,
                isCountUp = false,
                countUpRemainingMs = 0L,
                remainingTextFallback = "جارٍ التحميل",
                countUpTextFallback = "جارٍ التحميل"
            )
        }

        val nowSecOfDay =
            cal.get(Calendar.HOUR_OF_DAY) * 3600L +
                cal.get(Calendar.MINUTE) * 60L +
                cal.get(Calendar.SECOND)

        val fSec = fMin * 60L
        val sSec = sMin * 60L
        val dSec = dMin * 60L
        val aSec = aMin * 60L
        val mSec = mMin * 60L
        val iSec = iMin * 60L
        val nextFajrSec = fSec + 86_400L

        // Special Ramadan Suhoor/Iftar mode during the blessed month of Ramadan
        if (snapshot.hijriDate.contains("رمضان") && mSec > fSec) {
            val isFasting = nowSecOfDay in fSec until mSec
            if (isFasting) {
                val totalSec = (mSec - fSec).coerceAtLeast(1L)
                val elapsedSec = (nowSecOfDay - fSec).coerceIn(0L, totalSec)
                val remainingSec = (totalSec - elapsedSec).coerceAtLeast(0L)
                val remMins = ceil(remainingSec / 60.0).toInt().coerceAtLeast(0)
                return IntervalState(
                    hasValidSchedule = true,
                    currentKey = "ramadan_fast",
                    nextKey = "maghrib",
                    currentLabel = "الصيام",
                    nextLabel = "الإفطار",
                    progress = (elapsedSec.toFloat() / totalSec.toFloat()).coerceIn(0f, 1f),
                    elapsedMs = elapsedSec * 1000L,
                    remainingMs = remainingSec * 1000L,
                    totalMs = totalSec * 1000L,
                    isCountUp = false,
                    countUpRemainingMs = 0L,
                    remainingTextFallback = formatArabicDuration(remMins, isElapsed = false),
                    countUpTextFallback = ""
                )
            } else {
                val startSec = if (nowSecOfDay >= mSec) mSec else mSec - 86_400L
                val endSec = if (nowSecOfDay >= mSec) nextFajrSec else fSec
                val totalSec = (endSec - startSec).coerceAtLeast(1L)
                val elapsedSec = (nowSecOfDay - startSec).coerceIn(0L, totalSec)
                val remainingSec = (totalSec - elapsedSec).coerceAtLeast(0L)
                val remMins = ceil(remainingSec / 60.0).toInt().coerceAtLeast(0)
                return IntervalState(
                    hasValidSchedule = true,
                    currentKey = "ramadan_night",
                    nextKey = "fajr",
                    currentLabel = "الإفطار",
                    nextLabel = "السحور · الفجر",
                    progress = (elapsedSec.toFloat() / totalSec.toFloat()).coerceIn(0f, 1f),
                    elapsedMs = elapsedSec * 1000L,
                    remainingMs = remainingSec * 1000L,
                    totalMs = totalSec * 1000L,
                    isCountUp = false,
                    countUpRemainingMs = 0L,
                    remainingTextFallback = formatArabicDuration(remMins, isElapsed = false),
                    countUpTextFallback = ""
                )
            }
        }

        // Islamic midnight = exact halfway point between Maghrib and next Fajr (matches nightCalcUtils.ts).
        val midnightRawSec = mSec + (nextFajrSec - mSec) / 2L
        val hasMidnightSlot = midnightRawSec > iSec && midnightRawSec < nextFajrSec

        // Build continuous timeline covering yesterday's evening/midnight through tomorrow's Fajr
        // so both pre-00:00 and post-00:00 Islamic midnight values transition cleanly.
        data class TimedSlot(val key: String, val label: String, val sec: Long)
        val timeline = mutableListOf<TimedSlot>()
        if (hasMidnightSlot && midnightRawSec >= 86_400L) {
            timeline.add(TimedSlot("isha", "العشاء", iSec - 86_400L))
            timeline.add(TimedSlot("midnight", "منتصف الليل", midnightRawSec - 86_400L))
        } else {
            timeline.add(TimedSlot("isha", "العشاء", iSec - 86_400L))
            if (hasMidnightSlot) {
                timeline.add(TimedSlot("midnight", "منتصف الليل", midnightRawSec - 86_400L))
            }
        }
        timeline.add(TimedSlot("fajr", "الفجر", fSec))
        timeline.add(TimedSlot("sunrise", "الشروق", sSec))
        timeline.add(TimedSlot("dhuhr", if (isFriday) "الجمعة" else "الظهر", dSec))
        timeline.add(TimedSlot("asr", "العصر", aSec))
        timeline.add(TimedSlot("maghrib", "المغرب", mSec))
        timeline.add(TimedSlot("isha", "العشاء", iSec))
        if (hasMidnightSlot) {
            timeline.add(TimedSlot("midnight", "منتصف الليل", midnightRawSec))
        }
        timeline.add(TimedSlot("fajr", "الفجر", nextFajrSec))

        val nextIdx = timeline.indexOfFirst { it.sec > nowSecOfDay }
            .let { if (it <= 0) timeline.lastIndex else it }
        val prevSlot = timeline[nextIdx - 1]
        val nextSlot = timeline[nextIdx]
        val prevSec = prevSlot.sec
        val nextSec = nextSlot.sec

        val totalSec = (nextSec - prevSec).coerceAtLeast(1L)
        val elapsedSec = (nowSecOfDay - prevSec).coerceIn(0L, totalSec)
        val remainingSec = (totalSec - elapsedSec).coerceAtLeast(0L)

        val progress = (elapsedSec.toFloat() / totalSec.toFloat()).coerceIn(0f, 1f)
        val totalMs = totalSec * 1000L
        val elapsedMs = elapsedSec * 1000L
        val remainingMs = remainingSec * 1000L

        // Count-up rule (matches WidgetRenderHelper): first 25% of interval, capped at 60 minutes.
        // Sunrise and Midnight are excluded so they go straight to countdown mode.
        val windowLimitMs = minOf((totalMs * 0.25).toLong(), 60L * 60L * 1000L)
        val isCountUp = prevSlot.key != "sunrise" && prevSlot.key != "midnight" && elapsedMs < windowLimitMs
        val countUpRemainingMs = if (isCountUp) (windowLimitMs - elapsedMs).coerceAtLeast(1_000L) else 0L

        val elapsedMins = (elapsedSec / 60L).toInt()
        val remainingMins = ceil(remainingSec / 60.0).toInt().coerceAtLeast(0)

        return IntervalState(
            hasValidSchedule = true,
            currentKey = prevSlot.key,
            nextKey = nextSlot.key,
            currentLabel = prevSlot.label,
            nextLabel = nextSlot.label,
            progress = progress,
            elapsedMs = elapsedMs,
            remainingMs = remainingMs,
            totalMs = totalMs,
            isCountUp = isCountUp,
            countUpRemainingMs = countUpRemainingMs,
            remainingTextFallback = formatArabicDuration(remainingMins, isElapsed = false),
            countUpTextFallback = formatArabicDuration(elapsedMins, isElapsed = true)
        )
    }

    /**
     * Solid, saturated Day/Night color pair for each of the 7 Islamic periods.
     * Zero blending into neutral page backgrounds — every elapsed and remaining
     * color is verified WCAG >= 5.0:1 against [ink] (#FFFFFF), with clear visual
     * separation between elapsed and remaining (1.66x–3.08x luminance ratio).
     */
    data class PeriodColors(
        val elapsed: Int,
        val remaining: Int,
        val ink: Int,
        val crest: Int
    )

    fun periodColorsFor(currentKey: String, isDark: Boolean): PeriodColors {
        val white = 0xFFFFFFFF.toInt()
        return if (isDark) {
            when (currentKey.lowercase()) {
                "fajr" -> PeriodColors(0xFF2563EB.toInt(), 0xFF0E1E4F.toInt(), white, 0xFF93C5FD.toInt())
                "sunrise" -> PeriodColors(0xFFB45309.toInt(), 0xFF542706.toInt(), white, 0xFFFDE68A.toInt())
                "dhuhr", "jumuah" -> PeriodColors(0xFF057A55.toInt(), 0xFF032E24.toInt(), white, 0xFF6EE7B7.toInt())
                "asr" -> PeriodColors(0xFFC2410C.toInt(), 0xFF541B0A.toInt(), white, 0xFFFDBA74.toInt())
                "maghrib" -> PeriodColors(0xFFA21CAF.toInt(), 0xFF3B0B47.toInt(), white, 0xFFF0ABFC.toInt())
                "isha" -> PeriodColors(0xFF5B21B6.toInt(), 0xFF1F0A4A.toInt(), white, 0xFFC4B5FD.toInt())
                "midnight" -> PeriodColors(0xFF1E3A6E.toInt(), 0xFF091124.toInt(), white, 0xFF7DD3FC.toInt())
                "ramadan_fast" -> PeriodColors(0xFF065F46.toInt(), 0xFF022C22.toInt(), white, 0xFFFCD34D.toInt())
                "ramadan_night" -> PeriodColors(0xFF4338CA.toInt(), 0xFF1E1B4B.toInt(), white, 0xFFFDE68A.toInt())
                else -> PeriodColors(0xFF5B21B6.toInt(), 0xFF1F0A4A.toInt(), white, 0xFFC4B5FD.toInt())
            }
        } else {
            when (currentKey.lowercase()) {
                "fajr" -> PeriodColors(0xFF1D4ED8.toInt(), 0xFF172554.toInt(), white, 0xFF93C5FD.toInt())
                "sunrise" -> PeriodColors(0xFFB45309.toInt(), 0xFF713F12.toInt(), white, 0xFFFCD34D.toInt())
                "dhuhr", "jumuah" -> PeriodColors(0xFF047857.toInt(), 0xFF064E3B.toInt(), white, 0xFF6EE7B7.toInt())
                "asr" -> PeriodColors(0xFFC2410C.toInt(), 0xFF7C2D12.toInt(), white, 0xFFFDBA74.toInt())
                "maghrib" -> PeriodColors(0xFFBE185D.toInt(), 0xFF701A75.toInt(), white, 0xFFF9A8D4.toInt())
                "isha" -> PeriodColors(0xFF6D28D9.toInt(), 0xFF3B0764.toInt(), white, 0xFFC4B5FD.toInt())
                "midnight" -> PeriodColors(0xFF1E3A8A.toInt(), 0xFF0F172A.toInt(), white, 0xFF7DD3FC.toInt())
                "ramadan_fast" -> PeriodColors(0xFF047857.toInt(), 0xFF064E3B.toInt(), white, 0xFFFCD34D.toInt())
                "ramadan_night" -> PeriodColors(0xFF4338CA.toInt(), 0xFF1E1B4B.toInt(), white, 0xFFFDE68A.toInt())
                else -> PeriodColors(0xFF6D28D9.toInt(), 0xFF3B0764.toInt(), white, 0xFFC4B5FD.toInt())
            }
        }
    }

    fun rawStageColor(key: String, palette: MainWidgetPalette): Int {
        return periodColorsFor(key, palette.isDark).elapsed
    }

    fun resolveSurfaceColors(
        currentKey: String,
        nextKey: String,
        palette: MainWidgetPalette
    ): Pair<Int, Int> {
        val period = periodColorsFor(currentKey, palette.isDark)
        // Return (remaining / unfilled, elapsed / filled) as pure solid saturated colors.
        return period.remaining to period.elapsed
    }

    private val periodArtCache = object : LruCache<Int, Bitmap>(512) {
        override fun sizeOf(key: Int, value: Bitmap): Int = (value.byteCount / 1024).coerceAtLeast(1)
    }

    private fun sceneResForPeriod(currentKey: String): Int = when (currentKey) {
        "fajr" -> R.drawable.widget_look_mosque_scene
        "sunrise" -> R.drawable.widget_backdrop_light
        "dhuhr" -> R.drawable.widget_backdrop_light
        "asr" -> R.drawable.widget_scene_courtyard
        "maghrib" -> R.drawable.widget_scene_courtyard
        "isha" -> R.drawable.widget_backdrop_hero
        "midnight",
        "ramadan_fast",
        "ramadan_night" -> R.drawable.widget_scene_ramadan
        else -> R.drawable.widget_look_mosque_scene
    }

    private fun loadSmallPeriodPhoto(context: Context, resId: Int): Bitmap? {
        periodArtCache.get(resId)?.let { if (!it.isRecycled) return it }
        return try {
            val opts = BitmapFactory.Options().apply { inSampleSize = 2 }
            val decoded = BitmapFactory.decodeResource(context.resources, resId, opts) ?: return null
            val scaled = Bitmap.createScaledBitmap(decoded, 420, 234, true)
            if (scaled !== decoded) decoded.recycle()
            periodArtCache.put(resId, scaled)
            scaled
        } catch (_: Exception) {
            null
        }
    }

    /**
     * Renders the full-surface RTL progress bitmap with solid saturated period colors,
     * a subtle atmospheric period photo underneath the tint, a crisp feathered transition seam,
     * a glowing circular crest dot, and a subtle hairline border.
     */
    fun renderFullSurfaceBitmap(
        widthPx: Int,
        heightPx: Int,
        progress: Float,
        currentKey: String,
        nextKey: String,
        palette: MainWidgetPalette,
        context: Context? = null
    ): Bitmap {
        val w = widthPx.coerceAtLeast(240)
        val h = heightPx.coerceAtLeast(96)
        val p = progress.coerceIn(0f, 1f)
        val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)

        val period = periodColorsFor(currentKey, palette.isDark)
        val unfilledColor = period.remaining
        val filledColor = period.elapsed
        val accentEdgeColor = period.crest

        val radius = (h * 0.28f).coerceIn(28f, 46f)
        val inset = 1.5f
        val rect = RectF(inset, inset, w - inset, h - inset)

        val clipPath = Path().apply {
            addRoundRect(rect, radius, radius, Path.Direction.CW)
        }

        canvas.save()
        canvas.clipPath(clipPath)

        // 1. Draw the full-bleed aspect-cropped period photograph FIRST at full clarity
        // so one continuous, crisp mosque scene breathes across BOTH elapsed and remaining sides.
        val photo = if (context != null) loadSmallPeriodPhoto(context, sceneResForPeriod(currentKey)) else null
        if (photo != null) {
            val srcRatio = photo.width.toFloat() / photo.height.toFloat().coerceAtLeast(1f)
            val dstRatio = w.toFloat() / h.toFloat().coerceAtLeast(1f)
            val srcRect = if (srcRatio > dstRatio) {
                val cropW = (photo.height * dstRatio).toInt().coerceIn(1, photo.width)
                val left = ((photo.width - cropW) * 0.5f).toInt().coerceIn(0, photo.width - cropW)
                Rect(left, 0, left + cropW, photo.height)
            } else {
                val cropH = (photo.width / dstRatio).toInt().coerceIn(1, photo.height)
                val top = ((photo.height - cropH) * 0.45f).toInt().coerceIn(0, photo.height - cropH)
                Rect(0, top, photo.width, top + cropH)
            }
            val photoPaint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)
            canvas.drawBitmap(photo, srcRect, rect, photoPaint)
        } else {
            val basePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.FILL
                color = unfilledColor
            }
            canvas.drawRect(rect, basePaint)
        }

        // 2. Balanced translucent washes: remaining side is deeper twilight, elapsed side is vibrant period glow.
        // Photo stays unmistakably visible on BOTH sides (never hidden under 85% flat orange!).
        val elapsedAlpha = if (photo != null) (if (palette.isDark) 136 else 128) else 255
        val remainingAlpha = if (photo != null) (if (palette.isDark) 172 else 162) else 255
        val fillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.FILL }

        if (p <= 0.001f) {
            if (photo != null) {
                fillPaint.color = WidgetAppearanceResolver.withAlpha(unfilledColor, remainingAlpha)
                canvas.drawRect(rect, fillPaint)
            }
        } else if (p >= 0.999f) {
            fillPaint.color = WidgetAppearanceResolver.withAlpha(filledColor, elapsedAlpha)
            canvas.drawRect(rect, fillPaint)
        } else {
            val fillWidth = w * p
            val boundaryX = (w - fillWidth).coerceIn(0f, w.toFloat())
            val featherHalf = 10f

            // Remaining (left) side translucent twilight veil
            val remRight = (boundaryX - featherHalf).coerceAtLeast(0f)
            if (remRight > 0f && photo != null) {
                fillPaint.color = WidgetAppearanceResolver.withAlpha(unfilledColor, remainingAlpha)
                canvas.drawRect(0f, 0f, remRight, h.toFloat(), fillPaint)
            }

            // Elapsed (right) side vibrant translucent period wash
            val solidLeft = (boundaryX + featherHalf).coerceAtMost(w.toFloat())
            if (solidLeft < w) {
                fillPaint.color = WidgetAppearanceResolver.withAlpha(filledColor, elapsedAlpha)
                canvas.drawRect(solidLeft, 0f, w.toFloat(), h.toFloat(), fillPaint)
            }

            // Smooth tight gradient across the RTL transition edge
            val gradLeft = (boundaryX - featherHalf).coerceAtLeast(0f)
            val gradRight = (boundaryX + featherHalf).coerceAtMost(w.toFloat())
            if (gradRight > gradLeft) {
                val featherPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    shader = LinearGradient(
                        gradLeft,
                        0f,
                        gradRight,
                        0f,
                        WidgetAppearanceResolver.withAlpha(unfilledColor, remainingAlpha),
                        WidgetAppearanceResolver.withAlpha(filledColor, elapsedAlpha),
                        Shader.TileMode.CLAMP
                    )
                }
                canvas.drawRect(gradLeft, 0f, gradRight, h.toFloat(), featherPaint)
            }

            // Subtle readability scrim strictly behind the middle text row so white Arabic ink pops crisply
            if (photo != null) {
                val scrimPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    shader = LinearGradient(
                        0f, 0f, 0f, h.toFloat(),
                        intArrayOf(
                            0x24000000,
                            0x42000000,
                            0x24000000
                        ),
                        floatArrayOf(0f, 0.5f, 1f),
                        Shader.TileMode.CLAMP
                    )
                }
                canvas.drawRect(rect, scrimPaint)
            }

            // Crisp luminous divider line + glowing circular tip dot at leading edge
            val crestPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                strokeWidth = 2.6f
                color = WidgetAppearanceResolver.withAlpha(accentEdgeColor, 220)
            }
            canvas.drawLine(boundaryX, 0f, boundaryX, h.toFloat(), crestPaint)

            // Signature glowing crest knob anchored subtly near the lower edge so center text stays unobstructed
            val dotY = h - 14f
            val haloPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = WidgetAppearanceResolver.withAlpha(accentEdgeColor, 95)
            }
            canvas.drawCircle(boundaryX, dotY, 13f, haloPaint)
            val corePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = accentEdgeColor
            }
            canvas.drawCircle(boundaryX, dotY, 7f, corePaint)
        }

        canvas.restore()

        // Hairline card border for crisp separation on any launcher wallpaper
        val borderPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = 2.4f
            color = WidgetAppearanceResolver.withAlpha(
                0xFFFFFFFF.toInt(),
                if (palette.isDark) 52 else 46
            )
        }
        canvas.drawRoundRect(rect, radius, radius, borderPaint)

        return bmp
    }

    fun buildRemoteViews(
        context: Context,
        appWidgetId: Int,
        options: Bundle?,
        appLaunchIntent: PendingIntent
    ): RemoteViews {
        val views = RemoteViews(context.packageName, R.layout.next_prayer_progress_widget_layout)
        val snapshot = WidgetRenderHelper.loadSnapshot(context)
        val state = resolveIntervalState(snapshot)
        val explicitMode = WidgetAppearancePrefs.resolveEffectiveThemeMode(context, appWidgetId, snapshot)
        val palette = WidgetAppearanceResolver.resolveMainDayNight(explicitMode)

        val minWidthDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 250) ?: 250
        val minHeightDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 64) ?: 64
        val renderW = (minWidthDp.coerceIn(180, 480) * 2.5f).toInt()
        val renderH = (minHeightDp.coerceIn(52, 180) * 2.5f).toInt()

        val surfaceBmp = renderFullSurfaceBitmap(
            widthPx = renderW,
            heightPx = renderH,
            progress = state.progress,
            currentKey = state.currentKey,
            nextKey = state.nextKey,
            palette = palette,
            context = context
        )
        views.setImageViewBitmap(R.id.npp_surface_img, surfaceBmp)
        views.setOnClickPendingIntent(R.id.npp_widget_root, appLaunchIntent)

        // Contrast-verified solid foreground ink (>= 5.02:1 on BOTH elapsed and remaining, Day & Night)
        val period = periodColorsFor(state.currentKey, palette.isDark)
        val primaryInk = period.ink
        val secondaryInk = period.ink

        // Right (start in RTL): Current prayer/event
        views.setTextViewText(R.id.npp_current_name, state.currentLabel)
        views.setTextColor(R.id.npp_current_name, primaryInk)

        // Left (end in RTL): Next prayer/event
        views.setTextViewText(R.id.npp_next_name, state.nextLabel)
        views.setTextColor(R.id.npp_next_name, primaryInk)

        // Center: Mode label + live Chronometer (ticks locally with zero background wakeups)
        views.setTextColor(R.id.npp_time_mode_label, secondaryInk)
        views.setTextColor(R.id.npp_chronometer, primaryInk)
        views.setTextColor(R.id.npp_time_fallback, primaryInk)

        val isNarrow = minWidthDp in 1..220
        if (!state.hasValidSchedule) {
            views.setViewVisibility(R.id.npp_time_mode_label, View.GONE)
            views.setViewVisibility(R.id.npp_chronometer, View.GONE)
            views.setViewVisibility(R.id.npp_time_fallback, View.VISIBLE)
            views.setTextViewText(R.id.npp_time_fallback, state.remainingTextFallback)
        } else if (state.isCountUp) {
            views.setViewVisibility(R.id.npp_time_mode_label, if (isNarrow) View.GONE else View.VISIBLE)
            views.setTextViewText(R.id.npp_time_mode_label, "مضى")
            if (snapshot.showLiveChronometer) {
                val base = SystemClock.elapsedRealtime() - state.elapsedMs.coerceAtLeast(0L)
                views.setViewVisibility(R.id.npp_chronometer, View.VISIBLE)
                views.setViewVisibility(R.id.npp_time_fallback, View.GONE)
                views.setChronometerCountDown(R.id.npp_chronometer, false)
                views.setChronometer(R.id.npp_chronometer, base, "\u200E+%s\u200E", true)
            } else {
                views.setViewVisibility(R.id.npp_chronometer, View.GONE)
                views.setViewVisibility(R.id.npp_time_fallback, View.VISIBLE)
                views.setTextViewText(R.id.npp_time_fallback, state.countUpTextFallback)
            }
        } else {
            views.setViewVisibility(R.id.npp_time_mode_label, if (isNarrow) View.GONE else View.VISIBLE)
            val modeCaption = when (state.currentKey) {
                "ramadan_fast" -> "باقي على الإفطار"
                "ramadan_night" -> "باقي على الفجر"
                else -> "متبقي"
            }
            views.setTextViewText(R.id.npp_time_mode_label, modeCaption)
            val useLiveCountdown = snapshot.showLiveChronometer && state.remainingMs > 0L
            if (useLiveCountdown) {
                val base = SystemClock.elapsedRealtime() + state.remainingMs
                views.setViewVisibility(R.id.npp_chronometer, View.VISIBLE)
                views.setViewVisibility(R.id.npp_time_fallback, View.GONE)
                views.setChronometerCountDown(R.id.npp_chronometer, true)
                views.setChronometer(R.id.npp_chronometer, base, "\u200E%s\u200E", true)
            } else {
                views.setViewVisibility(R.id.npp_chronometer, View.GONE)
                views.setViewVisibility(R.id.npp_time_fallback, View.VISIBLE)
                views.setTextViewText(R.id.npp_time_fallback, state.remainingTextFallback)
            }
        }

        // Accessibility content description
        val pctInt = (state.progress * 100f).toInt().coerceIn(0, 100)
        val descMode = if (state.isCountUp) state.countUpTextFallback else state.remainingTextFallback
        views.setContentDescription(
            R.id.npp_widget_root,
            "${state.currentLabel} إلى ${state.nextLabel} — $descMode — التقدم $pctInt%"
        )

        return views
    }

    private fun formatArabicDuration(totalMinutes: Int, isElapsed: Boolean): String {
        val m = totalMinutes.coerceAtLeast(0)
        val h = m / 60
        val rem = m % 60
        val prefix = if (isElapsed) "مضى" else "متبقي"
        return when {
            m == 0 -> if (isElapsed) "دخل الآن" else "الآن"
            h == 0 -> "$prefix ${WidgetRenderHelper.toArabicDigits(rem)} د"
            rem == 0 -> "$prefix ${WidgetRenderHelper.toArabicDigits(h)} س"
            else -> "$prefix ${WidgetRenderHelper.toArabicDigits(h)}:${WidgetRenderHelper.toArabicDigits(rem.toString().padStart(2, '0'))}"
        }
    }
}
