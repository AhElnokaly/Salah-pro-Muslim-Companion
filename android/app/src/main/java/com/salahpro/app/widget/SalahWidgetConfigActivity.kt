package com.salahpro.app.widget

import android.appwidget.AppWidgetManager
import android.content.Intent
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.util.Log
import android.util.TypedValue
import android.view.LayoutInflater
import android.view.View
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import com.salahpro.app.R
import java.util.Calendar
import java.util.TimeZone

/**
 * Per-instance native configuration Activity for the Main Salah Widget.
 *
 * Visual language matches Hemmaty's Hero Card using exact tokens from
 * [WidgetAppearanceResolver.resolveMainDayNight].
 *
 * Live preview strategy:
 * - First attempts to apply the exact [RemoteViews] from [SalahWidgetProvider.buildRemoteViews].
 * - If OEM RemoteViews inflation fails (e.g. Samsung One UI theme mismatch) or yields a
 *   zero-height view, immediately falls back to [bindDirectPreview] using direct
 *   LayoutInflater binding so the live preview can NEVER appear blank.
 */
class SalahWidgetConfigActivity : AppCompatActivity() {

    companion object {
        private const val TAG = "SalahWidgetConfig"
    }

    private var appWidgetId: Int = AppWidgetManager.INVALID_APPWIDGET_ID
    private var draftTheme: WidgetThemeMode = WidgetThemeMode.NIGHT

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setResult(RESULT_CANCELED)

        appWidgetId = intent?.extras?.getInt(
            AppWidgetManager.EXTRA_APPWIDGET_ID,
            AppWidgetManager.INVALID_APPWIDGET_ID
        ) ?: AppWidgetManager.INVALID_APPWIDGET_ID

        if (appWidgetId == AppWidgetManager.INVALID_APPWIDGET_ID) {
            finish()
            return
        }

        setContentView(R.layout.activity_salah_widget_config)

        draftTheme = WidgetAppearancePrefs.loadThemeMode(this, appWidgetId)

