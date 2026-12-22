package com.salahpro.app.widget

import android.appwidget.AppWidgetManager
import android.content.Intent
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.util.Log
import android.util.TypedValue
import android.widget.FrameLayout
import android.widget.ScrollView
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import com.salahpro.app.R

/**
 * Per-instance native configuration Activity for the Main Salah Widget.
 *
 * Current scope:
 * - Explicit Day / Night theme selection ONLY (saved independently per appWidgetId).
 * - Background image, solid/gradient picker, scrim, and accent customization are postponed.
 * - Live preview inflates and applies the EXACT RemoteViews produced by
 *   [SalahWidgetProvider.buildRemoteViews] so preview and home-screen widget cannot diverge.
 * - Draft changes never touch the home-screen widget until Apply is tapped.
 * - Cancel/Close discards all unapplied changes cleanly.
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

        findViewById<TextView>(R.id.config_theme_day).setOnClickListener {
            draftTheme = WidgetThemeMode.DAY
            renderPreviewAndSelection()
        }
        findViewById<TextView>(R.id.config_theme_night).setOnClickListener {
            draftTheme = WidgetThemeMode.NIGHT
            renderPreviewAndSelection()
        }

        findViewById<TextView>(R.id.config_apply_btn).setOnClickListener {
            // Save ONLY for this appWidgetId and update ONLY this widget instance.
            WidgetAppearancePrefs.saveThemeMode(this, appWidgetId, draftTheme)
            SalahWidgetProvider.updateSingleWidget(this, appWidgetId)
            val resultIntent = Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId)
            setResult(RESULT_OK, resultIntent)
            finish()
        }

        findViewById<TextView>(R.id.config_reset_btn).setOnClickListener {
            // Updates draft only; Cancel will still discard, Apply persists the reset.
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
        val palette = WidgetAppearanceResolver.resolveMainDayNight(draftTheme)

        // Adaptive Hemmaty config chrome matching src/index.css
        val screenBg = if (uiDark) 0xFF0B0F10.toInt() else 0xFFFAF7F0.toInt()
        val screenText = if (uiDark) 0xFFF3F5F6.toInt() else 0xFF1E293B.toInt()
        val screenMuted = if (uiDark) 0xFF8B969C.toInt() else 0xFF556377.toInt()
        val chipBg = if (uiDark) 0xFF14191B.toInt() else 0xFFFFFFFF.toInt()
        val chipBorder = if (uiDark) 0xFF252E32.toInt() else 0xFFE2D8C3.toInt()

        findViewById<ScrollView>(R.id.config_scroll_root).setBackgroundColor(screenBg)
        findViewById<TextView>(R.id.config_title).setTextColor(screenText)
        findViewById<TextView>(R.id.config_close_btn).setTextColor(screenMuted)
        findViewById<TextView>(R.id.config_label_preview).setTextColor(screenMuted)
        findViewById<TextView>(R.id.config_label_theme).setTextColor(screenText)
        findViewById<TextView>(R.id.config_theme_hint).setTextColor(screenMuted)
        findViewById<TextView>(R.id.config_reset_btn).setTextColor(screenMuted)

        // Live preview using the EXACT RemoteViews builder as the actual home-screen widget
        val previewContainer = findViewById<FrameLayout>(R.id.config_preview_container)
        previewContainer.removeAllViews()
        try {
            val manager = AppWidgetManager.getInstance(this)
            val existingOptions = manager.getAppWidgetOptions(appWidgetId)
            val previewOptions = Bundle().apply {
                if (existingOptions != null) putAll(existingOptions)
                if (getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0) <= 0) {
                    putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 320)
                }
                if (getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 0) <= 0) {
                    putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 224)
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
            val params = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
            previewContainer.addView(appliedView, params)
        } catch (e: Exception) {
            Log.e(TAG, "Failed rendering live RemoteViews preview for widget id=$appWidgetId", e)
        }

        // Day / Night buttons
        styleSegment(
            findViewById(R.id.config_theme_day),
            selected = draftTheme == WidgetThemeMode.DAY,
            palette = palette,
            unselectedBg = chipBg,
            unselectedBorder = chipBorder,
            unselectedText = screenText
        )
        styleSegment(
            findViewById(R.id.config_theme_night),
            selected = draftTheme == WidgetThemeMode.NIGHT,
            palette = palette,
            unselectedBg = chipBg,
            unselectedBorder = chipBorder,
            unselectedText = screenText
        )

        // Apply & Cancel buttons
        findViewById<TextView>(R.id.config_apply_btn).apply {
            background = GradientDrawable().apply {
                cornerRadius = dp(12f)
                setColor(palette.accentBg)
            }
            setTextColor(palette.onAccentFg)
        }
        findViewById<TextView>(R.id.config_cancel_btn).apply {
            background = GradientDrawable().apply {
                cornerRadius = dp(12f)
                setColor(chipBg)
                setStroke(dp(1f).toInt(), chipBorder)
            }
            setTextColor(screenText)
        }
    }

    private fun styleSegment(
        view: TextView,
        selected: Boolean,
        palette: MainWidgetPalette,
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

    private fun dp(value: Float): Float {
        return TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, value, resources.displayMetrics)
    }
}
