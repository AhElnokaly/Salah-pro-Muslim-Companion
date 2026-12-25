package com.salahpro.app.widget

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.PorterDuff
import android.graphics.PorterDuffXfermode
import android.graphics.Rect
import android.graphics.RectF
import android.graphics.Shader
import android.util.Log
import android.util.LruCache
import java.util.Collections

/**
 * Layer C (Background) renderer for Hemmaty Android widgets.
 *
 * Addresses the existing mosque image-cropping problem by supporting two explicit,
 * user-selectable presentation modes without distortion or unwanted cropping:
 * - COMPLETE ("المسجد كامل"): Fits the entire mosque photo proportionally inside the
 *   widget bounds (zero cropping, zero stretching) and blends any unused edges into
 *   the theme surface color using a soft gradient fade.
 * - FILL ("ملء الخلفية"): Proportionally fills the widget area with balanced framing
 *   centered on the dome/minarets.
 *
 * Also handles SOLID and GRADIENT modes, restrained readability scrims, bounded LRU
 * caching (to avoid regenerating bitmaps on every counter/prayer tap), and safe
 * failure fallback (never shows broken image areas or retries failing resources).
 */
object WidgetBackdropRenderer {

    private const val TAG = "WidgetBackdropRenderer"
    private const val MAX_BITMAP_W = 640
    private const val MAX_BITMAP_H = 420
    private const val MIN_BITMAP_W = 160
    private const val MIN_BITMAP_H = 96

    // Tracks resource IDs that failed decoding to avoid repeated failing attempts.
    private val failedResIds: MutableSet<Int> = Collections.synchronizedSet(mutableSetOf())

    // Small bounded LRU cache (~4-5 MB max) keyed by appearance & target dimensions.
    private val cache = object : LruCache<String, Bitmap>(6 * 1024) {
        override fun sizeOf(key: String, value: Bitmap): Int {
            return (value.byteCount / 1024).coerceAtLeast(1)
        }
    }

    fun renderCardBackground(
        context: Context,
        config: WidgetAppearanceConfig,
        palette: WidgetResolvedPalette,
        backdropResId: Int,
        widthDp: Int,
        heightDp: Int,
        cornerRadiusDp: Float = 20f
    ): Bitmap? {
        val safeWidthDp = widthDp.coerceIn(140, 460)
        val safeHeightDp = heightDp.coerceIn(80, 340)
        val targetW = (safeWidthDp * 1.4f).toInt().coerceIn(MIN_BITMAP_W, MAX_BITMAP_W)
        val targetH = (safeHeightDp * 1.4f).toInt().coerceIn(MIN_BITMAP_H, MAX_BITMAP_H)
        val radiusPx = (cornerRadiusDp * (targetW.toFloat() / safeWidthDp)).coerceAtLeast(0f)

        val key = buildString {
            append(config.backgroundType.storageKey).append('|')
            append(config.imageFitMode.storageKey).append('|')
            append(config.scrimIntensity.storageKey).append('|')
            append(if (palette.isDark) 'D' else 'L').append('|')
            append(backdropResId).append('|')
            append(palette.bgStart).append('|')
            append(palette.bgEnd).append('|')
            append(targetW).append('x').append(targetH).append('|')
            append(radiusPx.toInt())
        }

        cache.get(key)?.let { cached ->
            if (!cached.isRecycled) return cached
        }

        return try {
            val out = Bitmap.createBitmap(targetW, targetH, Bitmap.Config.ARGB_8888)
            val canvas = Canvas(out)
            val bounds = RectF(0f, 0f, targetW.toFloat(), targetH.toFloat())
            val saveCount = canvas.saveLayer(bounds, null)

            // 1. Rounded flat outer clip mask (safe across API 24-36)
            val maskPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = 0xFFFFFFFF.toInt()
            }
            canvas.drawRoundRect(bounds, radiusPx, radiusPx, maskPaint)

            val contentPaint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG).apply {
                xfermode = PorterDuffXfermode(PorterDuff.Mode.SRC_IN)
            }

