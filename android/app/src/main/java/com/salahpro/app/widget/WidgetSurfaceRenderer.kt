package com.salahpro.app.widget

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.RectF
import android.util.LruCache

/**
 * Layer B (Design) flat surface & indicator bitmap helpers for RemoteViews.
 *
 * Generates tiny, strictly flat (zero 3D bevel, zero heavy shadow, zero gloss)
 * rounded-rectangle surfaces, pill highlights, and progress bars so any chosen
 * accent color & theme pair renders crisply across API 24-36.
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
     * Clean flat horizontal progress bar (replaces the old 4-segment glowing dot bar).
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

    fun clearCache() {
        cache.evictAll()
    }
}
