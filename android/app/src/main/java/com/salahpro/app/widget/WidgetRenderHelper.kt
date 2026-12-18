package com.salahpro.app.widget

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.SystemClock
import android.view.View
import android.widget.RemoteViews
import com.salahpro.app.MainActivity
import com.salahpro.app.R
import com.salahpro.app.plugins.AthanAlarmPlugin
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import java.util.TimeZone

object WidgetRenderHelper {

    val CURATED_ADHKAR = listOf(
        "«سُبْحَانَ اللَّهِ وَبِحَمْدِهِ ، سُبْحَانَ اللَّهِ الْعَظِيمِ»",
        "«أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ» [الرعد: ٢٨]",
        "«لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ»",
        "«اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ ﷺ»",
        "«أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ»",
        "«فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ» [البقرة: ١٥٢]",
        "«لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ»",
        "«رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذْابَ النَّارِ»"
    )

    private const val PREF_PRAYED_LOGS = "widget_prayed_logs_json"
    private const val PREF_PENDING_SYNC = "widget_pending_sync_logs_json"

    data class WidgetSnapshot(
        val hijriDate: String,
        val moonPhase: String,
        val cityName: String,
        val nextPrayerTitle: String,
        val nextPrayerShortTitle: String,
        val nextPrayerTime: String,
        val remainingText: String,
        val remainingMinutes: Int,
        val remainingMs: Long,
        val progressPercent: Int,
        val activePrayer: String,
        val currentObligatoryPrayer: String,
        val currentObligatoryArabic: String,
        val isCurrentPrayed: Boolean,
        val prayedTodayMap: Map<String, Boolean>,
        val fajr: String,
        val sunrise: String,
        val dhuhr: String,
        val asr: String,
        val maghrib: String,
        val isha: String,
        val isJumuah: Boolean,
        val dhikrText: String,
        val tasbeehCount: Int,
        val backdropResId: Int,
        val bgResId: Int,
        val widgetTheme: String,
        val clockStyle: String,
        val showMoonPhase: Boolean,
        val prayerDisplay: String,
        val showDate: Boolean,
        val showDhikr: Boolean,
        val showSubhaBtn: Boolean,
        val showKhushuBtn: Boolean,
        val showMarkPrayedBtn: Boolean,
        val showLiveChronometer: Boolean,
        val showProgressBar: Boolean,
        val cardSize: String,
        val widgetTimeZone: String
    )

