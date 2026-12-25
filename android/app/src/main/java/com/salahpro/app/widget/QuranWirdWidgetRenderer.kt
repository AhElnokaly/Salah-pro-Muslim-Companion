package com.salahpro.app.widget

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.DashPathEffect
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Typeface
import android.text.TextPaint
import android.text.TextUtils
import java.util.Calendar

/**
 * Pure Android Canvas renderer for the tactile stitched 4x2 Quran & Khatma Widget.
 * Mirrors RamadanWidgetRenderer's hand-sewn fabric patch aesthetic:
 * - Selectable emerald / midnight / warm amber / parchment fabric with subtle weave
 * - Double hand-sewn dashed gold embroidery stitching
 * - Current page, Madani Juz, Khatma progress bar, smart pace caption, real streak
 * - Calm period-matched Quran verse line + Friday Surah Al-Kahf tracker badge
 * - One-tap "أتممت ورد اليوم" action button
 */
object QuranWirdWidgetRenderer {

    private data class Palette(
        val bg: Int,
        val isLight: Boolean,
        val fg: Int,
        val muted: Int,
        val gold: Int,
        val stitch: Int,
        val innerLine: Int,
        val trackBg: Int,
        val btnBg: Int,
        val btnFg: Int,
        val kahfBg: Int,
        val kahfFg: Int
    )

    private fun computeLuminance(color: Int): Double {
        fun ch(v: Int): Double {
            val s = v / 255.0
            return if (s <= 0.03928) s / 12.92 else Math.pow((s + 0.055) / 1.055, 2.4)
        }
        return 0.2126 * ch(Color.red(color)) + 0.7152 * ch(Color.green(color)) + 0.0722 * ch(Color.blue(color))
    }

    private fun buildPalette(
        bgHex: String,
        completedToday: Boolean,
        kahfStatus: String
    ): Palette {
        val bg = try {
            Color.parseColor(bgHex)
        } catch (_: Exception) {
            Color.parseColor("#0d4b37")
        }
        val isLight = computeLuminance(bg) >= 0.44
        val fg = if (isLight) Color.parseColor("#103b2d") else Color.parseColor("#f7f3e8")
        val muted = if (isLight) Color.argb(198, 16, 59, 45) else Color.argb(204, 247, 243, 232)
        val gold = if (isLight) Color.parseColor("#9c7212") else Color.parseColor("#e8c45f")
        val stitch = if (isLight) Color.argb(190, 156, 114, 18) else Color.argb(224, 217, 123, 56)
        val innerLine = if (isLight) Color.argb(46, 16, 59, 45) else Color.argb(52, 247, 243, 232)
        val trackBg = if (isLight) Color.argb(38, 16, 59, 45) else Color.argb(42, 255, 255, 255)

        val btnBg = if (completedToday) {
            if (isLight) Color.parseColor("#0d4b37") else gold
        } else {
            if (isLight) Color.argb(26, 16, 59, 45) else Color.argb(36, 247, 243, 232)
        }
        val btnFg = if (completedToday) {
            if (isLight) Color.parseColor("#faf4e6") else Color.parseColor("#10241d")
        } else fg

        val kahfBg = when (kahfStatus) {
            QuranWirdWidgetPrefs.KAHF_DONE -> gold
            QuranWirdWidgetPrefs.KAHF_READING -> if (isLight) Color.argb(42, 16, 59, 45) else Color.argb(56, 232, 196, 95)
            else -> if (isLight) Color.argb(22, 16, 59, 45) else Color.argb(28, 255, 255, 255)
        }
        val kahfFg = if (kahfStatus == QuranWirdWidgetPrefs.KAHF_DONE) {
            if (isLight) Color.parseColor("#faf4e6") else Color.parseColor("#10241d")
        } else fg

        return Palette(bg, isLight, fg, muted, gold, stitch, innerLine, trackBg, btnBg, btnFg, kahfBg, kahfFg)
    }

