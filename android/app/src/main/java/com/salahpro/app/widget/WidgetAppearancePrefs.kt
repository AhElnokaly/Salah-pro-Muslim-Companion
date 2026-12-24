package com.salahpro.app.widget

import android.content.Context

/**
 * Isolated per-instance appearance preference storage keyed strictly by appWidgetId.
 *
 * Guarantees:
 * - Two instances of the same widget have completely independent appearance settings.
 * - Survives resize, reconfiguration, device restart, and app updates.
 * - Resetting or deleting an instance's appearance never touches prayer records,
 *   Tasbeeh counters, or Dhikr state stored in global app preferences.
 */
object WidgetAppearancePrefs {

    private const val PREFS_NAME = "hemmaty_widget_appearance_prefs"

    private const val SUFFIX_THEME = "_theme"
    private const val SUFFIX_ACCENT = "_accent"
    private const val SUFFIX_BG_TYPE = "_bg_type"
    private const val SUFFIX_IMAGE_FIT = "_image_fit"
    private const val SUFFIX_SCRIM = "_scrim"
    private const val SUFFIX_LOOK = "_look"

    private val KEY_PATTERN = Regex("""^w_(\d+)_""")

    private fun prefix(appWidgetId: Int): String = "w_${appWidgetId}"

    fun load(context: Context, appWidgetId: Int): WidgetAppearanceConfig {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val p = prefix(appWidgetId)
        return WidgetAppearanceConfig(
            themeMode = WidgetThemeMode.fromKey(prefs.getString(p + SUFFIX_THEME, null)),
            accentColor = WidgetAccentColor.fromKey(prefs.getString(p + SUFFIX_ACCENT, null)),
            backgroundType = WidgetBackgroundType.fromKey(prefs.getString(p + SUFFIX_BG_TYPE, null)),
            imageFitMode = WidgetImageFitMode.fromKey(prefs.getString(p + SUFFIX_IMAGE_FIT, null)),
            scrimIntensity = WidgetScrimIntensity.fromKey(prefs.getString(p + SUFFIX_SCRIM, null))
        )
    }

    fun save(context: Context, appWidgetId: Int, config: WidgetAppearanceConfig) {
        val p = prefix(appWidgetId)
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(p + SUFFIX_THEME, config.themeMode.storageKey)
            .putString(p + SUFFIX_ACCENT, config.accentColor.storageKey)
            .putString(p + SUFFIX_BG_TYPE, config.backgroundType.storageKey)
            .putString(p + SUFFIX_IMAGE_FIT, config.imageFitMode.storageKey)
            .putString(p + SUFFIX_SCRIM, config.scrimIntensity.storageKey)
            .apply()
    }

    /**
     * Loads the explicit Day/Night mode for a single widget instance.
     * Any unset or legacy AUTO value resolves deterministically from system mode.
     */
    fun loadThemeMode(context: Context, appWidgetId: Int): WidgetThemeMode {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val raw = prefs.getString(prefix(appWidgetId) + SUFFIX_THEME, null)
        return when {
            raw.equals(WidgetThemeMode.DAY.storageKey, ignoreCase = true) -> WidgetThemeMode.DAY
            raw.equals(WidgetThemeMode.NIGHT.storageKey, ignoreCase = true) -> WidgetThemeMode.NIGHT
            else -> if (WidgetAppearanceResolver.isSystemDarkMode(context)) WidgetThemeMode.NIGHT else WidgetThemeMode.DAY
        }
    }

    /**
     * Persists ONLY the explicit Day/Night theme for this appWidgetId.
     * Other widget instances and global prayer/Tasbeeh/Dhikr data are untouched.
     */
    fun saveThemeMode(context: Context, appWidgetId: Int, mode: WidgetThemeMode) {
        val explicit = if (mode == WidgetThemeMode.DAY) WidgetThemeMode.DAY else WidgetThemeMode.NIGHT
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(prefix(appWidgetId) + SUFFIX_THEME, explicit.storageKey)
            .apply()
    }

    /**
     * Resets only this widget instance's theme preference to the calm Night default.
     */
    fun resetThemeMode(context: Context, appWidgetId: Int): WidgetThemeMode {
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .remove(prefix(appWidgetId) + SUFFIX_THEME)
            .apply()
        return if (WidgetAppearanceResolver.isSystemDarkMode(context)) WidgetThemeMode.NIGHT else WidgetThemeMode.DAY
    }

    /**
     * Loads the visual look for a single widget instance.
     * Unset or unknown values always resolve to [WidgetLook.CURRENT] so existing widgets stay unchanged.
     */
    fun loadLook(context: Context, appWidgetId: Int): WidgetLook {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        return WidgetLook.fromKey(prefs.getString(prefix(appWidgetId) + SUFFIX_LOOK, null))
    }

    /**
     * Persists ONLY the visual look for this appWidgetId.
     * Other widget instances and global prayer/Tasbeeh/Dhikr data are untouched.
     */
    fun saveLook(context: Context, appWidgetId: Int, look: WidgetLook) {
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(prefix(appWidgetId) + SUFFIX_LOOK, look.storageKey)
            .apply()
    }

    fun resetLook(context: Context, appWidgetId: Int): WidgetLook {
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .remove(prefix(appWidgetId) + SUFFIX_LOOK)
            .apply()
        return WidgetLook.CURRENT
    }

    /**
     * Resets only this widget instance's visual appearance to the recommended default.
     * Never deletes prayer records, Dhikr progress, or Tasbeeh counts.
     */
    fun reset(context: Context, appWidgetId: Int): WidgetAppearanceConfig {
        delete(context, appWidgetId)
        return WidgetAppearanceConfig()
    }

    fun delete(context: Context, appWidgetId: Int) {
        val p = prefix(appWidgetId)
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .remove(p + SUFFIX_THEME)
            .remove(p + SUFFIX_ACCENT)
            .remove(p + SUFFIX_BG_TYPE)
            .remove(p + SUFFIX_IMAGE_FIT)
            .remove(p + SUFFIX_SCRIM)
            .remove(p + SUFFIX_LOOK)
            .apply()
    }

    fun deleteAll(context: Context, appWidgetIds: IntArray) {
        if (appWidgetIds.isEmpty()) return
        val editor = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).edit()
        for (id in appWidgetIds) {
            val p = prefix(id)
            editor.remove(p + SUFFIX_THEME)
                .remove(p + SUFFIX_ACCENT)
                .remove(p + SUFFIX_BG_TYPE)
                .remove(p + SUFFIX_IMAGE_FIT)
                .remove(p + SUFFIX_SCRIM)
                .remove(p + SUFFIX_LOOK)
        }
        editor.apply()
    }

    /**
     * Cleans up stale preference keys whose widget IDs are no longer active on any launcher.
     * Pass only the IDs belonging to the given provider class if scoped, or use a namespace prefix.
     */
    fun cleanupStale(context: Context, activeWidgetIds: Set<Int>) {
        if (activeWidgetIds.isEmpty()) return
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val allKeys = prefs.all.keys
        val editor = prefs.edit()
        var removedAny = false
        for (key in allKeys) {
            val match = KEY_PATTERN.find(key) ?: continue
            val id = match.groupValues[1].toIntOrNull() ?: continue
            if (id !in activeWidgetIds) {
                editor.remove(key)
                removedAny = true
            }
        }
        if (removedAny) {
            editor.apply()
        }
    }
}
