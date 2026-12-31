package com.salahpro.app.widget

import android.content.Context
import com.salahpro.app.plugins.AthanAlarmPlugin
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale

/**
 * Isolated SharedPreferences for the stitched 4x2 Quran & Khatma Home Screen Widget.
 * Reads directly from the user's REAL active Khatma synced from Hemmaty (mc_khatmat / IndexedDB),
 * keeping Surah name, Khatma title, total pages, and Friday Surah Al-Kahf status in sync.
 */
object QuranWirdWidgetPrefs {
    private const val PREFS_NAME = "hemmaty_quran_wird_widget_prefs"

    private const val KEY_BG_HEX = "qw_bg_hex"
    private const val KEY_KAHF_STATUS = "qw_kahf_status"
    private const val KEY_KAHF_DATE = "qw_kahf_date"
    private const val KEY_VERSE_OFFSET = "qw_verse_offset"
    private const val KEY_LAST_COMPLETED_DATE = "qw_last_completed_date"
    private const val KEY_CURRENT_PAGE = "qw_current_page"
    private const val KEY_TOTAL_PAGES = "qw_total_pages"
    private const val KEY_DAILY_GOAL = "qw_daily_goal"
    private const val KEY_STREAK_DAYS = "qw_streak_days"
    private const val KEY_KHATMA_NAME = "qw_khatma_name"
    private const val KEY_SURAH_NAME = "qw_surah_name"
    private const val KEY_APP_SYNC_TS = "qw_app_sync_ts"
    private const val KEY_LOCAL_EDIT_TS = "qw_local_edit_ts"

    const val KAHF_NOT_STARTED = "not_started"
    const val KAHF_READING = "reading"
    const val KAHF_DONE = "done"

    val PRESET_COLORS = listOf(
        "#0d4b37", // زمردي
        "#2d1b4e", // كحلي ليلي
        "#5a3210", // عنبر دافئ
        "#faf4e6"  // رقّ عتيق
    )

    data class State(
        val bgHex: String,
        val currentPage: Int,
        val totalPages: Int,
        val dailyGoal: Int,
        val streakDays: Int,
        val completedToday: Boolean,
        val kahfStatus: String,
        val verseOffset: Int,
        val khatmaName: String,
        val surahName: String
    )

    private fun todayKey(): String {
        val fmt = SimpleDateFormat("yyyy-MM-dd", Locale.US)
        return fmt.format(Calendar.getInstance().time)
    }

