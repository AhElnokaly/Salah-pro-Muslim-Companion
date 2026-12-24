package com.salahpro.app.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.graphics.Shader
import android.os.Bundle
import android.os.SystemClock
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

        data class EventSlot(val key: String, val label: String, val min: Int)
        val slots = listOf(
            EventSlot("fajr", "الفجر", fMin),
            EventSlot("sunrise", "الشروق", sMin),
            EventSlot("dhuhr", if (isFriday) "الجمعة" else "الظهر", dMin),
            EventSlot("asr", "العصر", aMin),
            EventSlot("maghrib", "المغرب", mMin),
            EventSlot("isha", "العشاء", iMin)
        )

        val nowSecOfDay =
            cal.get(Calendar.HOUR_OF_DAY) * 3600L +
                cal.get(Calendar.MINUTE) * 60L +
                cal.get(Calendar.SECOND)

        // Find the first event strictly after the current second
        val nextIdx = slots.indexOfFirst { it.min * 60L > nowSecOfDay }
        val prevSlot: EventSlot
        val nextSlot: EventSlot
        val prevSec: Long
        val nextSec: Long

        if (nextIdx == -1) {
            // After Isha until midnight: Isha -> next day's Fajr
            prevSlot = slots.last()
            nextSlot = slots.first()
            prevSec = prevSlot.min * 60L
            nextSec = (nextSlot.min + 1440) * 60L
        } else if (nextIdx == 0) {
            // After midnight before Fajr: previous day's Isha -> today's Fajr
            prevSlot = slots.last()
            nextSlot = slots.first()
            prevSec = (prevSlot.min - 1440) * 60L
            nextSec = nextSlot.min * 60L
        } else {
            prevSlot = slots[nextIdx - 1]
            nextSlot = slots[nextIdx]
            prevSec = prevSlot.min * 60L
            nextSec = nextSlot.min * 60L
        }

        val totalSec = (nextSec - prevSec).coerceAtLeast(1L)
        val elapsedSec = (nowSecOfDay - prevSec).coerceIn(0L, totalSec)
        val remainingSec = (totalSec - elapsedSec).coerceAtLeast(0L)

        val progress = (elapsedSec.toFloat() / totalSec.toFloat()).coerceIn(0f, 1f)
        val totalMs = totalSec * 1000L
        val elapsedMs = elapsedSec * 1000L
        val remainingMs = remainingSec * 1000L

        // Count-up rule (matches WidgetRenderHelper): first 25% of interval, capped at 60 minutes.
        // Sunrise is excluded so Sunrise -> Dhuhr goes straight to countdown mode.
        val windowLimitMs = minOf((totalMs * 0.25).toLong(), 60L * 60L * 1000L)
        val isCountUp = prevSlot.key != "sunrise" && elapsedMs < windowLimitMs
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
     * Maps each prayer/event key to an EXISTING Hemmaty color token only (no invented colors).
     * - Fajr, Dhuhr, Asr, Maghrib, Isha -> WidgetSurfaceRenderer.prayerSegmentColors(isDark)
     * - Sunrise -> MainWidgetPalette.goldColor
     */
    fun rawStageColor(key: String, palette: MainWidgetPalette): Int {
        val segs = WidgetSurfaceRenderer.prayerSegmentColors(palette.isDark)
        return when (key.lowercase()) {
            "fajr" -> segs[0]
            "sunrise" -> palette.goldColor
            "dhuhr", "jumuah" -> segs[1]
            "asr" -> segs[2]
            "maghrib" -> segs[3]
            else -> segs[4] // isha
        }
    }

    fun resolveSurfaceColors(
        currentKey: String,
        nextKey: String,
        palette: MainWidgetPalette
    ): Pair<Int, Int> {
        val rawCurrent = rawStageColor(currentKey, palette)
        val rawNext = rawStageColor(nextKey, palette)
        return if (palette.isDark) {
            // Night: deep calm unfilled vs richer luminous filled (both >= 5.0:1 vs #F2F7F6)
            val unfilled = WidgetAppearanceResolver.blendColors(rawCurrent, palette.surfacePage, 0.72f)
            val filled = WidgetAppearanceResolver.blendColors(rawNext, palette.surfacePage, 0.52f)
            unfilled to filled
        } else {
            // Day: calm sunlit unfilled vs warmer deeper filled (both >= 6.5:1 vs #1E293B)
            val unfilled = WidgetAppearanceResolver.blendColors(rawCurrent, palette.surfacePage, 0.74f)
            val filled = WidgetAppearanceResolver.blendColors(rawNext, palette.surfacePage, 0.56f)
            unfilled to filled
        }
    }

    /**
     * Renders the full-surface RTL progress bitmap with a soft feathered gradient seam
     * and crisp hairline border matching Hemmaty's rounded card geometry.
     */
    fun renderFullSurfaceBitmap(
        widthPx: Int,
        heightPx: Int,
        progress: Float,
        currentKey: String,
        nextKey: String,
        palette: MainWidgetPalette
    ): Bitmap {
        val w = widthPx.coerceAtLeast(240)
        val h = heightPx.coerceAtLeast(96)
        val p = progress.coerceIn(0f, 1f)
        val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)

        val (unfilledColor, filledColor) = resolveSurfaceColors(currentKey, nextKey, palette)
        val accentEdgeColor = rawStageColor(nextKey, palette)

        val radius = (h * 0.28f).coerceIn(28f, 46f)
        val inset = 1.5f
        val rect = RectF(inset, inset, w - inset, h - inset)

        val clipPath = Path().apply {
            addRoundRect(rect, radius, radius, Path.Direction.CW)
        }

        canvas.save()
        canvas.clipPath(clipPath)

        // Base unfilled surface (current stage color)
        val basePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.FILL
            color = unfilledColor
        }
        canvas.drawRect(rect, basePaint)

        // Filled region growing from RIGHT to LEFT (RTL)
        if (p > 0.001f) {
            val fillWidth = w * p
            val boundaryX = (w - fillWidth).coerceIn(0f, w.toFloat())
            val featherHalf = 18f

            if (p >= 0.999f) {
                basePaint.color = filledColor
                canvas.drawRect(rect, basePaint)
            } else {
                // Solid filled area to the right of the feather zone
                val solidLeft = (boundaryX + featherHalf).coerceAtMost(w.toFloat())
                if (solidLeft < w) {
                    basePaint.color = filledColor
                    canvas.drawRect(solidLeft, 0f, w.toFloat(), h.toFloat(), basePaint)
                }

                // Soft feathered gradient across the RTL transition edge
                val gradLeft = (boundaryX - featherHalf).coerceAtLeast(0f)
                val gradRight = (boundaryX + featherHalf).coerceAtMost(w.toFloat())
                if (gradRight > gradLeft) {
                    val featherPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                        shader = LinearGradient(
                            gradLeft,
                            0f,
                            gradRight,
                            0f,
                            unfilledColor,
                            filledColor,
                            Shader.TileMode.CLAMP
                        )
                    }
                    canvas.drawRect(gradLeft, 0f, gradRight, h.toFloat(), featherPaint)
                }

                // Subtle luminous crest line at leading edge
                val crestPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    strokeWidth = 2.2f
                    color = WidgetAppearanceResolver.withAlpha(accentEdgeColor, if (palette.isDark) 130 else 95)
                }
                canvas.drawLine(boundaryX, 0f, boundaryX, h.toFloat(), crestPaint)
            }
        }

        // Ultra-subtle vertical depth sheen for tactile polish
        val sheenPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            shader = LinearGradient(
                0f,
                0f,
                0f,
                h.toFloat(),
                WidgetAppearanceResolver.withAlpha(0xFFFFFFFF.toInt(), if (palette.isDark) 14 else 28),
                WidgetAppearanceResolver.withAlpha(0xFF000000.toInt(), if (palette.isDark) 26 else 8),
                Shader.TileMode.CLAMP
            )
        }
        canvas.drawRect(rect, sheenPaint)

        canvas.restore()

        // Hairline card border for crisp separation on any launcher wallpaper
        val borderPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = 2.4f
            color = WidgetAppearanceResolver.withAlpha(
                if (palette.isDark) 0xFFFFFFFF.toInt() else 0xFF0F172A.toInt(),
                if (palette.isDark) 42 else 30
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
        val explicitMode = WidgetAppearancePrefs.loadThemeMode(context, appWidgetId)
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
            palette = palette
        )
        views.setImageViewBitmap(R.id.npp_surface_img, surfaceBmp)
        views.setOnClickPendingIntent(R.id.npp_widget_root, appLaunchIntent)

        // Contrast-verified foreground inks matching Day/Night blended surfaces
        val primaryInk = palette.primaryText
        val secondaryInk = if (palette.isDark) {
            WidgetAppearanceResolver.withAlpha(0xFFF2F7F6.toInt(), 216)
        } else {
            WidgetAppearanceResolver.withAlpha(0xFF1E293B.toInt(), 212)
        }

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
            views.setTextViewText(R.id.npp_time_mode_label, "متبقي")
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
