package com.salahpro.app.widget

import android.content.Context
import android.content.res.Configuration
import android.graphics.Color
import android.os.Build
import kotlin.math.pow

/**
 * Shared Three-Layer Design System tokens for Hemmaty Android widgets.
 *
 * Layer B (Design): Theme modes (Day / Night / Auto), Hero Card accent palette
 * with optional Material You (API 31+), mandatory foreground/background contrast
 * pairs, and shared flat surface tokens.
 *
 * Layer C (Background): Background types (Solid / Gradient / Mosque Image),
 * image fit modes ("المسجد كامل" vs "ملء الخلفية"), and scrim intensity levels.
 */
enum class WidgetThemeMode(val storageKey: String, val labelAr: String) {
    DAY("day", "نهاري"),
    NIGHT("night", "مسائي"),
    AUTO("auto", "تلقائي"),
    PERIOD("period", "ألوان الأوقات");

    companion object {
        fun fromKey(key: String?): WidgetThemeMode {
            return entries.firstOrNull { it.storageKey.equals(key, ignoreCase = true) } ?: AUTO
        }
    }
}

/**
 * Per-instance visual layout options for the Main Salah Widget (`SalahWidgetProvider`).
 * Defaults to [LOOK_A] as the primary hero experience while keeping [CURRENT] available
 * for users who prefer the classic flat card. Standalone wide [LOOK_B] lives in its own
 * 4x2 widget (`PrayerHubPremiumWidgetProvider`).
 */
enum class WidgetLook(
    val storageKey: String,
    val labelAr: String,
    val subtitleAr: String,
    val minWidthDp: Int,
    val minHeightDp: Int
) {
    LOOK_A(
        storageKey = "look_a",
        labelAr = "تصميم أ (الأساسي)",
        subtitleAr = "٤×٣ • مسجد أو بدون صورة",
        minWidthDp = 250,
        minHeightDp = 220
    ),
    LOOK_B(
        storageKey = "look_b",
        labelAr = "المسجد العريض",
        subtitleAr = "٤×٢ • مستقل بجانب العد",
        minWidthDp = 250,
        minHeightDp = 145
    ),
    CURRENT(
        storageKey = "current",
        labelAr = "الكلاسيكي",
        subtitleAr = "البطاقة المسطحة السابقة",
        minWidthDp = 250,
        minHeightDp = 110
    );

    companion object {
        fun fromKey(key: String?): WidgetLook {
            return entries.firstOrNull { it.storageKey.equals(key, ignoreCase = true) } ?: LOOK_A
        }
    }
}

/**
 * Curated occasion-based scenic backdrops for Look A and standalone Look B widgets.
 * [AUTO] selects a fitting scene automatically based on the Hijri date and weekday.
 */
enum class WidgetBackdropScene(
    val storageKey: String,
    val labelAr: String,
    val shortLabelAr: String,
    val focusBiasX: Float,
    val focusBiasY: Float
) {
    AUTO("auto", "تلقائي حسب المناسبة", "تلقائي", 0.90f, 0.45f),
    DEFAULT("default", "مسجد البحيرة", "البحيرة", 0.92f, 0.46f),
    FRIDAY("friday", "الجمعة المباركة", "الجمعة", 0.50f, 0.48f),
    RAMADAN("ramadan", "رمضان والهلال", "رمضان", 0.62f, 0.40f),
    EID("eid", "العيد والساحة", "العيد", 0.50f, 0.44f),
    COURTYARD("courtyard", "الرواق المشرق", "الرواق", 0.50f, 0.48f),
    NIGHT_MOSQUE("night_mosque", "قبة السكون", "السكون", 0.50f, 0.45f),
    DAY_MOSQUE("day_mosque", "المسجد الأبيض", "الأبيض", 0.50f, 0.40f);

    companion object {
        fun fromKey(key: String?): WidgetBackdropScene {
            return entries.firstOrNull { it.storageKey.equals(key, ignoreCase = true) } ?: AUTO
        }
    }
}


