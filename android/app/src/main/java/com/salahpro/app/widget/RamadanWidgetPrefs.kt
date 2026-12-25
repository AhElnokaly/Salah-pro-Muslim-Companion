package com.salahpro.app.widget

import android.content.Context

/**
 * Isolated preferences for the native stitched Ramadan Countdown Home Screen Widget.
 * Keeps colors, auto-seasonal mode, fabric texture, embroidery braid, and moon sighting
 * adjustment separate from existing Hemmaty widget configurations.
 */
object RamadanWidgetPrefs {
    private const val PREFS_NAME = "hemmaty_ramadan_widget_prefs"

    private const val KEY_BG_HEX = "rw_bg_hex"
    private const val KEY_TEXTURE = "rw_texture"
    private const val KEY_SHOW_BRAID = "rw_show_braid"
    private const val KEY_SIGHTING_OFFSET = "rw_sighting_offset"
    private const val KEY_HAS_CUSTOM_OFFSET = "rw_has_custom_offset"
    private const val KEY_EASTERN_DIGITS = "rw_eastern_digits"
    private const val KEY_AUTO_SEASONAL = "rw_auto_seasonal_color"
    private const val KEY_MODE = "rw_mode"

    const val MODE_EVENTS = "events"
    const val MODE_RAMADAN = "ramadan"

    const val TEX_CARPET = "carpet"
    const val TEX_WOOL = "wool"
    const val TEX_PLAIN = "plain"

    val PRESET_COLORS = listOf(
        "#0d4b37", // زمردي (default — stitched patch)
        "#0e1f2a", // كحلي ليلي
        "#2d1b4e", // بنفسجي هلالي (ليلة القدر)
        "#0c3b3e", // بترولي دمشقي
        "#2a3b22", // زيتوني شامي
        "#183254", // نيلي فاسي
        "#3f1724", // عنابي مخملي
        "#5a3210", // عنبر نحاسي
        "#4a2c16", // بني تمر مذهّب
        "#1c1f24", // فحمي
        "#efe3c8", // رملي عتيق
        "#f2ede2", // لؤلؤي فضي
        "#faf4e6", // كريمي
        "#ffffff"  // أبيض
    )

    data class Config(
        val bgHex: String = "#0d4b37",
        val texture: String = TEX_CARPET,
        val showBraid: Boolean = true,
        val sightingOffset: Int = 0,
        val hasCustomOffset: Boolean = false,
        val useEasternDigits: Boolean = true,
        val autoSeasonalColor: Boolean = false,
        val mode: String = MODE_EVENTS
    )

    fun normalizeHex(raw: String?): String {
        val cleaned = raw?.trim()?.removePrefix("#") ?: ""
        val expanded = if (cleaned.length == 3) {
            "${cleaned[0]}${cleaned[0]}${cleaned[1]}${cleaned[1]}${cleaned[2]}${cleaned[2]}"
        } else cleaned
        return if (expanded.matches(Regex("^[0-9a-fA-F]{6}$"))) {
            "#${expanded.lowercase()}"
        } else {
            "#0d4b37"
        }
    }

    fun normalizeTexture(raw: String?): String {
        return when (raw?.lowercase()) {
            TEX_WOOL -> TEX_WOOL
            TEX_PLAIN -> TEX_PLAIN
            else -> TEX_CARPET
        }
    }

    fun normalizeMode(raw: String?): String {
        return if (raw.equals(MODE_RAMADAN, ignoreCase = true)) MODE_RAMADAN else MODE_EVENTS
    }

    fun load(context: Context): Config {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val bg = normalizeHex(prefs.getString(KEY_BG_HEX, "#0d4b37"))
        val tex = normalizeTexture(prefs.getString(KEY_TEXTURE, TEX_CARPET))
        val braid = prefs.getBoolean(KEY_SHOW_BRAID, true)
        val offset = prefs.getInt(KEY_SIGHTING_OFFSET, 0).coerceIn(-1, 1)
        val hasCustomOffset = prefs.getBoolean(KEY_HAS_CUSTOM_OFFSET, false)
        val easternDigits = prefs.getBoolean(KEY_EASTERN_DIGITS, true)
        val autoSeasonal = prefs.getBoolean(KEY_AUTO_SEASONAL, false)
        val mode = normalizeMode(prefs.getString(KEY_MODE, MODE_EVENTS))
        return Config(
            bgHex = bg,
            texture = tex,
            showBraid = braid,
            sightingOffset = offset,
            hasCustomOffset = hasCustomOffset,
            useEasternDigits = easternDigits,
            autoSeasonalColor = autoSeasonal,
            mode = mode
        )
    }

    fun update(
        context: Context,
        bgHex: String? = null,
        texture: String? = null,
        showBraid: Boolean? = null,
        sightingOffset: Int? = null,
        useEasternDigits: Boolean? = null,
        autoSeasonalColor: Boolean? = null,
        mode: String? = null
    ) {
        val editor = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).edit()
        bgHex?.let { editor.putString(KEY_BG_HEX, normalizeHex(it)) }
        texture?.let { editor.putString(KEY_TEXTURE, normalizeTexture(it)) }
        showBraid?.let { editor.putBoolean(KEY_SHOW_BRAID, it) }
        sightingOffset?.let {
            editor.putInt(KEY_SIGHTING_OFFSET, it.coerceIn(-1, 1))
            editor.putBoolean(KEY_HAS_CUSTOM_OFFSET, true)
        }
        useEasternDigits?.let { editor.putBoolean(KEY_EASTERN_DIGITS, it) }
        autoSeasonalColor?.let { editor.putBoolean(KEY_AUTO_SEASONAL, it) }
        mode?.let { editor.putString(KEY_MODE, normalizeMode(it)) }
        editor.apply()
    }

    /** Cycles between Next Events & Fasting mode and Ramadan-only countdown. */
    fun toggleMode(context: Context): String {
        val current = load(context).mode
        val next = if (current == MODE_EVENTS) MODE_RAMADAN else MODE_EVENTS
        update(context, mode = next)
        return next
    }

    /** Cycles through the 14 tactile Ramadan fabric presets right from the Android home screen. */
    fun cycleColor(context: Context): String {
        val current = load(context).bgHex.lowercase()
        val idx = PRESET_COLORS.indexOfFirst { it.equals(current, ignoreCase = true) }
        val next = PRESET_COLORS[(idx + 1) % PRESET_COLORS.size]
        update(context, bgHex = next, autoSeasonalColor = false)
        return next
    }
}
