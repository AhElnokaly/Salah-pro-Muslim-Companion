package com.salahpro.app.widget

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.DashPathEffect
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Typeface
import android.os.Build
import android.text.Layout
import android.text.StaticLayout
import android.text.TextDirectionHeuristics
import android.text.TextPaint
import android.text.TextUtils
import java.util.Calendar

/**
 * Pure Android Canvas renderer for the tactile stitched 4x2 Quran & Khatma Widget.
 * Mirrors RamadanWidgetRenderer's hand-sewn fabric patch aesthetic:
 * - Selectable emerald / midnight / warm amber / parchment fabric with subtle weave
 * - Double hand-sewn dashed gold embroidery stitching + delicate hanging crescent & star motif
 * - Real active Khatma name, current page, total pages, Madani Juz, progress bar, pace caption & streak
 * - RTL StaticLayout 2-line Quran verse (prevents bracket inversion/clipping!)
 * - Surah Al-Kahf pill ONLY during Thu Maghrib -> Fri Maghrib; otherwise shows current Surah / remaining pages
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
        kahfStatus: String,
        isKahfTime: Boolean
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

        val kahfBg = if (!isKahfTime) {
            if (isLight) Color.argb(20, 16, 59, 45) else Color.argb(22, 255, 255, 255)
        } else when (kahfStatus) {
            QuranWirdWidgetPrefs.KAHF_DONE -> gold
            QuranWirdWidgetPrefs.KAHF_READING -> if (isLight) Color.argb(42, 16, 59, 45) else Color.argb(56, 232, 196, 95)
            else -> if (isLight) Color.argb(22, 16, 59, 45) else Color.argb(28, 255, 255, 255)
        }
        val kahfFg = if (isKahfTime && kahfStatus == QuranWirdWidgetPrefs.KAHF_DONE) {
            if (isLight) Color.parseColor("#faf4e6") else Color.parseColor("#10241d")
        } else fg

        return Palette(bg, isLight, fg, muted, gold, stitch, innerLine, trackBg, btnBg, btnFg, kahfBg, kahfFg)
    }

    private fun drawHangingOrnament(canvas: Canvas, centerX: Float, topY: Float, color: Int, isLight: Boolean) {
        val alpha = if (isLight) 38 else 48
        val strokePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            this.color = Color.argb(alpha, Color.red(color), Color.green(color), Color.blue(color))
            strokeWidth = 2.4f
            style = Paint.Style.STROKE
        }
        val fillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            this.color = Color.argb(alpha, Color.red(color), Color.green(color), Color.blue(color))
            style = Paint.Style.FILL
        }

        // Left small star cord
        val lx = centerX - 66f
        canvas.drawLine(lx, topY, lx, topY + 42f, strokePaint)
        canvas.drawCircle(lx, topY + 48f, 5.5f, fillPaint)

        // Center shorter dot cord
        canvas.drawLine(centerX, topY, centerX, topY + 26f, strokePaint)
        canvas.drawCircle(centerX, topY + 32f, 4.5f, fillPaint)

        // Right crescent cord
        val rx = centerX + 62f
        canvas.drawLine(rx, topY, rx, topY + 38f, strokePaint)
        val crescentPath = android.graphics.Path().apply {
            addCircle(rx, topY + 56f, 17f, android.graphics.Path.Direction.CW)
            val cutout = android.graphics.Path().apply {
                addCircle(rx - 7f, topY + 53f, 14f, android.graphics.Path.Direction.CW)
            }
            op(cutout, android.graphics.Path.Op.DIFFERENCE)
        }
        canvas.drawPath(crescentPath, fillPaint)
    }

    @Suppress("DEPRECATION")
    private fun drawRtlVerseLayout(
        canvas: Canvas,
        text: String,
        paint: TextPaint,
        maxWidth: Int,
        rightX: Float,
        topY: Float
    ) {
        val safeW = maxWidth.coerceAtLeast(120)
        // Wrap with RLM so Quranic brackets ﴿...﴾ stay anchored symmetrically in RTL
        val rtlText = "\u200F$text\u200F"
        val layout = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            StaticLayout.Builder.obtain(rtlText, 0, rtlText.length, paint, safeW)
                .setAlignment(Layout.Alignment.ALIGN_NORMAL)
                .setTextDirection(TextDirectionHeuristics.RTL)
                .setMaxLines(2)
                .setEllipsize(TextUtils.TruncateAt.END)
                .setLineSpacing(2f, 1.05f)
                .setIncludePad(true)
                .build()
        } else {
            StaticLayout(rtlText, paint, safeW, Layout.Alignment.ALIGN_OPPOSITE, 1.05f, 2f, true)
        }
        canvas.save()
        canvas.translate(rightX - safeW, topY)
        layout.draw(canvas)
        canvas.restore()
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
        val isKahfTime = WidgetRenderHelper.isKahfWindow(cal, snapshot)
        val verse = WidgetRenderHelper.resolvePeriodVerse(cal, snapshot, state.verseOffset)
        val p = buildPalette(state.bgHex, state.completedToday, state.kahfStatus, isKahfTime)

        val aspect = (minWidthDp.coerceAtLeast(240).toFloat() / minHeightDp.coerceAtLeast(110).toFloat())
            .coerceIn(1.85f, 2.85f)
        val widthPx = 920
        val heightPx = (widthPx / aspect).toInt().coerceIn(330, 460)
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
        // Subtle hanging crescent & star ornament matching Ramadan stitched card
        drawHangingOrnament(canvas, w * 0.44f, 18f, p.gold, p.isLight)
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

        // Safe content padding inside stitching (tight vertical rhythm to avoid hollow space)
        val padX = 56f
        val topY = 52f

        val bold = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
        val normal = Typeface.create(Typeface.DEFAULT, Typeface.NORMAL)

        // Kicker (Right side in RTL) — real Khatma name if synced
        val baseKicker = when {
            state.khatmaName.isNotBlank() && state.khatmaName != "ورد القرآن والختمة" -> state.khatmaName
            isFriday -> "ورد الجمعة والقرآن"
            else -> "ورد القرآن والختمة"
        }
        val kickerPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = p.gold
            textSize = 26f
            typeface = bold
            textAlign = Paint.Align.RIGHT
        }
        val streakLabel = if (state.streakDays > 0) "  ✦ ${WidgetRenderHelper.toArabicDigits(state.streakDays)}" else ""
        val kickerClipped = TextUtils.ellipsize("$baseKicker$streakLabel", kickerPaint, w * 0.56f, TextUtils.TruncateAt.END).toString()
        canvas.drawText(kickerClipped, w - padX, topY + 24f, kickerPaint)

        // Hero page & Juz readout (Right side)
        val safeTotal = state.totalPages.coerceAtLeast(1)
        val safePage = state.currentPage.coerceIn(1, safeTotal)
        val juz = WidgetRenderHelper.getJuzForPage(safePage)
        val pct = ((safePage.toFloat() / safeTotal.toFloat()) * 100f).toInt().coerceIn(0, 100)
        val pagePaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = p.fg
            textSize = 58f
            typeface = bold
            textAlign = Paint.Align.RIGHT
        }
        val pageStr = "ص ${WidgetRenderHelper.toArabicDigits(safePage)}"
        canvas.drawText(pageStr, w - padX, topY + 90f, pagePaint)
        val pageWidth = pagePaint.measureText(pageStr)

        // Quiet smart completion check dot beside the page readout when today's wird is done
        val metaOffset = if (state.completedToday) {
            val checkCx = w - padX - pageWidth - 24f
            val checkCy = topY + 72f
            canvas.drawCircle(checkCx, checkCy, 15f, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = p.gold })
            val tickPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = if (p.isLight) Color.parseColor("#faf4e6") else Color.parseColor("#10241d")
                style = Paint.Style.STROKE
                strokeWidth = 4.2f
                strokeCap = Paint.Cap.ROUND
                strokeJoin = Paint.Join.ROUND
            }
            val tickPath = android.graphics.Path().apply {
                moveTo(checkCx - 7f, checkCy + 0.5f)
                lineTo(checkCx - 1.8f, checkCy + 6f)
                lineTo(checkCx + 7.5f, checkCy - 5.5f)
            }
            canvas.drawPath(tickPath, tickPaint)
            50f
        } else {
            18f
        }

        val metaPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = p.muted
            textSize = 26f
            typeface = bold
            textAlign = Paint.Align.RIGHT
        }
        canvas.drawText(
            "من ${WidgetRenderHelper.toArabicDigits(safeTotal)} · الجزء ${WidgetRenderHelper.toArabicDigits(juz)}",
            w - padX - pageWidth - metaOffset,
            topY + 84f,
            metaPaint
        )

        // Complete Wird Stitched Fabric Tag Button — hidden completely once completed today!
        if (!state.completedToday) {
            val btnW = 248f
            val btnH = 66f
            val btnRadius = 20f
            val btnRect = RectF(padX, topY + 14f, padX + btnW, topY + 14f + btnH)
            canvas.drawRoundRect(
                btnRect,
                btnRadius,
                btnRadius,
                Paint(Paint.ANTI_ALIAS_FLAG).apply { color = p.btnBg }
            )
            val tagStitchPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = 2.6f
                color = p.stitch
                strokeCap = Paint.Cap.ROUND
                pathEffect = DashPathEffect(floatArrayOf(11f, 8f), 0f)
            }
            canvas.drawRoundRect(
                RectF(btnRect.left + 4f, btnRect.top + 4f, btnRect.right - 4f, btnRect.bottom - 4f),
                btnRadius - 4f,
                btnRadius - 4f,
                tagStitchPaint
            )
            val btnTextPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
                color = p.btnFg
                textSize = 26f
                typeface = bold
                textAlign = Paint.Align.CENTER
            }
            canvas.drawText("أتممت ورد اليوم", btnRect.centerX(), btnRect.centerY() + 9f, btnTextPaint)
        }

        // Progress bar (full width, tighter under hero page readout)
        val barTop = topY + 118f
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
        val paceLabel = WidgetRenderHelper.computeKhatmaPaceLabel(safePage.coerceAtMost(604), state.dailyGoal)
        val captionY = barTop + barH + 34f
        val captionPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = p.muted
            textSize = 24f
            typeface = bold
            textAlign = Paint.Align.RIGHT
        }
        canvas.drawText(paceLabel, w - padX, captionY, captionPaint)

        val pctPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = p.muted
            textSize = 24f
            typeface = bold
            textAlign = Paint.Align.LEFT
        }
        canvas.drawText("${WidgetRenderHelper.toArabicDigits(pct)}٪ من الختمة", padX, captionY, pctPaint)

        // Hairline divider before bottom row
        val divY = captionY + 24f
        canvas.drawLine(padX, divY, w - padX, divY, innerPaint)

        // Bottom-left stitched fabric tag: Surah Al-Kahf ONLY during Thu Maghrib -> Fri Maghrib; else current Surah / remaining pages
        val bottomH = (h - innerInset - divY).coerceAtLeast(80f)
        val kahfW = 228f
        val kahfH = 54f
        val kahfRadius = 16f
        val kahfTop = divY + (bottomH - kahfH) / 2f
        val kahfRect = RectF(padX, kahfTop, padX + kahfW, kahfTop + kahfH)
        canvas.drawRoundRect(
            kahfRect,
            kahfRadius,
            kahfRadius,
            Paint(Paint.ANTI_ALIAS_FLAG).apply { color = p.kahfBg }
        )
        canvas.drawRoundRect(
            RectF(kahfRect.left + 3.5f, kahfRect.top + 3.5f, kahfRect.right - 3.5f, kahfRect.bottom - 3.5f),
            kahfRadius - 3.5f,
            kahfRadius - 3.5f,
            Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = 2f
                color = if (isKahfTime && state.kahfStatus != QuranWirdWidgetPrefs.KAHF_NOT_STARTED) p.gold else p.stitch
                strokeCap = Paint.Cap.ROUND
                pathEffect = DashPathEffect(floatArrayOf(9f, 7f), 0f)
            }
        )
        val remainingPages = (safeTotal - safePage).coerceAtLeast(0)
        val pillText = if (isKahfTime) {
            when (state.kahfStatus) {
                QuranWirdWidgetPrefs.KAHF_DONE -> "الكهف: تمت ✓"
                QuranWirdWidgetPrefs.KAHF_READING -> "الكهف: جاري"
                else -> "ابدأ الكهف"
            }
        } else if (state.surahName.isNotBlank()) {
            "سورة ${state.surahName}"
        } else {
            "متبقي ${WidgetRenderHelper.toArabicDigits(remainingPages)} ص"
        }
        val kahfPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = p.kahfFg
            textSize = 23f
            typeface = bold
            textAlign = Paint.Align.CENTER
        }
        val pillSafe = TextUtils.ellipsize(pillText, kahfPaint, kahfW - 24f, TextUtils.TruncateAt.END).toString()
        canvas.drawText(pillSafe, kahfRect.centerX(), kahfRect.centerY() + 8f, kahfPaint)

        // Calm period-matched Quran verse rendered cleanly via RTL StaticLayout (zero bracket reversal!)
        val verseRight = w - padX
        val verseMaxW = (verseRight - (kahfRect.right + 26f)).toInt().coerceAtLeast(220)
        val verseHeaderY = divY + 28f
        val verseHeaderPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = p.gold
            textSize = 21f
            typeface = bold
            textAlign = Paint.Align.RIGHT
        }
        canvas.drawText("${verse.periodLabel} · ${verse.reference}", verseRight, verseHeaderY, verseHeaderPaint)

        val verseBodyPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = p.fg
            textSize = 24f
            typeface = normal
        }
        drawRtlVerseLayout(
            canvas = canvas,
            text = verse.text,
            paint = verseBodyPaint,
            maxWidth = verseMaxW,
            rightX = verseRight,
            topY = verseHeaderY + 8f
        )

        return bitmap
    }
}
