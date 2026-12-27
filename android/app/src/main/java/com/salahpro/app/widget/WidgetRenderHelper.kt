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
import java.util.UUID

object WidgetRenderHelper {

    val GENERAL_ADHKAR = listOf(
        "«سُبْحَانَ اللَّهِ وَبِحَمْدِهِ ، سُبْحَانَ اللَّهِ الْعَظِيمِ»",
        "«أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ» [الرعد: ٢٨]",
        "«لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ»",
        "«أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ»",
        "«فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ» [البقرة: ١٥٢]",
        "«لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ»",
        "«رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ»"
    )

    val MORNING_ADHKAR = listOf(
        "«أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ»",
        "«اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ»",
        "«رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا»",
        "«حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ»",
        "«بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ»",
        "«اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا»"
    )

    val EVENING_ADHKAR = listOf(
        "«أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ»",
        "«اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ»",
        "«أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ»",
        "«يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ أَصْلِحْ لِي شَأْنِي كُلَّهُ»",
        "«اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي وَمِنْ شَرِّ الشَّيْطَانِ»",
        "«سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ»"
    )

    val FRIDAY_ADHKAR = listOf(
        "«اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى نَبِيِّنَا مُحَمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ أَجْمَعِينَ»",
        "«إِنَّ اللَّهَ وَمَلَائِكَتَهُ يُصَلُّونَ عَلَى النَّبِيِّ يَا أَيُّهَا الَّذِينَ آمَنُوا صَلُّوا عَلَيْهِ وَسَلِّمُوا تَسْلِيمًا»",
        "«مَنْ قَرَأَ سُورَةَ الْكَهْفِ فِي يَوْمِ الْجُمُعَةِ أَضَاءَ لَهُ مِنَ النُّورِ مَا بَيْنَ الْجُمُعَتَيْنِ»",
        "«فِي الْجُمُعَةِ سَاعَةٌ لَا يُوَافِقُهَا عَبْدٌ مُسْلِمٌ يَسْأَلُ اللَّهَ شَيْئًا إِلَّا أَعْطَاهُ إِيَّاهُ»",
        "«اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ»"
    )

    // Backwards-compatible alias
    val CURATED_ADHKAR = GENERAL_ADHKAR

    private const val PREF_PRAYED_LOGS = "widget_prayed_logs_json"
    private const val PREF_PENDING_SYNC = "widget_pending_sync_logs_json"
    private const val PREF_PENDING_TASBEEH = "widget_pending_tasbeeh_logs_json"

    data class WidgetSnapshot(
        val hijriDate: String,
        val shortHijriDate: String,
        val moonPhase: String,
        val moonIcon: String,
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
        val dailyPrayedCount: Int,
        val sunnahFastBadge: String,
        val prohibitedWindowBadge: String,
        val fajr: String,
        val sunrise: String,
        val dhuhr: String,
        val asr: String,
        val maghrib: String,
        val isha: String,
        val isJumuah: Boolean,
        val dhikrText: String,
        val dhikrPeriodLabel: String,
        val tasbeehCount: Int,
        val tasbeehTarget: Int,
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
        val showDailyCompletion: Boolean,
        val showContextBadge: Boolean,
        val cardSize: String,
        val widgetTimeZone: String,
        val isCountUp: Boolean = false,
        val elapsedMinutes: Int = 0,
        val countUpWindowMinutes: Int = 0,
        val countUpText: String = "",
        val currentPrayerDisplayLabel: String = "",
        val currentPrayerElapsedMs: Long = 0L,
        val countUpRemainingMs: Long = 0L,
        val prayerStreakDays: Int = 0,
        val suggestedCityName: String = "",
        val quranWirdLabel: String = "",
        val quranWirdCompleted: Boolean = false
    )

    data class SmartDailyAction(
        val id: String,
        val label: String,
        val deepLink: String
    )

    fun resolveSmartDailyAction(cal: Calendar, snapshot: WidgetSnapshot): SmartDailyAction {
        val nowMin = cal.get(Calendar.HOUR_OF_DAY) * 60 + cal.get(Calendar.MINUTE)
        val fMin = parseTimeStringToMinutes(snapshot.fajr) ?: 300
        val dMin = parseTimeStringToMinutes(snapshot.dhuhr) ?: 720
        val aMin = parseTimeStringToMinutes(snapshot.asr) ?: 930
        val mMin = parseTimeStringToMinutes(snapshot.maghrib) ?: 1080
        val iMin = parseTimeStringToMinutes(snapshot.isha) ?: 1170
        val isFriday = snapshot.isJumuah || cal.get(Calendar.DAY_OF_WEEK) == Calendar.FRIDAY

        val wirdLabel = if (snapshot.quranWirdLabel.isNotBlank() && !snapshot.quranWirdCompleted) {
            snapshot.quranWirdLabel
        } else {
            "ورد القرآن"
        }

        return when {
            isFriday && nowMin < mMin -> SmartDailyAction("kahf", "سورة الكهف", "hemmaty://app/quran")
            nowMin in fMin until dMin -> SmartDailyAction("morning_adhkar", "أذكار الصباح", "hemmaty://app/adhkar?tab=morning")
            nowMin in dMin until aMin -> SmartDailyAction("quran_wird", wirdLabel, "hemmaty://app/quran")
            nowMin in aMin until iMin -> SmartDailyAction("evening_adhkar", "أذكار المساء", "hemmaty://app/adhkar?tab=evening")
            else -> SmartDailyAction("mulk", "سورة الملك", "hemmaty://app/quran")
        }
    }