    fun renderBitmap(
        context: Context,
        minWidthDp: Int = 300,
        minHeightDp: Int = 140
    ): Bitmap {
        val state = QuranWirdWidgetPrefs.load(context)
        val snapshot = WidgetRenderHelper.loadSnapshot(context)
        val cal = Calendar.getInstance()
        val isFriday = cal.get(Calendar.DAY_OF_WEEK) == Calendar.FRIDAY
        val verse = WidgetRenderHelper.resolvePeriodVerse(cal, snapshot, state.verseOffset)
        val p = buildPalette(state.bgHex, state.completedToday, state.kahfStatus)

        val aspect = (minWidthDp.coerceAtLeast(240).toFloat() / minHeightDp.coerceAtLeast(110).toFloat())
            .coerceIn(1.75f, 2.85f)
        val widthPx = 920
        val heightPx = (widthPx / aspect).toInt().coerceIn(330, 500)
        val bitmap = Bitmap.createBitmap(widthPx, heightPx, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        val w = widthPx.toFloat()
        val h = heightPx.toFloat()

        // Base rounded fabric patch
        val outerRect = RectF(0f, 0f, w, h)
        val outerRadius = h * 0.145f
        val bgPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = p.bg }
        canvas.drawRoundRect(outerRect, outerRadius, outerRadius, bgPaint)

        // Subtle woven linen/carpet horizontal & vertical lines clipped to patch
        val saveClip = canvas.save()
        val clipPath = android.graphics.Path().apply {
            addRoundRect(outerRect, outerRadius, outerRadius, android.graphics.Path.Direction.CW)
        }
        canvas.clipPath(clipPath)
        val weavePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            strokeWidth = 2f
            color = if (p.isLight) Color.argb(12, 16, 59, 45) else Color.argb(14, 255, 255, 255)
        }
        var y = 0f
        while (y < h) {
            canvas.drawLine(0f, y, w, y, weavePaint)
            y += 10f
        }
        weavePaint.color = if (p.isLight) Color.argb(9, 16, 59, 45) else Color.argb(11, 0, 0, 0)
        var x = 0f
        while (x < w) {
            canvas.drawLine(x, 0f, x, h, weavePaint)
            x += 12f
        }
        canvas.restoreToCount(saveClip)