/**
 * Reuses the Hemmaty Hero Card accent palette (src/types.ts CardBlockAccent +
 * src/components/MosqueBackdrop.tsx) plus optional Material You on API 31+.
 */
enum class WidgetAccentColor(
    val storageKey: String,
    val labelAr: String,
    val dayColor: Int,
    val nightColor: Int
) {
    TEAL(
        storageKey = "teal",
        labelAr = "فيروزي همتي",
        dayColor = 0xFF0E7C7B.toInt(),
        nightColor = 0xFF14B8A6.toInt()
    ),
    EMERALD(
        storageKey = "emerald",
        labelAr = "زمردي",
        dayColor = 0xFF059669.toInt(),
        nightColor = 0xFF34D399.toInt()
    ),
    SKY(
        storageKey = "sky",
        labelAr = "سماوي",
        dayColor = 0xFF0369A1.toInt(),
        nightColor = 0xFF38BDF8.toInt()
    ),
    VIOLET(
        storageKey = "violet",
        labelAr = "بنفسجي",
        dayColor = 0xFF6D28D9.toInt(),
        nightColor = 0xFFC084FC.toInt()
    ),
    AMBER(
        storageKey = "amber",
        labelAr = "كهرماني",
        dayColor = 0xFFF59E0B.toInt(),
        nightColor = 0xFFFBBF24.toInt()
    ),
    ROSE(
        storageKey = "rose",
        labelAr = "وردي",
        dayColor = 0xFFE11D48.toInt(),
        nightColor = 0xFFFB7185.toInt()
    ),
    GOLD(
        storageKey = "gold",
        labelAr = "ذهبي",
        dayColor = 0xFFD4AF37.toInt(),
        nightColor = 0xFFEABF55.toInt()
    ),
    MATERIAL_YOU(
        storageKey = "material_you",
        labelAr = "ألوان الهاتف",
        dayColor = 0xFF0E7C7B.toInt(),
        nightColor = 0xFF14B8A6.toInt()
    );

    companion object {
        fun fromKey(key: String?): WidgetAccentColor {
            return entries.firstOrNull { it.storageKey.equals(key, ignoreCase = true) } ?: TEAL
        }
    }
}

enum class WidgetBackgroundType(val storageKey: String, val labelAr: String) {
    SOLID("solid", "لون موحد"),
    GRADIENT("gradient", "تدرج"),
    MOSQUE_IMAGE("mosque_image", "صورة مسجد");

    companion object {
        fun fromKey(key: String?): WidgetBackgroundType {
            return entries.firstOrNull { it.storageKey.equals(key, ignoreCase = true) } ?: MOSQUE_IMAGE
        }
    }
}

enum class WidgetImageFitMode(val storageKey: String, val labelAr: String) {
    COMPLETE("complete", "المسجد كامل"),
    FILL("fill", "ملء الخلفية");

    companion object {
        fun fromKey(key: String?): WidgetImageFitMode {
            return entries.firstOrNull { it.storageKey.equals(key, ignoreCase = true) } ?: COMPLETE
        }
    }
}

enum class WidgetScrimIntensity(val storageKey: String, val labelAr: String, val alphaFactor: Float) {
    SOFT("soft", "هادئ", 0.72f),
    MEDIUM("medium", "متوازن", 1.0f),
    STRONG("strong", "داكن", 1.28f);

    companion object {
        fun fromKey(key: String?): WidgetScrimIntensity {
            return entries.firstOrNull { it.storageKey.equals(key, ignoreCase = true) } ?: MEDIUM
        }
    }
}

data class WidgetAppearanceConfig(
    val themeMode: WidgetThemeMode = WidgetThemeMode.AUTO,
    val accentColor: WidgetAccentColor = WidgetAccentColor.TEAL,
    val backgroundType: WidgetBackgroundType = WidgetBackgroundType.MOSQUE_IMAGE,
    val imageFitMode: WidgetImageFitMode = WidgetImageFitMode.COMPLETE,
    val scrimIntensity: WidgetScrimIntensity = WidgetScrimIntensity.MEDIUM
)