    fun acceptSuggestedCity(context: Context): String? {
        val prefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
        val detected = prefs.getString("widget_detected_city", "")?.trim().orEmpty()
        if (detected.isEmpty()) return null
        prefs.edit()
            .putString("widget_city_name", detected)
            .remove("widget_detected_city")
            .apply()
        return detected
    }

    private fun computePrayerStreakDays(
        prefs: android.content.SharedPreferences,
        cal: Calendar,
        dailyPrayedCount: Int
    ): Int {
        val root = try {
            val raw = prefs.getString(PREF_PRAYED_LOGS, null)
            if (!raw.isNullOrBlank()) JSONObject(raw) else null
        } catch (_: Exception) {
            null
        }
        val obligatory = listOf("Fajr", "Dhuhr", "Asr", "Maghrib", "Isha")
        fun isComplete(key: String): Boolean {
            val obj = root?.optJSONObject(key) ?: return false
            return obligatory.all { obj.optBoolean(it, false) }
        }
        val cursor = cal.clone() as Calendar
        fun keyOf(c: Calendar): String = String.format(
            java.util.Locale.US,
            "%04d-%02d-%02d",
            c.get(Calendar.YEAR),
            c.get(Calendar.MONTH) + 1,
            c.get(Calendar.DAY_OF_MONTH)
        )
        var streak = 0
        if (dailyPrayedCount >= 5 || isComplete(keyOf(cursor))) {
            streak = 1
            cursor.add(Calendar.DAY_OF_MONTH, -1)
        } else {
            cursor.add(Calendar.DAY_OF_MONTH, -1)
            if (!isComplete(keyOf(cursor))) return 0
        }
        while (root != null && streak < 3650) {
            if (isComplete(keyOf(cursor))) {
                streak += 1
                cursor.add(Calendar.DAY_OF_MONTH, -1)
            } else {
                break
            }
        }
        return streak
    }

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

    fun extractShortHijriDate(fullHijri: String): String {
        val afterBullet = if (fullHijri.contains("•")) fullHijri.substringAfter("•").trim() else fullHijri.trim()
        val withoutSuffix = afterBullet.replace(Regex("""\s*هـ\s*$"""), "").trim()
        // Strip trailing 4-digit hijri year (Arabic or Western digits)
        return withoutSuffix.replace(Regex("""\s+[0-9٠-٩]{4}$"""), "").trim().ifEmpty { withoutSuffix }
    }

    fun extractHijriDay(fullHijri: String): Int? {
        val shortDate = extractShortHijriDate(fullHijri)
        val match = Regex("""(\d{1,2})""").find(toWesternDigits(shortDate)) ?: return null
        return match.groupValues[1].toIntOrNull()
    }

    fun extractMoonIcon(moonPhase: String): String {
        val trimmed = moonPhase.trim()
        if (trimmed.isEmpty()) return "🌙"
        val firstSpace = trimmed.indexOf(' ')
        return if (firstSpace > 0) trimmed.substring(0, firstSpace) else "🌙"
    }

    fun tasbeehMilestoneTarget(count: Int): Int {
        return when {
            count < 33 -> 33
            count < 100 -> 100
            else -> ((count / 100) + 1) * 100
        }
    }

    fun formatTasbeehButtonLabel(prefix: String, count: Int): String {
        val target = tasbeehMilestoneTarget(count)
        val hitMilestone = count > 0 && (count % 33 == 0 || count % 100 == 0)
        val suffix = if (hitMilestone) " ✓" else ""
        return "$prefix (${toArabicDigits(count)}/${toArabicDigits(target)})$suffix"
    }

    fun resolveAdhkarContext(
        nowMin: Int,
        isFriday: Boolean,
        fMin: Int?,
        dMin: Int?,
        aMin: Int?,
        mMin: Int?,
        iMin: Int?
    ): Pair<String, List<String>> {
        if (isFriday && (fMin == null || mMin == null || nowMin in fMin..mMin)) {
            return "سنن وذكر الجمعة" to FRIDAY_ADHKAR
        }
        if (fMin != null && dMin != null && nowMin in fMin until dMin) {
            return "أذكار الصباح" to MORNING_ADHKAR
        }
        if (aMin != null && iMin != null && nowMin in aMin until iMin) {
            return "أذكار المساء" to EVENING_ADHKAR
        }
        return "ذكر وآية اليوم" to GENERAL_ADHKAR
    }

    fun resolveDateKeyForCalendar(cal: Calendar, dayOffset: Int = 0): String {
        val copy = cal.clone() as Calendar
        if (dayOffset != 0) copy.add(Calendar.DAY_OF_YEAR, dayOffset)
        val sdf = SimpleDateFormat("yyyy-MM-dd", Locale.US)
        sdf.timeZone = copy.timeZone
        return sdf.format(copy.time)
    }

