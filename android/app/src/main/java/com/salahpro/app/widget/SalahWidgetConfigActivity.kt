package com.salahpro.app.widget

import android.appwidget.AppWidgetManager
import android.content.Intent
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.util.Log
import android.util.TypedValue
import android.view.LayoutInflater
import android.view.View
import android.widget.Chronometer
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextClock
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import com.salahpro.app.R
import com.salahpro.app.plugins.KhushuRestoreReceiver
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
    private var isStandaloneWideB: Boolean = false
    private var draftTheme: WidgetThemeMode = WidgetThemeMode.NIGHT
    private var draftLook: WidgetLook = WidgetLook.LOOK_A
    private var draftShowPhoto: Boolean = true
    private var draftScene: WidgetBackdropScene = WidgetBackdropScene.AUTO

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

        val providerClass = try {
            AppWidgetManager.getInstance(this).getAppWidgetInfo(appWidgetId)?.provider?.className
        } catch (_: Exception) {
            null
        }
        isStandaloneWideB = providerClass == PrayerHubPremiumWidgetProvider::class.java.name

        setContentView(R.layout.activity_salah_widget_config)

        draftTheme = WidgetAppearancePrefs.loadThemeMode(this, appWidgetId)
        draftLook = if (isStandaloneWideB) WidgetLook.LOOK_B else WidgetAppearancePrefs.loadLook(this, appWidgetId)
        draftShowPhoto = WidgetAppearancePrefs.loadShowPhoto(this, appWidgetId)
        draftScene = WidgetAppearancePrefs.loadBackdropScene(this, appWidgetId)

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

        findViewById<LinearLayout>(R.id.config_look_a_card).setOnClickListener {
            draftLook = WidgetLook.LOOK_A
            renderPreviewAndSelection()
        }
        findViewById<LinearLayout>(R.id.config_look_current_card).setOnClickListener {
            draftLook = WidgetLook.CURRENT
            renderPreviewAndSelection()
        }

        findViewById<LinearLayout>(R.id.config_photo_on_card).setOnClickListener {
            draftShowPhoto = true
            renderPreviewAndSelection()
        }
        findViewById<LinearLayout>(R.id.config_photo_off_card).setOnClickListener {
            draftShowPhoto = false
            renderPreviewAndSelection()
        }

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
            WidgetAppearancePrefs.saveShowPhoto(this, appWidgetId, draftShowPhoto)
            WidgetAppearancePrefs.saveBackdropScene(this, appWidgetId, draftScene)
            if (isStandaloneWideB) {
                PrayerHubPremiumWidgetProvider.updateSingleWidget(this, appWidgetId)
            } else {
                WidgetAppearancePrefs.saveLook(this, appWidgetId, draftLook)
                SalahWidgetProvider.updateSingleWidget(this, appWidgetId)
            }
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
            draftLook = if (isStandaloneWideB) WidgetLook.LOOK_B else WidgetLook.LOOK_A
            draftShowPhoto = true
            draftScene = WidgetBackdropScene.AUTO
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
        findViewById<TextView>(R.id.config_title).apply {
            text = if (isStandaloneWideB) "إعدادات المسجد العريض (٤×٢)" else getString(R.string.widget_config_title)
            setTextColor(chrome.primaryText)
        }
        findViewById<TextView>(R.id.config_subtitle).apply {
            text = if (isStandaloneWideB) {
                "ويدجيت مستقل بجانب صورة المسجد والخط الزمني"
            } else {
                "الافتراضي تصميم أ • يمكنك اختيار صورة مناسبة أو لون هادئ"
            }
            setTextColor(chrome.mutedText)
        }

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
            val modeLabel = if (draftTheme == WidgetThemeMode.DAY) "نهاري" else "مسائي"
            val photoLabel = when {
                draftLook == WidgetLook.CURRENT -> ""
                draftShowPhoto -> " • ${draftScene.shortLabelAr}"
                else -> " • بدون صورة"
            }
            text = "${draftLook.labelAr} • $modeLabel$photoLabel"
            background = GradientDrawable().apply {
                cornerRadius = dp(999f)
                setColor(chrome.activeCellBg)
                setStroke(dp(1f).toInt(), WidgetAppearanceResolver.withAlpha(chrome.accentText, 64))
            }
            setTextColor(chrome.activeCellText)
        }

        // Live preview container sized to match the selected look's natural proportion
        val previewContainer = findViewById<FrameLayout>(R.id.config_preview_container)
        val previewHeightDp = if (draftLook == WidgetLook.LOOK_B) 232f else 348f
        previewContainer.layoutParams = previewContainer.layoutParams.apply {
            height = dp(previewHeightDp).toInt()
        }
        previewContainer.removeAllViews()
        renderLiveWidgetPreview(previewContainer, widgetPalette, snapshot)

        // Section titles
        val labelLook = findViewById<TextView>(R.id.config_label_look)
        val lookGroup = findViewById<LinearLayout>(R.id.config_look_group)
        labelLook.setTextColor(chrome.primaryText)
        labelLook.visibility = if (isStandaloneWideB) View.GONE else View.VISIBLE
        lookGroup.visibility = if (isStandaloneWideB) View.GONE else View.VISIBLE
        findViewById<TextView>(R.id.config_label_theme).setTextColor(chrome.primaryText)

        // Tactile Look Selector Cards (Main 4x3 only)
        if (!isStandaloneWideB) {
            styleLookCard(
                card = findViewById(R.id.config_look_a_card),
                title = findViewById(R.id.config_look_a_title),
                subtitle = findViewById(R.id.config_look_a_sub),
                check = findViewById(R.id.config_look_a_check),
                selected = draftLook == WidgetLook.LOOK_A,
                chrome = chrome
            )
            styleLookCard(
                card = findViewById(R.id.config_look_current_card),
                title = findViewById(R.id.config_look_current_title),
                subtitle = findViewById(R.id.config_look_current_sub),
                check = findViewById(R.id.config_look_current_check),
                selected = draftLook == WidgetLook.CURRENT,
                chrome = chrome
            )
        }

        // Background Photo toggle + Occasion Scene picker (for Look A & standalone Wide B)
        val photoSection = findViewById<LinearLayout>(R.id.config_photo_section)
        val showPhotoControls = draftLook == WidgetLook.LOOK_A || draftLook == WidgetLook.LOOK_B
        photoSection.visibility = if (showPhotoControls) View.VISIBLE else View.GONE
        if (showPhotoControls) {
            findViewById<TextView>(R.id.config_label_photo).setTextColor(chrome.primaryText)
            styleLookCard(
                card = findViewById(R.id.config_photo_on_card),
                title = findViewById(R.id.config_photo_on_title),
                subtitle = findViewById(R.id.config_photo_on_sub),
                check = findViewById(R.id.config_photo_on_check),
                selected = draftShowPhoto,
                chrome = chrome
            )
            styleLookCard(
                card = findViewById(R.id.config_photo_off_card),
                title = findViewById(R.id.config_photo_off_title),
                subtitle = findViewById(R.id.config_photo_off_sub),
                check = findViewById(R.id.config_photo_off_check),
                selected = !draftShowPhoto,
                chrome = chrome
            )

            val sceneSection = findViewById<LinearLayout>(R.id.config_scene_section)
            sceneSection.visibility = if (draftShowPhoto) View.VISIBLE else View.GONE
            findViewById<TextView>(R.id.config_label_scene).setTextColor(chrome.secondaryText)
            val strip = findViewById<LinearLayout>(R.id.config_scene_strip)
            strip.removeAllViews()
            if (draftShowPhoto) {
                for (scene in WidgetBackdropScene.entries) {
                    val isSelected = scene == draftScene
                    val chip = TextView(this).apply {
                        text = if (isSelected) "✓ ${scene.shortLabelAr}" else scene.shortLabelAr
                        textSize = 12f
                        setTypeface(typeface, if (isSelected) android.graphics.Typeface.BOLD else android.graphics.Typeface.NORMAL)
                        setTextColor(if (isSelected) chrome.activeCellText else chrome.secondaryText)
                        gravity = android.view.Gravity.CENTER
                        setPadding(dp(14f).toInt(), dp(9f).toInt(), dp(14f).toInt(), dp(9f).toInt())
                        background = GradientDrawable().apply {
                            cornerRadius = dp(12f)
                            setColor(if (isSelected) chrome.activeCellBg else chrome.surfaceBg)
                            setStroke(
                                dp(if (isSelected) 1.5f else 1f).toInt(),
                                if (isSelected) chrome.accentBg else chrome.surfaceBorder
                            )
                        }
                        layoutParams = LinearLayout.LayoutParams(
                            LinearLayout.LayoutParams.WRAP_CONTENT,
                            LinearLayout.LayoutParams.WRAP_CONTENT
                        ).apply {
                            marginEnd = dp(8f).toInt()
                        }
                        setOnClickListener {
                            draftScene = scene
                            renderPreviewAndSelection()
                        }
                    }
                    strip.addView(chip)
                }
            }
        }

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
            val minSize = "${WidgetRenderHelper.toArabicDigits(draftLook.minWidthDp)}×${WidgetRenderHelper.toArabicDigits(draftLook.minHeightDp)} dp"
            text = "$cityText • $moonName • أقل حجم موصى به: $minSize"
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
        if (draftLook == WidgetLook.CURRENT) {
            try {
                val directView = bindDirectPreview(previewContainer, palette, snapshot)
                previewContainer.addView(directView, params)
                return
            } catch (e: Exception) {
                Log.w(TAG, "Direct preview bind failed, trying RemoteViews.apply fallback", e)
            }
        }

        try {
            val manager = AppWidgetManager.getInstance(this)
            val existingOptions = manager.getAppWidgetOptions(appWidgetId)
            val previewOptions = Bundle().apply {
                if (existingOptions != null) putAll(existingOptions)
                putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 320)
                putInt(
                    AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT,
                    if (draftLook == WidgetLook.LOOK_B) 210 else 360
                )
            }
            val remoteViews = SalahWidgetProvider.buildRemoteViews(
                context = applicationContext,
                appWidgetId = appWidgetId,
                options = previewOptions,
                overrideTheme = draftTheme,
                overrideLook = draftLook,
                overrideShowPhoto = draftShowPhoto,
                overrideScene = draftScene,
                forPreview = true
            )
            // Use applicationContext so AppCompatViewInflater does not interfere with @RemoteView reflection.
            val appliedView = remoteViews.apply(applicationContext, previewContainer)
            previewContainer.addView(appliedView, params)
            return
        } catch (e: Exception) {
            Log.w(TAG, "RemoteViews.apply preview failed for widget id=$appWidgetId look=$draftLook", e)
        }

        if (draftLook == WidgetLook.LOOK_A || draftLook == WidgetLook.LOOK_B) {
            try {
                val lookView = bindLookDirectPreview(previewContainer, draftLook, draftTheme, snapshot)
                previewContainer.addView(lookView, params)
                return
            } catch (e: Exception) {
                Log.e(TAG, "Direct Look preview failed for widget id=$appWidgetId look=$draftLook", e)
            }
        }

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

    /**
     * Native direct-inflated preview for Look A and Look B so the config screen
     * always displays the exact bespoke mosque scene, floating countdown pill,
     * emerald progress seam, and timeline strip even if OEM RemoteViews.apply throws.
     */
    private fun bindLookDirectPreview(
        parent: FrameLayout,
        look: WidgetLook,
        theme: WidgetThemeMode,
        s: WidgetRenderHelper.WidgetSnapshot
    ): View {
        val isLookA = look == WidgetLook.LOOK_A
        val layoutRes = if (isLookA) R.layout.salah_widget_look_a_layout else R.layout.salah_widget_look_b_layout
        val view = LayoutInflater.from(this).inflate(layoutRes, parent, false)
        val p = SalahWidgetLookRenderer.paletteFor(theme == WidgetThemeMode.NIGHT)

        view.setBackgroundResource(p.surfaceBgRes)
        view.findViewById<View>(R.id.widget_bottom_panel)?.setBackgroundResource(p.bottomPanelBgRes)

        val tz = if (s.widgetTimeZone.isNotBlank()) TimeZone.getTimeZone(s.widgetTimeZone) else TimeZone.getDefault()
        val cal = Calendar.getInstance(tz)
        val isFriday = s.isJumuah || cal.get(Calendar.DAY_OF_WEEK) == Calendar.FRIDAY
        val nowMin = cal.get(Calendar.HOUR_OF_DAY) * 60 + cal.get(Calendar.MINUTE)
        val hijriDay = WidgetRenderHelper.extractHijriDay(s.hijriDate) ?: 1

        view.findViewById<TextClock>(R.id.widget_look_clock)?.setTextColor(p.skyPrimaryText)
        view.findViewById<View>(R.id.widget_refresh_bg)?.setBackgroundResource(p.skyCtrlBgRes)
        view.findViewById<View>(R.id.widget_settings_bg)?.setBackgroundResource(p.skyCtrlBgRes)
        view.findViewById<ImageView>(R.id.widget_refresh_icon)?.setColorFilter(p.skyPrimaryText)
        view.findViewById<ImageView>(R.id.widget_settings_icon)?.setColorFilter(p.skyPrimaryText)

        if (isLookA) {
            view.findViewById<ImageView>(R.id.widget_moon_icon)?.apply {
                visibility = if (s.showMoonPhase) View.VISIBLE else View.GONE
                if (s.showMoonPhase) {
                    setImageBitmap(WidgetSurfaceRenderer.moonPhaseBitmap(hijriDay, 56, p.isDark))
                }
            }
        }

        view.findViewById<View>(R.id.widget_date_group)?.visibility = if (s.showDate) View.VISIBLE else View.GONE
        view.findViewById<TextView>(R.id.widget_date_text)?.apply {
            text = s.shortHijriDate.ifBlank { s.hijriDate }
            setTextColor(p.skyPrimaryText)
        }
        view.findViewById<ImageView>(R.id.widget_date_icon)?.setColorFilter(p.skyIconTint)

        val showOccasion = s.showDate && (isFriday || hijriDay in listOf(13, 14, 15))
        view.findViewById<ImageView>(R.id.widget_header_occasion_dot)?.apply {
            visibility = if (showOccasion) View.VISIBLE else View.GONE
            if (showOccasion) setColorFilter(p.goldText)
        }

        val showCity = s.cityName.isNotEmpty() && s.cityName != "مواقيت الصلاة"
        view.findViewById<View>(R.id.widget_city_group)?.visibility = if (showCity) View.VISIBLE else View.GONE
        view.findViewById<TextView>(R.id.widget_city_text)?.apply {
            text = s.cityName
            setTextColor(p.skySecondaryText)
        }
        view.findViewById<ImageView>(R.id.widget_city_icon)?.setColorFilter(p.skyIconTint)

        view.findViewById<ImageView>(R.id.widget_look_mosque_img)?.apply {
            val resolvedScene = SalahWidgetLookRenderer.resolveScene(draftScene, s, cal)
            val bmp = if (draftShowPhoto) {
                SalahWidgetLookRenderer.buildScenicHeroBitmap(
                    context = applicationContext,
                    resId = SalahWidgetLookRenderer.sceneDrawableRes(resolvedScene),
                    panelColor = p.panelColor,
                    isDark = p.isDark,
                    isLookA = isLookA,
                    targetW = 384,
                    targetH = if (isLookA) 208 else 168,
                    focusBiasX = resolvedScene.focusBiasX,
                    focusBiasY = resolvedScene.focusBiasY
                )
            } else {
                SalahWidgetLookRenderer.buildTonalNoPhotoHeroBitmap(
                    panelColor = p.panelColor,
                    isDark = p.isDark,
                    accentColor = p.accentFill,
                    targetW = 384,
                    targetH = if (isLookA) 208 else 168
                )
            }
            if (bmp != null) {
                visibility = View.VISIBLE
                setImageBitmap(bmp)
            } else {
                visibility = View.GONE
            }
        }

        val nextPrayerLabel = s.nextPrayerShortTitle.removePrefix("صلاة ").trim().ifEmpty { s.nextPrayerShortTitle }
        val kickerLabel = when {
            s.isCountUp -> "الوقت الحالي"
            s.activePrayer.equals("sunrise", ignoreCase = true) -> "الوقت القادم"
            else -> "الصلاة القادمة"
        }
        view.findViewById<TextView>(R.id.widget_next_prayer_kicker)?.apply {
            text = kickerLabel
            setTextColor(p.skyPrimaryText)
            if (isLookA) setBackgroundResource(p.kickerBgRes)
        }
        view.findViewById<TextView>(R.id.widget_next_prayer_title)?.apply {
            text = if (s.isCountUp && s.currentPrayerDisplayLabel.isNotBlank()) s.currentPrayerDisplayLabel else nextPrayerLabel
            setTextColor(p.skyPrimaryText)
        }
        view.findViewById<View>(R.id.widget_countdown_pill)?.setBackgroundResource(p.pillBgRes)
        view.findViewById<ImageView>(R.id.widget_clock_icon)?.setColorFilter(p.pillIconTint)
        view.findViewById<Chronometer>(R.id.widget_chronometer)?.visibility = View.GONE
        view.findViewById<TextView>(R.id.widget_remaining_text)?.apply {
            visibility = View.VISIBLE
            text = if (s.isCountUp) s.countUpText.ifBlank { "دخل الوقت الآن" } else s.remainingText
            setTextColor(p.pillTextColor)
        }
        view.findViewById<TextView>(R.id.widget_next_prayer_time_badge)?.apply {
            text = if (s.isCountUp) "التالية: $nextPrayerLabel ${s.nextPrayerTime}" else s.nextPrayerTime
            setTextColor(p.skySecondaryText)
        }

        val doneCount = s.dailyPrayedCount.coerceIn(0, 5)
        val pct = (doneCount * 100) / 5
        view.findViewById<ImageView>(R.id.widget_progress_bar_img)?.apply {
            setBackgroundColor(p.panelColor)
            setImageBitmap(
                SalahWidgetLookRenderer.buildProgressSeamBitmap(
                    widthPx = 360,
                    heightPx = 16,
                    progressPercent = pct,
                    panelColor = p.panelColor,
                    trackColor = p.progressTrack,
                    fillColor = p.accentFill,
                    glowColor = p.accentGlow,
                    isRtl = true
                )
            )
        }

        if (isLookA) {
            view.findViewById<View>(R.id.widget_progress_bar)?.visibility = if (s.showProgressBar) View.VISIBLE else View.GONE
            view.findViewById<TextView>(R.id.widget_progress_title)?.setTextColor(p.secondaryText)
            view.findViewById<TextView>(R.id.widget_progress_percent)?.apply {
                text = "${WidgetRenderHelper.toArabicDigits(doneCount)} من ٥ صلوات"
                setTextColor(p.accentText)
            }
        }

        view.findViewById<View>(R.id.widget_timeline_line)?.setBackgroundColor(p.dividerColor)
        val highlightedKey = if (s.isCountUp) s.currentObligatoryPrayer.lowercase() else s.activePrayer.lowercase()
        for (cell in SalahWidgetLookRenderer.buildTimelineCells(s, isFriday)) {
            val isActive = cell.key.equals(highlightedKey, ignoreCase = true)
            val isSunrise = cell.key == "sunrise"
            val isPrayed = !isSunrise && s.prayedTodayMap[cell.canonicalKey] == true
            val isArrived = !isSunrise && WidgetRenderHelper.isPrayerTimeArrived(cell.canonicalKey, s, nowMin)

            val badge = view.findViewById<View>(cell.badgeId)
            val check = view.findViewById<ImageView>(cell.checkId)
            val name = view.findViewById<TextView>(cell.nameId)
            val time = view.findViewById<TextView>(cell.timeId)

            name?.text = cell.label
            time?.text = SalahWidgetLookRenderer.stripMeridiem(cell.timeRaw)

            when {
                isPrayed -> {
                    badge?.setBackgroundResource(p.badgePrayedBgRes)
                    check?.visibility = View.VISIBLE
                    check?.setColorFilter(p.checkIconTint)
                    name?.setTextColor(p.activeCellTitle)
                    time?.setTextColor(p.primaryText)
                }
                isActive -> {
                    badge?.setBackgroundResource(p.badgeActiveBgRes)
                    check?.visibility = if (isSunrise) View.VISIBLE else View.GONE
                    if (isSunrise) check?.setColorFilter(p.sunriseIconTint)
                    name?.setTextColor(p.primaryText)
                    time?.setTextColor(p.accentText)
                }
                isSunrise -> {
                    badge?.setBackgroundResource(p.badgeFutureBgRes)
                    check?.visibility = View.VISIBLE
                    check?.setColorFilter(p.sunriseIconTint)
                    name?.setTextColor(p.mutedText)
                    time?.setTextColor(p.mutedText)
                }
                isArrived -> {
                    badge?.setBackgroundResource(p.badgeArrivedBgRes)
                    check?.visibility = View.GONE
                    name?.setTextColor(p.goldText)
                    time?.setTextColor(p.primaryText)
                }
                else -> {
                    badge?.setBackgroundResource(p.badgeFutureBgRes)
                    check?.visibility = View.GONE
                    name?.setTextColor(p.secondaryText)
                    time?.setTextColor(p.mutedText)
                }
            }
        }

        if (isLookA) {
            val showDhikr = s.showDhikr && s.dhikrText.isNotBlank()
            view.findViewById<View>(R.id.widget_dhikr_section)?.visibility = if (showDhikr) View.VISIBLE else View.GONE
            view.findViewById<View>(R.id.widget_dhikr_line_right)?.setBackgroundColor(p.dividerColor)
            view.findViewById<View>(R.id.widget_dhikr_line_left)?.setBackgroundColor(p.dividerColor)
            view.findViewById<ImageView>(R.id.widget_dhikr_icon)?.setColorFilter(p.accentText)
            view.findViewById<TextView>(R.id.widget_dhikr_label)?.setTextColor(p.secondaryText)
            view.findViewById<TextView>(R.id.widget_dhikr_text)?.apply {
                text = s.dhikrText
                setTextColor(p.primaryText)
            }
            view.findViewById<View>(R.id.widget_bottom_actions_row)?.visibility = View.VISIBLE
            view.findViewById<View>(R.id.widget_mark_prayed_btn)?.setBackgroundResource(
                if (s.isCurrentPrayed) p.btnDoneBgRes else p.btnPrimaryBgRes
            )
            val fg = if (s.isCurrentPrayed) p.activeCellTitle else p.onAccentFg
            view.findViewById<ImageView>(R.id.widget_mark_prayed_icon)?.apply {
                visibility = if (s.isCurrentPrayed) View.GONE else View.VISIBLE
                setColorFilter(fg)
            }
            view.findViewById<TextView>(R.id.widget_mark_prayed_text)?.apply {
                text = if (s.isCurrentPrayed) "✓ تم: ${s.currentObligatoryArabic}" else "تسجيل الصلاة"
                setTextColor(fg)
            }
            view.findViewById<View>(R.id.widget_tasbeeh_btn)?.setBackgroundResource(p.btnSecondaryBgRes)
            view.findViewById<ImageView>(R.id.widget_tasbeeh_icon)?.setColorFilter(p.accentText)
            val target = WidgetRenderHelper.tasbeehMilestoneTarget(s.tasbeehCount)
            view.findViewById<TextView>(R.id.widget_tasbeeh_text)?.apply {
                text = "التسبيح ${WidgetRenderHelper.toArabicDigits(s.tasbeehCount)}/${WidgetRenderHelper.toArabicDigits(target)}"
                setTextColor(p.secondaryBtnText)
            }
            val khushuActive = KhushuRestoreReceiver.isKhushuActive(this)
            view.findViewById<TextView>(R.id.widget_khushu_btn)?.apply {
                setBackgroundResource(if (khushuActive) p.cellActiveBgRes else p.btnSecondaryBgRes)
                text = if (khushuActive) "الخشوع نشط" else "الخشوع"
                setTextColor(if (khushuActive) p.activeCellTitle else p.secondaryBtnText)
            }
        } else {
            view.findViewById<View>(R.id.widget_bottom_actions_row)?.visibility = View.GONE
        }

        return view
    }

    /**
     * Inflates the exact [R.layout.salah_widget_layout] directly as native Android Views
     * using the identical surface, moon phase, single daily progress bar, diamond divider,
     * schedule hairlines, decorated dhikr heading, and Day/Night tokens as
     * [SalahWidgetProvider.buildRemoteViews].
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
            heightPx = 440,
            radiusPx = 38f,
            fillColor = palette.surfaceBg,
            strokeColor = palette.surfaceBorder,
            strokeWidthPx = 2f
        )
        view.findViewById<ImageView>(R.id.widget_backdrop_layer).setImageBitmap(cardBg)

        // A. Header
        val tz = if (s.widgetTimeZone.isNotBlank()) TimeZone.getTimeZone(s.widgetTimeZone) else TimeZone.getDefault()
        val cal = Calendar.getInstance(tz)
        val isFriday = s.isJumuah || cal.get(Calendar.DAY_OF_WEEK) == Calendar.FRIDAY
        val nowMin = cal.get(Calendar.HOUR_OF_DAY) * 60 + cal.get(Calendar.MINUTE)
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
        val showOccasionDot = s.showDate && (isFriday || hijriDay in listOf(13, 14, 15))
        view.findViewById<ImageView>(R.id.widget_header_occasion_dot).apply {
            visibility = if (showOccasionDot) View.VISIBLE else View.GONE
            if (showOccasionDot) {
                setColorFilter(palette.goldColor)
                contentDescription = if (isFriday) "يوم الجمعة" else "الأيام البيض"
            }
        }
        val showCity = s.cityName.isNotBlank() && s.cityName != "مواقيت الصلاة"
        view.findViewById<View>(R.id.widget_header_sep_city).apply {
            visibility = if (showCity && s.showDate) View.VISIBLE else View.GONE
            setBackgroundColor(palette.dividerColor)
        }
        view.findViewById<LinearLayout>(R.id.widget_city_group).visibility =
            if (showCity) View.VISIBLE else View.GONE
        view.findViewById<TextView>(R.id.widget_city_text).apply {
            text = s.cityName
            setTextColor(palette.secondaryText)
        }
        view.findViewById<ImageView>(R.id.widget_city_icon).setColorFilter(palette.accentText)

        val controlBtnBmp = WidgetSurfaceRenderer.roundedSurface(
            widthPx = 64,
            heightPx = 64,
            radiusPx = 32f,
            fillColor = palette.controlBtnBg,
            strokeColor = palette.controlBtnBorder,
            strokeWidthPx = 2f
        )
        view.findViewById<ImageView>(R.id.widget_settings_bg).setImageBitmap(controlBtnBmp)
        view.findViewById<ImageView>(R.id.widget_refresh_bg).setImageBitmap(controlBtnBmp)
        view.findViewById<ImageView>(R.id.widget_settings_icon).setColorFilter(palette.headerIconTint)
        view.findViewById<ImageView>(R.id.widget_refresh_icon).setColorFilter(palette.headerIconTint)
        view.findViewById<View>(R.id.widget_header_divider).setBackgroundColor(palette.dividerColor)

        view.findViewById<LinearLayout>(R.id.widget_clock_box).visibility = View.GONE

        // B. Next Prayer Hero (matches count-up + first 25% max 60m, then countdown)
        val nextPrayerLabel = s.nextPrayerShortTitle.removePrefix("صلاة ").trim().ifEmpty { s.nextPrayerShortTitle }
        val kickerLabel = when {
            s.isCountUp -> "الوقت الحالي"
            s.activePrayer.equals("sunrise", ignoreCase = true) -> "الوقت القادم"
            else -> "الصلاة القادمة"
        }
        view.findViewById<TextView>(R.id.widget_next_prayer_kicker).apply {
            text = kickerLabel
            setTextColor(if (s.isCountUp) palette.accentText else palette.secondaryText)
        }
        val heroPrayerName = if (s.isCountUp && s.currentPrayerDisplayLabel.isNotBlank()) {
            s.currentPrayerDisplayLabel
        } else {
            nextPrayerLabel
        }
        val heroPrayerKey = if (s.isCountUp) s.currentObligatoryPrayer.lowercase() else s.activePrayer.lowercase()
        val heroIconRes = when (heroPrayerKey) {
            "sunrise" -> R.drawable.ic_widget_prayer_sunrise
            "dhuhr", "jumuah", "asr" -> R.drawable.ic_widget_prayer_sun
            "maghrib" -> R.drawable.ic_widget_prayer_sunset
            else -> R.drawable.ic_widget_prayer_moon
        }
        view.findViewById<ImageView>(R.id.widget_next_prayer_icon).apply {
            setImageResource(heroIconRes)
            setColorFilter(palette.accentText)
        }
        view.findViewById<TextView>(R.id.widget_next_prayer_title).apply {
            text = heroPrayerName
            setTextColor(palette.primaryText)
        }

        val timerColor = if (s.isCountUp) palette.accentText else palette.primaryText
        view.findViewById<ImageView>(R.id.widget_clock_icon).setColorFilter(palette.accentText)
        view.findViewById<View>(R.id.widget_chronometer).visibility = View.GONE
        view.findViewById<TextView>(R.id.widget_remaining_text).apply {
            visibility = View.VISIBLE
            text = if (s.isCountUp) {
                s.countUpText.ifBlank { "دخل الوقت الآن" }
            } else {
                s.remainingText.ifBlank { "متبقي ٤٢ دقيقة" }
            }
            setTextColor(timerColor)
        }

        view.findViewById<LinearLayout>(R.id.widget_meta_row).visibility = View.VISIBLE
        view.findViewById<TextView>(R.id.widget_next_prayer_time_badge).apply {
            text = if (s.isCountUp) "التالية: $nextPrayerLabel ${s.nextPrayerTime}" else s.nextPrayerTime
            setTextColor(palette.secondaryText)
        }
        view.findViewById<View>(R.id.widget_daily_separator).visibility = View.GONE
        view.findViewById<View>(R.id.widget_daily_badge).visibility = View.GONE
        val ctxBadge = s.prohibitedWindowBadge
        view.findViewById<TextView>(R.id.widget_context_badge).apply {
            visibility = if (s.showContextBadge && ctxBadge.isNotEmpty()) View.VISIBLE else View.GONE
            text = "• $ctxBadge"
            setTextColor(palette.warningText)
        }

        // C. Hero-style 4-stage color-coded quarter progress track with milestone dots
        view.findViewById<View>(R.id.widget_progress_header_row).visibility =
            if (s.showDailyCompletion) View.VISIBLE else View.GONE
        val currentLabel = s.currentPrayerDisplayLabel.ifBlank { s.currentObligatoryArabic }
        view.findViewById<TextView>(R.id.widget_progress_title).apply {
            text = "الحالية: $currentLabel"
            setTextColor(palette.accentText)
        }
        view.findViewById<TextView>(R.id.widget_progress_percent).apply {
            text = "التالية: $nextPrayerLabel"
            setTextColor(palette.goldColor)
        }
        view.findViewById<ImageView>(R.id.widget_progress_bar_img).setImageBitmap(
            WidgetSurfaceRenderer.fourStageProgressBar(
                widthPx = 560,
                heightPx = 30,
                progressPercent = s.progressPercent,
                palette = palette,
                isRtl = true
            )
        )

        // Ornamental diamond divider
        view.findViewById<View>(R.id.widget_schedule_divider_row).visibility = View.VISIBLE
        view.findViewById<View>(R.id.widget_schedule_divider_right).setBackgroundColor(palette.dividerColor)
        view.findViewById<View>(R.id.widget_schedule_divider_left).setBackgroundColor(palette.dividerColor)
        view.findViewById<ImageView>(R.id.widget_schedule_diamond).setColorFilter(palette.diamondAccent)

        // D. Prayer Schedule heading + 6 columns with vertical hairlines
        view.findViewById<View>(R.id.widget_schedule_heading_row).visibility = View.VISIBLE
        view.findViewById<ImageView>(R.id.widget_schedule_heading_icon).setColorFilter(palette.accentText)
        view.findViewById<TextView>(R.id.widget_schedule_heading_text).setTextColor(palette.secondaryText)

        for (divId in intArrayOf(R.id.cell_div_1, R.id.cell_div_2, R.id.cell_div_3, R.id.cell_div_4, R.id.cell_div_5)) {
            view.findViewById<View>(divId).setBackgroundColor(palette.dividerColor)
        }

        val activeCellBg = WidgetSurfaceRenderer.roundedSurface(
            widthPx = 104,
            heightPx = 110,
            radiusPx = 18f,
            fillColor = palette.accentBg
        )
        val highlightedPrayerKey = if (s.isCountUp) {
            s.currentObligatoryPrayer.lowercase()
        } else {
            s.activePrayer.lowercase()
        }

        data class PreviewCell(
            val key: String,
            val canonical: String,
            val label: String,
            val timeRaw: String,
            val bgId: Int,
            val topBarId: Int,
            val nameId: Int,
            val timeId: Int,
            val stateId: Int
        )

        val cells = listOf(
            PreviewCell("fajr", "Fajr", "الفجر", s.fajr, R.id.cell_fajr_bg, R.id.cell_fajr_top_bar, R.id.text_fajr_name, R.id.widget_time_fajr, R.id.state_fajr),
            PreviewCell("sunrise", "Sunrise", "الشروق", s.sunrise, R.id.cell_sunrise_bg, R.id.cell_sunrise_top_bar, R.id.text_sunrise_name, R.id.widget_time_sunrise, R.id.state_sunrise),
            PreviewCell("dhuhr", "Dhuhr", if (isFriday) "الجمعة" else "الظهر", s.dhuhr, R.id.cell_dhuhr_bg, R.id.cell_dhuhr_top_bar, R.id.text_dhuhr_name, R.id.widget_time_dhuhr, R.id.state_dhuhr),
            PreviewCell("asr", "Asr", "العصر", s.asr, R.id.cell_asr_bg, R.id.cell_asr_top_bar, R.id.text_asr_name, R.id.widget_time_asr, R.id.state_asr),
            PreviewCell("maghrib", "Maghrib", "المغرب", s.maghrib, R.id.cell_maghrib_bg, R.id.cell_maghrib_top_bar, R.id.text_maghrib_name, R.id.widget_time_maghrib, R.id.state_maghrib),
            PreviewCell("isha", "Isha", "العشاء", s.isha, R.id.cell_isha_bg, R.id.cell_isha_top_bar, R.id.text_isha_name, R.id.widget_time_isha, R.id.state_isha)
        )

        for (c in cells) {
            val isActive = c.key.equals(highlightedPrayerKey, ignoreCase = true)
            val isSunrise = c.key == "sunrise"
            val isPrayed = !isSunrise && s.prayedTodayMap[c.canonical] == true
            val isArrived = !isSunrise && WidgetRenderHelper.isPrayerTimeArrived(c.canonical, s, nowMin)
            val cleanTime = c.timeRaw
                .replace(Regex("""\s*[صم]\s*$"""), "")
                .replace(Regex("""\s*(AM|PM)\s*$""", RegexOption.IGNORE_CASE), "")
                .trim()

            val bgView = view.findViewById<ImageView>(c.bgId)
            val topBarView = view.findViewById<ImageView>(c.topBarId)
            val nameView = view.findViewById<TextView>(c.nameId)
            val timeView = view.findViewById<TextView>(c.timeId)
            val stateView = view.findViewById<TextView>(c.stateId)

            nameView.text = c.label
            timeView.text = cleanTime

            if (isActive) {
                bgView.visibility = View.VISIBLE
                bgView.setImageBitmap(activeCellBg)
                topBarView.visibility = View.INVISIBLE
                nameView.setTextColor(palette.onAccentFg)
                timeView.setTextColor(palette.onAccentFg)
                stateView.visibility = View.VISIBLE
                stateView.text = if (isPrayed) "✓" else "•"
                stateView.setTextColor(palette.onAccentFg)
            } else {
                bgView.visibility = View.INVISIBLE
                topBarView.visibility = View.INVISIBLE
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
                        nameView.setTextColor(palette.goldColor)
                        timeView.setTextColor(palette.primaryText)
                        stateView.visibility = View.VISIBLE
                        stateView.text = "•"
                        stateView.setTextColor(palette.goldColor)
                    }
                    else -> {
                        nameView.setTextColor(palette.mutedText)
                        timeView.setTextColor(palette.secondaryText)
                        stateView.visibility = View.INVISIBLE
                    }
                }
            }
        }

        // E. Decorated Dhikr Section
        val showDhikr = s.showDhikr && s.dhikrText.isNotBlank()
        view.findViewById<View>(R.id.widget_dhikr_section).visibility =
            if (showDhikr) View.VISIBLE else View.GONE
        if (showDhikr) {
            view.findViewById<View>(R.id.widget_dhikr_line_right).setBackgroundColor(palette.dividerColor)
            view.findViewById<View>(R.id.widget_dhikr_line_left).setBackgroundColor(palette.dividerColor)
            view.findViewById<ImageView>(R.id.widget_dhikr_icon).setColorFilter(palette.accentText)
            view.findViewById<TextView>(R.id.widget_dhikr_label).setTextColor(palette.secondaryText)
            view.findViewById<TextView>(R.id.widget_dhikr_text).apply {
                text = s.dhikrText
                setTextColor(palette.mutedText)
            }
        }

        // F. Bottom buttons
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
            strokeWidthPx = 2f
        )
        val isMilestone = s.tasbeehCount > 0 && (s.tasbeehCount % 33 == 0 || s.tasbeehCount % 100 == 0)
        val tasbeehBtnBmp = if (isMilestone) {
            WidgetSurfaceRenderer.roundedSurface(
                widthPx = 220,
                heightPx = 68,
                radiusPx = 22f,
                fillColor = palette.activeCellBg,
                strokeColor = palette.accentText,
                strokeWidthPx = 3f
            )
        } else {
            secondaryBmp
        }
        view.findViewById<ImageView>(R.id.widget_tasbeeh_bg).setImageBitmap(tasbeehBtnBmp)
        view.findViewById<ImageView>(R.id.widget_tasbeeh_icon).setColorFilter(palette.accentText)
        val target = WidgetRenderHelper.tasbeehMilestoneTarget(s.tasbeehCount)
        view.findViewById<TextView>(R.id.widget_tasbeeh_text).apply {
            text = "التسبيح ${WidgetRenderHelper.toArabicDigits(s.tasbeehCount)}/${WidgetRenderHelper.toArabicDigits(target)}"
            setTextColor(if (isMilestone) palette.activeCellText else palette.secondaryBtnText)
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

    private fun styleLookCard(
        card: LinearLayout,
        title: TextView,
        subtitle: TextView,
        check: TextView,
        selected: Boolean,
        chrome: MainWidgetPalette
    ) {
        card.background = GradientDrawable().apply {
            cornerRadius = dp(16f)
            setColor(if (selected) chrome.activeCellBg else chrome.surfaceBg)
            setStroke(
                dp(if (selected) 2f else 1f).toInt(),
                if (selected) chrome.accentBg else chrome.surfaceBorder
            )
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
