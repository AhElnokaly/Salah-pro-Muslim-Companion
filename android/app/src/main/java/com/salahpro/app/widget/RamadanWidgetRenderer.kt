package com.salahpro.app.widget

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapShader
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.DashPathEffect
import android.graphics.Paint
import android.graphics.Path
import android.graphics.PorterDuff
import android.graphics.PorterDuffXfermode
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import android.text.TextPaint
import com.salahpro.app.plugins.AthanAlarmPlugin
import org.json.JSONObject
import java.util.Calendar
import java.util.TimeZone
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sin

/**
 * Pure Android Canvas renderer for the tactile stitched Ramadan Countdown Widget.
 * Draws directly to a crisp, binder-safe Bitmap:
 * - Solid flat fabric color with auto WCAG luminance contrast
 * - Woven carpet / soft wool noise & weave texture
 * - Double hand-sewn running-stitch embroidery border
 * - Hanging celestial ornaments (crescent, pearl, 4-point star, 8-point star)
 * - Automatic Ramadan / Taraweeh Eve / Last 10 Nights / Night 27 / Eid al-Fitr / Arafah / Eid al-Adha
 * - Live Fajr/Maghrib countdown & fasting progress bar during Ramadan (synced from Hemmaty prefs)
 */
object RamadanWidgetRenderer {

    private data class Season(
        val hijriYear: Int,
        val startYmd: String,
        val days: Int,
        val eidFitrYmd: String,
        val arafahYmd: String,
        val eidAdhaYmd: String
    )

    private val SEASONS = listOf(
        Season(1447, "2026-02-18", 30, "2026-03-20", "2026-05-26", "2026-05-27"),
        Season(1448, "2027-02-08", 29, "2027-03-09", "2027-05-15", "2027-05-16"),
        Season(1449, "2028-01-28", 30, "2028-02-27", "2028-05-04", "2028-05-05"),
        Season(1450, "2029-01-16", 30, "2029-02-15", "2029-04-23", "2029-04-24"),
        Season(1451, "2030-01-05", 30, "2030-02-04", "2030-04-12", "2030-04-13")
    )

    private val ARABIC_DAYS = arrayOf("الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت")
    private val ARABIC_MONTHS = arrayOf(
        "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
        "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
    )

    private data class Palette(
        val bg: Int,
        val isLight: Boolean,
        val fg: Int,
        val muted: Int,
        val gold: Int,
        val stitch: Int,
        val innerLine: Int,
        val trackBg: Int
    )

    data class DisplayModel(
        val kind: String,
        val heroText: String,
        val subText: String,
        val metaText: String,
        val badgeText: String,
        val isPhrase: Boolean,
        val showProgress: Boolean,
        val progressPct: Int,
        val cityLabel: String,
        val hijriYear: Int,
        val isLastTen: Boolean = false,
        val preMaghribSoon: Boolean = false,
        val juzNumber: Int = 0
    )

    private fun computeLuminance(color: Int): Double {
        fun ch(v: Int): Double {
            val s = v / 255.0
            return if (s <= 0.03928) s / 12.92 else Math.pow((s + 0.055) / 1.055, 2.4)
        }
        return 0.2126 * ch(Color.red(color)) + 0.7152 * ch(Color.green(color)) + 0.0722 * ch(Color.blue(color))
    }

    private fun buildPalette(bgHex: String): Palette {
        val bg = try {
            Color.parseColor(RamadanWidgetPrefs.normalizeHex(bgHex))
        } catch (_: Exception) {
            Color.parseColor("#0d4b37")
        }
        val isLight = computeLuminance(bg) >= 0.44
        return if (isLight) {
            Palette(
                bg = bg,
                isLight = true,
                fg = Color.parseColor("#103b2d"),
                muted = Color.argb(184, 16, 59, 45),
                gold = Color.parseColor("#9c7212"),
                stitch = Color.argb(190, 156, 114, 18),
                innerLine = Color.argb(46, 16, 59, 45),
                trackBg = Color.argb(30, 16, 59, 45)
            )
        } else {
            Palette(
                bg = bg,
                isLight = false,
                fg = Color.parseColor("#f7f3e8"),
                muted = Color.argb(196, 247, 243, 232),
                gold = Color.parseColor("#e8c45f"),
                stitch = Color.argb(220, 217, 123, 56),
                innerLine = Color.argb(50, 247, 243, 232),
                trackBg = Color.argb(40, 255, 255, 255)
            )
        }
    }

    private fun parseYmd(ymd: String, offsetDays: Int, tz: TimeZone): Calendar {
        val parts = ymd.split("-").map { it.toInt() }
        return Calendar.getInstance(tz).apply {
            set(parts[0], parts[1] - 1, parts[2], 0, 0, 0)
            set(Calendar.MILLISECOND, 0)
            add(Calendar.DAY_OF_MONTH, offsetDays)
        }
    }