    fun pendingIntentFlags(): Int {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        } else {
            PendingIntent.FLAG_UPDATE_CURRENT
        }
    }

    fun launchAppPendingIntent(context: Context, requestCode: Int = 0): PendingIntent {
        val intent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        return PendingIntent.getActivity(context, requestCode, intent, pendingIntentFlags())
    }

    fun toArabicDigits(number: Any): String {
        val str = number.toString()
        val arabicDigits = charArrayOf('٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩')
        val sb = StringBuilder()
        for (ch in str) {
            if (ch in '0'..'9') {
                sb.append(arabicDigits[ch - '0'])
            } else {
                sb.append(ch)
            }
        }
        return sb.toString()
    }

    private fun toWesternDigits(str: String): String {
        val sb = StringBuilder(str.length)
        for (ch in str) {
            when (ch) {
                in '٠'..'٩' -> sb.append(('0' + (ch - '٠')))
                in '۰'..'۹' -> sb.append(('0' + (ch - '۰')))
                else -> sb.append(ch)
            }
        }
        return sb.toString()
    }

    fun parseTimeStringToMinutes(rawTime: String): Int? {
        if (rawTime.isBlank()) return null
        val normalized = toWesternDigits(rawTime.trim())
        val isPM = normalized.contains("م") || normalized.contains("PM", ignoreCase = true)
        val isAM = normalized.contains("ص") || normalized.contains("AM", ignoreCase = true)
        val match = Regex("""(\d{1,2}):(\d{2})""").find(normalized) ?: return null
        var hour = match.groupValues[1].toIntOrNull() ?: return null
        val minute = match.groupValues[2].toIntOrNull() ?: return null
        if (minute !in 0..59) return null

        if (isPM && hour < 12) hour += 12
        if (isAM && hour == 12) hour = 0
        if (hour !in 0..23) return null
        return hour * 60 + minute
    }

    fun todayDateKey(timeZoneId: String = ""): String {
        val tz = if (timeZoneId.isNotBlank()) TimeZone.getTimeZone(timeZoneId) else TimeZone.getDefault()
        val sdf = SimpleDateFormat("yyyy-MM-dd", Locale.US)
        sdf.timeZone = tz
        return sdf.format(Date())
    }

    fun canonicalPrayerKey(key: String): String {
        return when (key.lowercase()) {
            "fajr" -> "Fajr"
            "sunrise", "shurooq" -> "Sunrise"
            "dhuhr", "jumuah" -> "Dhuhr"
            "asr" -> "Asr"
            "maghrib" -> "Maghrib"
            "isha" -> "Isha"
            else -> "Dhuhr"
        }
    }

    fun prayerArabicLabel(key: String, isFriday: Boolean): String {
        return when (key.lowercase()) {
            "fajr" -> "الفجر"
            "sunrise" -> "الشروق"
            "dhuhr" -> if (isFriday) "الجمعة" else "الظهر"
            "asr" -> "العصر"
            "maghrib" -> "المغرب"
            "isha" -> "العشاء"
            else -> "الظهر"
        }
    }

    fun getPrayedTodayMap(context: Context, dateKey: String): Map<String, Boolean> {
        val prefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
        val raw = prefs.getString(PREF_PRAYED_LOGS, null) ?: return emptyMap()
        return try {
            val root = JSONObject(raw)
            val dayObj = root.optJSONObject(dateKey) ?: return emptyMap()
            val map = mutableMapOf<String, Boolean>()
            val keys = dayObj.keys()
            while (keys.hasNext()) {
                val k = keys.next()
                map[canonicalPrayerKey(k)] = dayObj.optBoolean(k, false)
            }
            map
        } catch (_: Exception) {
            emptyMap()
        }
    }

    fun applyAppPrayedToday(context: Context, dateKey: String, dayObj: JSONObject) {
        val prefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
        val root = try {
            val raw = prefs.getString(PREF_PRAYED_LOGS, null)
            if (!raw.isNullOrBlank()) JSONObject(raw) else JSONObject()
        } catch (_: Exception) {
            JSONObject()
        }
        val cleanDay = JSONObject()
        val keys = dayObj.keys()
        while (keys.hasNext()) {
            val k = keys.next()
            cleanDay.put(canonicalPrayerKey(k), dayObj.optBoolean(k, false))
        }
        root.put(dateKey, cleanDay)
        pruneOldDates(root, dateKey)
        prefs.edit().putString(PREF_PRAYED_LOGS, root.toString()).apply()
    }

    fun toggleCurrentPrayerPrayed(context: Context): Boolean {
        val snapshot = loadSnapshot(context)
        val dateKey = todayDateKey(snapshot.widgetTimeZone)
        val pKey = canonicalPrayerKey(snapshot.currentObligatoryPrayer)
        val prefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)

        val root = try {
            val raw = prefs.getString(PREF_PRAYED_LOGS, null)
            if (!raw.isNullOrBlank()) JSONObject(raw) else JSONObject()
        } catch (_: Exception) {
            JSONObject()
        }
        val dayObj = root.optJSONObject(dateKey) ?: JSONObject()
        val newValue = !dayObj.optBoolean(pKey, false)
        dayObj.put(pKey, newValue)
        root.put(dateKey, dayObj)
        pruneOldDates(root, dateKey)

        // Queue sync event for in-app prayerLogs reconciliation
        val pendingArr = try {
            val rawPending = prefs.getString(PREF_PENDING_SYNC, null)
            if (!rawPending.isNullOrBlank()) JSONArray(rawPending) else JSONArray()
        } catch (_: Exception) {
            JSONArray()
        }
        pendingArr.put(JSONObject().apply {
            put("dateKey", dateKey)
            put("prayerKey", pKey)
            put("status", if (newValue) "A" else "not_yet")
            put("timestamp", System.currentTimeMillis())
        })

        prefs.edit()
            .putString(PREF_PRAYED_LOGS, root.toString())
            .putString(PREF_PENDING_SYNC, pendingArr.toString())
            .apply()

        return newValue
    }

    fun consumePendingSyncLogs(context: Context): JSONArray {
        val prefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
        val rawPending = prefs.getString(PREF_PENDING_SYNC, null)
        val arr = try {
            if (!rawPending.isNullOrBlank()) JSONArray(rawPending) else JSONArray()
        } catch (_: Exception) {
            JSONArray()
        }
        if (arr.length() > 0) {
            prefs.edit().remove(PREF_PENDING_SYNC).apply()
        }
        return arr
    }

    private fun pruneOldDates(root: JSONObject, keepDateKey: String) {
        val keysToKeep = mutableListOf<String>()
        val iter = root.keys()
        while (iter.hasNext()) {
            keysToKeep.add(iter.next())
        }
        if (keysToKeep.size > 7) {
            keysToKeep.sorted().dropLast(6).forEach { k ->
                if (k != keepDateKey) root.remove(k)
            }
        }
    }

    fun bindChronometer(
        views: RemoteViews,
        chronometerId: Int,
        remainingTextId: Int,
        snapshot: WidgetSnapshot,
        prefixOnlyText: Boolean = false
    ) {
        val useChronometer = snapshot.showLiveChronometer && snapshot.remainingMinutes in 1..90
        if (useChronometer) {
            val base = SystemClock.elapsedRealtime() + snapshot.remainingMs
            views.setViewVisibility(chronometerId, View.VISIBLE)
            views.setChronometerCountDown(chronometerId, true)
            views.setChronometer(chronometerId, base, null, true)
            views.setTextViewText(
                remainingTextId,
                if (prefixOnlyText) "⏳ متبقي:" else "⏳ متبقي للنداء:"
            )
        } else {
            views.setViewVisibility(chronometerId, View.GONE)
            views.setTextViewText(remainingTextId, snapshot.remainingText)
        }
    }

    fun bindFourStageProgress(
        views: RemoteViews,
        progressPercent: Int,
        pbIds: IntArray,
        dotIds: IntArray
    ) {
        val clamped = progressPercent.coerceIn(0, 100)
        val passedDrawables = intArrayOf(
            R.drawable.widget_dot_passed_q1,
            R.drawable.widget_dot_passed_q2,
            R.drawable.widget_dot_passed_q3,
            R.drawable.widget_dot_passed_q4
        )
        val activeDrawables = intArrayOf(
            R.drawable.widget_dot_active_q1,
            R.drawable.widget_dot_active_q2,
            R.drawable.widget_dot_active_q3,
            R.drawable.widget_dot_active_q4
        )

        for (i in 0 until 4) {
            val start = i * 25
            val end = (i + 1) * 25
            val localPct = (((clamped - start) * 100f) / 25f).toInt().coerceIn(0, 100)
            views.setProgressBar(pbIds[i], 100, localPct, false)

            val isPassed = clamped >= end
            val isActive = (clamped in start until end) || (i == 3 && clamped >= 100)
            val dotRes = when {
                isPassed -> passedDrawables[i]
                isActive -> activeDrawables[i]
                else -> R.drawable.widget_dot_pending
            }
            views.setImageViewResource(dotIds[i], dotRes)
        }
    }

    fun loadSnapshot(context: Context): WidgetSnapshot {
        val prefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
        val widgetDataJson = prefs.getString("widget_data_json", null)
        val savedCityName = prefs.getString("widget_city_name", "") ?: ""
        val tasbeehCount = prefs.getInt("widget_tasbeeh_count", 0)
        val dhikrIndex = prefs.getInt("widget_dhikr_index", -1)

        var hijriDate = "الجمعة • ١٢ ربيع الآخر ١٤٤٨"
        var moonPhase = "🌓 التربيع الأول"
        var nextPrayerTitle = "الصلاة القادمة: صلاة الظهر"
        var nextPrayerShortTitle = "صلاة الظهر"
        var nextPrayerTime = "12:54 م"
        var remainingText = "⏳ متبقي: ٤٣ دقيقة"
        var remainingMinutes = 43
        var progressPercent = 80
        var activePrayer = "dhuhr"
        var fajr = "05:18 ص"
        var sunrise = "06:40 ص"
        var dhuhr = "12:54 م"
        var asr = "04:23 م"
        var maghrib = "07:02 م"
        var isha = "08:21 م"
        var isJumuah = false
        var dhikrText = CURATED_ADHKAR[0]
        var timePeriod = ""
        var widgetTimeZone = ""

        var widgetTheme = "auto"
        var clockStyle = "none"
        var showMoonPhase = true
        var prayerDisplay = "all_prayers"
        var showDate = true
        var showDhikr = false
        var showSubhaBtn = false
        var showKhushuBtn = false
        var showMarkPrayedBtn = true
        var showLiveChronometer = true
        var showProgressBar = true
        var cardSize = "medium"

        if (widgetDataJson != null) {
            try {
                val json = JSONObject(widgetDataJson)
                hijriDate = json.optString("hijriDate", hijriDate)
                moonPhase = json.optString("moonPhase", moonPhase)
                nextPrayerTitle = json.optString("nextPrayerTitle", nextPrayerTitle)
                nextPrayerTime = json.optString("nextPrayerTime", nextPrayerTime)
                remainingText = json.optString("remainingText", remainingText)
                progressPercent = json.optInt("progressPercent", progressPercent)
                activePrayer = json.optString("activePrayer", json.optString("nextPrayer", "dhuhr")).lowercase()
                fajr = json.optString("fajr", fajr)
                sunrise = json.optString("sunrise", sunrise)
                dhuhr = json.optString("dhuhr", dhuhr)
                asr = json.optString("asr", asr)
                maghrib = json.optString("maghrib", maghrib)
                isha = json.optString("isha", isha)
                isJumuah = json.optBoolean("isJumuah", false)
                dhikrText = if (dhikrIndex in CURATED_ADHKAR.indices) {
                    CURATED_ADHKAR[dhikrIndex]
                } else {
                    json.optString("dhikrText", dhikrText)
                }
                timePeriod = json.optString("timePeriod", "")
                widgetTimeZone = json.optString("timeZone", "")

                val pinnedObj = json.optJSONObject("pinnedWidget")
                val targetObj = pinnedObj ?: json
                widgetTheme = targetObj.optString("theme", targetObj.optString("widgetTheme", widgetTheme))
                clockStyle = targetObj.optString("clockStyle", clockStyle)
                showMoonPhase = targetObj.optBoolean("showMoonPhase", showMoonPhase)
                prayerDisplay = targetObj.optString("prayerDisplay", prayerDisplay)
                showDate = targetObj.optBoolean("showDate", showDate)
                showDhikr = targetObj.optBoolean("showDhikr", showDhikr)
                showSubhaBtn = targetObj.optBoolean("showSubhaBtn", showSubhaBtn)
                showKhushuBtn = targetObj.optBoolean("showKhushuBtn", showKhushuBtn)
                showMarkPrayedBtn = targetObj.optBoolean("showMarkPrayedBtn", showMarkPrayedBtn)
                showLiveChronometer = targetObj.optBoolean("showLiveChronometer", showLiveChronometer)
                showProgressBar = targetObj.optBoolean("showProgressBar", showProgressBar)
                cardSize = targetObj.optString("cardSize", cardSize)
            } catch (_: Exception) {
            }
        } else if (dhikrIndex in CURATED_ADHKAR.indices) {
            dhikrText = CURATED_ADHKAR[dhikrIndex]
        }

        val tz = if (widgetTimeZone.isNotBlank()) TimeZone.getTimeZone(widgetTimeZone) else TimeZone.getDefault()
        val cal = Calendar.getInstance(tz)
        val hour = cal.get(Calendar.HOUR_OF_DAY)
        val nowMin = hour * 60 + cal.get(Calendar.MINUTE)
        val nowSec = cal.get(Calendar.SECOND)
        val isFriday = cal.get(Calendar.DAY_OF_WEEK) == Calendar.FRIDAY

        val fMin = parseTimeStringToMinutes(fajr)
        val sMin = parseTimeStringToMinutes(sunrise)
        val dMin = parseTimeStringToMinutes(dhuhr)
        val aMin = parseTimeStringToMinutes(asr)
        val mMin = parseTimeStringToMinutes(maghrib)
        val iMin = parseTimeStringToMinutes(isha)

        var currentObligatoryPrayer = "Fajr"
        var remainingMs = remainingMinutes * 60_000L

        if (fMin != null && sMin != null && dMin != null && aMin != null && mMin != null && iMin != null) {
            data class Slot(val key: String, val label: String, val timeStr: String, val min: Int)
            val dhuhrName = if (isFriday) "صلاة الجمعة" else "صلاة الظهر"
            val slots = listOf(
                Slot("fajr", "صلاة الفجر", fajr, fMin),
                Slot("sunrise", "الشروق", sunrise, sMin),
                Slot("dhuhr", dhuhrName, dhuhr, dMin),
                Slot("asr", "صلاة العصر", asr, aMin),
                Slot("maghrib", "صلاة المغرب", maghrib, mMin),
                Slot("isha", "صلاة العشاء", isha, iMin)
            )

            val nextIdx = slots.indexOfFirst { it.min > nowMin }
            val prevMin: Int
            val nextSlot: Slot
            if (nextIdx == -1) {
                nextSlot = slots[0]
                prevMin = slots.last().min
                remainingMinutes = (24 * 60 - nowMin) + nextSlot.min
            } else {
                nextSlot = slots[nextIdx]
                prevMin = if (nextIdx == 0) slots.last().min - 24 * 60 else slots[nextIdx - 1].min
                remainingMinutes = nextSlot.min - nowMin
            }

            remainingMs = ((remainingMinutes * 60L) - nowSec).coerceAtLeast(1L) * 1000L

            val span = (nextSlot.min - prevMin).let { if (it <= 0) it + 24 * 60 else it }
            val elapsed = (nowMin - prevMin).let { if (it < 0) it + 24 * 60 else it }
            progressPercent = if (span > 0) ((elapsed * 100) / span).coerceIn(0, 100) else 50
            activePrayer = nextSlot.key
            nextPrayerShortTitle = nextSlot.label
            nextPrayerTitle = if (nextSlot.key == "sunrise") "الوقت القادم: الشروق" else "الصلاة القادمة: ${nextSlot.label}"
            nextPrayerTime = nextSlot.timeStr
            isJumuah = isFriday && nextSlot.key == "dhuhr"

            remainingText = when {
                remainingMinutes <= 0 -> "✨ حان الآن موعد ${nextSlot.label}"
                remainingMinutes < 60 -> "⏳ متبقي: ${toArabicDigits(remainingMinutes)} دقيقة"
                else -> {
                    val h = remainingMinutes / 60
                    val m = remainingMinutes % 60
                    if (m == 0) "⏳ متبقي: ${toArabicDigits(h)} س"
                    else "⏳ متبقي: ${toArabicDigits(h)} س و ${toArabicDigits(m)} د"
                }
            }

            // Current obligatory prayer for quick "✓ صليت" check-off
            currentObligatoryPrayer = when {
                nowMin >= iMin -> "Isha"
                nowMin >= mMin -> "Maghrib"
                nowMin >= aMin -> "Asr"
                nowMin >= dMin -> "Dhuhr"
                nowMin >= fMin -> "Fajr"
                else -> "Isha"
            }
        }

        val dateKey = todayDateKey(widgetTimeZone)
        val prayedMap = getPrayedTodayMap(context, dateKey)
        val isCurrentPrayed = prayedMap[currentObligatoryPrayer] == true
        val currentObligatoryArabic = prayerArabicLabel(currentObligatoryPrayer, isFriday)

        val isDaytime = hour in 6..17
        val isFridayDay = (isFriday && isDaytime) || isJumuah

        val backdropResId = when {
            timePeriod.equals("friday", ignoreCase = true) || isFridayDay -> R.drawable.widget_backdrop_friday
            timePeriod.equals("day", ignoreCase = true) || (isDaytime && (activePrayer == "dhuhr" || activePrayer == "asr")) -> R.drawable.widget_backdrop_light
            else -> R.drawable.widget_backdrop_hero
        }

        val bgResId = when (widgetTheme.lowercase()) {
            "material_you", "system", "dynamic" -> R.drawable.widget_card_bg_material_you
            "green", "emerald", "emerald_royal" -> R.drawable.widget_card_bg_green
            "gold", "gold_luxury" -> R.drawable.widget_card_bg_gold
            "amber", "sunset_amber" -> R.drawable.widget_card_bg_amber
            "onyx", "dark_onyx" -> R.drawable.widget_card_bg_onyx
            "teal", "cyan_dome" -> R.drawable.widget_card_bg_teal
            "dark-blue", "dark_blue", "velvet_night" -> R.drawable.widget_card_bg_dark_blue
            "glass" -> R.drawable.widget_card_bg
            "day", "pure_light" -> R.drawable.widget_card_bg_day
            "night" -> R.drawable.widget_card_bg_night
            "fajr" -> R.drawable.widget_card_bg_fajr
            "sunset" -> R.drawable.widget_card_bg_sunset
            "friday" -> R.drawable.widget_card_bg_friday
            else -> {
                when {
                    isFridayDay -> R.drawable.widget_card_bg_friday
                    activePrayer == "fajr" && hour in 3..5 -> R.drawable.widget_card_bg_fajr
                    activePrayer == "maghrib" && hour in 16..18 -> R.drawable.widget_card_bg_sunset
                    isDaytime && (activePrayer == "dhuhr" || activePrayer == "asr") -> R.drawable.widget_card_bg_day
                    else -> R.drawable.widget_card_bg_night
                }
            }
        }

        return WidgetSnapshot(
            hijriDate = hijriDate,
            moonPhase = moonPhase,
            cityName = savedCityName.trim(),
            nextPrayerTitle = nextPrayerTitle,
            nextPrayerShortTitle = nextPrayerShortTitle,
            nextPrayerTime = nextPrayerTime,
            remainingText = remainingText,
            remainingMinutes = remainingMinutes,
            remainingMs = remainingMs,
            progressPercent = progressPercent,
            activePrayer = activePrayer,
            currentObligatoryPrayer = currentObligatoryPrayer,
            currentObligatoryArabic = currentObligatoryArabic,
            isCurrentPrayed = isCurrentPrayed,
            prayedTodayMap = prayedMap,
            fajr = fajr,
            sunrise = sunrise,
            dhuhr = dhuhr,
            asr = asr,
            maghrib = maghrib,
            isha = isha,
            isJumuah = isJumuah,
            dhikrText = dhikrText,
            tasbeehCount = tasbeehCount,
            backdropResId = backdropResId,
            bgResId = bgResId,
            widgetTheme = widgetTheme,
            clockStyle = clockStyle,
            showMoonPhase = showMoonPhase,
            prayerDisplay = prayerDisplay,
            showDate = showDate,
            showDhikr = showDhikr,
            showSubhaBtn = showSubhaBtn,
            showKhushuBtn = showKhushuBtn,
            showMarkPrayedBtn = showMarkPrayedBtn,
            showLiveChronometer = showLiveChronometer,
            showProgressBar = showProgressBar,
            cardSize = cardSize,
            widgetTimeZone = widgetTimeZone
        )
    }

    fun updateAllHemmatyWidgets(context: Context) {
        SalahWidgetProvider.updateAllWidgets(context)
        CompactCountdownWidgetProvider.updateAllWidgets(context)
        StripWidgetProvider.updateAllWidgets(context)
        DhikrWidgetProvider.updateAllWidgets(context)
    }
}