            // 2. Base flat solid or calm vertical gradient layer
            val bgPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                xfermode = PorterDuffXfermode(PorterDuff.Mode.SRC_IN)
                shader = LinearGradient(
                    0f, 0f, 0f, targetH.toFloat(),
                    palette.bgStart,
                    palette.bgEnd,
                    Shader.TileMode.CLAMP
                )
            }
            canvas.drawRect(bounds, bgPaint)

            // 3. Optional Mosque Photo layer
            if (config.backgroundType == WidgetBackgroundType.MOSQUE_IMAGE && backdropResId != 0) {
                val decoded = decodeSampledSafe(context, backdropResId, targetW, targetH)
                if (decoded != null) {
                    drawMosqueLayer(canvas, decoded, targetW, targetH, config, palette, contentPaint)
                    decoded.recycle()
                }
                // If decode fails, base flat gradient/solid remains cleanly visible (graceful fallback).
            }

            // 4. Subtle 1dp-style hairline border inside rounded mask
            val borderPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = 2f
                color = palette.borderColor
                xfermode = PorterDuffXfermode(PorterDuff.Mode.SRC_ATOP)
            }
            canvas.drawRoundRect(RectF(1f, 1f, targetW - 1f, targetH - 1f), radiusPx, radiusPx, borderPaint)

            canvas.restoreToCount(saveCount)
            cache.put(key, out)
            out
        } catch (t: Throwable) {
            Log.e(TAG, "Failed rendering widget backdrop bitmap", t)
            null
        }
    }

    private fun drawMosqueLayer(
        canvas: Canvas,
        source: Bitmap,
        targetW: Int,
        targetH: Int,
        config: WidgetAppearanceConfig,
        palette: WidgetResolvedPalette,
        srcInPaint: Paint
    ) {
        val srcW = source.width.toFloat().coerceAtLeast(1f)
        val srcH = source.height.toFloat().coerceAtLeast(1f)
        val srcRatio = srcW / srcH
        val dstRatio = targetW.toFloat() / targetH.toFloat()

        val photoPaint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG).apply {
            xfermode = PorterDuffXfermode(PorterDuff.Mode.SRC_ATOP)
        }

        if (config.imageFitMode == WidgetImageFitMode.COMPLETE) {
            // COMPLETE ("المسجد كامل"): preserve entire image aspect ratio — ZERO cropping, ZERO stretching!
            val drawW: Float
            val drawH: Float
            if (srcRatio > dstRatio) {
                drawW = targetW.toFloat()
                drawH = drawW / srcRatio
            } else {
                drawH = targetH.toFloat()
                drawW = drawH * srcRatio
            }
            val left = (targetW - drawW) / 2f
            // Anchor gently slightly above bottom so the dome & minarets sit nicely in the hero zone
            val verticalBias = 0.22f
            val top = ((targetH - drawH) * verticalBias).coerceAtLeast(0f)
            val dstRect = RectF(left, top, left + drawW, top + drawH)
            val srcRect = Rect(0, 0, source.width, source.height)
            canvas.drawBitmap(source, srcRect, dstRect, photoPaint)

            // Soft gradient fade to seamlessly blend any unused edge space into the background surface
            val edgeColor = palette.imageEdgeColor
            val transparentEdge = WidgetAppearanceResolver.withAlpha(edgeColor, 0)
            val fadePx = (minOf(targetW, targetH) * 0.16f).coerceAtLeast(18f)

            if (top > 1f) {
                drawEdgeFade(canvas, 0f, top - 1f, 0f, top + fadePx, edgeColor, transparentEdge, RectF(0f, top - 1f, targetW.toFloat(), top + fadePx))
            }
            if (top + drawH < targetH - 1f) {
                val bottomEdge = top + drawH
                drawEdgeFade(canvas, 0f, bottomEdge - fadePx, 0f, bottomEdge + 1f, transparentEdge, edgeColor, RectF(0f, bottomEdge - fadePx, targetW.toFloat(), bottomEdge + 1f))
            }
            if (left > 1f) {
                drawEdgeFade(canvas, left - 1f, 0f, left + fadePx, 0f, edgeColor, transparentEdge, RectF(left - 1f, 0f, left + fadePx, targetH.toFloat()))
            }
            if (left + drawW < targetW - 1f) {
                val rightEdge = left + drawW
                drawEdgeFade(canvas, rightEdge - fadePx, 0f, rightEdge + 1f, 0f, transparentEdge, edgeColor, RectF(rightEdge - fadePx, 0f, rightEdge + 1f, targetH.toFloat()))
            }
        } else {
            // FILL ("ملء الخلفية"): proportional fill with intentional crop centered near the dome/arch
            val srcRect = if (srcRatio > dstRatio) {
                val cropW = (srcH * dstRatio).toInt().coerceIn(1, source.width)
                val left = (source.width - cropW) / 2
                Rect(left, 0, left + cropW, source.height)
            } else {
                val cropH = (srcW / dstRatio).toInt().coerceIn(1, source.height)
                // Keep top/minarets prioritized slightly over bottom foreground reflection
                val top = ((source.height - cropH) * 0.30f).toInt().coerceIn(0, source.height - cropH)
                Rect(0, top, source.width, top + cropH)
            }
            val dstRect = RectF(0f, 0f, targetW.toFloat(), targetH.toFloat())
            canvas.drawBitmap(source, srcRect, dstRect, photoPaint)
        }

        // Restrained readability scrim — tuned for Day vs Night and user's intensity setting
        val factor = config.scrimIntensity.alphaFactor
        val base = palette.scrimBaseColor

        val topAlpha: Int
        val centerAlpha: Int
        val bottomAlpha: Int
        if (palette.isDark) {
            topAlpha = (130 * factor).toInt().coerceIn(60, 210)
            centerAlpha = (98 * factor).toInt().coerceIn(45, 195)
            bottomAlpha = (205 * factor).toInt().coerceIn(120, 240)
        } else {
            topAlpha = (165 * factor).toInt().coerceIn(90, 225)
            centerAlpha = (118 * factor).toInt().coerceIn(65, 200)
            bottomAlpha = (212 * factor).toInt().coerceIn(140, 242)
        }

        val scrimPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            xfermode = PorterDuffXfermode(PorterDuff.Mode.SRC_ATOP)
            shader = LinearGradient(
                0f, 0f, 0f, targetH.toFloat(),
                intArrayOf(
                    WidgetAppearanceResolver.withAlpha(base, topAlpha),
                    WidgetAppearanceResolver.withAlpha(base, centerAlpha),
                    WidgetAppearanceResolver.withAlpha(base, bottomAlpha)
                ),
                floatArrayOf(0f, 0.45f, 1f),
                Shader.TileMode.CLAMP
            )
        }
        canvas.drawRect(RectF(0f, 0f, targetW.toFloat(), targetH.toFloat()), scrimPaint)
        // Suppress unused param warning while keeping explicit signature clarity
        srcInPaint.alpha = 255
    }

    private fun drawEdgeFade(
        canvas: Canvas,
        x0: Float,
        y0: Float,
        x1: Float,
        y1: Float,
        startColor: Int,
        endColor: Int,
        rect: RectF
    ) {
        val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            xfermode = PorterDuffXfermode(PorterDuff.Mode.SRC_ATOP)
            shader = LinearGradient(x0, y0, x1, y1, startColor, endColor, Shader.TileMode.CLAMP)
        }
        canvas.drawRect(rect, paint)
    }

    private fun decodeSampledSafe(
        context: Context,
        resId: Int,
        reqW: Int,
        reqH: Int
    ): Bitmap? {
        if (failedResIds.contains(resId)) return null
        return try {
            val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
            BitmapFactory.decodeResource(context.resources, resId, bounds)
            if (bounds.outWidth <= 0 || bounds.outHeight <= 0) {
                failedResIds.add(resId)
                return null
            }
            var sample = 1
            while (bounds.outWidth / sample > reqW * 2 && bounds.outHeight / sample > reqH * 2) {
                sample *= 2
            }
            val opts = BitmapFactory.Options().apply { inSampleSize = sample }
            val bmp = BitmapFactory.decodeResource(context.resources, resId, opts)
            if (bmp == null) {
                failedResIds.add(resId)
            }
            bmp
        } catch (t: Throwable) {
            failedResIds.add(resId)
            Log.w(TAG, "Mosque backdrop decode failed for resId=$resId; using fallback surface", t)
            null
        }
    }

    fun clearCache() {
        cache.evictAll()
        failedResIds.clear()
    }
}
