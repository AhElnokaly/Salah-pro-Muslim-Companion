package com.salahpro.app.ring

import android.content.Context
import android.util.Log
import org.json.JSONArray
import org.json.JSONObject
import java.util.Calendar

/**
 * Dedicated SharedPreferences store for items that fired during a phone/VoIP call.
 * Isolated from 300-event ring buffers and from Khushu/overlap-suite storage.
 */
object CallFiredStore {

    private const val TAG = "CallFiredStore"
    const val PREFS_NAME = "RingCallAudioPrefs"
    private const val KEY_PENDING_ITEMS = "pending_call_fired_items_json"

    private val lock = Any()

    private fun prefs(context: Context) =
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    fun recordFiredItem(
        context: Context,
        triggerId: String,
        alarmType: String,
        title: String,
        firedAtMs: Long = System.currentTimeMillis()
    ) {
        val cal = Calendar.getInstance().apply { timeInMillis = firedAtMs }
        val timeLabel = CallAudioPolicy.formatTime12HourShort(
            hourOfDay = cal.get(Calendar.HOUR_OF_DAY),
            minute = cal.get(Calendar.MINUTE)
        )
        val displayLabel = CallAudioPolicy.resolveDisplayLabel(alarmType, title)
        val newItem = CallAudioPolicy.CallFiredItem(
            triggerId = triggerId.ifBlank { "${alarmType}_${firedAtMs}" },
            displayLabel = displayLabel,
            timeLabel = timeLabel,
            firedAtMs = firedAtMs
        )

        synchronized(lock) {
            try {
                val existing = loadRawLocked(context)
                val updated = CallAudioPolicy.addItemDeduped(existing, newItem, firedAtMs)
                saveRawLocked(context, updated)
            } catch (e: Exception) {
                Log.w(TAG, "Failed recording call-fired item", e)
            }
        }
    }

    fun getPendingItems(
        context: Context,
        nowMs: Long = System.currentTimeMillis()
    ): List<CallAudioPolicy.CallFiredItem> {
        synchronized(lock) {
            return try {
                val raw = loadRawLocked(context)
                val pruned = CallAudioPolicy.pruneExpired(raw, nowMs)
                if (pruned.size != raw.size) {
                    saveRawLocked(context, pruned)
                }
                pruned
            } catch (e: Exception) {
                Log.w(TAG, "Failed loading call-fired items", e)
                emptyList()
            }
        }
    }

    fun hasPendingItems(
        context: Context,
        nowMs: Long = System.currentTimeMillis()
    ): Boolean = getPendingItems(context, nowMs).isNotEmpty()

    fun clearPendingItems(context: Context) {
        synchronized(lock) {
            try {
                prefs(context).edit().putString(KEY_PENDING_ITEMS, "[]").commit()
            } catch (e: Exception) {
                Log.w(TAG, "Failed clearing call-fired items", e)
            }
        }
    }

    private fun loadRawLocked(context: Context): List<CallAudioPolicy.CallFiredItem> {
        val raw = prefs(context).getString(KEY_PENDING_ITEMS, "[]") ?: "[]"
        val arr = JSONArray(raw)
        val out = mutableListOf<CallAudioPolicy.CallFiredItem>()
        for (i in 0 until arr.length()) {
            val o = arr.optJSONObject(i) ?: continue
            val triggerId = o.optString("triggerId", "")
            val displayLabel = o.optString("displayLabel", "")
            val timeLabel = o.optString("timeLabel", "")
            val firedAtMs = o.optLong("firedAtMs", 0L)
            if (displayLabel.isNotEmpty() && firedAtMs > 0L) {
                out.add(
                    CallAudioPolicy.CallFiredItem(
                        triggerId = triggerId,
                        displayLabel = displayLabel,
                        timeLabel = timeLabel,
                        firedAtMs = firedAtMs
                    )
                )
            }
        }
        return out
    }

    private fun saveRawLocked(context: Context, items: List<CallAudioPolicy.CallFiredItem>) {
        val arr = JSONArray()
        for (item in items) {
            arr.put(
                JSONObject().apply {
                    put("triggerId", item.triggerId)
                    put("displayLabel", item.displayLabel)
                    put("timeLabel", item.timeLabel)
                    put("firedAtMs", item.firedAtMs)
                }
            )
        }
        prefs(context).edit().putString(KEY_PENDING_ITEMS, arr.toString()).commit()
    }
}
