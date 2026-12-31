package com.salahpro.app.widget

import android.content.Context

/**
 * Isolated visual preferences exclusively for the standalone Prayer Hub Premium widget.
 * Never reads or writes the global preferences used by existing Hemmaty widgets.
 */
object PrayerHubPremiumPrefs {
    private const val PREFS_NAME = "hemmaty_prayer_hub_premium_prefs"

    private const val KEY_THEME = "php_theme"
    private const val KEY_SHOW_MOSQUE_IMAGE = "php_show_mosque_image"
    private const val KEY_SHOW_HIJRI_DATE = "php_show_hijri_date"
    private const val KEY_SHOW_PRAYER_TIMELINE = "php_show_prayer_timeline"
    private const val KEY_SHOW_MOON_PHASE = "php_show_moon_phase"
    private const val KEY_PRESENTATION_MODE = "php_presentation_mode"

    const val THEME_AUTO = "auto"
    const val THEME_NAVY = "navy"
    const val THEME_EMERALD = "emerald"
    const val THEME_ONYX = "onyx"

    const val MODE_AUTO = "auto"
    const val MODE_COMPACT = "compact"
    const val MODE_STANDARD = "standard"
    const val MODE_EXPANDED = "expanded"

    data class Config(
        val theme: String = THEME_AUTO,
        val showMosqueImage: Boolean = true,
        val showHijriDate: Boolean = true,
        val showPrayerTimeline: Boolean = true,
        val showMoonPhase: Boolean = true,
        val presentationMode: String = MODE_AUTO
    )

    fun load(context: Context): Config {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val rawTheme = prefs.getString(KEY_THEME, THEME_AUTO) ?: THEME_AUTO
        val theme = when (rawTheme.lowercase()) {
            THEME_NAVY -> THEME_NAVY
            THEME_EMERALD -> THEME_EMERALD
            THEME_ONYX -> THEME_ONYX
            else -> THEME_AUTO
        }
        val rawMode = prefs.getString(KEY_PRESENTATION_MODE, MODE_AUTO) ?: MODE_AUTO
        val mode = when (rawMode.lowercase()) {
            MODE_COMPACT -> MODE_COMPACT
            MODE_STANDARD -> MODE_STANDARD
            MODE_EXPANDED -> MODE_EXPANDED
            else -> MODE_AUTO
        }
        return Config(
            theme = theme,
            showMosqueImage = prefs.getBoolean(KEY_SHOW_MOSQUE_IMAGE, true),
            showHijriDate = prefs.getBoolean(KEY_SHOW_HIJRI_DATE, true),
            showPrayerTimeline = prefs.getBoolean(KEY_SHOW_PRAYER_TIMELINE, true),
            showMoonPhase = prefs.getBoolean(KEY_SHOW_MOON_PHASE, true),
            presentationMode = mode
        )
    }

    fun update(
        context: Context,
        theme: String? = null,
        showMosqueImage: Boolean? = null,
        showHijriDate: Boolean? = null,
        showPrayerTimeline: Boolean? = null,
        showMoonPhase: Boolean? = null,
        presentationMode: String? = null
    ) {
        val editor = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).edit()
        theme?.let {
            val normalized = when (it.lowercase()) {
                THEME_NAVY -> THEME_NAVY
                THEME_EMERALD -> THEME_EMERALD
                THEME_ONYX -> THEME_ONYX
                else -> THEME_AUTO
            }
            editor.putString(KEY_THEME, normalized)
        }
        showMosqueImage?.let { editor.putBoolean(KEY_SHOW_MOSQUE_IMAGE, it) }
        showHijriDate?.let { editor.putBoolean(KEY_SHOW_HIJRI_DATE, it) }
        showPrayerTimeline?.let { editor.putBoolean(KEY_SHOW_PRAYER_TIMELINE, it) }
        showMoonPhase?.let { editor.putBoolean(KEY_SHOW_MOON_PHASE, it) }
        presentationMode?.let {
            val normalized = when (it.lowercase()) {
                MODE_COMPACT -> MODE_COMPACT
                MODE_STANDARD -> MODE_STANDARD
                MODE_EXPANDED -> MODE_EXPANDED
                else -> MODE_AUTO
            }
            editor.putString(KEY_PRESENTATION_MODE, normalized)
        }
        editor.apply()
    }
}