data class WidgetResolvedPalette(
    val isDark: Boolean,
    val usesImageSurface: Boolean,
    val accentBg: Int,
    val onAccentFg: Int,
    val accentTextOnSurface: Int,
    val accentSoftBg: Int,
    val bgStart: Int,
    val bgEnd: Int,
    val imageEdgeColor: Int,
    val scrimBaseColor: Int,
    val borderColor: Int,
    val dividerColor: Int,
    val primaryText: Int,
    val secondaryText: Int,
    val mutedText: Int,
    val countdownPillBg: Int,
    val countdownPillText: Int,
    val progressTrack: Int,
    val progressFill: Int,
    val secondaryBtnBg: Int,
    val secondaryBtnBorder: Int,
    val secondaryBtnText: Int,
    val scheduleStripBg: Int,
    val doneSoftBg: Int,
    val doneText: Int,
    val warningText: Int,
    val headerIconTint: Int
)

/**
 * Explicit flat Day/Night appearance palette for the Main Salah Widget.
 * Values mirror the Hemmaty app tokens in src/index.css for visual unity
 * across the home-screen widget, native config preview, and in-app preview.
 *
 * Background image / gradient / accent-swatch customization is postponed
 * to a future phase; these tokens provide clean, high-contrast flat surfaces.
 */
data class MainWidgetPalette(
    val isDark: Boolean,
    val surfaceBg: Int,
    val surfacePage: Int,
    val surfaceBorder: Int,
    val dividerColor: Int,
    val diamondAccent: Int,
    val controlBtnBg: Int,
    val controlBtnBorder: Int,
    val primaryText: Int,
    val secondaryText: Int,
    val mutedText: Int,
    val accentBg: Int,
    val onAccentFg: Int,
    val accentText: Int,
    val goldColor: Int,
    val activeCellBg: Int,
    val activeCellText: Int,
    val doneSoftBg: Int,
    val doneText: Int,
    val warningText: Int,
    val progressTrack: Int,
    val progressTrackBorder: Int,
    val progressFill: Int,
    val stage1Color: Int,
    val stage2Color: Int,
    val stage3Color: Int,
    val stage4Color: Int,
    val stageActiveDotCore: Int,
    val stagePendingDotFill: Int,
    val secondaryBtnBg: Int,
    val secondaryBtnBorder: Int,
    val secondaryBtnText: Int,
    val headerIconTint: Int
)

object WidgetAppearanceResolver {

    /**
     * Resolves an explicit DAY or NIGHT mode for the Main Salah Widget.
     * Legacy AUTO or unknown values fall back deterministically using system theme.
     */
    fun normalizeExplicitTheme(context: Context, mode: WidgetThemeMode): WidgetThemeMode {
        return when (mode) {
            WidgetThemeMode.DAY -> WidgetThemeMode.DAY
            WidgetThemeMode.NIGHT -> WidgetThemeMode.NIGHT
            WidgetThemeMode.PERIOD -> WidgetThemeMode.PERIOD
            WidgetThemeMode.AUTO -> if (isSystemDarkMode(context)) WidgetThemeMode.NIGHT else WidgetThemeMode.DAY
        }
    }