    private fun startOfDay(cal: Calendar): Calendar {
        return (cal.clone() as Calendar).apply {
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }
    }

    private fun diffCalendarDays(target: Calendar, base: Calendar): Int {
        val t = Calendar.getInstance(TimeZone.getTimeZone("UTC")).apply {
            clear()
            set(target.get(Calendar.YEAR), target.get(Calendar.MONTH), target.get(Calendar.DAY_OF_MONTH))
        }.timeInMillis
        val b = Calendar.getInstance(TimeZone.getTimeZone("UTC")).apply {
            clear()
            set(base.get(Calendar.YEAR), base.get(Calendar.MONTH), base.get(Calendar.DAY_OF_MONTH))
        }.timeInMillis
        return ((t - b) / 86_400_000L).toInt()
    }

    private fun parseMinutesFromPrayerStr(raw: String?, fallback: Int): Int {
        if (raw.isNullOrBlank()) return fallback
        val normalized = raw
            .replace('٠', '0').replace('١', '1').replace('٢', '2').replace('٣', '3').replace('٤', '4')
            .replace('٥', '5').replace('٦', '6').replace('٧', '7').replace('٨', '8').replace('٩', '9')
        val m = Regex("(\\d{1,2}):(\\d{2})").find(normalized) ?: return fallback
        var h = m.groupValues[1].toIntOrNull() ?: return fallback
        val minVal = m.groupValues[2].toIntOrNull() ?: return fallback
        val isPm = normalized.contains("م") || normalized.contains("PM", ignoreCase = true)
        val isAm = normalized.contains("ص") || normalized.contains("AM", ignoreCase = true)
        if (isPm && h in 1..11) h += 12
        if (isAm && h == 12) h = 0
        return (h * 60 + minVal).coerceIn(0, 1439)
    }

    private fun pad2(v: Int): String = v.coerceAtLeast(0).toString().padStart(2, '0')

    private val EASTERN_DIGITS = charArrayOf('٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩')

    private fun formatDigits(text: String, useEastern: Boolean): String {
        if (!useEastern) return text
        val sb = StringBuilder(text.length)
        for (ch in text) {
            if (ch in '0'..'9') sb.append(EASTERN_DIGITS[ch - '0']) else sb.append(ch)
        }
        return sb.toString()
    }

    private fun fitTextSize(paint: TextPaint, text: String, maxWidth: Float, minSize: Float) {
        if (text.isEmpty() || maxWidth <= 0f) return
        var sz = paint.textSize
        while (sz > minSize && paint.measureText(text) > maxWidth) {
            sz -= 2f
            paint.textSize = sz
        }
    }

    private fun formatArabicDays(n: Int): Triple<String, String, Boolean> {
        val num = max(0, n)
        if (num == 0) return Triple("اليوم", "بداية رمضان المبارك", true)
        if (num == 1) return Triple("يوم واحد", "على رمضان", true)
        if (num == 2) return Triple("يومان", "على رمضان", true)
        val mod = num % 100
        val unit = when {
            num in 3..10 -> "أيام"
            num in 11..99 -> "يوماً"
            mod in 3..10 -> "أيام"
            mod in 11..99 -> "يوماً"
            else -> "يوم"
        }
        return Triple(num.toString(), "$unit على رمضان", false)
    }

    private fun formatShortDate(cal: Calendar): String {
        val dow = ARABIC_DAYS[(cal.get(Calendar.DAY_OF_WEEK) - 1).coerceIn(0, 6)]
        val day = cal.get(Calendar.DAY_OF_MONTH)
        val month = ARABIC_MONTHS[cal.get(Calendar.MONTH).coerceIn(0, 11)]
        val year = cal.get(Calendar.YEAR)
        return "$dow $day $month $year"
    }

