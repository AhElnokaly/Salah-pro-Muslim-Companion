package com.salahpro.app.widget

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RadialGradient
import android.graphics.RectF
import android.graphics.Shader
import android.util.LruCache
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos

/**
 * Layer B (Design) flat surface & indicator bitmap helpers for RemoteViews.
 *
 * Generates crisp, strictly balanced rounded surfaces, the 4-stage Hero Card
 * progress bar with milestone dots, and an astronomical moon-phase icon matching
 * MoonPhaseArtwork.tsx across API 24-36.
 */
object WidgetSurfaceRenderer {

    private val cache = object : LruCache<String, Bitmap>(1024) {
        override fun sizeOf(key: String, value: Bitmap): Int {
            return (value.byteCount / 1024).coerceAtLeast(1)
        }
    }

    fun roundedSurface(
        widthPx: Int,
        heightPx: Int,
        radiusPx: Float,
        fillColor: Int,
        strokeColor: Int = 0,
        strokeWidthPx: Float = 0f
    ): Bitmap {
        val w = widthPx.coerceAtLeast(8)
        val h = heightPx.coerceAtLeast(8)
        val key = "r|$w|$h|${radiusPx.toInt()}|$fillColor|$strokeColor|${strokeWidthPx.toInt()}"
        cache.get(key)?.let { if (!it.isRecycled) return it }

        val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)
        val inset = if (strokeWidthPx > 0f) strokeWidthPx / 2f else 0f
        val rect = RectF(inset, inset, w - inset, h - inset)