    /**
     * Overwrites local cached Khatma progress whenever the real active Khatma in Hemmaty
     * syncs to native storage, ensuring the widget never gets stuck on page 1 or 13.
     */
    fun syncFromAppKhatma(
        context: Context,
        page: Int,
        totalPages: Int,
        dailyGoal: Int,
        khatmaName: String,
        surahName: String,
        streakDays: Int? = null,
        completedToday: Boolean? = null
    ) {
        val safeTotal = totalPages.coerceAtLeast(1)
        val safePage = page.coerceIn(1, safeTotal)
        val editor = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).edit()
            .putInt(KEY_CURRENT_PAGE, safePage)
            .putInt(KEY_TOTAL_PAGES, safeTotal)
            .putInt(KEY_DAILY_GOAL, dailyGoal.coerceAtLeast(1))
            .putLong(KEY_APP_SYNC_TS, System.currentTimeMillis())
        if (khatmaName.isNotBlank()) editor.putString(KEY_KHATMA_NAME, khatmaName)
        if (surahName.isNotBlank()) editor.putString(KEY_SURAH_NAME, surahName)
        if (streakDays != null && streakDays >= 0) editor.putInt(KEY_STREAK_DAYS, streakDays)
        if (completedToday != null) {
            if (completedToday) {
                editor.putString(KEY_LAST_COMPLETED_DATE, todayKey())
            } else {
                editor.putString(KEY_LAST_COMPLETED_DATE, "")
            }
        }
        editor.apply()
    }

    fun load(context: Context): State {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val appPrefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
        val today = todayKey()

        val rawBg = prefs.getString(KEY_BG_HEX, "#0d4b37") ?: "#0d4b37"
        val bg = if (PRESET_COLORS.any { it.equals(rawBg, ignoreCase = true) }) rawBg.lowercase() else "#0d4b37"

        val totalPages = appPrefs.getInt("quran_wird_total_pages", prefs.getInt(KEY_TOTAL_PAGES, 604)).coerceAtLeast(1)
        val appPage = appPrefs.getInt("quran_wird_page", 1).coerceIn(1, totalPages)
        val localPage = prefs.getInt(KEY_CURRENT_PAGE, 0)
        val appSyncTs = prefs.getLong(KEY_APP_SYNC_TS, 0L)
        val localEditTs = prefs.getLong(KEY_LOCAL_EDIT_TS, 0L)
        val page = when {
            appSyncTs >= localEditTs && appPage in 1..totalPages -> appPage
            localPage in 1..totalPages -> localPage
            else -> appPage
        }

        val appGoal = appPrefs.getInt("quran_wird_daily_goal", 4).coerceAtLeast(1)
        val localGoal = prefs.getInt(KEY_DAILY_GOAL, 0)
        val goal = if (appSyncTs >= localEditTs && appGoal >= 1) appGoal else if (localGoal >= 1) localGoal else appGoal

        val appStreak = appPrefs.getInt("quran_wird_streak_days", 0).coerceAtLeast(0)
        val localStreak = prefs.getInt(KEY_STREAK_DAYS, 0).coerceAtLeast(0)
        val streak = maxOf(appStreak, localStreak)

        val lastDoneDate = prefs.getString(KEY_LAST_COMPLETED_DATE, "") ?: ""
        val appDone = appPrefs.getBoolean("quran_wird_completed", false)
        val completedToday = (lastDoneDate == today) || appDone

        val kahfDate = prefs.getString(KEY_KAHF_DATE, "") ?: ""
        val kahfStatus = if (kahfDate == today) {
            prefs.getString(KEY_KAHF_STATUS, KAHF_NOT_STARTED) ?: KAHF_NOT_STARTED
        } else {
            KAHF_NOT_STARTED
        }

        val khatmaName = prefs.getString(KEY_KHATMA_NAME, null)
            ?.takeIf { it.isNotBlank() }
            ?: appPrefs.getString("quran_wird_name", null)?.takeIf { it.isNotBlank() }
            ?: "ورد القرآن والختمة"

        val surahName = prefs.getString(KEY_SURAH_NAME, null)
            ?.takeIf { it.isNotBlank() }
            ?: appPrefs.getString("quran_wird_surah", null)?.takeIf { it.isNotBlank() }
            ?: ""

        val verseOffset = prefs.getInt(KEY_VERSE_OFFSET, 0)
        return State(
            bgHex = bg,
            currentPage = page,
            totalPages = totalPages,
            dailyGoal = goal,
            streakDays = streak,
            completedToday = completedToday,
            kahfStatus = kahfStatus,
            verseOffset = verseOffset,
            khatmaName = khatmaName,
            surahName = surahName
        )
    }

    fun markWirdCompleted(context: Context): State {
        val current = load(context)
        val today = todayKey()
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val appPrefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)

        val nextStart = current.currentPage + current.dailyGoal
        val nextPage = if (nextStart > current.totalPages) 1 else nextStart
        val nextStreak = if (current.completedToday) current.streakDays else current.streakDays + 1

        prefs.edit()
            .putInt(KEY_CURRENT_PAGE, nextPage)
            .putInt(KEY_DAILY_GOAL, current.dailyGoal)
            .putInt(KEY_STREAK_DAYS, nextStreak)
            .putString(KEY_LAST_COMPLETED_DATE, today)
            .putLong(KEY_LOCAL_EDIT_TS, System.currentTimeMillis())
            .apply()

        appPrefs.edit()
            .putInt("quran_wird_page", nextPage)
            .putInt("quran_wird_streak_days", nextStreak)
            .putBoolean("quran_wird_completed", true)
            .apply()

        return load(context)
    }

    fun undoWirdCompleted(context: Context): State {
        val current = load(context)
        if (!current.completedToday) return current
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val appPrefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)

        val prevPage = (current.currentPage - current.dailyGoal).coerceAtLeast(1)
        val prevStreak = (current.streakDays - 1).coerceAtLeast(0)

        prefs.edit()
            .putInt(KEY_CURRENT_PAGE, prevPage)
            .putInt(KEY_STREAK_DAYS, prevStreak)
            .putString(KEY_LAST_COMPLETED_DATE, "")
            .putLong(KEY_LOCAL_EDIT_TS, System.currentTimeMillis())
            .apply()

        appPrefs.edit()
            .putInt("quran_wird_page", prevPage)
            .putInt("quran_wird_streak_days", prevStreak)
            .putBoolean("quran_wird_completed", false)
            .apply()

        return load(context)
    }

    fun cycleKahfStatus(context: Context): String {
        val current = load(context).kahfStatus
        val next = when (current) {
            KAHF_NOT_STARTED -> KAHF_READING
            KAHF_READING -> KAHF_DONE
            else -> KAHF_NOT_STARTED
        }
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_KAHF_STATUS, next)
            .putString(KEY_KAHF_DATE, todayKey())
            .apply()
        return next
    }

    fun cycleColor(context: Context): String {
        val current = load(context).bgHex
        val idx = PRESET_COLORS.indexOfFirst { it.equals(current, ignoreCase = true) }
        val next = PRESET_COLORS[(idx + 1) % PRESET_COLORS.size]
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_BG_HEX, next)
            .apply()
        return next
    }

    fun cycleVerse(context: Context) {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        prefs.edit().putInt(KEY_VERSE_OFFSET, prefs.getInt(KEY_VERSE_OFFSET, 0) + 1).apply()
    }
}