    fun prayerTargetDateKey(
        prayerKey: String,
        nowCal: Calendar,
        fajrMin: Int?
    ): String {
        val canonical = canonicalPrayerKey(prayerKey)
        val nowMin = nowCal.get(Calendar.HOUR_OF_DAY) * 60 + nowCal.get(Calendar.MINUTE)
        val isBeforeFajr = fajrMin != null && nowMin < fajrMin
        return if (canonical == "Isha" && isBeforeFajr) {
            resolveDateKeyForCalendar(nowCal, -1)
        } else {
            resolveDateKeyForCalendar(nowCal, 0)
        }
    }

    fun todayDateKey(timeZoneId: String = ""): String {
        val tz = if (timeZoneId.isNotBlank()) TimeZone.getTimeZone(timeZoneId) else TimeZone.getDefault()
        return resolveDateKeyForCalendar(Calendar.getInstance(tz), 0)
    }

    fun eventIdForPendingItem(item: JSONObject): String {
        val existing = item.optString("eventId", "").trim()
        if (existing.isNotEmpty()) return existing
        val dateKey = item.optString("dateKey", "")
        val prayerKey = item.optString("prayerKey", "")
        val status = item.optString("status", "A")
        val timestamp = item.optLong("timestamp", 0L)
        return "legacy:$dateKey:$prayerKey:$status:$timestamp"
    }

    private fun readPendingSyncArray(prefs: android.content.SharedPreferences): JSONArray {
        val rawPending = prefs.getString(PREF_PENDING_SYNC, null)
        return try {
            if (!rawPending.isNullOrBlank()) JSONArray(rawPending) else JSONArray()
        } catch (_: Exception) {
            JSONArray()
        }
    }

    private fun overlayPendingEventsForDate(
        prefs: android.content.SharedPreferences,
        dateKey: String,
        targetDay: JSONObject
    ) {
        val pendingArr = readPendingSyncArray(prefs)
        if (pendingArr.length() == 0) return

        data class PendingEntry(
            val index: Int,
            val timestamp: Long,
            val prayerKey: String,
            val isPrayed: Boolean
        )

        val entries = mutableListOf<PendingEntry>()
        for (i in 0 until pendingArr.length()) {
            val item = pendingArr.optJSONObject(i) ?: continue
            if (item.optString("dateKey", "") != dateKey) continue
            val rawPrayerKey = item.optString("prayerKey", "")
            val canonical = canonicalPrayerKey(rawPrayerKey)
            if (canonical == "Sunrise") continue
            if (rawPrayerKey.lowercase() !in setOf("fajr", "dhuhr", "jumuah", "asr", "maghrib", "isha")) continue
            val status = item.optString("status", "A")
            entries.add(PendingEntry(i, item.optLong("timestamp", 0L), canonical, status == "A"))
        }
        entries.sortWith(compareBy<PendingEntry> { it.timestamp }.thenBy { it.index })
        for (e in entries) {
            targetDay.put(e.prayerKey, e.isPrayed)
        }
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
        // Never let an app push overwrite unacknowledged widget events for the same date
        overlayPendingEventsForDate(prefs, dateKey, cleanDay)
        root.put(dateKey, cleanDay)
        pruneOldDates(root, dateKey)
        prefs.edit().putString(PREF_PRAYED_LOGS, root.toString()).apply()
    }

    fun applyAppYesterdayIsha(context: Context, yesterdayDateKey: String, ishaPrayed: Boolean) {
        val prefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
        val root = try {
            val raw = prefs.getString(PREF_PRAYED_LOGS, null)
            if (!raw.isNullOrBlank()) JSONObject(raw) else JSONObject()
        } catch (_: Exception) {
            JSONObject()
        }
        val dayObj = root.optJSONObject(yesterdayDateKey) ?: JSONObject()
        dayObj.put("Isha", ishaPrayed)
        // Never let an app push overwrite unacknowledged widget events for yesterday's Isha
        overlayPendingEventsForDate(prefs, yesterdayDateKey, dayObj)
        root.put(yesterdayDateKey, dayObj)
        pruneOldDates(root, yesterdayDateKey)
        prefs.edit().putString(PREF_PRAYED_LOGS, root.toString()).apply()
    }

    fun toggleCurrentPrayerPrayed(context: Context): Boolean {
        val snapshot = loadSnapshot(context)
        return togglePrayerByKey(context, snapshot.currentObligatoryPrayer)
    }

    fun isPrayerTimeArrived(prayerKey: String, snapshot: WidgetSnapshot, nowMin: Int): Boolean {
        val canonical = canonicalPrayerKey(prayerKey)
        if (canonical == "Sunrise") return false
        val fMin = parseTimeStringToMinutes(snapshot.fajr)
        if (canonical == "Isha" && fMin != null && nowMin < fMin) {
            // Between 00:00 and Fajr, yesterday's Isha is the active obligatory prayer.
            return true
        }
        val rawTime = when (canonical) {
            "Fajr" -> snapshot.fajr
            "Dhuhr" -> snapshot.dhuhr
            "Asr" -> snapshot.asr
            "Maghrib" -> snapshot.maghrib
            "Isha" -> snapshot.isha
            else -> ""
        }
        val targetMin = parseTimeStringToMinutes(rawTime) ?: return false
        return nowMin >= targetMin
    }