    /**
     * Single source of truth for Main Salah Widget Day & Night flat colors.
     * Warm, calm, structured palette with high WCAG contrast across both modes.
     * Exact 1:1 mirror of src/components/widgets/AndroidWidgetsShowcase.tsx (Widget 1).
     */
    fun resolveMainDayNight(mode: WidgetThemeMode): MainWidgetPalette {
        return if (mode == WidgetThemeMode.DAY) {
            // Day — matches src/index.css light tokens:
            // surface #F3EEE3 (--surface-raised), inner #FAF7F0 (--surface-page), border #E2D8C3 (--line).
            // All text/background pairs verified WCAG >= 4.5:1:
            // #1E293B on #F3EEE3 = 12.64:1, #475569 = 6.55:1, #556377 = 5.28:1,
            // #0B6E5C on #F3EEE3 = 5.34:1, #FFFFFF on #0B6E5C = 6.18:1,
            // #92400E on #F3EEE3 = 6.13:1 (darker than #B45309 4.34:1 and #B8862D 2.80:1).
            MainWidgetPalette(
                isDark = false,
                surfaceBg = 0xFFF3EEE3.toInt(),
                surfacePage = 0xFFFAF7F0.toInt(),
                surfaceBorder = 0xFFE2D8C3.toInt(),
                dividerColor = 0xFFE2D8C3.toInt(),
                diamondAccent = 0xFF0B6E5C.toInt(),
                controlBtnBg = 0xFFFAF7F0.toInt(),
                controlBtnBorder = 0xFFE2D8C3.toInt(),
                primaryText = 0xFF1E293B.toInt(),
                secondaryText = 0xFF475569.toInt(),
                mutedText = 0xFF556377.toInt(),
                accentBg = 0xFF0B6E5C.toInt(),
                onAccentFg = 0xFFFFFFFF.toInt(),
                accentText = 0xFF0B6E5C.toInt(),
                goldColor = 0xFF92400E.toInt(),
                activeCellBg = 0xFFE6F4F1.toInt(),
                activeCellText = 0xFF0B6E5C.toInt(),
                doneSoftBg = 0xFFE6F4F1.toInt(),
                doneText = 0xFF0B6E5C.toInt(),
                warningText = 0xFFB91C1C.toInt(),
                progressTrack = 0xFFDDD3BE.toInt(),
                progressTrackBorder = 0xFFE2D8C3.toInt(),
                progressFill = 0xFF0B6E5C.toInt(),
                // Exact Hero Card 4-stage progress bar tokens (src/index.css :root)
                stage1Color = 0xFF059669.toInt(),
                stage2Color = 0xFF2563EB.toInt(),
                stage3Color = 0xFFD97706.toInt(),
                stage4Color = 0xFFDC2626.toInt(),
                stageActiveDotCore = 0xFFFFFFFF.toInt(),
                stagePendingDotFill = 0xFFDDD3BE.toInt(),
                secondaryBtnBg = 0xFFFAF7F0.toInt(),
                secondaryBtnBorder = 0xFFE2D8C3.toInt(),
                secondaryBtnText = 0xFF1E293B.toInt(),
                headerIconTint = 0xFF3E5557.toInt()
            )
        } else {
            // Night — calm deep teal-charcoal (#101E22), soft crisp ink (#F2F7F6),
            // restrained emerald-teal accent (#1FB99A, 8.2:1 contrast with #061A17 ink).
            MainWidgetPalette(
                isDark = true,
                surfaceBg = 0xFF101E22.toInt(),
                surfacePage = 0xFF0A1417.toInt(),
                surfaceBorder = 0xFF22363C.toInt(),
                dividerColor = 0xFF253C43.toInt(),
                diamondAccent = 0xFF2DD4BF.toInt(),
                controlBtnBg = 0xFF182A2F.toInt(),
                controlBtnBorder = 0xFF274047.toInt(),
                primaryText = 0xFFF2F7F6.toInt(),
                secondaryText = 0xFFA8BCBE.toInt(),
                mutedText = 0xFF849A9D.toInt(),
                accentBg = 0xFF1FB99A.toInt(),
                onAccentFg = 0xFF061A17.toInt(),
                accentText = 0xFF2DD4BF.toInt(),
                goldColor = 0xFFF0C674.toInt(),
                activeCellBg = 0xFF173439.toInt(),
                activeCellText = 0xFF5EEAD4.toInt(),
                doneSoftBg = 0xFF173439.toInt(),
                doneText = 0xFF5EEAD4.toInt(),
                warningText = 0xFFFCA5A5.toInt(),
                progressTrack = 0xFF1D3035.toInt(),
                progressTrackBorder = 0xFF274047.toInt(),
                progressFill = 0xFF1FB99A.toInt(),
                // Exact Hero Card 4-stage progress bar tokens (src/index.css .dark)
                stage1Color = 0xFF10B981.toInt(),
                stage2Color = 0xFF60A5FA.toInt(),
                stage3Color = 0xFFF59E0B.toInt(),
                stage4Color = 0xFFF87171.toInt(),
                stageActiveDotCore = 0xFFFFFFFF.toInt(),
                stagePendingDotFill = 0xFF1D3035.toInt(),
                secondaryBtnBg = 0xFF182A2F.toInt(),
                secondaryBtnBorder = 0xFF274047.toInt(),
                secondaryBtnText = 0xFFE6F0EF.toInt(),
                headerIconTint = 0xFFBED0D2.toInt()
            )
        }
    }

