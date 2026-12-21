package com.salahpro.app.widget

import android.appwidget.AppWidgetManager
import android.content.Intent
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import com.salahpro.app.R

/**
 * Per-instance native configuration Activity for the Main Salah Widget.
 *
 * Accessible via:
 * 1. Android launcher widget setup / long-press reconfigure (API 28+ launchers that support it).
 * 2. The explicit gear button inside the Main Salah Widget header (reliable on every launcher).
 *
 * Updates ONLY the targeted appWidgetId without affecting other instances or app data.
 */
class SalahWidgetConfigActivity : AppCompatActivity() {

    private var appWidgetId: Int = AppWidgetManager.INVALID_APPWIDGET_ID
    private lateinit var draftConfig: WidgetAppearanceConfig
    private lateinit var snapshot: WidgetRenderHelper.WidgetSnapshot

    private val paletteSwatches = listOf(
        WidgetAccentColor.TEAL,
        WidgetAccentColor.EMERALD,
        WidgetAccentColor.SKY,
        WidgetAccentColor.VIOLET,
        WidgetAccentColor.AMBER,
        WidgetAccentColor.ROSE,
        WidgetAccentColor.GOLD
    )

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

        snapshot = WidgetRenderHelper.loadSnapshot(this)
        draftConfig = WidgetAppearancePrefs.load(this, appWidgetId)

