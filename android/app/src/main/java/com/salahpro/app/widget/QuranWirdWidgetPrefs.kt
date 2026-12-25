package com.salahpro.app.widget

import android.content.Context
import com.salahpro.app.plugins.AthanAlarmPlugin
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale

/**
 * Isolated SharedPreferences for the stitched 4x2 Quran & Khatma Home Screen Widget.
 * Persists fabric color, Friday Surah Al-Kahf status keyed by yyyy-MM-dd, and daily
 * wird completion state synced cleanly with Hemmaty's shared widget preferences.
 */
object QuranWirdWidgetPrefs {
    private const val PREFS_NAME = "hemmaty_quran_wird_widget_prefs"

    private const val KEY_BG_HEX = "qw_bg_hex"
    private const val KEY_KAHF_STATUS = "qw_kahf_status"
    private const val KEY_KAHF_DATE = "qw_kahf_date"
    private const val KEY_VERSE_OFFSET = "qw_verse_offset"
    private const val KEY_LAST_COMPLETED_DATE = "qw_last_completed_date"
    private const val KEY_CURRENT_PAGE = "qw_current_page"
    private const val KEY_DAILY_GOAL = "qw_daily_goal"
    private const val KEY_STREAK_DAYS = "qw_streak_days"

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
        val dailyGoal: Int,
        val streakDays: Int,
        val completedToday: Boolean,
        val kahfStatus: String,
        val verseOffset: Int
    )

    private fun todayKey(): String {
        val fmt = SimpleDateFormat("yyyy-MM-dd", Locale.US)
        return fmt.format(Calendar.getInstance().time)
    }

    fun load(context: Context): State {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val appPrefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
        val today = todayKey()

        val rawBg = prefs.getString(KEY_BG_HEX, "#0d4b37") ?: "#0d4b37"
        val bg = if (PRESET_COLORS.any { it.equals(rawBg, ignoreCase = true) }) rawBg.lowercase() else "#0d4b37"

        // Prefer freshest value from widget prefs if explicitly updated from home screen,
        // falling back to shared app prefs synced from Hemmaty.
        val appPage = appPrefs.getInt("quran_wird_page", 1).coerceIn(1, 604)
        val localPage = prefs.getInt(KEY_CURRENT_PAGE, 0)
        val page = if (localPage in 1..604) localPage else appPage

        val appGoal = appPrefs.getInt("quran_wird_daily_goal", 4).coerceAtLeast(1)
        val localGoal = prefs.getInt(KEY_DAILY_GOAL, 0)
        val goal = if (localGoal >= 1) localGoal else appGoal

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

        val verseOffset = prefs.getInt(KEY_VERSE_OFFSET, 0)
        return State(
            bgHex = bg,
            currentPage = page,
            dailyGoal = goal,
            streakDays = streak,
            completedToday = completedToday,
            kahfStatus = kahfStatus,
            verseOffset = verseOffset
        )
    }

    fun markWirdCompleted(context: Context): State {
        val current = load(context)
        val today = todayKey()
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val appPrefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)

        val nextStart = current.currentPage + current.dailyGoal
        val nextPage = if (nextStart > 604) 1 else nextStart
        val nextStreak = if (current.completedToday) current.streakDays else current.streakDays + 1

        prefs.edit()
            .putInt(KEY_CURRENT_PAGE, nextPage)
            .putInt(KEY_DAILY_GOAL, current.dailyGoal)
            .putInt(KEY_STREAK_DAYS, nextStreak)
            .putString(KEY_LAST_COMPLETED_DATE, today)
            .apply()

        appPrefs.edit()
            .putInt("quran_wird_page", nextPage)
            .putInt("quran_wird_streak_days", nextStreak)
            .putBoolean("quran_wird_completed", true)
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