        bindControls()
        renderPreviewAndSelection()
    }

    private fun bindControls() {
        val cancelAndClose = {
            setResult(RESULT_CANCELED)
            finish()
        }

        findViewById<TextView>(R.id.config_close_btn).setOnClickListener { cancelAndClose() }
        findViewById<TextView>(R.id.config_cancel_btn).setOnClickListener { cancelAndClose() }

        findViewById<LinearLayout>(R.id.config_theme_day_card).setOnClickListener {
            draftTheme = WidgetThemeMode.DAY
            renderPreviewAndSelection()
        }
        findViewById<LinearLayout>(R.id.config_theme_night_card).setOnClickListener {
            draftTheme = WidgetThemeMode.NIGHT
            renderPreviewAndSelection()
        }

        findViewById<TextView>(R.id.config_apply_btn).setOnClickListener {
            WidgetAppearancePrefs.saveThemeMode(this, appWidgetId, draftTheme)
            SalahWidgetProvider.updateSingleWidget(this, appWidgetId)
            val resultIntent = Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId)
            setResult(RESULT_OK, resultIntent)
            finish()
        }

        findViewById<TextView>(R.id.config_reset_btn).setOnClickListener {
            draftTheme = if (WidgetAppearanceResolver.isSystemDarkMode(this)) {
                WidgetThemeMode.NIGHT
            } else {
                WidgetThemeMode.DAY
            }
            renderPreviewAndSelection()
        }
    }

    private fun renderPreviewAndSelection() {
        val uiDark = WidgetAppearanceResolver.isSystemDarkMode(this)
        val chrome = WidgetAppearanceResolver.resolveMainDayNight(
            if (uiDark) WidgetThemeMode.NIGHT else WidgetThemeMode.DAY
        )
        val widgetPalette = WidgetAppearanceResolver.resolveMainDayNight(draftTheme)
        val snapshot = WidgetRenderHelper.loadSnapshot(this)

        // Chrome colors strictly aligned with Hemmaty app tokens
        findViewById<ScrollView>(R.id.config_scroll_root).setBackgroundColor(chrome.surfacePage)
        findViewById<TextView>(R.id.config_title).setTextColor(chrome.primaryText)
        findViewById<TextView>(R.id.config_subtitle).setTextColor(chrome.mutedText)

        findViewById<TextView>(R.id.config_close_btn).apply {
            background = GradientDrawable().apply {
                cornerRadius = dp(12f)
                setColor(chrome.surfaceBg)
                setStroke(dp(1f).toInt(), chrome.surfaceBorder)
            }
            setTextColor(chrome.secondaryText)
        }

        // Framed Live Preview Stage
        findViewById<LinearLayout>(R.id.config_preview_stage).apply {
            background = GradientDrawable().apply {
                cornerRadius = dp(20f)
                setColor(chrome.surfaceBg)
                setStroke(dp(1f).toInt(), chrome.surfaceBorder)
            }
        }
        findViewById<TextView>(R.id.config_label_preview).setTextColor(chrome.secondaryText)
        findViewById<TextView>(R.id.config_preview_badge).apply {
            text = if (draftTheme == WidgetThemeMode.DAY) "نهاري • مباشر" else "مسائي • مباشر"
            background = GradientDrawable().apply {
                cornerRadius = dp(999f)
                setColor(chrome.activeCellBg)
                setStroke(dp(1f).toInt(), WidgetAppearanceResolver.withAlpha(chrome.accentText, 64))
            }
            setTextColor(chrome.activeCellText)
        }

        // Live preview container: try exact RemoteViews, guarantee non-blank via direct View binder
        val previewContainer = findViewById<FrameLayout>(R.id.config_preview_container)
        previewContainer.removeAllViews()
        renderLiveWidgetPreview(previewContainer, widgetPalette, snapshot)

        // Section title
        findViewById<TextView>(R.id.config_label_theme).setTextColor(chrome.primaryText)

        // Tactile Day / Night Selector Cards
        val daySelected = draftTheme == WidgetThemeMode.DAY
        val dayPalette = WidgetAppearanceResolver.resolveMainDayNight(WidgetThemeMode.DAY)
        val nightPalette = WidgetAppearanceResolver.resolveMainDayNight(WidgetThemeMode.NIGHT)

        styleThemeCard(
            card = findViewById(R.id.config_theme_day_card),
            swatch = findViewById(R.id.config_theme_day_swatch),
            title = findViewById(R.id.config_theme_day_title),
            subtitle = findViewById(R.id.config_theme_day_sub),
            check = findViewById(R.id.config_theme_day_check),
            swatchFill = dayPalette.surfaceBg,
            swatchBorder = dayPalette.accentBg,
            selected = daySelected,
            chrome = chrome
        )
        styleThemeCard(
            card = findViewById(R.id.config_theme_night_card),
            swatch = findViewById(R.id.config_theme_night_swatch),
            title = findViewById(R.id.config_theme_night_title),
            subtitle = findViewById(R.id.config_theme_night_sub),
            check = findViewById(R.id.config_theme_night_check),
            swatchFill = nightPalette.surfaceBg,
            swatchBorder = nightPalette.accentBg,
            selected = !daySelected,
            chrome = chrome
        )

        // Feature summary card
        val cityText = snapshot.cityName.ifBlank { "القاهرة" }
        val hijriDay = WidgetRenderHelper.extractHijriDay(snapshot.hijriDate) ?: 1
        val moonName = snapshot.moonPhase.ifBlank { "اليوم ${WidgetRenderHelper.toArabicDigits(hijriDay)} هـ" }
        findViewById<LinearLayout>(R.id.config_info_card).apply {
            background = GradientDrawable().apply {
                cornerRadius = dp(16f)
                setColor(chrome.surfaceBg)
                setStroke(dp(1f).toInt(), chrome.surfaceBorder)
            }
        }
        findViewById<TextView>(R.id.config_info_title).setTextColor(chrome.primaryText)
        findViewById<TextView>(R.id.config_info_meta).apply {
            text = "$cityText • $moonName • شريط رباعي الألوان"
            setTextColor(chrome.accentText)
        }
        findViewById<TextView>(R.id.config_theme_hint).setTextColor(chrome.mutedText)

        // Primary Emerald Apply CTA + Outlined Cancel & Reset
        findViewById<TextView>(R.id.config_apply_btn).apply {
            background = GradientDrawable().apply {
                cornerRadius = dp(14f)
                setColor(chrome.accentBg)
            }
            setTextColor(chrome.onAccentFg)
        }
        findViewById<TextView>(R.id.config_cancel_btn).apply {
            background = GradientDrawable().apply {
                cornerRadius = dp(14f)
                setColor(chrome.surfaceBg)
                setStroke(dp(1f).toInt(), chrome.surfaceBorder)
            }
            setTextColor(chrome.primaryText)
        }
        findViewById<TextView>(R.id.config_reset_btn).apply {
            background = GradientDrawable().apply {
                cornerRadius = dp(14f)
                setColor(chrome.secondaryBtnBg)
                setStroke(dp(1f).toInt(), chrome.surfaceBorder)
            }
            setTextColor(chrome.secondaryText)
        }
    }

    private fun renderLiveWidgetPreview(
        previewContainer: FrameLayout,
        palette: MainWidgetPalette,
        snapshot: WidgetRenderHelper.WidgetSnapshot
    ) {
        val params = FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.MATCH_PARENT
        )
        try {
            // Try direct layout binding first when snapshot/context is ready so preview matches 100%
            // without any OEM RemoteViews inflation quirks (e.g., TextClock/Chronometer clipping or blank frames).
            val directView = bindDirectPreview(previewContainer, palette, snapshot)
            previewContainer.addView(directView, params)
            return
        } catch (e: Exception) {
            Log.w(TAG, "Direct preview bind failed, trying RemoteViews.apply fallback", e)
        }

        try {
            val manager = AppWidgetManager.getInstance(this)
            val existingOptions = manager.getAppWidgetOptions(appWidgetId)
            val previewOptions = Bundle().apply {
                if (existingOptions != null) putAll(existingOptions)
                if (getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0) <= 0) {
                    putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 320)
                }
                if (getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 0) <= 0) {
                    putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 240)
                }
            }
            val remoteViews = SalahWidgetProvider.buildRemoteViews(
                context = this,
                appWidgetId = appWidgetId,
                options = previewOptions,
                overrideTheme = draftTheme,
                forPreview = true
            )
            val appliedView = remoteViews.apply(this, previewContainer)
            previewContainer.addView(appliedView, params)
        } catch (e: Exception) {
            Log.e(TAG, "Both direct and RemoteViews preview failed for widget id=$appWidgetId", e)
            val fallbackLabel = TextView(this).apply {
                text = "تعذر عرض المعاينة — سيتم تطبيق المظهر المختار عند الحفظ."
                setTextColor(palette.primaryText)
                textSize = 13f
                gravity = android.view.Gravity.CENTER
                background = GradientDrawable().apply {
                    cornerRadius = dp(20f)
                    setColor(palette.surfaceBg)
                    setStroke(dp(1f).toInt(), palette.surfaceBorder)
                }
                setPadding(dp(16f).toInt(), dp(16f).toInt(), dp(16f).toInt(), dp(16f).toInt())
            }
            previewContainer.addView(fallbackLabel, params)
        }
    }

    /**
     * Inflates the exact [R.layout.salah_widget_layout] directly as native Android Views
     * using the identical surface, true moon phase, 4-stage Hero progress bar, and palette
     * tokens as [SalahWidgetProvider.buildRemoteViews]. Guarantees crisp rendering across
     * all Android versions and OEM launchers (including Samsung One UI).
     */
    private fun bindDirectPreview(
        parent: FrameLayout,
        palette: MainWidgetPalette,
        s: WidgetRenderHelper.WidgetSnapshot
    ): View {
        val view = LayoutInflater.from(this).inflate(R.layout.salah_widget_layout, parent, false)

        // Surface card bitmap
        val cardBg = WidgetSurfaceRenderer.roundedSurface(
            widthPx = 640,
            heightPx = 420,
            radiusPx = 38f,
            fillColor = palette.surfaceBg,
            strokeColor = palette.surfaceBorder,
            strokeWidthPx = 2f
        )
        view.findViewById<ImageView>(R.id.widget_backdrop_layer).setImageBitmap(cardBg)

        // 1. Header: Real astronomical moon phase + date + city + icons
        val hijriDay = WidgetRenderHelper.extractHijriDay(s.hijriDate) ?: 1
        view.findViewById<ImageView>(R.id.widget_moon_icon).apply {
            visibility = if (s.showMoonPhase) View.VISIBLE else View.GONE
            if (s.showMoonPhase) {
                clearColorFilter()
                setImageBitmap(WidgetSurfaceRenderer.moonPhaseBitmap(hijriDay, 64, palette.isDark))
            }
        }
        view.findViewById<TextView>(R.id.widget_date_text).apply {
            text = s.shortHijriDate.ifBlank { s.hijriDate }
            setTextColor(palette.secondaryText)
            visibility = if (s.showDate) View.VISIBLE else View.GONE
        }
        view.findViewById<LinearLayout>(R.id.widget_city_group).visibility =
            if (s.cityName.isNotBlank() && s.cityName != "مواقيت الصلاة") View.VISIBLE else View.GONE
        view.findViewById<TextView>(R.id.widget_city_text).apply {
            text = s.cityName
            setTextColor(palette.secondaryText)
        }
        view.findViewById<ImageView>(R.id.widget_city_icon).setColorFilter(palette.mutedText)
        view.findViewById<ImageView>(R.id.widget_settings_icon).setColorFilter(palette.headerIconTint)
        view.findViewById<ImageView>(R.id.widget_refresh_icon).setColorFilter(palette.headerIconTint)

        // Keep optional clock hidden in config preview so Hero + 4-stage bar breathe naturally
        view.findViewById<LinearLayout>(R.id.widget_clock_box).visibility = View.GONE

        // 2. Primary Hero Prayer + Unclipped Static Countdown Text
        val kickerLabel = if (s.activePrayer.equals("sunrise", ignoreCase = true)) "الوقت القادم" else "الصلاة القادمة"
        view.findViewById<TextView>(R.id.widget_next_prayer_kicker).apply {
            text = kickerLabel
            setTextColor(palette.secondaryText)
        }
        val heroPrayerName = s.nextPrayerShortTitle.removePrefix("صلاة ").trim().ifEmpty { s.nextPrayerShortTitle }
        view.findViewById<TextView>(R.id.widget_next_prayer_title).apply {
            text = heroPrayerName
            setTextColor(palette.primaryText)
        }

        view.findViewById<ImageView>(R.id.widget_clock_icon).setColorFilter(palette.accentText)
        view.findViewById<View>(R.id.widget_chronometer).visibility = View.GONE
        view.findViewById<TextView>(R.id.widget_remaining_text).apply {
            visibility = View.VISIBLE
            text = s.remainingText.ifBlank { "متبقي ٤٢ دقيقة" }
            setTextColor(palette.primaryText)
        }

        // Meta row
        view.findViewById<LinearLayout>(R.id.widget_meta_row).visibility = View.VISIBLE
        view.findViewById<TextView>(R.id.widget_next_prayer_time_badge).apply {
            text = s.nextPrayerTime
            setTextColor(palette.secondaryText)
        }
        view.findViewById<TextView>(R.id.widget_daily_separator).apply {
            visibility = if (s.showDailyCompletion) View.VISIBLE else View.GONE
            setTextColor(palette.mutedText)
        }
        view.findViewById<TextView>(R.id.widget_daily_badge).apply {
            visibility = if (s.showDailyCompletion) View.VISIBLE else View.GONE
            text = "${WidgetRenderHelper.toArabicDigits(s.dailyPrayedCount)}/٥ اليوم"
            setTextColor(if (s.dailyPrayedCount >= 5) palette.doneText else palette.secondaryText)
        }
        val ctxBadge = s.prohibitedWindowBadge.ifEmpty { s.sunnahFastBadge }
        view.findViewById<TextView>(R.id.widget_context_badge).apply {
            visibility = if (s.showContextBadge && ctxBadge.isNotEmpty()) View.VISIBLE else View.GONE
            text = "• $ctxBadge"
            setTextColor(if (s.prohibitedWindowBadge.isNotEmpty()) palette.warningText else palette.secondaryText)
        }

        // 3. Hero Card 4-Stage Color-Coded Progress Bar
        val pbBmp = WidgetSurfaceRenderer.fourStageProgressBar(
            widthPx = 560,
            heightPx = 32,
            progressPercent = s.progressPercent,
            palette = palette,
            isRtl = true
        )
        view.findViewById<ImageView>(R.id.widget_progress_bar_img).setImageBitmap(pbBmp)
        val stageLabel = when {
            s.progressPercent < 25 -> "أول الوقت"
            s.progressPercent < 50 -> "الربع الثاني"
            s.progressPercent < 75 -> "الربع الثالث"
            else -> "نهاية الوقت"
        }
        view.findViewById<TextView>(R.id.widget_progress_percent).apply {
            visibility = View.VISIBLE
            text = "مضى ${WidgetRenderHelper.toArabicDigits(s.progressPercent)}٪ • $stageLabel"
            setTextColor(palette.mutedText)
        }

        // Divider
        view.findViewById<ImageView>(R.id.widget_schedule_divider).setBackgroundColor(palette.dividerColor)

        // 4. Open 6-Prayer Schedule Row
        val activeCellBg = WidgetSurfaceRenderer.roundedSurface(
            widthPx = 104,
            heightPx = 84,
            radiusPx = 18f,
            fillColor = palette.activeCellBg
        )
        val tz = if (s.widgetTimeZone.isNotBlank()) TimeZone.getTimeZone(s.widgetTimeZone) else TimeZone.getDefault()
        val cal = Calendar.getInstance(tz)
        val isFriday = s.isJumuah || cal.get(Calendar.DAY_OF_WEEK) == Calendar.FRIDAY
        val nowMin = cal.get(Calendar.HOUR_OF_DAY) * 60 + cal.get(Calendar.MINUTE)

        data class PreviewCell(
            val key: String,
            val canonical: String,
            val label: String,
            val timeRaw: String,
            val bgId: Int,
            val nameId: Int,
            val timeId: Int,
            val stateId: Int
        )

        val cells = listOf(
            PreviewCell("fajr", "Fajr", "الفجر", s.fajr, R.id.cell_fajr_bg, R.id.text_fajr_name, R.id.widget_time_fajr, R.id.state_fajr),
            PreviewCell("sunrise", "Sunrise", "الشروق", s.sunrise, R.id.cell_sunrise_bg, R.id.text_sunrise_name, R.id.widget_time_sunrise, R.id.state_sunrise),
            PreviewCell("dhuhr", "Dhuhr", if (isFriday) "الجمعة" else "الظهر", s.dhuhr, R.id.cell_dhuhr_bg, R.id.text_dhuhr_name, R.id.widget_time_dhuhr, R.id.state_dhuhr),
            PreviewCell("asr", "Asr", "العصر", s.asr, R.id.cell_asr_bg, R.id.text_asr_name, R.id.widget_time_asr, R.id.state_asr),
            PreviewCell("maghrib", "Maghrib", "المغرب", s.maghrib, R.id.cell_maghrib_bg, R.id.text_maghrib_name, R.id.widget_time_maghrib, R.id.state_maghrib),
            PreviewCell("isha", "Isha", "العشاء", s.isha, R.id.cell_isha_bg, R.id.text_isha_name, R.id.widget_time_isha, R.id.state_isha)
        )

        for (c in cells) {
            val isActive = c.key.equals(s.activePrayer, ignoreCase = true)
            val isSunrise = c.key == "sunrise"
            val isPrayed = !isSunrise && s.prayedTodayMap[c.canonical] == true
            val isArrived = !isSunrise && WidgetRenderHelper.isPrayerTimeArrived(c.canonical, s, nowMin)
            val cleanTime = c.timeRaw
                .replace(Regex("""\s*[صم]\s*$"""), "")
                .replace(Regex("""\s*(AM|PM)\s*$""", RegexOption.IGNORE_CASE), "")
                .trim()

            val bgView = view.findViewById<ImageView>(c.bgId)
            val nameView = view.findViewById<TextView>(c.nameId)
            val timeView = view.findViewById<TextView>(c.timeId)
            val stateView = view.findViewById<TextView>(c.stateId)

            nameView.text = c.label
            timeView.text = cleanTime

            if (isActive) {
                bgView.visibility = View.VISIBLE
                bgView.setImageBitmap(activeCellBg)
                nameView.setTextColor(palette.activeCellText)
                timeView.setTextColor(palette.activeCellText)
                stateView.visibility = View.VISIBLE
                stateView.text = if (isPrayed) "✓" else "•"
                stateView.setTextColor(palette.activeCellText)
            } else {
                bgView.visibility = View.INVISIBLE
                when {
                    isPrayed -> {
                        nameView.setTextColor(palette.doneText)
                        timeView.setTextColor(palette.primaryText)
                        stateView.visibility = View.VISIBLE
                        stateView.text = "✓"
                        stateView.setTextColor(palette.doneText)
                    }
                    isSunrise -> {
                        nameView.setTextColor(palette.mutedText)
                        timeView.setTextColor(palette.mutedText)
                        stateView.visibility = View.INVISIBLE
                    }
                    isArrived -> {
                        nameView.setTextColor(palette.secondaryText)
                        timeView.setTextColor(palette.primaryText)
                        stateView.visibility = View.INVISIBLE
                    }
                    else -> {
                        nameView.setTextColor(palette.mutedText)
                        timeView.setTextColor(palette.secondaryText)
                        stateView.visibility = View.INVISIBLE
                    }
                }
            }
        }

        // 5. Dhikr quote (quiet)
        view.findViewById<TextView>(R.id.widget_dhikr_text).apply {
            visibility = if (s.showDhikr && s.dhikrText.isNotBlank()) View.VISIBLE else View.GONE
            text = s.dhikrText
            setTextColor(palette.mutedText)
        }

        // 6. Bottom buttons
        val markBgColor = if (s.isCurrentPrayed) palette.doneSoftBg else palette.accentBg
        val markFgColor = if (s.isCurrentPrayed) palette.doneText else palette.onAccentFg
        view.findViewById<ImageView>(R.id.widget_mark_prayed_bg).setImageBitmap(
            WidgetSurfaceRenderer.roundedSurface(260, 68, 22f, markBgColor)
        )
        view.findViewById<TextView>(R.id.widget_mark_prayed_text).apply {
            text = if (s.isCurrentPrayed) "✓ تم: ${s.currentObligatoryArabic}" else "تسجيل الصلاة"
            setTextColor(markFgColor)
        }

        val secondaryBmp = WidgetSurfaceRenderer.roundedSurface(
            widthPx = 220,
            heightPx = 68,
            radiusPx = 22f,
            fillColor = palette.secondaryBtnBg,
            strokeColor = palette.secondaryBtnBorder,
            strokeWidthPx = 1.5f
        )
        view.findViewById<ImageView>(R.id.widget_tasbeeh_bg).setImageBitmap(secondaryBmp)
        view.findViewById<TextView>(R.id.widget_tasbeeh_text).apply {
            text = WidgetRenderHelper.formatTasbeehButtonLabel("التسبيح", s.tasbeehCount)
            setTextColor(palette.secondaryBtnText)
        }
        view.findViewById<ImageView>(R.id.widget_khushu_bg).setImageBitmap(secondaryBmp)
        view.findViewById<TextView>(R.id.widget_khushu_text).apply {
            text = "الخشوع"
            setTextColor(palette.secondaryBtnText)
        }
        view.findViewById<View>(R.id.widget_tasbeeh_reset_btn).visibility = View.GONE

        return view
    }

    private fun styleThemeCard(
        card: LinearLayout,
        swatch: View,
        title: TextView,
        subtitle: TextView,
        check: TextView,
        swatchFill: Int,
        swatchBorder: Int,
        selected: Boolean,
        chrome: MainWidgetPalette
    ) {
        card.background = GradientDrawable().apply {
            cornerRadius = dp(18f)
            setColor(if (selected) chrome.activeCellBg else chrome.surfaceBg)
            setStroke(
                dp(if (selected) 2f else 1f).toInt(),
                if (selected) chrome.accentBg else chrome.surfaceBorder
            )
        }
        swatch.background = GradientDrawable().apply {
            shape = GradientDrawable.OVAL
            setColor(swatchFill)
            setStroke(dp(3f).toInt(), swatchBorder)
        }
        title.setTextColor(if (selected) chrome.activeCellText else chrome.primaryText)
        subtitle.setTextColor(chrome.mutedText)
        check.setTextColor(chrome.accentText)
        check.visibility = if (selected) View.VISIBLE else View.INVISIBLE
    }

    private fun dp(value: Float): Float {
        return TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, value, resources.displayMetrics)
    }
}