    fun togglePrayerByKey(context: Context, prayerKey: String): Boolean {
        val canonical = canonicalPrayerKey(prayerKey)
        if (canonical == "Sunrise") return false
        val snapshot = loadSnapshot(context)
        val tz = if (snapshot.widgetTimeZone.isNotBlank()) TimeZone.getTimeZone(snapshot.widgetTimeZone) else TimeZone.getDefault()
        val cal = Calendar.getInstance(tz)
        val nowMin = cal.get(Calendar.HOUR_OF_DAY) * 60 + cal.get(Calendar.MINUTE)
        val fMin = parseTimeStringToMinutes(snapshot.fajr)
        val dateKey = prayerTargetDateKey(canonical, cal, fMin)
        val prefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)

        val root = try {
            val raw = prefs.getString(PREF_PRAYED_LOGS, null)
            if (!raw.isNullOrBlank()) JSONObject(raw) else JSONObject()
        } catch (_: Exception) {
            JSONObject()
        }
        val dayObj = root.optJSONObject(dateKey) ?: JSONObject()
        val currentlyPrayed = dayObj.optBoolean(canonical, false)
        val newValue = !currentlyPrayed

        // Block marking a prayer whose time has not arrived yet; always allow unmarking accidental/legacy entries.
        if (newValue && !isPrayerTimeArrived(canonical, snapshot, nowMin)) {
            return false
        }

        dayObj.put(canonical, newValue)
        root.put(dateKey, dayObj)
        pruneOldDates(root, dateKey)

        // Queue durable sync event with unique eventId for ack-based reconciliation in JS
        val pendingArr = readPendingSyncArray(prefs)
        pendingArr.put(JSONObject().apply {
            put("eventId", UUID.randomUUID().toString())
            put("dateKey", dateKey)
            put("prayerKey", canonical)
            put("status", if (newValue) "A" else "not_yet")
            put("timestamp", System.currentTimeMillis())
        })

        prefs.edit()
            .putString(PREF_PRAYED_LOGS, root.toString())
            .putString(PREF_PENDING_SYNC, pendingArr.toString())
            .apply()