    fun resolveModel(context: Context): DisplayModel {
        val prefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
        val rawCity = prefs.getString("widget_city_name", null)
        val cityLabel = if (!rawCity.isNullOrBlank() && rawCity != "مواقيت الصلاة") rawCity else "القاهرة"

        val jsonStr = prefs.getString("widget_data_json", null)
        val dataObj = try {
            if (!jsonStr.isNullOrBlank()) JSONObject(jsonStr) else JSONObject()
        } catch (_: Exception) {
            JSONObject()
        }

        val tzId = dataObj.optString("timeZone", "").ifBlank { TimeZone.getDefault().id }
        val tz = try { TimeZone.getTimeZone(tzId) } catch (_: Exception) { TimeZone.getDefault() }
        val now = Calendar.getInstance(tz)
        val today0 = startOfDay(now)
        val nowMins = now.get(Calendar.HOUR_OF_DAY) * 60 + now.get(Calendar.MINUTE)

        val wPrefs = RamadanWidgetPrefs.load(context)
        val offset = if (wPrefs.hasCustomOffset) {
            wPrefs.sightingOffset
        } else {
            dataObj.optInt("hijriOffset", 0).coerceIn(-1, 1)
        }

        val fajrMins = parseMinutesFromPrayerStr(dataObj.optString("fajr", ""), 313)     // 05:13
        val maghribMins = parseMinutesFromPrayerStr(dataObj.optString("maghrib", ""), 1058) // 17:38

        for (i in SEASONS.indices) {
            val s = SEASONS[i]
            val nextS = SEASONS.getOrNull(i + 1)
            val start = parseYmd(s.startYmd, offset, tz)
            val eidFitr = parseYmd(s.eidFitrYmd, offset, tz)
            val arafah = parseYmd(s.arafahYmd, offset, tz)
            val eidAdha = parseYmd(s.eidAdhaYmd, offset, tz)

            val dFromStart = diffCalendarDays(today0, start)
            if (dFromStart in 0 until s.days) {
                val dayNum = dFromStart + 1
                val isFastingNow = nowMins in fajrMins until maghribMins
                val diffMins = if (isFastingNow) {
                    maghribMins - nowMins
                } else if (nowMins < fajrMins) {
                    fajrMins - nowMins
                } else {
                    1440 - nowMins + fajrMins
                }
                val h = diffMins / 60
                val m = diffMins % 60
                val isPreMaghribSoon = isFastingNow && diffMins in 1..30
                val juzNum = dayNum.coerceIn(1, 30)
                val label = when {
                    isPreMaghribSoon -> "اقترب المغرب • وقت الدعاء"
                    isFastingNow -> "باقي على الإفطار"
                    else -> "باقي على الفجر"
                }
                val progressPct = if (isFastingNow && maghribMins > fajrMins) {
                    (((nowMins - fajrMins).toFloat() / (maghribMins - fajrMins).toFloat()) * 100f).roundToInt().coerceIn(0, 100)
                } else {
                    ((dayNum.toFloat() / s.days.toFloat()) * 100f).roundToInt().coerceIn(0, 100)
                }

                val isNight27 = dayNum == 27 || (dayNum == 26 && nowMins >= maghribMins)
                val isLastTen = dayNum >= 21 || (dayNum == 20 && nowMins >= maghribMins)
                val isOddNight = (dayNum >= 21 && dayNum % 2 == 1) || (dayNum >= 20 && dayNum % 2 == 0 && nowMins >= maghribMins && dayNum < s.days)
                val badge = when {
                    isPreMaghribSoon -> "اقترب أذان المغرب"
                    isNight27 -> "ليلة 27 • ليلة القدر"
                    isOddNight -> "ليلة وترية مباركة"
                    isLastTen -> "العشر الأواخر"
                    else -> "الجزء $juzNum من 30"
                }

                val metaLine = if (isPreMaghribSoon) {
                    "$label ${pad2(h)}:${pad2(m)}"
                } else {
                    "$label ${pad2(h)}:${pad2(m)} • جزء $juzNum"
                }

                return DisplayModel(
                    kind = "ramadan",
                    heroText = dayNum.toString(),
                    subText = "من رمضان ${s.hijriYear} هـ",
                    metaText = metaLine,
                    badgeText = badge,
                    isPhrase = false,
                    showProgress = true,
                    progressPct = progressPct,
                    cityLabel = cityLabel,
                    hijriYear = s.hijriYear,
                    isLastTen = isLastTen,
                    preMaghribSoon = isPreMaghribSoon,
                    juzNumber = juzNum
                )
            }

            val dFromEidFitr = diffCalendarDays(today0, eidFitr)
            if (dFromEidFitr in 0..2) {
                val nextDays = nextS?.let { diffCalendarDays(parseYmd(it.startYmd, offset, tz), today0) }
                return DisplayModel(
                    kind = "eid_fitr",
                    heroText = "عيد فطر",
                    subText = "مبارك • تقبّل الله منكم",
                    metaText = if (nextS != null && nextDays != null) "رمضان ${nextS.hijriYear} بعد $nextDays يوماً" else formatShortDate(now),
                    badgeText = "شوال ${s.hijriYear} هـ",
                    isPhrase = true,
                    showProgress = false,
                    progressPct = 0,
                    cityLabel = cityLabel,
                    hijriYear = s.hijriYear
                )
            }

            if (diffCalendarDays(today0, arafah) == 0) {
                return DisplayModel(
                    kind = "arafah",
                    heroText = "يوم عرفة",
                    subText = "أعظم أيام الدعاء والصيام",
                    metaText = "صيام يُكفّر سنتين",
                    badgeText = "9 ذو الحجة ${s.hijriYear} هـ",
                    isPhrase = true,
                    showProgress = false,
                    progressPct = 0,
                    cityLabel = cityLabel,
                    hijriYear = s.hijriYear
                )
            }

            val dFromEidAdha = diffCalendarDays(today0, eidAdha)
            if (dFromEidAdha in 0..3) {
                val nextDays = nextS?.let { diffCalendarDays(parseYmd(it.startYmd, offset, tz), today0) }
                return DisplayModel(
                    kind = "eid_adha",
                    heroText = "عيد أضحى",
                    subText = "مبارك • كل عام وأنتم بخير",
                    metaText = if (nextS != null && nextDays != null) "رمضان ${nextS.hijriYear} بعد $nextDays يوماً" else formatShortDate(now),
                    badgeText = "ذو الحجة ${s.hijriYear} هـ",
                    isPhrase = true,
                    showProgress = false,
                    progressPct = 0,
                    cityLabel = cityLabel,
                    hijriYear = s.hijriYear
                )
            }
        }

        // Before upcoming Ramadan
        val upcoming = SEASONS.firstOrNull {
            parseYmd(it.startYmd, offset, tz).timeInMillis > now.timeInMillis
        } ?: SEASONS.last()
        val uStart = parseYmd(upcoming.startYmd, offset, tz)
        val daysLeft = max(1, diffCalendarDays(uStart, today0))
        val isTaraweehEve = daysLeft == 1 && now.get(Calendar.HOUR_OF_DAY) >= 16

        if (wPrefs.mode == RamadanWidgetPrefs.MODE_EVENTS && !isTaraweehEve) {
            val hijriStr = dataObj.optString("hijriDate", "")
            val hijriDay = WidgetRenderHelper.extractHijriDay(hijriStr) ?: 0
            val dow = now.get(Calendar.DAY_OF_WEEK)
            val isMuharram = hijriStr.contains("محرم")
            val isRamadanSoon = daysLeft <= 7

            val nextEventModel = when {
                isRamadanSoon -> null
                isMuharram && hijriDay == 9 -> DisplayModel(
                    kind = "fast_sunnah",
                    heroText = "تاسوعاء",
                    subText = "اليوم • صيام مستحب",
                    metaText = "رمضان بعد $daysLeft يوماً • الفجر ${dataObj.optString("fajr", "").ifBlank { "5:13 ص" }}",
                    badgeText = "9 محرم • صيام السنة",
                    isPhrase = true,
                    showProgress = false,
                    progressPct = 0,
                    cityLabel = cityLabel,
                    hijriYear = upcoming.hijriYear
                )
                isMuharram && hijriDay == 10 -> DisplayModel(
                    kind = "fast_sunnah",
                    heroText = "عاشوراء",
                    subText = "اليوم • صيام يُكفّر سنة",
                    metaText = "رمضان بعد $daysLeft يوماً • الفجر ${dataObj.optString("fajr", "").ifBlank { "5:13 ص" }}",
                    badgeText = "10 محرم • صيام عاشوراء",
                    isPhrase = true,
                    showProgress = false,
                    progressPct = 0,
                    cityLabel = cityLabel,
                    hijriYear = upcoming.hijriYear
                )
                hijriDay in 13..15 -> DisplayModel(
                    kind = "white_days",
                    heroText = "الأيام البيض",
                    subText = "اليوم $hijriDay • صيام مستحب",
                    metaText = "رمضان بعد $daysLeft يوماً",
                    badgeText = "المناسبات القادمة · $cityLabel",
                    isPhrase = true,
                    showProgress = false,
                    progressPct = 0,
                    cityLabel = cityLabel,
                    hijriYear = upcoming.hijriYear
                )
                dow == Calendar.MONDAY || dow == Calendar.THURSDAY -> {
                    val dayName = if (dow == Calendar.MONDAY) "الإثنين" else "الخميس"
                    DisplayModel(
                        kind = "fast_sunnah",
                        heroText = "صيام $dayName",
                        subText = "اليوم • سُنّة نبوية",
                        metaText = "رمضان بعد $daysLeft يوماً • المغرب ${dataObj.optString("maghrib", "").ifBlank { "5:38 م" }}",
                        badgeText = "المناسبات القادمة · $cityLabel",
                        isPhrase = true,
                        showProgress = false,
                        progressPct = 0,
                        cityLabel = cityLabel,
                        hijriYear = upcoming.hijriYear
                    )
                }
                dow == Calendar.FRIDAY -> DisplayModel(
                    kind = "friday",
                    heroText = "الجمعة",
                    subText = "سورة الكهف وساعة الإجابة",
                    metaText = "رمضان بعد $daysLeft يوماً",
                    badgeText = "المناسبات القادمة · $cityLabel",
                    isPhrase = true,
                    showProgress = false,
                    progressPct = 0,
                    cityLabel = cityLabel,
                    hijriYear = upcoming.hijriYear
                )
                else -> {
                    val daysToMon = (Calendar.MONDAY - dow + 7) % 7
                    val daysToThu = (Calendar.THURSDAY - dow + 7) % 7
                    val daysToFri = (Calendar.FRIDAY - dow + 7) % 7
                    val (nextFastLabel, nextFastDays) = if (daysToMon <= daysToThu) {
                        "صيام الإثنين" to daysToMon
                    } else {
                        "صيام الخميس" to daysToThu
                    }
                    val whiteDayDelta = if (hijriDay in 1..12) 13 - hijriDay else 999
                    val maghribRawStr = dataObj.optString("maghrib", "").ifBlank { "17:38" }
                    val maghribMins = WidgetRenderHelper.parseTimeStringToMinutes(maghribRawStr) ?: (18 * 60)
                    val nowMins = now.get(Calendar.HOUR_OF_DAY) * 60 + now.get(Calendar.MINUTE)
                    val isAfterMaghrib = nowMins >= maghribMins
                    val (eventTitle, eventSub, badge) = when {
                        whiteDayDelta in 1..2 -> Triple(
                            "الأيام البيض",
                            when {
                                whiteDayDelta == 1 && isAfterMaghrib -> "غداً صيام • جهّز نيتك"
                                whiteDayDelta == 1 -> "غداً • صيام مستحب"
                                else -> "بعد يومين • صيام مستحب"
                            },
                            "المناسبة القادمة · صيام"
                        )
                        nextFastDays == 1 -> Triple(
                            nextFastLabel,
                            if (isAfterMaghrib) "غداً صيام • جهّز نيتك" else "غداً • سُنّة نبوية",
                            "المناسبة القادمة · صيام"
                        )
                        daysToFri == 1 -> Triple(
                            "يوم الجمعة",
                            "غداً • سورة الكهف",
                            "المناسبة القادمة"
                        )
                        else -> Triple(
                            nextFastLabel,
                            "بعد ${if (nextFastDays == 2) "يومين" else "$nextFastDays أيام"}",
                            "المناسبة القادمة · صيام"
                        )
                    }
                    DisplayModel(
                        kind = "next_event",
                        heroText = eventTitle,
                        subText = eventSub,
                        metaText = "رمضان ${upcoming.hijriYear} بعد $daysLeft يوماً",
                        badgeText = "$badge · $cityLabel",
                        isPhrase = true,
                        showProgress = false,
                        progressPct = 0,
                        cityLabel = cityLabel,
                        hijriYear = upcoming.hijriYear
                    )
                }
            }
            if (nextEventModel != null) return nextEventModel
        }

        val (hero, sub, isPhrase) = formatArabicDays(daysLeft)
        val fajrPreview = dataObj.optString("fajr", "").ifBlank { "5:13 ص" }
        val maghribPreview = dataObj.optString("maghrib", "").ifBlank { "5:38 م" }
        val beforeMeta = if (isTaraweehEve) {
            "رمضان ${upcoming.hijriYear} هـ • الفجر $fajrPreview"
        } else {
            "${formatShortDate(uStart)} • الفجر $fajrPreview · المغرب $maghribPreview"
        }

        return DisplayModel(
            kind = "before",
            heroText = hero,
            subText = if (isTaraweehEve) "أول تراويح الليلة" else sub,
            metaText = beforeMeta,
            badgeText = "${upcoming.hijriYear} هـ · $cityLabel",
            isPhrase = isPhrase,
            showProgress = false,
            progressPct = 0,
            cityLabel = cityLabel,
            hijriYear = upcoming.hijriYear
        )
    }