        val fillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.FILL
            color = fillColor
        }
        canvas.drawRoundRect(rect, radiusPx, radiusPx, fillPaint)

        if (strokeColor != 0 && strokeWidthPx > 0f) {
            val strokePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                color = strokeColor
                strokeWidth = strokeWidthPx
            }
            canvas.drawRoundRect(rect, radiusPx, radiusPx, strokePaint)
        }

        cache.put(key, bmp)
        return bmp
    }

    /**
     * Clean flat horizontal progress bar (kept for compact/legacy callers).
     * Mirrors RTL progression naturally when filled from the right side.
     */
    fun progressBar(
        widthPx: Int,
        heightPx: Int,
        progressPercent: Int,
        trackColor: Int,
        fillColor: Int,
        isRtl: Boolean = true
    ): Bitmap {
        val w = widthPx.coerceAtLeast(40)
        val h = heightPx.coerceAtLeast(6)
        val clamped = progressPercent.coerceIn(0, 100)
        val key = "pb|$w|$h|$clamped|$trackColor|$fillColor|$isRtl"
        cache.get(key)?.let { if (!it.isRecycled) return it }

        val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)
        val r = h / 2f

        val trackPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.FILL
            color = trackColor
        }
        canvas.drawRoundRect(RectF(0f, 0f, w.toFloat(), h.toFloat()), r, r, trackPaint)

        if (clamped > 0) {
            val fillW = (w * (clamped / 100f)).coerceAtLeast(h.toFloat())
            val left = if (isRtl) (w - fillW) else 0f
            val right = if (isRtl) w.toFloat() else fillW
            val fillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.FILL
                color = fillColor
            }
            canvas.drawRoundRect(RectF(left, 0f, right, h.toFloat()), r, r, fillPaint)
        }

        cache.put(key, bmp)
        return bmp
    }

    /**
     * Mirrors the exact 4-stage color-coded quarter progress track with milestone dots
     * from Hemmaty's Hero Card (src/components/dashboard/blocks/ProgressBarBlock.tsx):
     * Stage 1 (0–25%): --accent (emerald)
     * Stage 2 (25–50%): --info (blue)
     * Stage 3 (50–75%): --gold (amber)
     * Stage 4 (75–100%): --danger (red)
     */
    fun fourStageProgressBar(
        widthPx: Int,
        heightPx: Int,
        progressPercent: Int,
        palette: MainWidgetPalette,
        isRtl: Boolean = true
    ): Bitmap {
        val w = widthPx.coerceAtLeast(160)
        val h = heightPx.coerceAtLeast(24)
        val clamped = progressPercent.coerceIn(0, 100)
        val key = "pb4|$w|$h|$clamped|${palette.isDark}|${palette.stage1Color}|${palette.progressTrack}|$isRtl"
        cache.get(key)?.let { if (!it.isRecycled) return it }

        val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)
        val cy = h / 2f

        val stageColors = intArrayOf(
            palette.stage1Color,
            palette.stage2Color,
            palette.stage3Color,
            palette.stage4Color
        )

        val groupGap = 10f
        val dotGap = 7f
        val trackH = (h * 0.44f).coerceIn(10f, 16f)
        val trackR = trackH / 2f
        val passedDotR = (h * 0.24f).coerceIn(5.5f, 8.5f)
        val activeDotR = (h * 0.36f).coerceIn(8f, 12.5f)
        val activeBorderW = (h * 0.12f).coerceIn(2.6f, 4f)
        val pendingDotR = passedDotR
        val slotW = (w - groupGap * 3f) / 4f

        val trackFillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.FILL
            color = palette.progressTrack
        }
        val trackStrokePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = 1.6f
            color = palette.progressTrackBorder
        }
        val fillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.FILL
        }
        val dotCorePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.FILL
        }
        val dotBorderPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
        }

        for (i in 0 until 4) {
            val startPct = i * 25
            val endPct = (i + 1) * 25
            val localPct = ((clamped - startPct) / 25f).coerceIn(0f, 1f)
            val isPassed = clamped >= endPct
            val isActive = (clamped in startPct until endPct) || (i == 3 && clamped >= 100)
            val stageColor = stageColors[i]

            // RTL places stage 0 on the right, stage 3 on the left
            val slotLeft = if (isRtl) w - (i + 1) * slotW - i * groupGap else i * (slotW + groupGap)
            val slotRight = slotLeft + slotW

            val dotSpace = activeDotR * 2f
            val trackLeft: Float
            val trackRight: Float
            val dotCx: Float
            if (isRtl) {
                dotCx = slotLeft + activeDotR
                trackLeft = slotLeft + dotSpace + dotGap
                trackRight = slotRight
            } else {
                trackLeft = slotLeft
                trackRight = slotRight - dotSpace - dotGap
                dotCx = slotRight - activeDotR
            }

            val trackRect = RectF(trackLeft, cy - trackH / 2f, trackRight, cy + trackH / 2f)
            canvas.drawRoundRect(trackRect, trackR, trackR, trackFillPaint)

            if (localPct > 0f) {
                val trackW = (trackRight - trackLeft).coerceAtLeast(1f)
                val fillW = (trackW * localPct).coerceAtLeast(trackH.coerceAtMost(trackW))
                val fLeft = if (isRtl) trackRight - fillW else trackLeft
                val fRight = if (isRtl) trackRight else trackLeft + fillW
                fillPaint.color = stageColor
                canvas.save()
                val clip = Path().apply { addRoundRect(trackRect, trackR, trackR, Path.Direction.CW) }
                canvas.clipPath(clip)
                canvas.drawRoundRect(RectF(fLeft, trackRect.top, fRight, trackRect.bottom), trackR, trackR, fillPaint)
                canvas.restore()
            }

            canvas.drawRoundRect(trackRect, trackR, trackR, trackStrokePaint)

            // Milestone dot
            when {
                isPassed -> {
                    dotCorePaint.color = stageColor
                    canvas.drawCircle(dotCx, cy, passedDotR, dotCorePaint)
                    dotBorderPaint.strokeWidth = 1.6f
                    dotBorderPaint.color = if (palette.isDark) 0x99FFFFFF.toInt() else 0x55FFFFFF
                    canvas.drawCircle(dotCx, cy, passedDotR, dotBorderPaint)
                }
                isActive -> {
                    // Subtle soft halo behind active dot
                    dotCorePaint.color = WidgetAppearanceResolver.withAlpha(stageColor, if (palette.isDark) 78 else 48)
                    canvas.drawCircle(dotCx, cy, activeDotR + 2.4f, dotCorePaint)
                    // Crisp white core + stage-colored ring
                    dotCorePaint.color = palette.stageActiveDotCore
                    canvas.drawCircle(dotCx, cy, activeDotR - activeBorderW * 0.45f, dotCorePaint)
                    dotBorderPaint.strokeWidth = activeBorderW
                    dotBorderPaint.color = stageColor
                    canvas.drawCircle(dotCx, cy, activeDotR - activeBorderW * 0.45f, dotBorderPaint)
                }
                else -> {
                    dotCorePaint.color = palette.stagePendingDotFill
                    canvas.drawCircle(dotCx, cy, pendingDotR, dotCorePaint)
                    dotBorderPaint.strokeWidth = 1.4f
                    dotBorderPaint.color = palette.progressTrackBorder
                    canvas.drawCircle(dotCx, cy, pendingDotR, dotBorderPaint)
                }
            }
        }

        cache.put(key, bmp)
        return bmp
    }

    /**
     * Renders the TRUE astronomical lunar phase matching src/components/moon/MoonPhaseArtwork.tsx
     * using an elliptical terminator curve across the 30-day Hijri cycle.
     * - Day 1 / 30: thin new moon crescent hairline
     * - Days 2–6: waxing crescent (right side lit in northern hemisphere)
     * - Days 7–9: first quarter
     * - Days 10–12: waxing gibbous
     * - Days 13–15: White Days (nearly full / full moon with warm golden halo)
     * - Days 16–19: waning gibbous
     * - Days 20–23: third quarter
     * - Days 24–29: waning crescent
     */
    fun moonPhaseBitmap(
        hijriDay: Int,
        sizePx: Int = 64,
        isDarkSurface: Boolean = true
    ): Bitmap {
        val day = hijriDay.coerceIn(1, 30)
        val sz = sizePx.coerceIn(28, 128)
        val key = "moon|$day|$sz|$isDarkSurface"
        cache.get(key)?.let { if (!it.isRecycled) return it }

        val bmp = Bitmap.createBitmap(sz, sz, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)
        val cx = sz / 2f
        val cy = sz / 2f
        val r = sz * 0.36f
        val isAyyamBeed = day in 13..15

        // Exact math from src/components/moon/MoonPhaseArtwork.tsx
        val normalizedDay = if (day == 30) 0.0 else (day - 1) / 28.0
        val phaseAngle = normalizedDay * PI * 2.0
        val k = ((1.0 - cos(phaseAngle)) / 2.0).coerceIn(0.0, 1.0)
        val isWaxing = phaseAngle <= PI

        // Soft outer atmospheric corona (warm gold on White Days 13–15)
        val coronaColor = if (isAyyamBeed) {
            if (isDarkSurface) 0x58F5D061 else 0x44D97706
        } else {
            if (isDarkSurface) 0x33BAE6FD else 0x26047857
        }
        val coronaPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            shader = RadialGradient(
                cx, cy, r * 1.38f,
                intArrayOf(coronaColor, 0x00000000),
                floatArrayOf(0.55f, 1.0f),
                Shader.TileMode.CLAMP
            )
        }
        canvas.drawCircle(cx, cy, r * 1.38f, coronaPaint)

        // Earthshine dark hemisphere base
        val darkFill = if (isDarkSurface) 0xFF1F2F42.toInt() else 0xFFCBD5E1.toInt()
        val darkStroke = if (isDarkSurface) 0x40BAE6FD else 0x55475569
        val basePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.FILL
            color = darkFill
        }
        canvas.drawCircle(cx, cy, r, basePaint)

        // Build illuminated hemisphere Path using elliptical terminator
        val litPath = Path()
        val circleClip = Path().apply { addCircle(cx, cy, r, Path.Direction.CW) }
        val steps = 40
        val termScale = (1.0 - 2.0 * k).toFloat() // +1 new, 0 quarter, -1 full

        if (k >= 0.96 || isAyyamBeed && day == 14) {
            litPath.addCircle(cx, cy, r, Path.Direction.CW)
        } else if (k <= 0.03) {
            // Very thin crescent hairline so Day 1/30 still reads clearly as a moon icon
            val offsetX = if (day == 1) -r * 0.22f else r * 0.22f
            litPath.addCircle(cx, cy, r, Path.Direction.CW)
            val shadowCut = Path().apply { addCircle(cx + offsetX, cy, r * 0.96f, Path.Direction.CW) }
            litPath.op(shadowCut, Path.Op.DIFFERENCE)
        } else {
            // Right edge (waxing) or left edge (waning) outer arc + elliptical terminator back
            val sideSign = if (isWaxing) 1f else -1f
            // Start at top pole
            litPath.moveTo(cx, cy - r)
            // Outer semi-circle along lit limb
            for (i in 0..steps) {
                val theta = -PI / 2.0 + (PI * i / steps)
                val px = cx + sideSign * (r * cos(theta)).toFloat()
                val py = cy + (r * kotlin.math.sin(theta)).toFloat()
                litPath.lineTo(px, py)
            }
            // Terminator ellipse from bottom pole back to top pole
            // When waxing: k<0.5 => termScale>0 => terminator bulges toward lit right side (crescent)
            //              k>0.5 => termScale<0 => terminator bulges toward dark left side (gibbous)
            val ellipseRx = r * abs(termScale)
            val termSign = if (isWaxing) {
                if (termScale >= 0f) 1f else -1f
            } else {
                if (termScale >= 0f) -1f else 1f
            }
            for (i in steps downTo 0) {
                val theta = -PI / 2.0 + (PI * i / steps)
                val px = cx + termSign * (ellipseRx * cos(theta)).toFloat()
                val py = cy + (r * kotlin.math.sin(theta)).toFloat()
                litPath.lineTo(px, py)
            }
            litPath.close()
        }

        // Illuminated lunar photosphere
        canvas.save()
        canvas.clipPath(circleClip)
        val litPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.FILL
            shader = if (isDarkSurface) {
                RadialGradient(
                    cx - r * 0.2f, cy - r * 0.22f, r * 1.45f,
                    intArrayOf(
                        if (isAyyamBeed) 0xFFFFF7D6.toInt() else 0xFFFFFEF8.toInt(),
                        if (isAyyamBeed) 0xFFF5D061.toInt() else 0xFFF3E6C4.toInt(),
                        if (isAyyamBeed) 0xFFD4A238.toInt() else 0xFFC5BFA8.toInt()
                    ),
                    floatArrayOf(0f, 0.58f, 1f),
                    Shader.TileMode.CLAMP
                )
            } else {
                RadialGradient(
                    cx - r * 0.2f, cy - r * 0.22f, r * 1.45f,
                    intArrayOf(
                        if (isAyyamBeed) 0xFFFBBF24.toInt() else 0xFF10B981.toInt(),
                        if (isAyyamBeed) 0xFFD97706.toInt() else 0xFF047857.toInt()
                    ),
                    floatArrayOf(0f, 1f),
                    Shader.TileMode.CLAMP
                )
            }
        }
        canvas.drawPath(litPath, litPaint)

        // Subtle maria crater dots inside lit area for richness on gibbous/full phases
        if (k > 0.35) {
            canvas.save()
            canvas.clipPath(litPath)
            val mariaPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.FILL
                color = if (isDarkSurface) 0x267C7666 else 0x20064E3B
            }
            canvas.drawCircle(cx - r * 0.24f, cy - r * 0.20f, r * 0.19f, mariaPaint)
            canvas.drawCircle(cx + r * 0.26f, cy - r * 0.04f, r * 0.15f, mariaPaint)
            canvas.drawCircle(cx - r * 0.10f, cy + r * 0.28f, r * 0.13f, mariaPaint)
            canvas.restore()
        }
        canvas.restore()

        // Clean hairline rim around the full lunar disc
        val rimPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = (sz * 0.028f).coerceAtLeast(1.2f)
            color = darkStroke
        }
        canvas.drawCircle(cx, cy, r, rimPaint)

        cache.put(key, bmp)
        return bmp
    }

    fun clearCache() {
        cache.evictAll()
    }
}