    private const val DARK_INK = 0xFF0F172A.toInt()
    private const val LIGHT_INK = 0xFFFFFFFF.toInt()

    fun isMaterialYouSupported(): Boolean = Build.VERSION.SDK_INT >= Build.VERSION_CODES.S

    fun isSystemDarkMode(context: Context): Boolean {
        val uiMode = context.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK
        return uiMode == Configuration.UI_MODE_NIGHT_YES
    }

    fun resolveIsDark(context: Context, themeMode: WidgetThemeMode): Boolean {
        return when (themeMode) {
            WidgetThemeMode.DAY -> false
            WidgetThemeMode.NIGHT, WidgetThemeMode.PERIOD -> true
            WidgetThemeMode.AUTO -> isSystemDarkMode(context)
        }
    }

    fun resolveAccentColor(context: Context, accent: WidgetAccentColor, isDark: Boolean): Int {
        if (accent == WidgetAccentColor.MATERIAL_YOU && isMaterialYouSupported()) {
            return try {
                val resId = if (isDark) {
                    android.R.color.system_accent1_200
                } else {
                    android.R.color.system_accent1_600
                }
                context.getColor(resId)
            } catch (_: Exception) {
                if (isDark) WidgetAccentColor.TEAL.nightColor else WidgetAccentColor.TEAL.dayColor
            }
        }
        return if (isDark) accent.nightColor else accent.dayColor
    }

    /**
     * Mandatory contrast pairing: computes relative WCAG luminance of [background]
     * and returns whichever ink (dark slate or crisp white) yields higher contrast.
     */
    fun bestForegroundFor(background: Int): Int {
        val bgLum = relativeLuminance(background)
        val lightContrast = contrastRatio(bgLum, relativeLuminance(LIGHT_INK))
        val darkContrast = contrastRatio(bgLum, relativeLuminance(DARK_INK))
        return if (darkContrast >= lightContrast) DARK_INK else LIGHT_INK
    }

    fun contrastRatio(fg: Int, bg: Int): Double {
        return contrastRatio(relativeLuminance(fg), relativeLuminance(bg))
    }

    private fun contrastRatio(l1: Double, l2: Double): Double {
        val lighter = maxOf(l1, l2)
        val darker = minOf(l1, l2)
        return (lighter + 0.05) / (darker + 0.05)
    }

    private fun relativeLuminance(color: Int): Double {
        val r = linearizeChannel(Color.red(color) / 255.0)
        val g = linearizeChannel(Color.green(color) / 255.0)
        val b = linearizeChannel(Color.blue(color) / 255.0)
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }

    private fun linearizeChannel(c: Double): Double {
        return if (c <= 0.03928) c / 12.92 else ((c + 0.055) / 1.055).pow(2.4)
    }