    private fun resolveSeasonalBgHex(model: DisplayModel, fallbackHex: String): String {
        return when {
            model.kind == "eid_fitr" || model.kind == "eid_adha" -> "#faf4e6"
            model.kind == "ramadan" && model.isLastTen -> "#2d1b4e"
            model.kind == "ramadan" -> "#0d4b37"
            model.kind == "arafah" -> "#5a3210"
            model.kind == "white_days" -> "#0e1f2a"
            model.kind == "friday" -> "#0c3b3e"
            else -> fallbackHex
        }
    }

    fun renderBitmap(
        context: Context,
        isWide: Boolean,
        minWidthDp: Int,
        minHeightDp: Int,
        preResolvedModel: DisplayModel? = null
    ): Bitmap {
        val prefs = RamadanWidgetPrefs.load(context)
        val model = preResolvedModel ?: resolveModel(context)
        val effectiveHex = if (prefs.autoSeasonalColor) {
            resolveSeasonalBgHex(model, prefs.bgHex)
        } else {
            prefs.bgHex
        }
        val pal = buildPalette(effectiveHex)
        val east = prefs.useEasternDigits

        // Binder-safe crisp dimensions (well under 1MB TransactionTooLargeException limit)
        val w = if (isWide) 680 else 440
        val h = if (isWide) 320 else 440
        val isCompact = !isWide && (minWidthDp in 1..132 || minHeightDp in 1..132)

        val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)
        val scale = min(w, h).toFloat()
        val radius = scale * 0.14f