        bindControls()
        renderPreviewAndSelection()
    }

    private fun bindControls() {
        findViewById<TextView>(R.id.config_close_btn).setOnClickListener {
            setResult(RESULT_CANCELED)
            finish()
        }

        findViewById<TextView>(R.id.config_theme_day).setOnClickListener {
            draftConfig = draftConfig.copy(themeMode = WidgetThemeMode.DAY)
            renderPreviewAndSelection()
        }
        findViewById<TextView>(R.id.config_theme_night).setOnClickListener {
            draftConfig = draftConfig.copy(themeMode = WidgetThemeMode.NIGHT)
            renderPreviewAndSelection()
        }
        findViewById<TextView>(R.id.config_theme_auto).setOnClickListener {
            draftConfig = draftConfig.copy(themeMode = WidgetThemeMode.AUTO)
            renderPreviewAndSelection()
        }

        findViewById<TextView>(R.id.config_accent_material_you).apply {
            visibility = if (WidgetAppearanceResolver.isMaterialYouSupported()) View.VISIBLE else View.GONE
            setOnClickListener {
                draftConfig = draftConfig.copy(accentColor = WidgetAccentColor.MATERIAL_YOU)
                renderPreviewAndSelection()
            }
        }

        findViewById<TextView>(R.id.config_bg_solid).setOnClickListener {
            draftConfig = draftConfig.copy(backgroundType = WidgetBackgroundType.SOLID)
            renderPreviewAndSelection()
        }
        findViewById<TextView>(R.id.config_bg_gradient).setOnClickListener {
            draftConfig = draftConfig.copy(backgroundType = WidgetBackgroundType.GRADIENT)
            renderPreviewAndSelection()
        }
        findViewById<TextView>(R.id.config_bg_image).setOnClickListener {
            draftConfig = draftConfig.copy(backgroundType = WidgetBackgroundType.MOSQUE_IMAGE)
            renderPreviewAndSelection()
        }

        findViewById<LinearLayout>(R.id.config_fit_complete_card).setOnClickListener {
            draftConfig = draftConfig.copy(imageFitMode = WidgetImageFitMode.COMPLETE)
            renderPreviewAndSelection()
        }
        findViewById<LinearLayout>(R.id.config_fit_fill_card).setOnClickListener {
            draftConfig = draftConfig.copy(imageFitMode = WidgetImageFitMode.FILL)
            renderPreviewAndSelection()
        }

        findViewById<TextView>(R.id.config_scrim_soft).setOnClickListener {
            draftConfig = draftConfig.copy(scrimIntensity = WidgetScrimIntensity.SOFT)
            renderPreviewAndSelection()
        }
        findViewById<TextView>(R.id.config_scrim_medium).setOnClickListener {
            draftConfig = draftConfig.copy(scrimIntensity = WidgetScrimIntensity.MEDIUM)
            renderPreviewAndSelection()
        }
        findViewById<TextView>(R.id.config_scrim_strong).setOnClickListener {
            draftConfig = draftConfig.copy(scrimIntensity = WidgetScrimIntensity.STRONG)
            renderPreviewAndSelection()
        }

        findViewById<TextView>(R.id.config_apply_btn).setOnClickListener {
            WidgetAppearancePrefs.save(this, appWidgetId, draftConfig)
            SalahWidgetProvider.updateSingleWidget(this, appWidgetId)
            val resultIntent = Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId)
            setResult(RESULT_OK, resultIntent)
            finish()
        }

        findViewById<TextView>(R.id.config_reset_btn).setOnClickListener {
            // Resets only visual appearance for this instance; never touches prayer/dhikr/tasbeeh records.
            draftConfig = WidgetAppearancePrefs.reset(this, appWidgetId)
            renderPreviewAndSelection()
        }
    }

    private fun renderPreviewAndSelection() {
        val uiDark = WidgetAppearanceResolver.isSystemDarkMode(this)
        val palette = WidgetAppearanceResolver.resolve(this, draftConfig)

        // Calm adaptive screen chrome
        val screenBg = if (uiDark) 0xFF0E161C.toInt() else 0xFFF5F7F8.toInt()
        val screenText = if (uiDark) 0xFFF1F5F9.toInt() else 0xFF0F2933.toInt()
        val screenMuted = if (uiDark) 0xFF94A3B8.toInt() else 0xFF475569.toInt()
        val chipBg = if (uiDark) 0xFF1A2630.toInt() else 0xFFE9EEF0.toInt()
        val chipBorder = if (uiDark) 0xFF2B3B47.toInt() else 0xFFD0DCE0.toInt()

        findViewById<ScrollView>(R.id.config_scroll_root).setBackgroundColor(screenBg)
        findViewById<TextView>(R.id.config_title).setTextColor(screenText)
        findViewById<TextView>(R.id.config_close_btn).setTextColor(screenMuted)
        findViewById<TextView>(R.id.config_label_theme).setTextColor(screenText)
        findViewById<TextView>(R.id.config_label_accent).setTextColor(screenText)
        findViewById<TextView>(R.id.config_label_bg).setTextColor(screenText)
        findViewById<TextView>(R.id.config_label_image_fit).setTextColor(screenText)
        findViewById<TextView>(R.id.config_label_scrim).setTextColor(screenText)

        // Live preview (exact same rendering helpers as SalahWidgetProvider)
        val themedBackdropRes = SalahWidgetProvider.resolveThemedBackdropResId(snapshot, palette.isDark)
        val previewBackdrop = WidgetBackdropRenderer.renderCardBackground(
            context = this,
            config = draftConfig,
            palette = palette,
            backdropResId = themedBackdropRes,
            widthDp = 320,
            heightDp = 184,
            cornerRadiusDp = 20f
        )
        findViewById<ImageView>(R.id.config_preview_backdrop).setImageBitmap(previewBackdrop)

        val heroName = snapshot.nextPrayerShortTitle.removePrefix("صلاة ").trim().ifEmpty { snapshot.nextPrayerShortTitle }
        findViewById<TextView>(R.id.config_preview_date).apply {
            text = snapshot.shortHijriDate.ifBlank { snapshot.hijriDate }
            setTextColor(palette.secondaryText)
        }
        findViewById<TextView>(R.id.config_preview_city).apply {
            text = snapshot.cityName.ifBlank { "القاهرة" }
            setTextColor(palette.secondaryText)
        }
        findViewById<TextView>(R.id.config_preview_kicker).apply {
            text = if (snapshot.activePrayer.equals("sunrise", ignoreCase = true)) "الوقت القادم" else "الصلاة القادمة"
            setTextColor(palette.secondaryText)
        }
        findViewById<TextView>(R.id.config_preview_prayer_name).apply {
            text = heroName
            setTextColor(palette.primaryText)
        }
        findViewById<ImageView>(R.id.config_preview_pill_bg).setImageBitmap(
            WidgetSurfaceRenderer.roundedSurface(
                widthPx = 220,
                heightPx = 54,
                radiusPx = 27f,
                fillColor = palette.countdownPillBg,
                strokeColor = if (palette.isDark) 0 else palette.dividerColor,
                strokeWidthPx = if (palette.isDark) 0f else 1.5f
            )
        )
        findViewById<TextView>(R.id.config_preview_countdown).apply {
            text = snapshot.remainingText
            setTextColor(palette.countdownPillText)
        }
        findViewById<ImageView>(R.id.config_preview_progress).setImageBitmap(
            WidgetSurfaceRenderer.progressBar(
                widthPx = 420,
                heightPx = 10,
                progressPercent = snapshot.progressPercent,
                trackColor = palette.progressTrack,
                fillColor = palette.progressFill,
                isRtl = true
            )
        )
        findViewById<ImageView>(R.id.config_preview_primary_btn_bg).setImageBitmap(
            WidgetSurfaceRenderer.roundedSurface(
                widthPx = 260,
                heightPx = 64,
                radiusPx = 20f,
                fillColor = palette.accentBg
            )
        )
        findViewById<TextView>(R.id.config_preview_primary_btn_text).setTextColor(palette.onAccentFg)
        findViewById<ImageView>(R.id.config_preview_secondary_btn_bg).setImageBitmap(
            WidgetSurfaceRenderer.roundedSurface(
                widthPx = 220,
                heightPx = 64,
                radiusPx = 20f,
                fillColor = palette.secondaryBtnBg,
                strokeColor = palette.secondaryBtnBorder,
                strokeWidthPx = 1.5f
            )
        )
        findViewById<TextView>(R.id.config_preview_secondary_btn_text).apply {
            text = WidgetRenderHelper.formatTasbeehButtonLabel("التسبيح", snapshot.tasbeehCount)
            setTextColor(palette.secondaryBtnText)
        }

        // Theme chips
        styleSegment(findViewById(R.id.config_theme_day), draftConfig.themeMode == WidgetThemeMode.DAY, palette, chipBg, chipBorder, screenText)
        styleSegment(findViewById(R.id.config_theme_night), draftConfig.themeMode == WidgetThemeMode.NIGHT, palette, chipBg, chipBorder, screenText)
        styleSegment(findViewById(R.id.config_theme_auto), draftConfig.themeMode == WidgetThemeMode.AUTO, palette, chipBg, chipBorder, screenText)

        // Accent color swatches
        renderAccentSwatches(palette, chipBorder)

        // Optional Material You chip
        if (WidgetAppearanceResolver.isMaterialYouSupported()) {
            styleSegment(
                findViewById(R.id.config_accent_material_you),
                draftConfig.accentColor == WidgetAccentColor.MATERIAL_YOU,
                palette,
                chipBg,
                chipBorder,
                screenText
            )
        }

        // Background type chips
        styleSegment(findViewById(R.id.config_bg_solid), draftConfig.backgroundType == WidgetBackgroundType.SOLID, palette, chipBg, chipBorder, screenText)
        styleSegment(findViewById(R.id.config_bg_gradient), draftConfig.backgroundType == WidgetBackgroundType.GRADIENT, palette, chipBg, chipBorder, screenText)
        styleSegment(findViewById(R.id.config_bg_image), draftConfig.backgroundType == WidgetBackgroundType.MOSQUE_IMAGE, palette, chipBg, chipBorder, screenText)

        // Image presentation mini-previews ("المسجد كامل" vs "ملء الخلفية")
        val showImageOpts = draftConfig.backgroundType == WidgetBackgroundType.MOSQUE_IMAGE
        findViewById<LinearLayout>(R.id.config_image_options_section).visibility = if (showImageOpts) View.VISIBLE else View.GONE
        if (showImageOpts) {
            val completeCfg = draftConfig.copy(imageFitMode = WidgetImageFitMode.COMPLETE)
            val fillCfg = draftConfig.copy(imageFitMode = WidgetImageFitMode.FILL)
            findViewById<ImageView>(R.id.config_fit_complete_preview).setImageBitmap(
                WidgetBackdropRenderer.renderCardBackground(this, completeCfg, palette, themedBackdropRes, 160, 120, 12f)
            )
            findViewById<ImageView>(R.id.config_fit_fill_preview).setImageBitmap(
                WidgetBackdropRenderer.renderCardBackground(this, fillCfg, palette, themedBackdropRes, 160, 120, 12f)
            )
            styleFitCard(
                findViewById(R.id.config_fit_complete_card),
                findViewById(R.id.config_fit_complete_label),
                draftConfig.imageFitMode == WidgetImageFitMode.COMPLETE,
                palette,
                chipBg,
                chipBorder,
                screenText
            )
            styleFitCard(
                findViewById(R.id.config_fit_fill_card),
                findViewById(R.id.config_fit_fill_label),
                draftConfig.imageFitMode == WidgetImageFitMode.FILL,
                palette,
                chipBg,
                chipBorder,
                screenText
            )
            styleSegment(findViewById(R.id.config_scrim_soft), draftConfig.scrimIntensity == WidgetScrimIntensity.SOFT, palette, chipBg, chipBorder, screenText)
            styleSegment(findViewById(R.id.config_scrim_medium), draftConfig.scrimIntensity == WidgetScrimIntensity.MEDIUM, palette, chipBg, chipBorder, screenText)
            styleSegment(findViewById(R.id.config_scrim_strong), draftConfig.scrimIntensity == WidgetScrimIntensity.STRONG, palette, chipBg, chipBorder, screenText)
        }

        // Apply & Reset buttons
        findViewById<TextView>(R.id.config_apply_btn).apply {
            background = GradientDrawable().apply {
                cornerRadius = dp(14f)
                setColor(palette.accentBg)
            }
            setTextColor(palette.onAccentFg)
        }
        findViewById<TextView>(R.id.config_reset_btn).apply {
            background = GradientDrawable().apply {
                cornerRadius = dp(14f)
                setColor(chipBg)
                setStroke(dp(1f).toInt(), chipBorder)
            }
            setTextColor(screenMuted)
        }
    }

    private fun renderAccentSwatches(palette: WidgetResolvedPalette, ringBorder: Int) {
        val row = findViewById<LinearLayout>(R.id.config_accent_row)
        row.removeAllViews()
        val sizePx = dp(38f).toInt()
        val gapPx = dp(8f).toInt()

        for ((index, accent) in paletteSwatches.withIndex()) {
            val isSelected = draftConfig.accentColor == accent
            val swatchColor = if (palette.isDark) accent.nightColor else accent.dayColor
            val tv = TextView(this).apply {
                layoutParams = LinearLayout.LayoutParams(sizePx, sizePx).apply {
                    if (index > 0) marginStart = gapPx
                }
                gravity = Gravity.CENTER
                contentDescription = accent.labelAr
                text = if (isSelected) "✓" else ""
                setTextColor(WidgetAppearanceResolver.bestForegroundFor(swatchColor))
                setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
                background = GradientDrawable().apply {
                    shape = GradientDrawable.OVAL
                    setColor(swatchColor)
                    if (isSelected) {
                        setStroke(dp(2.5f).toInt(), palette.primaryText)
                    } else {
                        setStroke(dp(1f).toInt(), ringBorder)
                    }
                }
                setOnClickListener {
                    draftConfig = draftConfig.copy(accentColor = accent)
                    renderPreviewAndSelection()
                }
            }
            row.addView(tv)
        }
    }

    private fun styleSegment(
        view: TextView,
        selected: Boolean,
        palette: WidgetResolvedPalette,
        unselectedBg: Int,
        unselectedBorder: Int,
        unselectedText: Int
    ) {
        view.background = GradientDrawable().apply {
            cornerRadius = dp(12f)
            if (selected) {
                setColor(palette.accentBg)
            } else {
                setColor(unselectedBg)
                setStroke(dp(1f).toInt(), unselectedBorder)
            }
        }
        view.setTextColor(if (selected) palette.onAccentFg else unselectedText)
    }

    private fun styleFitCard(
        card: LinearLayout,
        label: TextView,
        selected: Boolean,
        palette: WidgetResolvedPalette,
        unselectedBg: Int,
        unselectedBorder: Int,
        unselectedText: Int
    ) {
        card.background = GradientDrawable().apply {
            cornerRadius = dp(14f)
            setColor(if (selected) palette.accentSoftBg else unselectedBg)
            setStroke(dp(if (selected) 2f else 1f).toInt(), if (selected) palette.accentBg else unselectedBorder)
        }
        label.setTextColor(if (selected) palette.accentTextOnSurface else unselectedText)
    }

    private fun dp(value: Float): Float {
        return TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, value, resources.displayMetrics)
    }
}