        // Double hand-sewn dashed gold embroidery border
        val stitchInset = 18f
        val stitchPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = 4.2f
            color = p.stitch
            strokeCap = Paint.Cap.ROUND
            pathEffect = DashPathEffect(floatArrayOf(18f, 12f), 0f)
        }
        canvas.drawRoundRect(
            RectF(stitchInset, stitchInset, w - stitchInset, h - stitchInset),
            outerRadius - 12f,
            outerRadius - 12f,
            stitchPaint
        )

        val innerInset = 28f
        val innerPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = 1.8f
            color = p.innerLine
        }
        canvas.drawRoundRect(
            RectF(innerInset, innerInset, w - innerInset, h - innerInset),
            outerRadius - 20f,
            outerRadius - 20f,
            innerPaint
        )

        // Safe content padding inside stitching
        val padX = 56f
        val topY = 58f

        val bold = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
        val normal = Typeface.create(Typeface.DEFAULT, Typeface.NORMAL)

        // Kicker (Right side in RTL)
        val kickerText = if (isFriday) "ورد الجمعة والقرآن" else "ورد القرآن والختمة"
        val kickerPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = p.gold
            textSize = 26f
            typeface = bold
            textAlign = Paint.Align.RIGHT
        }
        val streakLabel = if (state.streakDays > 0) "  ✦ ${WidgetRenderHelper.toArabicDigits(state.streakDays)}" else ""
        canvas.drawText("$kickerText$streakLabel", w - padX, topY + 22f, kickerPaint)

        // Hero page & Juz readout (Right side)
        val juz = WidgetRenderHelper.getJuzForPage(state.currentPage)
        val pct = ((state.currentPage.toFloat() / 604f) * 100f).toInt().coerceIn(0, 100)
        val pagePaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = p.fg
            textSize = 54f
            typeface = bold
            textAlign = Paint.Align.RIGHT
        }
        val pageStr = "ص ${WidgetRenderHelper.toArabicDigits(state.currentPage)}"
        canvas.drawText(pageStr, w - padX, topY + 84f, pagePaint)
        val pageWidth = pagePaint.measureText(pageStr)

        val metaPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = p.muted
            textSize = 25f
            typeface = bold
            textAlign = Paint.Align.RIGHT
        }
        canvas.drawText(
            "من ٦٠٤ · الجزء ${WidgetRenderHelper.toArabicDigits(juz)}",
            w - padX - pageWidth - 18f,
            topY + 80f,
            metaPaint
        )

        // Complete Wird Button (Top-left pill)
        val btnW = 248f
        val btnH = 66f
        val btnRect = RectF(padX, topY + 12f, padX + btnW, topY + 12f + btnH)
        canvas.drawRoundRect(
            btnRect,
            btnH / 2f,
            btnH / 2f,
            Paint(Paint.ANTI_ALIAS_FLAG).apply { color = p.btnBg }
        )
        canvas.drawRoundRect(
            btnRect,
            btnH / 2f,
            btnH / 2f,
            Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = 2.5f
                color = if (state.completedToday) p.gold else p.innerLine
            }
        )
        val btnLabel = if (state.completedToday) "أتممت اليوم ✓" else "أتممت ورد اليوم"
        val btnTextPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = p.btnFg
            textSize = 26f
            typeface = bold
            textAlign = Paint.Align.CENTER
        }
        canvas.drawText(btnLabel, btnRect.centerX(), btnRect.centerY() + 9f, btnTextPaint)

        // Progress bar (full width)
        val barTop = h * 0.48f
        val barH = 18f
        val barRect = RectF(padX, barTop, w - padX, barTop + barH)
        canvas.drawRoundRect(
            barRect,
            barH / 2f,
            barH / 2f,
            Paint(Paint.ANTI_ALIAS_FLAG).apply { color = p.trackBg }
        )
        val fillFrac = (pct / 100f).coerceIn(0.025f, 1f)
        val fillW = barRect.width() * fillFrac
        // RTL fill from right edge to left
        val fillRect = RectF(barRect.right - fillW, barTop, barRect.right, barTop + barH)
        canvas.drawRoundRect(
            fillRect,
            barH / 2f,
            barH / 2f,
            Paint(Paint.ANTI_ALIAS_FLAG).apply { color = p.gold }
        )

        // Pace caption + percentage
        val paceLabel = WidgetRenderHelper.computeKhatmaPaceLabel(state.currentPage, state.dailyGoal)
        val captionY = barTop + barH + 34f
        val captionPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = p.muted
            textSize = 23f
            typeface = bold
            textAlign = Paint.Align.RIGHT
        }
        canvas.drawText(paceLabel, w - padX, captionY, captionPaint)

        val pctPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = p.muted
            textSize = 23f
            typeface = bold
            textAlign = Paint.Align.LEFT
        }
        canvas.drawText("${WidgetRenderHelper.toArabicDigits(pct)}٪ من الختمة", padX, captionY, pctPaint)

        // Hairline divider before bottom row
        val divY = h * 0.72f
        canvas.drawLine(padX, divY, w - padX, divY, innerPaint)

        // Friday Surah Al-Kahf pill (Bottom-left)
        val kahfW = 224f
        val kahfH = 54f
        val kahfTop = divY + (h - innerInset - divY - kahfH) / 2f - 4f
        val kahfRect = RectF(padX, kahfTop, padX + kahfW, kahfTop + kahfH)
        canvas.drawRoundRect(
            kahfRect,
            kahfH / 2f,
            kahfH / 2f,
            Paint(Paint.ANTI_ALIAS_FLAG).apply { color = p.kahfBg }
        )
        canvas.drawRoundRect(
            kahfRect,
            kahfH / 2f,
            kahfH / 2f,
            Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = 2f
                color = if (state.kahfStatus == QuranWirdWidgetPrefs.KAHF_NOT_STARTED) p.innerLine else p.gold
            }
        )
        val kahfText = when (state.kahfStatus) {
            QuranWirdWidgetPrefs.KAHF_DONE -> if (isFriday) "الكهف: تمت ✓" else "الكهف ✓"
            QuranWirdWidgetPrefs.KAHF_READING -> "الكهف: جاري"
            else -> if (isFriday) "ابدأ الكهف" else "سورة الكهف"
        }
        val kahfPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = p.kahfFg
            textSize = 23f
            typeface = bold
            textAlign = Paint.Align.CENTER
        }
        canvas.drawText(kahfText, kahfRect.centerX(), kahfRect.centerY() + 8f, kahfPaint)

        // Calm period-matched Quran verse (Bottom-right, ellipsized cleanly)
        val verseRight = w - padX
        val verseMaxW = (verseRight - (kahfRect.right + 24f)).coerceAtLeast(180f)
        val verseHeaderPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = p.gold
            textSize = 20f
            typeface = bold
            textAlign = Paint.Align.RIGHT
        }
        canvas.drawText("${verse.periodLabel} · ${verse.reference}", verseRight, kahfTop + 16f, verseHeaderPaint)

        val verseBodyPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = p.fg
            textSize = 24f
            typeface = normal
            textAlign = Paint.Align.RIGHT
        }
        val ellipsized = TextUtils.ellipsize(verse.text, verseBodyPaint, verseMaxW, TextUtils.TruncateAt.END).toString()
        canvas.drawText(ellipsized, verseRight, kahfTop + 48f, verseBodyPaint)

        return bitmap
    }
}