        return newValue
    }

    fun recordTasbeehIncrement(context: Context, delta: Int = 1) {
        val prefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
        val currentCount = prefs.getInt("widget_tasbeeh_count", 0)
        val nextCount = (currentCount + delta).coerceAtLeast(0)
        val snapshot = loadSnapshot(context)
        val dateKey = todayDateKey(snapshot.widgetTimeZone)

        val pendingArr = try {
            val raw = prefs.getString(PREF_PENDING_TASBEEH, null)
            if (!raw.isNullOrBlank()) JSONArray(raw) else JSONArray()
        } catch (_: Exception) {
            JSONArray()
        }
        pendingArr.put(JSONObject().apply {
            put("dateKey", dateKey)
            put("delta", delta)
            put("totalCount", nextCount)
            put("timestamp", System.currentTimeMillis())
        })

        prefs.edit()
            .putInt("widget_tasbeeh_count", nextCount)
            .putString(PREF_PENDING_TASBEEH, pendingArr.toString())
            .apply()
    }

    fun cycleDhikr(context: Context) {
        val prefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
        val currentIdx = prefs.getInt("widget_dhikr_index", 0)
        prefs.edit().putInt("widget_dhikr_index", currentIdx + 1).apply()
    }

    fun peekPendingSyncLogs(context: Context): JSONArray {
        val prefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
        return readPendingSyncArray(prefs)
    }

    fun ackPendingSyncLogs(context: Context, eventIds: Set<String>): Int {
        if (eventIds.isEmpty()) return 0
        val prefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
        val pendingArr = readPendingSyncArray(prefs)
        if (pendingArr.length() == 0) return 0

        val remaining = JSONArray()
        var removedCount = 0
        for (i in 0 until pendingArr.length()) {
            val item = pendingArr.optJSONObject(i) ?: continue
            val itemId = eventIdForPendingItem(item)
            if (itemId in eventIds) {
                removedCount++
            } else {
                remaining.put(item)
            }
        }
        if (removedCount > 0) {
            val editor = prefs.edit()
            if (remaining.length() == 0) {
                editor.remove(PREF_PENDING_SYNC)
            } else {
                editor.putString(PREF_PENDING_SYNC, remaining.toString())
            }
            editor.apply()
        }
        return removedCount
    }

    fun consumePendingSyncLogs(context: Context): JSONArray {
        // Non-destructive read: callers must acknowledge saved events via ackPendingSyncLogs.
        return peekPendingSyncLogs(context)
    }

    fun consumePendingTasbeehLogs(context: Context): JSONArray {
        val prefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
        val rawPending = prefs.getString(PREF_PENDING_TASBEEH, null)
        val arr = try {
            if (!rawPending.isNullOrBlank()) JSONArray(rawPending) else JSONArray()
        } catch (_: Exception) {
            JSONArray()
        }
        if (arr.length() > 0) {
            prefs.edit().remove(PREF_PENDING_TASBEEH).apply()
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
        prefixOnlyText: Boolean = false,
        hideRemainingWhenLive: Boolean = false
    ) {
        val useChronometer = snapshot.showLiveChronometer && snapshot.remainingMinutes in 1..90
        if (useChronometer) {
            val base = SystemClock.elapsedRealtime() + snapshot.remainingMs
            views.setViewVisibility(chronometerId, View.VISIBLE)
            views.setChronometerCountDown(chronometerId, true)
            views.setChronometer(chronometerId, base, null, true)
            if (hideRemainingWhenLive) {
                views.setViewVisibility(remainingTextId, View.GONE)
            } else {
                views.setViewVisibility(remainingTextId, View.VISIBLE)
                views.setTextViewText(
                    remainingTextId,
                    if (prefixOnlyText) "متبقي:" else "متبقي للنداء:"
                )
            }
        } else {
            views.setViewVisibility(chronometerId, View.GONE)
            views.setViewVisibility(remainingTextId, View.VISIBLE)
            views.setTextViewText(remainingTextId, snapshot.remainingText)
        }
    }

    fun bindFourStageProgress(
        views: RemoteViews,
        progressPercent: Int,
        pbIds: IntArray,
        dotIds: IntArray? = null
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

            if (dotIds != null && i < dotIds.size) {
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
    }

    fun loadSnapshot(context: Context): WidgetSnapshot {
        val prefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
        val widgetDataJson = prefs.getString("widget_data_json", null)
        val savedCityName = prefs.getString("widget_city_name", "") ?: ""
        val tasbeehCount = prefs.getInt("widget_tasbeeh_count", 0)
        val dhikrIndex = prefs.getInt("widget_dhikr_index", 0)

        var hijriDate = "الجمعة • ١٢ ربيع الآخر ١٤٤٨"
        var moonPhase = "🌓 التربيع الأول"
        var nextPrayerTitle = "الصلاة القادمة: صلاة الظهر"
        var nextPrayerShortTitle = "صلاة الظهر"
        var nextPrayerTime = "12:54 م"
        var remainingText = "متبقي ٤٣ دقيقة"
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
        var timePeriod = ""
        var widgetTimeZone = ""

        var widgetTheme = "auto"
        var clockStyle = "none"
        var showMoonPhase = true
        var prayerDisplay = "all_prayers"
        var showDate = true
        var showDhikr = true
        var showSubhaBtn = true
        var showKhushuBtn = true
        var showMarkPrayedBtn = true
        var showLiveChronometer = true
        var showProgressBar = true
        var showDailyCompletion = true
        var showContextBadge = true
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
                showDailyCompletion = targetObj.optBoolean("showDailyCompletion", showDailyCompletion)
                showContextBadge = targetObj.optBoolean("showContextBadge", showContextBadge)
                cardSize = targetObj.optString("cardSize", cardSize)
            } catch (_: Exception) {
            }
        }

        val tz = if (widgetTimeZone.isNotBlank()) TimeZone.getTimeZone(widgetTimeZone) else TimeZone.getDefault()
        val cal = Calendar.getInstance(tz)
        val hour = cal.get(Calendar.HOUR_OF_DAY)
        val nowMin = hour * 60 + cal.get(Calendar.MINUTE)
        val nowSec = cal.get(Calendar.SECOND)
        val dayOfWeek = cal.get(Calendar.DAY_OF_WEEK)
        val isFriday = dayOfWeek == Calendar.FRIDAY

        val fMin = parseTimeStringToMinutes(fajr)
        val sMin = parseTimeStringToMinutes(sunrise)
        val dMin = parseTimeStringToMinutes(dhuhr)
        val aMin = parseTimeStringToMinutes(asr)
        val mMin = parseTimeStringToMinutes(maghrib)
        val iMin = parseTimeStringToMinutes(isha)

        var currentObligatoryPrayer = "Fajr"
        var remainingMs = remainingMinutes * 60_000L
        var prohibitedWindowBadge = ""
        var isCountUp = false
        var elapsedMinutes = 0
        var countUpWindowMinutes = 0
        var countUpText = ""
        var currentPrayerDisplayLabel = ""
        var currentPrayerElapsedMs = 0L
        var countUpRemainingMs = 0L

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
            val prevSlot: Slot
            val prevMin: Int
            val nextSlot: Slot
            if (nextIdx == -1) {
                nextSlot = slots[0]
                prevSlot = slots.last()
                prevMin = prevSlot.min
                remainingMinutes = (24 * 60 - nowMin) + nextSlot.min
            } else {
                nextSlot = slots[nextIdx]
                prevSlot = if (nextIdx == 0) slots.last() else slots[nextIdx - 1]
                prevMin = if (nextIdx == 0) prevSlot.min - 24 * 60 else prevSlot.min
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

            // Count-up window: first 25% of current obligatory prayer interval, capped at 60 mins (Sunrise excluded)
            if (prevSlot.key != "sunrise" && span > 0) {
                val windowDouble = minOf(span * 0.25, 60.0)
                if (elapsed >= 0 && elapsed.toDouble() < windowDouble) {
                    isCountUp = true
                    elapsedMinutes = elapsed
                    countUpWindowMinutes = kotlin.math.ceil(windowDouble).toInt().coerceAtLeast(1)
                    currentPrayerElapsedMs = ((elapsed * 60L) + nowSec).coerceAtLeast(0L) * 1000L
                    countUpRemainingMs = ((countUpWindowMinutes * 60_000L) - currentPrayerElapsedMs).coerceAtLeast(1_000L)
                    currentPrayerDisplayLabel = prevSlot.label.removePrefix("صلاة ").trim().ifEmpty { prevSlot.label }
                    countUpText = if (elapsed <= 0) "دخل الوقت الآن" else "مضى +${toArabicDigits(elapsed)} د"
                }
            }

            remainingText = when {
                remainingMinutes <= 0 -> "حان الآن ${nextSlot.label}"
                remainingMinutes < 60 -> "متبقي ${toArabicDigits(remainingMinutes)} دقيقة"
                else -> {
                    val h = remainingMinutes / 60
                    val m = remainingMinutes % 60
                    if (m == 0) "متبقي ${toArabicDigits(h)} س"
                    else "متبقي ${toArabicDigits(h)} س و ${toArabicDigits(m)} د"
                }
            }

            currentObligatoryPrayer = when {
                nowMin >= iMin -> "Isha"
                nowMin >= mMin -> "Maghrib"
                nowMin >= aMin -> "Asr"
                nowMin >= dMin -> "Dhuhr"
                nowMin >= fMin -> "Fajr"
                else -> "Isha"
            }

            prohibitedWindowBadge = when {
                nowMin in sMin until (sMin + 15) -> "وقت نهي (شروق)"
                nowMin in (dMin - 10) until dMin -> "وقت نهي (استواء)"
                nowMin in (aMin + 20) until mMin -> "نهي عن النافلة"
                else -> ""
            }
        }

        val (dhikrPeriodLabel, contextualList) = resolveAdhkarContext(nowMin, isFriday, fMin, dMin, aMin, mMin, iMin)
        val safeIdx = ((dhikrIndex % contextualList.size) + contextualList.size) % contextualList.size
        val dhikrText = contextualList[safeIdx]

        val hijriDay = extractHijriDay(hijriDate)
        val sunnahFastBadge = when {
            hijriDay in listOf(13, 14, 15) -> "الأيام البيض"
            dayOfWeek == Calendar.MONDAY -> "صيام الإثنين"
            dayOfWeek == Calendar.THURSDAY -> "صيام الخميس"
            else -> ""
        }

        val todayKey = resolveDateKeyForCalendar(cal, 0)
        val todayPrayedMap = getPrayedTodayMap(context, todayKey)
        val isBeforeFajr = fMin != null && nowMin < fMin
        val displayPrayedMap = if (isBeforeFajr) {
            val yesterdayKey = resolveDateKeyForCalendar(cal, -1)
            val yesterdayPrayedMap = getPrayedTodayMap(context, yesterdayKey)
            todayPrayedMap.toMutableMap().apply {
                put("Isha", yesterdayPrayedMap["Isha"] == true)
            }
        } else {
            todayPrayedMap
        }
        val obligatoryKeys = listOf("Fajr", "Dhuhr", "Asr", "Maghrib", "Isha")
        // Daily completion count strictly tracks today's calendar date (midnight 00:00 boundary)
        val dailyPrayedCount = obligatoryKeys.count { todayPrayedMap[it] == true }
        val isCurrentPrayed = displayPrayedMap[currentObligatoryPrayer] == true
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

        val detectedCity = prefs.getString("widget_detected_city", "")?.trim().orEmpty()
        val suggestedCityName = if (detectedCity.isNotEmpty() && !detectedCity.equals(savedCityName.trim(), ignoreCase = true)) {
            detectedCity
        } else {
            ""
        }
        val prayerStreakDays = computePrayerStreakDays(prefs, cal, dailyPrayedCount)
        var quranWirdLabel = ""
        var quranWirdCompleted = false
        if (widgetDataJson != null) {
            try {
                val qw = JSONObject(widgetDataJson).optJSONObject("quranWird")
                if (qw != null) {
                    val page = qw.optInt("currentPage", 0)
                    quranWirdCompleted = qw.optBoolean("completedToday", false)
                    if (page > 0) {
                        quranWirdLabel = if (quranWirdCompleted) "أتممت الورد" else "ورد ص ${toArabicDigits(page)}"
                    }
                }
            } catch (_: Exception) {
            }
        }

        return WidgetSnapshot(
            hijriDate = hijriDate,
            shortHijriDate = extractShortHijriDate(hijriDate),
            moonPhase = moonPhase,
            moonIcon = extractMoonIcon(moonPhase),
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
            prayedTodayMap = displayPrayedMap,
            dailyPrayedCount = dailyPrayedCount,
            sunnahFastBadge = sunnahFastBadge,
            prohibitedWindowBadge = prohibitedWindowBadge,
            fajr = fajr,
            sunrise = sunrise,
            dhuhr = dhuhr,
            asr = asr,
            maghrib = maghrib,
            isha = isha,
            isJumuah = isJumuah,
            dhikrText = dhikrText,
            dhikrPeriodLabel = dhikrPeriodLabel,
            tasbeehCount = tasbeehCount,
            tasbeehTarget = tasbeehMilestoneTarget(tasbeehCount),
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
            showDailyCompletion = showDailyCompletion,
            showContextBadge = showContextBadge,
            cardSize = cardSize,
            widgetTimeZone = widgetTimeZone,
            isCountUp = isCountUp,
            elapsedMinutes = elapsedMinutes,
            countUpWindowMinutes = countUpWindowMinutes,
            countUpText = countUpText,
            currentPrayerDisplayLabel = currentPrayerDisplayLabel,
            currentPrayerElapsedMs = currentPrayerElapsedMs,
            countUpRemainingMs = countUpRemainingMs,
            prayerStreakDays = prayerStreakDays,
            suggestedCityName = suggestedCityName,
            quranWirdLabel = quranWirdLabel,
            quranWirdCompleted = quranWirdCompleted
        )
    }

    data class PeriodQuranVerse(
        val period: String,
        val periodLabel: String,
        val text: String,
        val reference: String
    )

    private val FRIDAY_VERSES = listOf(
        PeriodQuranVerse(
            "friday",
            "آية الجمعة",
            "﴿إِنَّ اللَّهَ وَمَلَائِكَتَهُ يُصَلُّونَ عَلَى النَّبِيِّ يَا أَيُّهَا الَّذِينَ آمَنُوا صَلُّوا عَلَيْهِ وَسَلِّمُوا تَسْلِيمًا﴾",
            "الأحزاب: ٥٦"
        ),
        PeriodQuranVerse(
            "friday",
            "آية الجمعة",
            "﴿فَاسْعَوْا إِلَىٰ ذِكْرِ اللَّهِ وَذَرُوا الْبَيْعَ ۚ ذَٰلِكُمْ خَيْرٌ لَّكُمْ﴾",
            "الجمعة: ٩"
        )
    )

    private val MORNING_VERSES = listOf(
        PeriodQuranVerse(
            "morning",
            "آية الصباح",
            "﴿وَقُرْآنَ الْفَجْرِ ۖ إِنَّ قُرْآنَ الْفَجْرِ كَانَ مَشْهُودًا﴾",
            "الإسراء: ٧٨"
        ),
        PeriodQuranVerse(
            "morning",
            "آية الصباح",
            "﴿فَسُبْحَانَ اللَّهِ حِينَ تُمْسُونَ وَحِينَ تُصْبِحُونَ﴾",
            "الروم: ١٧"
        )
    )

    private val MIDDAY_VERSES = listOf(
        PeriodQuranVerse(
            "midday",
            "آية الظهيرة",
            "﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾",
            "الرعد: ٢٨"
        ),
        PeriodQuranVerse(
            "midday",
            "آية الظهيرة",
            "﴿وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ﴾",
            "البقرة: ٤٥"
        )
    )

    private val EVENING_VERSES = listOf(
        PeriodQuranVerse(
            "evening",
            "آية المساء",
            "﴿وَسَبِّحْ بِحَمْدِ رَبِّكَ بِالْعَشِيِّ وَالْإِبْكَارِ﴾",
            "غافر: ٥٥"
        ),
        PeriodQuranVerse(
            "evening",
            "آية المساء",
            "﴿وَاذْكُر رَّبَّكَ فِي نَفْسِكَ تَضَرُّعًا وَخِيفَةً﴾",
            "الأعراف: ٢٠٥"
        )
    )

    private val NIGHT_VERSES = listOf(
        PeriodQuranVerse(
            "night",
            "آية السكينة",
            "﴿إِنَّ نَاشِئَةَ اللَّيْلِ هِيَ أَشَدُّ وَطْئًا وَأَقْوَمُ قِيلًا﴾",
            "المزمل: ٦"
        ),
        PeriodQuranVerse(
            "night",
            "آية السكينة",
            "﴿فَإِنَّ مَعَ الْعُسْرِ يُسْرًا﴾",
            "الشرح: ٥"
        ),
        PeriodQuranVerse(
            "night",
            "آية السكينة",
            "﴿وَتَوَكَّلْ عَلَى الْحَيِّ الَّذِي لَا يَمُوتُ﴾",
            "الفرقان: ٥٨"
        )
    )

    private val MADANI_JUZ_START_PAGES = intArrayOf(
        1, 22, 42, 62, 82, 102, 121, 142, 162, 182,
        201, 222, 242, 262, 282, 302, 322, 342, 362, 382,
        402, 422, 442, 462, 482, 502, 522, 542, 562, 582
    )

    fun getJuzForPage(page: Int): Int {
        val safe = page.coerceIn(1, 604)
        var juz = 1
        for (i in MADANI_JUZ_START_PAGES.indices) {
            if (safe >= MADANI_JUZ_START_PAGES[i]) {
                juz = i + 1
            } else {
                break
            }
        }
        return juz
    }

    fun resolvePeriodVerse(
        cal: Calendar = Calendar.getInstance(),
        snapshot: WidgetSnapshot? = null,
        rotationOffset: Int = 0
    ): PeriodQuranVerse {
        val nowMin = cal.get(Calendar.HOUR_OF_DAY) * 60 + cal.get(Calendar.MINUTE)
        val fMin = snapshot?.fajr?.let { parseTimeStringToMinutes(it) } ?: 300
        val dMin = snapshot?.dhuhr?.let { parseTimeStringToMinutes(it) } ?: 720
        val aMin = snapshot?.asr?.let { parseTimeStringToMinutes(it) } ?: 930
        val mMin = snapshot?.maghrib?.let { parseTimeStringToMinutes(it) } ?: 1080
        val iMin = snapshot?.isha?.let { parseTimeStringToMinutes(it) } ?: 1170

        val list = when {
            cal.get(Calendar.DAY_OF_WEEK) == Calendar.FRIDAY && nowMin < mMin -> FRIDAY_VERSES
            nowMin in fMin until dMin -> MORNING_VERSES
            nowMin in dMin until aMin -> MIDDAY_VERSES
            nowMin in aMin until iMin -> EVENING_VERSES
            else -> NIGHT_VERSES
        }
        val dayOfYear = cal.get(Calendar.DAY_OF_YEAR)
        val idx = kotlin.math.abs(dayOfYear + rotationOffset) % list.size
        return list[idx]
    }

    /**
     * Returns true during the Sunnah window for Surah Al-Kahf:
     * Thursday at/after Maghrib through Friday before Maghrib.
     */
    fun isKahfWindow(
        cal: Calendar = Calendar.getInstance(),
        snapshot: WidgetSnapshot? = null
    ): Boolean {
        val dow = cal.get(Calendar.DAY_OF_WEEK)
        if (dow != Calendar.THURSDAY && dow != Calendar.FRIDAY) return false
        val nowMin = cal.get(Calendar.HOUR_OF_DAY) * 60 + cal.get(Calendar.MINUTE)
        val mMin = snapshot?.maghrib?.let { parseTimeStringToMinutes(it) } ?: 1080
        return if (dow == Calendar.THURSDAY) nowMin >= mMin else nowMin < mMin
    }

    fun formatArabicDaysWord(days: Int): String {
        val n = days.coerceAtLeast(1)
        if (n == 1) return "يوم واحد"
        if (n == 2) return "يومين"
        val mod = n % 100
        return when (mod) {
            in 3..10 -> "${toArabicDigits(n)} أيام"
            in 11..99 -> "${toArabicDigits(n)} يوماً"
            else -> "${toArabicDigits(n)} يوم"
        }
    }

    fun formatArabicPagesWord(pages: Int): String {
        val n = pages.coerceAtLeast(1)
        if (n == 1) return "صفحة واحدة"
        if (n == 2) return "صفحتان"
        val mod = n % 100
        return if (mod in 3..10) "${toArabicDigits(n)} صفحات" else "${toArabicDigits(n)} صفحة"
    }

    fun computeKhatmaPaceLabel(
        currentPage: Int,
        dailyPagesGoal: Int = 4,
        targetDaysLeft: Int? = null
    ): String {
        val safePage = currentPage.coerceIn(0, 604)
        val remaining = (604 - safePage).coerceAtLeast(0)
        if (remaining <= 0) return "ما شاء الله · ختمة مكتملة!"
        if (targetDaysLeft != null && targetDaysLeft > 0) {
            val needed = ((remaining + targetDaysLeft - 1) / targetDaysLeft).coerceAtLeast(1)
            return "باقٍ ${formatArabicPagesWord(needed)}/يوم"
        }
        val safeGoal = dailyPagesGoal.coerceAtLeast(1)
        val days = ((remaining + safeGoal - 1) / safeGoal).coerceAtLeast(1)
        return "على وتيرتك: الختمة خلال ${formatArabicDaysWord(days)}"
    }

    /**
     * Applies one unified theme mode (AUTO / PERIOD / DAY / NIGHT) across every active
     * Hemmaty widget instance on the home screen, then immediately refreshes all widgets.
     */
    fun applyGlobalThemeModeToAllWidgets(context: Context, mode: WidgetThemeMode) {
        val manager = android.appwidget.AppWidgetManager.getInstance(context)
        val providers = listOf(
            SalahWidgetProvider::class.java,
            PrayerHubPremiumWidgetProvider::class.java,
            CompactCountdownWidgetProvider::class.java,
            StripWidgetProvider::class.java,
            DhikrWidgetProvider::class.java,
            NextPrayerProgressWidgetProvider::class.java
        )
        for (cls in providers) {
            val ids = manager.getAppWidgetIds(android.content.ComponentName(context, cls))
            for (id in ids) {
                WidgetAppearancePrefs.saveThemeMode(context, id, mode)
            }
        }
        updateAllHemmatyWidgets(context)
    }

    fun updateAllHemmatyWidgets(context: Context) {
        SalahWidgetProvider.updateAllWidgets(context)
        CompactCountdownWidgetProvider.updateAllWidgets(context)
        StripWidgetProvider.updateAllWidgets(context)
        DhikrWidgetProvider.updateAllWidgets(context)
        PrayerHubPremiumWidgetProvider.updateAllWidgets(context)
        RamadanCountdownWidgetProvider.updateAllWidgets(context)
        NextPrayerProgressWidgetProvider.updateAllWidgets(context)
        QuranWirdWidgetProvider.updateAllWidgets(context)
    }
}