        // 1) Clipped Flat Solid Fabric Surface
        val cardRect = RectF(0f, 0f, w.toFloat(), h.toFloat())
        val clipPath = Path().apply { addRoundRect(cardRect, radius, radius, Path.Direction.CW) }
        canvas.save()
        canvas.clipPath(clipPath)
        canvas.drawColor(pal.bg)

        // 2) Tactile Fabric Weave & Procedural Noise Texture
        drawFabricTexture(canvas, w, h, prefs.texture, pal.isLight)

        // Subtle pressed-patch inner bevel (top faint sheen, bottom faint depth)
        val rimPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = 6f
            color = if (pal.isLight) Color.argb(120, 255, 255, 255) else Color.argb(40, 255, 255, 255)
        }
        canvas.drawRoundRect(RectF(3f, 3f, w - 3f, h - 3f), radius, radius, rimPaint)
        canvas.restore()

        // 3) Double Hand-Sewn Running-Stitch Embroidery Border
        if (prefs.showBraid) {
            val padOuter = scale * 0.036f
            val stitchPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = max(4.2f, scale * 0.012f)
                strokeCap = Paint.Cap.ROUND
                color = pal.stitch
                pathEffect = DashPathEffect(floatArrayOf(scale * 0.044f, scale * 0.026f), 0f)
            }
            canvas.drawRoundRect(
                RectF(padOuter, padOuter, w - padOuter, h - padOuter),
                radius - padOuter * 0.7f,
                radius - padOuter * 0.7f,
                stitchPaint
            )

            val padInner = padOuter + scale * 0.022f
            val innerPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = 1.6f
                color = pal.innerLine
            }
            canvas.drawRoundRect(
                RectF(padInner, padInner, w - padInner, h - padInner),
                radius - padInner * 0.7f,
                radius - padInner * 0.7f,
                innerPaint
            )
        }

        // 4) Top Hanging Celestial Ornaments (Crescent + Pearl + 4-pt Star + Golden Lantern)
        drawHangingOrnaments(canvas, w.toFloat(), scale, pal.fg, pal.gold, isWide)

        // 5) Crisp Arabic Typography (auto-fitted to stitched inner safe bounds)
        val boldType = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
        val normalType = Typeface.create(Typeface.DEFAULT, Typeface.NORMAL)

        val heroText = formatDigits(model.heroText, east)
        val subText = formatDigits(model.subText, east)
        val metaText = formatDigits(model.metaText, east)
        val safeW = w - scale * 0.22f

        val heroPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = if (model.isPhrase) pal.gold else pal.fg
            typeface = boldType
            textAlign = Paint.Align.CENTER
            textSize = when {
                model.isPhrase && isWide -> h * 0.215f
                model.isPhrase -> scale * 0.145f
                isWide -> h * 0.36f
                isCompact -> scale * 0.30f
                else -> scale * 0.33f
            }
            setShadowLayer(4f, 0f, 3f, if (pal.isLight) Color.argb(90, 255, 255, 255) else Color.argb(90, 0, 0, 0))
        }
        fitTextSize(heroPaint, heroText, safeW, scale * 0.085f)

        val subPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = pal.fg
            typeface = boldType
            textAlign = Paint.Align.CENTER
            textSize = if (isWide) h * 0.112f else scale * 0.086f
        }
        fitTextSize(subPaint, subText, safeW, scale * 0.05f)

        val metaPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
            color = pal.gold
            typeface = boldType
            textAlign = Paint.Align.CENTER
            textSize = if (isWide) h * 0.070f else scale * 0.048f
        }

        if (isWide) {
            // Balanced Wide Rectangle Layout (4×2) — centered upward so bottom breathes
            val heroY = if (model.showProgress) h * 0.42f else h * 0.435f
            canvas.drawText(heroText, w * 0.5f, heroY, heroPaint)
            if (model.showProgress) {
                canvas.drawText(subText, w * 0.5f, h * 0.60f, subPaint)
                drawProgressBar(canvas, w * 0.22f, h * 0.685f, w * 0.56f, 10f, model.progressPct, pal)
                fitTextSize(metaPaint, metaText, safeW, h * 0.048f)
                canvas.drawText(metaText, w * 0.5f, h * 0.835f, metaPaint)
            } else {
                canvas.drawText(subText, w * 0.5f, h * 0.635f, subPaint)
                val wideMeta = "$metaText · ${model.cityLabel}"
                fitTextSize(metaPaint, wideMeta, safeW, h * 0.048f)
                canvas.drawText(wideMeta, w * 0.5f, h * 0.80f, metaPaint)
            }
        } else {
            // Signature Square Stitched Patch Layout (2×2 / 3×3) — balanced top-to-bottom rhythm
            val heroY = if (model.showProgress) h * 0.43f else h * 0.45f
            canvas.drawText(heroText, w * 0.5f, heroY, heroPaint)

            val subY = if (model.showProgress) h * 0.595f else h * 0.63f
            canvas.drawText(subText, w * 0.5f, subY, subPaint)

            if (model.showProgress) {
                drawProgressBar(canvas, w * 0.18f, h * 0.675f, w * 0.64f, 9f, model.progressPct, pal)
                fitTextSize(metaPaint, metaText, safeW, scale * 0.036f)
                canvas.drawText(metaText, w * 0.5f, h * 0.815f, metaPaint)
            } else if (!isCompact) {
                val hintPaint = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
                    color = pal.muted
                    typeface = normalType
                    textAlign = Paint.Align.CENTER
                    textSize = scale * 0.042f
                }
                fitTextSize(hintPaint, metaText, safeW, scale * 0.032f)
                canvas.drawText(metaText, w * 0.5f, h * 0.785f, hintPaint)
            }
        }

        // Tiny subtle color-dot indicator at bottom-left corner so user sees fabric tap spot
        val dotPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = pal.gold
            alpha = 190
        }
        canvas.drawCircle(scale * 0.095f, h - scale * 0.095f, scale * 0.015f, dotPaint)

        return bmp
    }

    private fun drawProgressBar(
        canvas: Canvas,
        x: Float,
        y: Float,
        width: Float,
        height: Float,
        pct: Int,
        pal: Palette
    ) {
        val r = height / 2f
        val trackPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = pal.trackBg }
        canvas.drawRoundRect(RectF(x, y, x + width, y + height), r, r, trackPaint)

        val fillW = width * (pct.coerceIn(0, 100) / 100f)
        if (fillW > 2f) {
            val fillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = pal.gold }
            // RTL fill from right edge
            canvas.drawRoundRect(RectF(x + width - fillW, y, x + width, y + height), r, r, fillPaint)
        }
    }

    private fun drawFabricTexture(canvas: Canvas, w: Int, h: Int, texture: String, isLight: Boolean) {
        if (texture == RamadanWidgetPrefs.TEX_PLAIN) return

        // Noise tile shader
        val ts = 64
        val noiseBmp = Bitmap.createBitmap(ts, ts, Bitmap.Config.ARGB_8888)
        var seed = 48271L
        fun nextRand(): Int {
            seed = (seed * 16807L) % 2147483647L
            return (seed and 0xFF).toInt()
        }
        val pixels = IntArray(ts * ts)
        val alpha = if (isLight) 12 else 20
        for (i in pixels.indices) {
            val v = nextRand()
            pixels[i] = Color.argb(alpha, v, v, v)
        }
        noiseBmp.setPixels(pixels, 0, ts, 0, 0, ts, ts)
        val noisePaint = Paint().apply {
            shader = BitmapShader(noiseBmp, Shader.TileMode.REPEAT, Shader.TileMode.REPEAT)
        }
        canvas.drawRect(0f, 0f, w.toFloat(), h.toFloat(), noisePaint)
        noiseBmp.recycle()

        // Woven warp/weft or soft diagonal wool lines
        val lightLine = Paint().apply {
            color = Color.argb(if (isLight) 18 else 14, 255, 255, 255)
            strokeWidth = if (texture == RamadanWidgetPrefs.TEX_CARPET) 2f else 1.2f
        }
        val darkLine = Paint().apply {
            color = Color.argb(if (isLight) 10 else 18, 0, 0, 0)
            strokeWidth = if (texture == RamadanWidgetPrefs.TEX_CARPET) 2f else 1.2f
        }

        if (texture == RamadanWidgetPrefs.TEX_CARPET) {
            var y = 0f
            while (y < h) {
                canvas.drawLine(0f, y, w.toFloat(), y, lightLine)
                y += 7f
            }
            var x = 0f
            while (x < w) {
                canvas.drawLine(x, 0f, x, h.toFloat(), darkLine)
                x += 9f
            }
        } else {
            var x = -h.toFloat()
            while (x < w + h) {
                canvas.drawLine(x, 0f, x + h, h.toFloat(), lightLine)
                canvas.drawLine(x + 3f, h.toFloat(), x + h + 3f, 0f, darkLine)
                x += 8f
            }
        }
    }

    private fun drawHangingOrnaments(
        canvas: Canvas,
        w: Float,
        scale: Float,
        color: Int,
        goldColor: Int,
        isWide: Boolean
    ) {
        val topAnchor = scale * 0.036f
        val threadLenFactor = if (isWide) 0.86f else 1.02f

        val threadPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            this.color = color
            alpha = 175
            strokeWidth = max(1.8f, scale * 0.0048f)
        }
        val fillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            this.color = color
            style = Paint.Style.FILL
        }

        // Far right: Hanging Crescent (clean offscreen carve)
        val cx = w * 0.80f
        val cEndY = topAnchor + scale * 0.145f * threadLenFactor
        canvas.drawLine(cx, topAnchor, cx, cEndY - scale * 0.01f, threadPaint)
        val cSize = scale * 0.056f
        val tmpSize = (cSize * 3.2f).toInt().coerceAtLeast(32)
        val cBmp = Bitmap.createBitmap(tmpSize, tmpSize, Bitmap.Config.ARGB_8888)
        val cc = Canvas(cBmp)
        val o = tmpSize / 2f
        cc.drawCircle(o, o, cSize, fillPaint)
        val cutPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            xfermode = PorterDuffXfermode(PorterDuff.Mode.CLEAR)
        }
        cc.drawCircle(o - cSize * 0.34f, o - cSize * 0.24f, cSize * 0.84f, cutPaint)
        canvas.drawBitmap(cBmp, cx - o, cEndY - o, null)
        cBmp.recycle()

        // Mid-right: Hanging Pearl
        val px = w * 0.56f
        val pEndY = topAnchor + scale * 0.12f * threadLenFactor
        canvas.drawLine(px, topAnchor, px, pEndY, threadPaint)
        canvas.drawCircle(px, pEndY + scale * 0.012f, scale * 0.012f, fillPaint)

        // Mid-left: Small 4-Point Star
        val sx = w * 0.37f
        val sEndY = topAnchor + scale * 0.085f * threadLenFactor
        canvas.drawLine(sx, topAnchor, sx, sEndY, threadPaint)
        drawStar(canvas, sx, sEndY + scale * 0.008f, 4, scale * 0.022f, scale * 0.008f, fillPaint)

        // Far left: Hanging Golden Ramadan Lantern
        val lx = w * 0.19f
        val lCordEnd = topAnchor + scale * 0.095f * threadLenFactor
        drawHangingLantern(canvas, lx, topAnchor, lCordEnd, scale * 0.030f, goldColor)
    }

    private fun drawHangingLantern(
        canvas: Canvas,
        cx: Float,
        topY: Float,
        ringY: Float,
        unit: Float,
        color: Int
    ) {
        val strokeP = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            this.color = color
            style = Paint.Style.STROKE
            strokeWidth = max(1.8f, unit * 0.16f)
            alpha = 225
        }
        val fillP = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            this.color = color
            style = Paint.Style.FILL
            alpha = 235
        }
        val glassP = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            this.color = color
            style = Paint.Style.FILL
            alpha = 52
        }

        // Cord & ring
        canvas.drawLine(cx, topY, cx, ringY, strokeP)
        canvas.drawCircle(cx, ringY + unit * 0.25f, unit * 0.25f, strokeP)

        val domeTop = ringY + unit * 0.45f
        val domeBase = domeTop + unit * 0.72f
        val capPath = Path().apply {
            moveTo(cx, domeTop)
            lineTo(cx - unit * 0.85f, domeBase)
            lineTo(cx + unit * 0.85f, domeBase)
            close()
        }
        canvas.drawPath(capPath, fillP)
        canvas.drawRect(cx - unit * 1.0f, domeBase, cx + unit * 1.0f, domeBase + unit * 0.22f, fillP)

        // Lantern glass body
        val bodyTop = domeBase + unit * 0.22f
        val bodyBot = bodyTop + unit * 1.9f
        val bodyPath = Path().apply {
            moveTo(cx - unit * 0.82f, bodyTop)
            lineTo(cx + unit * 0.82f, bodyTop)
            lineTo(cx + unit * 0.56f, bodyBot)
            lineTo(cx - unit * 0.56f, bodyBot)
            close()
        }
        canvas.drawPath(bodyPath, glassP)
        canvas.drawPath(bodyPath, strokeP)
        canvas.drawLine(cx, bodyTop, cx, bodyBot, strokeP)
        canvas.drawCircle(cx, (bodyTop + bodyBot) * 0.5f, unit * 0.28f, fillP)

        // Lantern base & finial drop
        val baseBot = bodyBot + unit * 0.58f
        val basePath = Path().apply {
            moveTo(cx - unit * 0.70f, bodyBot)
            lineTo(cx + unit * 0.70f, bodyBot)
            lineTo(cx + unit * 0.36f, baseBot)
            lineTo(cx - unit * 0.36f, baseBot)
            close()
        }
        canvas.drawPath(basePath, fillP)
        canvas.drawLine(cx, baseBot, cx, baseBot + unit * 0.46f, strokeP)
        canvas.drawCircle(cx, baseBot + unit * 0.62f, unit * 0.18f, fillP)
    }

    private fun drawStar(
        canvas: Canvas,
        cx: Float,
        cy: Float,
        points: Int,
        outerR: Float,
        innerR: Float,
        paint: Paint
    ) {
        val path = Path()
        val step = PI / points
        for (i in 0 until points * 2) {
            val r = if (i % 2 == 0) outerR else innerR
            val angle = i * step - PI / 2.0
            val x = cx + (r * cos(angle)).toFloat()
            val y = cy + (r * sin(angle)).toFloat()
            if (i == 0) path.moveTo(x, y) else path.lineTo(x, y)
        }
        path.close()
        canvas.drawPath(path, paint)
    }
}