    fun withAlpha(color: Int, alpha: Int): Int {
        return (color and 0x00FFFFFF) or (alpha.coerceIn(0, 255) shl 24)
    }

    fun blendColors(from: Int, to: Int, ratio: Float): Int {
        val t = ratio.coerceIn(0f, 1f)
        val inv = 1f - t
        val r = (Color.red(from) * inv + Color.red(to) * t).toInt()
        val g = (Color.green(from) * inv + Color.green(to) * t).toInt()
        val b = (Color.blue(from) * inv + Color.blue(to) * t).toInt()
        return Color.rgb(r, g, b)
    }

    fun resolve(context: Context, config: WidgetAppearanceConfig): WidgetResolvedPalette {
        val isDark = resolveIsDark(context, config.themeMode)
        val useDynamic = config.accentColor == WidgetAccentColor.MATERIAL_YOU && isMaterialYouSupported()
        val isImage = config.backgroundType == WidgetBackgroundType.MOSQUE_IMAGE

        // Effective visual contrast mode: Day+Image keeps a calm light sky/slate canvas,
        // Night+Image keeps a calm deep blue-teal night canvas.
        val accentRaw = resolveAccentColor(context, config.accentColor, isDark)
        val onAccent = bestForegroundFor(accentRaw)

        val bgStart: Int
        val bgEnd: Int
        val imageEdgeColor: Int
        val scrimBase: Int
        val borderColor: Int

        if (isDark) {
            val baseDark = if (useDynamic && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                safeSystemColor(context, android.R.color.system_neutral1_900, 0xFF0E1B24.toInt())
            } else {
                0xFF0D2130.toInt()
            }
            val deepDark = if (useDynamic && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                safeSystemColor(context, android.R.color.system_neutral1_1000, 0xFF09131A.toInt())
            } else {
                0xFF0A1924.toInt()
            }
            bgStart = when (config.backgroundType) {
                WidgetBackgroundType.SOLID -> baseDark
                WidgetBackgroundType.GRADIENT -> blendColors(baseDark, accentRaw, 0.22f)
                WidgetBackgroundType.MOSQUE_IMAGE -> baseDark
            }
            bgEnd = when (config.backgroundType) {
                WidgetBackgroundType.SOLID -> baseDark
                WidgetBackgroundType.GRADIENT -> deepDark
                WidgetBackgroundType.MOSQUE_IMAGE -> deepDark
            }
            imageEdgeColor = baseDark
            scrimBase = deepDark
            borderColor = withAlpha(0xFFFFFFFF.toInt(), 36)
        } else {
            val baseLight = if (useDynamic && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                safeSystemColor(context, android.R.color.system_neutral1_50, 0xFFF4F8FA.toInt())
            } else {
                0xFFF3F8F9.toInt()
            }
            val tintLight = blendColors(baseLight, accentRaw, 0.14f)
            bgStart = when (config.backgroundType) {
                WidgetBackgroundType.SOLID -> baseLight
                WidgetBackgroundType.GRADIENT -> blendColors(0xFFFFFFFF.toInt(), tintLight, 0.55f)
                WidgetBackgroundType.MOSQUE_IMAGE -> baseLight
            }
            bgEnd = when (config.backgroundType) {
                WidgetBackgroundType.SOLID -> baseLight
                WidgetBackgroundType.GRADIENT -> tintLight
                WidgetBackgroundType.MOSQUE_IMAGE -> baseLight
            }
            imageEdgeColor = baseLight
            scrimBase = baseLight
            borderColor = withAlpha(0xFF0F2933.toInt(), 26)
        }

        // For day mosque image, keep dark slate text on soft frosted light surface for crisp calm readability
        val primaryText = if (isDark) 0xFFF8FAFC.toInt() else 0xFF0F2933.toInt()
        val secondaryText = if (isDark) 0xFFD1DCE3.toInt() else 0xFF334E58.toInt()
        val mutedText = if (isDark) 0xFF9FB2BF.toInt() else 0xFF56707A.toInt()

        val dividerColor = if (isDark) {
            withAlpha(0xFFFFFFFF.toInt(), 34)
        } else {
            withAlpha(0xFF0F2933.toInt(), 24)
        }

        val accentTextOnSurface = if (isDark) {
            // Ensure light accent label stays legible on dark surface
            if (contrastRatio(accentRaw, bgEnd) >= 4.0) accentRaw else blendColors(accentRaw, LIGHT_INK, 0.35f)
        } else {
            if (contrastRatio(accentRaw, bgEnd) >= 4.0) accentRaw else blendColors(accentRaw, DARK_INK, 0.38f)
        }

        val accentSoftBg = if (isDark) {
            withAlpha(accentRaw, 46)
        } else {
            withAlpha(accentRaw, 30)
        }

        val countdownPillBg = if (isDark) {
            0xF2FFFFFF.toInt()
        } else {
            0xECFFFFFF.toInt()
        }
        val countdownPillText = 0xFF0F2933.toInt()

        val progressTrack = if (isDark) {
            withAlpha(0xFFFFFFFF.toInt(), 58)
        } else {
            withAlpha(0xFF0F2933.toInt(), 34)
        }

        val secondaryBtnBg = if (isDark) {
            withAlpha(if (isImage) 0xFF0B2230.toInt() else 0xFFFFFFFF.toInt(), if (isImage) 185 else 26)
        } else {
            withAlpha(0xFFFFFFFF.toInt(), if (isImage) 212 else 235)
        }
        val secondaryBtnBorder = if (isDark) {
            withAlpha(0xFFFFFFFF.toInt(), 52)
        } else {
            withAlpha(0xFF0F2933.toInt(), 28)
        }
        val secondaryBtnText = if (isDark) 0xFFF1F5F9.toInt() else 0xFF0F2933.toInt()

        val scheduleStripBg = if (isDark) {
            withAlpha(0xFF071620.toInt(), if (isImage) 168 else 64)
        } else {
            withAlpha(0xFFFFFFFF.toInt(), if (isImage) 196 else 110)
        }

        val doneSoftBg = if (isDark) {
            withAlpha(0xFF10B981.toInt(), 58)
        } else {
            withAlpha(0xFF059669.toInt(), 36)
        }
        val doneText = if (isDark) 0xFF6EE7B7.toInt() else 0xFF065F46.toInt()
        val warningText = if (isDark) 0xFFFCA5A5.toInt() else 0xFF991B1B.toInt()
        val headerIconTint = if (isDark) 0xFFE2E8F0.toInt() else 0xFF1E3A44.toInt()

        return WidgetResolvedPalette(
            isDark = isDark,
            usesImageSurface = isImage,
            accentBg = accentRaw,
            onAccentFg = onAccent,
            accentTextOnSurface = accentTextOnSurface,
            accentSoftBg = accentSoftBg,
            bgStart = bgStart,
            bgEnd = bgEnd,
            imageEdgeColor = imageEdgeColor,
            scrimBaseColor = scrimBase,
            borderColor = borderColor,
            dividerColor = dividerColor,
            primaryText = primaryText,
            secondaryText = secondaryText,
            mutedText = mutedText,
            countdownPillBg = countdownPillBg,
            countdownPillText = countdownPillText,
            progressTrack = progressTrack,
            progressFill = accentRaw,
            secondaryBtnBg = secondaryBtnBg,
            secondaryBtnBorder = secondaryBtnBorder,
            secondaryBtnText = secondaryBtnText,
            scheduleStripBg = scheduleStripBg,
            doneSoftBg = doneSoftBg,
            doneText = doneText,
            warningText = warningText,
            headerIconTint = headerIconTint
        )
    }

    private fun safeSystemColor(context: Context, resId: Int, fallback: Int): Int {
        return try {
            context.getColor(resId)
        } catch (_: Exception) {
            fallback
        }
    }
}
