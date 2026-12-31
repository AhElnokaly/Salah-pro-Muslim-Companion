package com.salahpro.app.plugins

import android.Manifest
import android.annotation.SuppressLint
import android.app.AlarmManager
import android.app.DownloadManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.media.MediaMetadataRetriever
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.provider.Settings
import android.util.Base64
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.getcapacitor.annotation.Permission
import com.salahpro.app.MainActivity
import com.salahpro.app.ring.RingAudioSource
import com.salahpro.app.ring.RingConstants
import com.salahpro.app.ring.RingCoordinator
import com.salahpro.app.ring.RingFlags
import com.salahpro.app.ring.RingPlaybackService
import com.salahpro.app.ring.RingRequest
import com.salahpro.app.widget.SalahWidgetProvider
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL

@CapacitorPlugin(
    name = "AthanAlarm",
    permissions = [
        Permission(
            strings = [Manifest.permission.POST_NOTIFICATIONS],
            alias = "notifications"
        ),
        Permission(
            strings = [
                Manifest.permission.ACCESS_FINE_LOCATION,
                Manifest.permission.ACCESS_COARSE_LOCATION
            ],
            alias = "location"
        )
    ]
)
class AthanAlarmPlugin : Plugin() {

    private var diagTestAthanRunnable: Runnable? = null
    private val diagMainHandler by lazy { Handler(Looper.getMainLooper()) }

    companion object {
        const val TAG = "AthanAlarmPlugin"
        const val PREFS_NAME = "AthanAlarmPrefs"
        const val KEY_SCHEDULED_COUNT = "scheduled_count"
        const val KEY_SCHEDULED_IDS = "scheduled_ids_set"
        const val KEY_SAVED_ALARMS = "saved_alarms_json"
        const val KEY_NATIVE_EVENT_LOG = "native_event_log_json"
        const val KEY_RING_DIAG_LOG = "ring_diag_log_json"
        const val KEY_LAST_RECONCILE_FAILED_COUNT = "last_reconcile_failed_count"
        const val KEY_LAST_RECONCILE_FAILED_SAMPLE = "last_reconcile_failed_sample"
        const val KEY_LAST_RECONCILE_AT_MS = "last_reconcile_at_ms"
        const val KEY_ATHAN_DURATION_PREFIX = "athan_duration_ms_"
        const val KEY_ATHAN_DURATION_SIG_PREFIX = "athan_duration_sig_"
        const val EXTRA_LIST_ORDER = "extra_list_order"

        @JvmStatic
        @Synchronized
        fun logNativeEvent(
            context: Context,
            event: String,
            details: String = "",
            error: String? = null
        ) {
            try {
                val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                val raw = prefs.getString(KEY_NATIVE_EVENT_LOG, "[]") ?: "[]"
                val array = JSONArray(raw)
                val item = JSONObject().apply {
                    put("timestampMs", System.currentTimeMillis())
                    put("event", event)
                    put("details", details)
                    if (!error.isNullOrEmpty()) {
                        put("error", error)
                    }
                }
                array.put(item)
                val trimmedArray = if (array.length() > 300) {
                    val startIdx = array.length() - 300
                    val sub = JSONArray()
                    for (i in startIdx until array.length()) {
                        sub.put(array.get(i))
                    }
                    sub
                } else {
                    array
                }
                prefs.edit().putString(KEY_NATIVE_EVENT_LOG, trimmedArray.toString()).apply()
            } catch (e: Exception) {
                Log.e(TAG, "Failed to log native event: $event", e)
            }
        }

        @JvmStatic
        fun logNativeEvent(
            context: Context,
            event: String,
            details: String = "",
            throwable: Throwable
        ) {
            val errStr = "${throwable.javaClass.simpleName}: ${throwable.message ?: "no message"}"
            logNativeEvent(context, event, details, errStr)
        }

        @JvmStatic
        fun getNativeEventLogStatic(context: Context): JSONArray {
            return try {
                val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                val raw = prefs.getString(KEY_NATIVE_EVENT_LOG, "[]") ?: "[]"
                JSONArray(raw)
            } catch (e: Exception) {
                Log.e(TAG, "Failed reading native event log", e)
                JSONArray()
            }
        }

        @JvmStatic
        @Synchronized
        fun logRingDiagEvent(
            context: Context,
            source: String,
            alarmType: String,
            alarmId: String,
            stage: String,
            timeMs: Long = System.currentTimeMillis(),
            details: String = ""
        ) {
            try {
                val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                val raw = prefs.getString(KEY_RING_DIAG_LOG, "[]") ?: "[]"
                val array = JSONArray(raw)
                val item = JSONObject().apply {
                    put("timeMs", timeMs)
                    put("source", source)
                    put("alarmType", alarmType)
                    put("alarmId", alarmId)
                    put("stage", stage)
                    if (details.isNotEmpty()) {
                        put("details", details)
                    }
                }
                array.put(item)
                val trimmedArray = if (array.length() > 300) {
                    val startIdx = array.length() - 300
                    val sub = JSONArray()
                    for (i in startIdx until array.length()) {
                        sub.put(array.get(i))
                    }
                    sub
                } else {
                    array
                }
                prefs.edit().putString(KEY_RING_DIAG_LOG, trimmedArray.toString()).apply()
            } catch (e: Exception) {
                Log.e(TAG, "Failed to log ring diagnostic event: $stage", e)
            }
        }

        @JvmStatic
        fun getRingDiagLogStatic(context: Context): JSONArray {
            return try {
                val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                val raw = prefs.getString(KEY_RING_DIAG_LOG, "[]") ?: "[]"
                JSONArray(raw)
            } catch (e: Exception) {
                Log.e(TAG, "Failed reading ring diagnostic log", e)
                JSONArray()
            }
        }

        @JvmStatic
        fun getDeterministicRequestCode(prayerKey: String, timeMs: Long): Int {
            // Generate a stable, positive 31-bit integer hash from prayerKey and minute-level timestamp
            val minuteBucket = timeMs / 60000L
            val identifier = "${prayerKey}_$minuteBucket"
            return (identifier.hashCode() and 0x7FFFFFFF) % 10000000 + 1000
        }

        @JvmStatic
        fun resolveListOrder(rawListOrder: Any?): Int {
            return when (rawListOrder) {
                is Number -> rawListOrder.toInt()
                is String -> rawListOrder.trim().toIntOrNull() ?: 0
                else -> 0
            }
        }

        @JvmStatic
        fun createAthanIntent(
            context: Context,
            prayerName: String = "الصلاة",
            isFajr: Boolean = false,
            prayerKey: String = "",
            timeMs: Long = 0L,
            alarmType: String = "",
            durationMinutes: Int = 15,
            khushuMode: String = "silent",
            soundType: String = "reminder",
            notifyMode: String = "both",
            autoKhushu: Boolean = false,
            listOrder: Int = 0
        ): Intent {
            val resolvedType = if (alarmType.isNotEmpty()) {
                alarmType
            } else if (prayerKey.startsWith("custom_")) {
                "custom"
            } else if (prayerKey.contains("prealert")) {
                "prealert"
            } else if (prayerKey.contains("postalert") || prayerKey.contains("worship")) {
                "postalert"
            } else if (prayerKey.contains("khushu")) {
                "khushu"
            } else {
                "athan"
            }
            return Intent(context, AthanAlarmReceiver::class.java).apply {
                action = AthanAlarmReceiver.ACTION_ATHAN_ALARM
                putExtra(AthanAlarmReceiver.EXTRA_PRAYER_NAME, prayerName)
                putExtra(AthanAlarmReceiver.EXTRA_IS_FAJR, isFajr)
                putExtra(AthanAlarmReceiver.EXTRA_PRAYER_KEY, prayerKey)
                putExtra(AthanAlarmReceiver.EXTRA_PRAYER_TIME, timeMs)
                putExtra(AthanAlarmReceiver.EXTRA_ALARM_TYPE, resolvedType)
                putExtra(AthanAlarmReceiver.EXTRA_DURATION_MINUTES, durationMinutes)
                putExtra(AthanAlarmReceiver.EXTRA_KHUSHU_MODE, khushuMode)
                putExtra("soundType", soundType)
                putExtra("notifyMode", notifyMode)
                putExtra("autoKhushu", autoKhushu)
                putExtra(EXTRA_LIST_ORDER, listOrder)
            }
        }

        @JvmStatic
        fun getAthanPendingIntent(
            context: Context,
            requestCode: Int,
            intent: Intent = createAthanIntent(context)
        ): PendingIntent {
            val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            } else {
                PendingIntent.FLAG_UPDATE_CURRENT
            }
            return PendingIntent.getBroadcast(
                context,
                requestCode,
                intent,
                flags
            )
        }

        @JvmStatic
        fun getScheduledAlarmsStatic(context: Context): JSONArray {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val rawJson = prefs.getString(KEY_SAVED_ALARMS, null) ?: return JSONArray()
            val now = System.currentTimeMillis()
            val activeArray = JSONArray()
            try {
                val array = JSONArray(rawJson)
                val validIdSet = prefs.getStringSet(KEY_SCHEDULED_IDS, emptySet()) ?: emptySet()
                for (i in 0 until array.length()) {
                    val obj = array.getJSONObject(i)
                    val timeMs = obj.optLong("timeMs", 0L)
                    val prayerKey = obj.optString("prayerKey", "")
                    val reqCode = getDeterministicRequestCode(prayerKey, timeMs)
                    if (timeMs > now && validIdSet.contains(reqCode.toString())) {
                        val activeItem = org.json.JSONObject(obj.toString())
                        activeItem.put("requestCode", reqCode)
                        activeArray.put(activeItem)
                    }
                }
            } catch (e: Exception) {
                Log.e(TAG, "Error parsing scheduled alarms JSON", e)
            }
            return activeArray
        }

        @JvmStatic
        fun isAlarmInActiveWindow(timeMs: Long, nowMs: Long, windowDays: Long = 14L): Boolean {
            val maxWindowMs = nowMs + (windowDays * 86400000L)
            return timeMs > nowMs && timeMs <= maxWindowMs
        }

        @JvmStatic
        fun filterAlarmsFor14DayWindow(
            items: JSONArray,
            nowMs: Long = System.currentTimeMillis(),
            windowDays: Long = 14L
        ): List<JSONObject> {
            val filtered = mutableListOf<JSONObject>()
            for (i in 0 until items.length()) {
                val item = items.optJSONObject(i) ?: continue
                val timeMs = item.optLong("timeMs", 0L)
                if (isAlarmInActiveWindow(timeMs, nowMs, windowDays)) {
                    filtered.add(item)
                }
            }
            return filtered
        }

        @JvmStatic
        fun reconcileAlarmsInternalStatic(
            context: Context,
            alarmManager: AlarmManager,
            desiredTimesArray: JSONArray
        ): Map<String, Any> {
            val now = System.currentTimeMillis()
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val currentScheduledIds = (prefs.getStringSet(KEY_SCHEDULED_IDS, emptySet()) ?: emptySet()).toMutableSet()

            // 1. Build desired Map for nearest 14 days using pure filter function
            val active14DayList = filterAlarmsFor14DayWindow(desiredTimesArray, now, 14L)
            val desiredMap = mutableMapOf<Int, org.json.JSONObject>()
            val desiredDescriptors = ArrayList<DesiredAlarmDescriptor>(active14DayList.size)
            for (item in active14DayList) {
                val timeMs = item.optLong("timeMs", 0L)
                val prayerKey = item.optString("prayerKey", "")
                val reqCode = getDeterministicRequestCode(prayerKey, timeMs)
                desiredDescriptors.add(
                    DesiredAlarmDescriptor(
                        requestCode = reqCode,
                        prayerKey = prayerKey,
                        timeMs = timeMs
                    )
                )
                desiredMap[reqCode] = item
            }
            for (collision in detectRequestCodeCollisions(desiredDescriptors)) {
                Log.w(
                    TAG,
                    "Request code collision detected: requestCode=${collision.requestCode}, existingKey=${collision.existingPrayerKey}, existingTimeMs=${collision.existingTimeMs}, incomingKey=${collision.incomingPrayerKey}, incomingTimeMs=${collision.incomingTimeMs}"
                )
                logNativeEvent(
                    context,
                    "request_code_collision",
                    "requestCode=${collision.requestCode}, existingKey=${collision.existingPrayerKey}, existingTimeMs=${collision.existingTimeMs}, incomingKey=${collision.incomingPrayerKey}, incomingTimeMs=${collision.incomingTimeMs}"
                )
            }

            var addedCount = 0
            var removedCount = 0
            var retainedCount = 0

            // 2. Identify Obsolete: in currentScheduledIds but NOT in desiredMap (including past or slid past 14 days)
            val obsoleteIds = mutableListOf<Int>()
            for (idStr in currentScheduledIds) {
                val reqCode = idStr.toIntOrNull() ?: continue
                if (!desiredMap.containsKey(reqCode)) {
                    obsoleteIds.add(reqCode)
                }
            }

            for (obsoleteCode in obsoleteIds) {
                cancelSingleAlarmStatic(context, alarmManager, obsoleteCode, skipLog = true)
                currentScheduledIds.remove(obsoleteCode.toString())
                removedCount++
            }

            if (obsoleteIds.isNotEmpty()) {
                logNativeEvent(
                    context,
                    "alarm_cancel",
                    "count=${obsoleteIds.size}, reason=reconcile_obsolete"
                )
            }

            // One-way proxy BEFORE re-scheduling over (ledger ∩ desired):
            // 'missing' proves PendingIntent was lost (e.g. Force Stop); 'present' is inconclusive (only dumpsys alarm proves OS retention).
            // 0/0 on boot is expected because AthanBootReceiver clears KEY_SCHEDULED_IDS beforehand.
            val piMissingBeforeStr = try {
                val checkFlags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_IMMUTABLE
                } else {
                    PendingIntent.FLAG_NO_CREATE
                }
                val checkIntent = Intent(context, AthanAlarmReceiver::class.java).apply {
                    action = AthanAlarmReceiver.ACTION_ATHAN_ALARM
                }
                val intersectionIds = desiredMap.keys.filter { currentScheduledIds.contains(it.toString()) }
                computePiMissingBefore(intersectionIds) { reqCode ->
                    PendingIntent.getBroadcast(context, reqCode, checkIntent, checkFlags) != null
                }
            } catch (e: Exception) {
                Log.w(TAG, "Failed checking PendingIntent before reconcile", e)
                "unknown"
            }

            // 3. Unconditionally re-assert every 14-day alarm in AlarmManager
            val newScheduledIds = mutableSetOf<String>()
            val failureTracker = ScheduleFailureTracker(maxSampleSize = 5)
            for ((reqCode, item) in desiredMap) {
                val timeMs = item.optLong("timeMs", 0L)
                val prayerName = item.optString("prayerName", "الصلاة")
                val isFajr = item.optBoolean("isFajr", false)
                val prayerKey = item.optString("prayerKey", "")
                val alarmType = item.optString("alarmType", if (prayerKey.startsWith("custom_")) "custom" else if (prayerKey.contains("prealert")) "prealert" else if (prayerKey.contains("khushu")) "khushu" else "athan")
                val durationMinutes = item.optInt("durationMinutes", 15)
                val khushuMode = item.optString("khushuMode", "silent")
                val soundType = item.optString("soundType", "reminder")
                val notifyMode = item.optString("notifyMode", "both")
                val autoKhushu = item.optBoolean("autoKhushu", false)
                val listOrder = resolveListOrder(item.opt("listOrder"))

                try {
                    val intent = createAthanIntent(
                        context = context,
                        prayerName = prayerName,
                        isFajr = isFajr,
                        prayerKey = prayerKey,
                        timeMs = timeMs,
                        alarmType = alarmType,
                        durationMinutes = durationMinutes,
                        khushuMode = khushuMode,
                        soundType = soundType,
                        notifyMode = notifyMode,
                        autoKhushu = autoKhushu,
                        listOrder = listOrder
                    )
                    val pendingIntent = getAthanPendingIntent(context, reqCode, intent)
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                        alarmManager.setExactAndAllowWhileIdle(
                            AlarmManager.RTC_WAKEUP,
                            timeMs,
                            pendingIntent
                        )
                    } else {
                        alarmManager.setExact(
                            AlarmManager.RTC_WAKEUP,
                            timeMs,
                            pendingIntent
                        )
                    }

                    if (currentScheduledIds.contains(reqCode.toString())) {
                        retainedCount++
                    } else {
                        addedCount++
                    }
                    newScheduledIds.add(reqCode.toString())
                } catch (e: Exception) {
                    failureTracker.recordFailure(reqCode, e)
                    Log.e(TAG, "Error scheduling 14-day alarm reqCode=$reqCode", e)
                    logNativeEvent(
                        context,
                        "schedule_failed",
                        "requestCode=$reqCode, prayerKey=$prayerKey, timeMs=$timeMs",
                        e
                    )
                }
            }

            val failedSampleJson = JSONArray().apply {
                for (sampleItem in failureTracker.getSample()) {
                    put(JSONObject().put("requestCode", sampleItem.requestCode).put("errorType", sampleItem.errorType))
                }
            }

            // Save updated state ledger + persisted last-reconcile failure telemetry
            prefs.edit()
                .putInt(KEY_SCHEDULED_COUNT, newScheduledIds.size)
                .putStringSet(KEY_SCHEDULED_IDS, newScheduledIds)
                .putInt(KEY_LAST_RECONCILE_FAILED_COUNT, failureTracker.failedCount)
                .putString(KEY_LAST_RECONCILE_FAILED_SAMPLE, failedSampleJson.toString())
                .putLong(KEY_LAST_RECONCILE_AT_MS, now)
                .apply()

            Log.d(TAG, "Reconcile completed: 14-day active total=${newScheduledIds.size}, added=$addedCount, removed=$removedCount, reasserted/retained=$retainedCount, failed=${failureTracker.failedCount}, pi_missing_before=$piMissingBeforeStr")
            logNativeEvent(
                context,
                "reconcile",
                "scheduled=$addedCount, cancelled=$removedCount, retained=$retainedCount, failed=${failureTracker.failedCount}, pi_missing_before=$piMissingBeforeStr, total=${newScheduledIds.size}"
            )

            return mapOf(
                "added" to addedCount,
                "removed" to removedCount,
                "retained" to retainedCount,
                "failedCount" to failureTracker.failedCount,
                "failedSampleJson" to failedSampleJson.toString(),
                "pi_missing_before" to piMissingBeforeStr,
                "total" to newScheduledIds.size
            )
        }

        private fun toFailureSampleJsArray(rawJson: String?): JSArray {
            val arr = JSArray()
            if (rawJson.isNullOrEmpty()) return arr
            try {
                val parsed = JSONArray(rawJson)
                for (i in 0 until parsed.length()) {
                    val obj = parsed.getJSONObject(i)
                    arr.put(JSObject().apply {
                        put("requestCode", obj.optInt("requestCode", 0))
                        put("errorType", obj.optString("errorType", "Exception"))
                    })
                }
            } catch (_: Exception) {
            }
            return arr
        }

        @JvmStatic
        fun restoreOrScheduleAlarms(context: Context, timesArray: JSONArray): Int {
            val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager
                ?: return 0

            val result = reconcileAlarmsInternalStatic(context, alarmManager, timesArray)
            return (result["total"] as? Number)?.toInt() ?: 0
        }

        @JvmStatic
        fun cancelAlarmsInternalStatic(context: Context, alarmManager: AlarmManager) {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val savedIds = prefs.getStringSet(KEY_SCHEDULED_IDS, emptySet()) ?: emptySet()
            val totalToCancel = savedIds.size

            for (idStr in savedIds) {
                val reqCode = idStr.toIntOrNull() ?: continue
                val intent = createAthanIntent(context)
                val pendingIntent = getAthanPendingIntent(context, reqCode, intent)
                alarmManager.cancel(pendingIntent)
                pendingIntent.cancel()
            }
            // Fallback sweep for legacy range
            val lastCount = prefs.getInt(KEY_SCHEDULED_COUNT, 150)
            val maxCancel = Math.max(lastCount + 50, 200)
            for (i in 0 until maxCancel) {
                val intent = createAthanIntent(context)
                val requestCode = 2000 + i
                val pendingIntent = getAthanPendingIntent(context, requestCode, intent)
                alarmManager.cancel(pendingIntent)
                pendingIntent.cancel()
            }

            prefs.edit()
                .remove(KEY_SCHEDULED_IDS)
                .putInt(KEY_SCHEDULED_COUNT, 0)
                .apply()

            logNativeEvent(
                context,
                "alarm_cancel",
                "count=$totalToCancel, reason=cancel_all"
            )
        }

        @JvmStatic
        fun cancelSingleAlarmStatic(
            context: Context,
            alarmManager: AlarmManager,
            reqCode: Int,
            reason: String = "user_cancel",
            skipLog: Boolean = false
        ): Boolean {
            val intent = createAthanIntent(context)
            val pendingIntent = getAthanPendingIntent(context, reqCode, intent)
            alarmManager.cancel(pendingIntent)
            pendingIntent.cancel()

            val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE) as? android.app.NotificationManager
            notificationManager?.cancel(reqCode)

            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val savedIds = prefs.getStringSet(KEY_SCHEDULED_IDS, emptySet())?.toMutableSet() ?: mutableSetOf()
            val removed = savedIds.remove(reqCode.toString())
            if (removed) {
                prefs.edit().putStringSet(KEY_SCHEDULED_IDS, savedIds).apply()
            }

            if (!skipLog) {
                logNativeEvent(
                    context,
                    "alarm_cancel",
                    "requestCode=$reqCode, reason=$reason"
                )
            }

            return true
        }

        @JvmStatic
        fun matchesAlarmId(alarmId: String, prayerKey: String, alarmType: String, snoozeOf: String = ""): Boolean {
            return when (alarmId) {
                "alarm_before_salah" -> prayerKey.startsWith("custom_alarm_before_salah_") ||
                                        prayerKey.startsWith("custom_snooze_alarm_before_salah_") ||
                                        snoozeOf == "alarm_before_salah"
                "alarm_after_salah" -> prayerKey.startsWith("custom_alarm_after_salah_") ||
                                       prayerKey.startsWith("custom_snooze_alarm_after_salah_") ||
                                       snoozeOf == "alarm_after_salah"
                "prealert" -> alarmType == "prealert" || prayerKey.contains("prealert")
                "postalert" -> alarmType == "postalert" || prayerKey.contains("postalert")
                "athan" -> alarmType.isEmpty() || alarmType == "athan"
                else -> alarmType.equals(alarmId, ignoreCase = true) ||
                        prayerKey.startsWith("custom_${alarmId}_") ||
                        prayerKey.contains(alarmId, ignoreCase = true)
            }
        }

        @JvmStatic
        fun buildDurationCacheSignature(filePath: String, fileSizeBytes: Long): String {
            return "$fileSizeBytes|$filePath"
        }

        @JvmStatic
        fun fileCacheDurationKey(filePath: String): String {
            return "${KEY_ATHAN_DURATION_PREFIX}file_${Integer.toHexString(filePath.hashCode())}"
        }

        @JvmStatic
        fun fileCacheSigKey(filePath: String): String {
            return "${KEY_ATHAN_DURATION_SIG_PREFIX}file_${Integer.toHexString(filePath.hashCode())}"
        }

        @JvmStatic
        fun shouldRemeasureAthanDuration(
            currentPath: String,
            currentSizeBytes: Long,
            cachedSignature: String?,
            cachedDurationMs: Long?
        ): Boolean {
            if (currentPath.isBlank() || currentSizeBytes <= 0L) return false
            if (cachedDurationMs == null || cachedDurationMs <= 0L) return true
            if (cachedSignature.isNullOrBlank()) return true
            return cachedSignature != buildDurationCacheSignature(currentPath, currentSizeBytes)
        }

        @JvmStatic
        fun resolveReusableAthanDurationMs(
            currentPath: String,
            currentSizeBytes: Long,
            slotCachedSignature: String?,
            slotCachedDurationMs: Long?,
            fileCachedSignature: String?,
            fileCachedDurationMs: Long?
        ): Long? {
            if (currentPath.isBlank() || currentSizeBytes <= 0L) return null
            if (!shouldRemeasureAthanDuration(currentPath, currentSizeBytes, slotCachedSignature, slotCachedDurationMs)) {
                return slotCachedDurationMs
            }
            if (!shouldRemeasureAthanDuration(currentPath, currentSizeBytes, fileCachedSignature, fileCachedDurationMs)) {
                return fileCachedDurationMs
            }
            return null
        }

        @JvmStatic
        fun measureAudioDurationMs(filePath: String?): Long? {
            if (filePath.isNullOrBlank()) return null
            val file = File(filePath)
            if (!file.exists() || !file.isFile || file.length() <= 0L) return null
            val retriever = MediaMetadataRetriever()
            return try {
                retriever.setDataSource(file.absolutePath)
                val durStr = retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)
                val durationMs = durStr?.toLongOrNull()
                if (durationMs != null && durationMs > 0L) durationMs else null
            } catch (e: Exception) {
                Log.w(TAG, "Failed to measure audio duration for $filePath", e)
                null
            } finally {
                try {
                    retriever.release()
                } catch (_: Exception) {}
            }
        }

        @JvmStatic
        fun storeFileDurationCache(
            prefs: android.content.SharedPreferences,
            filePath: String,
            fileSizeBytes: Long,
            durationMs: Long
        ) {
            if (filePath.isBlank() || fileSizeBytes <= 0L || durationMs <= 0L) return
            try {
                val sig = buildDurationCacheSignature(filePath, fileSizeBytes)
                prefs.edit()
                    .putLong(fileCacheDurationKey(filePath), durationMs)
                    .putString(fileCacheSigKey(filePath), sig)
                    .apply()
            } catch (e: Exception) {
                Log.w(TAG, "Failed storing file duration cache for $filePath", e)
            }
        }
    }

    @PluginMethod
    fun checkExactAlarmPermission(call: PluginCall) {
        val context = context
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager
        val isGranted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            alarmManager?.canScheduleExactAlarms() ?: false
        } else {
            true
        }
        val ret = JSObject()
        ret.put("granted", isGranted)
        call.resolve(ret)
    }

    @PluginMethod
    fun requestExactAlarmPermission(call: PluginCall) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            try {
                val intent = Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM).apply {
                    data = Uri.parse("package:${context.packageName}")
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(intent)
            } catch (e: Exception) {
                Log.e(TAG, "Failed to launch ACTION_REQUEST_SCHEDULE_EXACT_ALARM", e)
            }
        }
        val ret = JSObject()
        ret.put("requested", true)
        call.resolve(ret)
    }

    @PluginMethod
    fun checkBatteryOptimization(call: PluginCall) {
        val context = context
        val isIgnored = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            val pm = context.getSystemService(Context.POWER_SERVICE) as? PowerManager
            pm?.isIgnoringBatteryOptimizations(context.packageName) ?: true
        } else {
            true
        }
        val ret = JSObject()
        ret.put("isOptimized", !isIgnored)
        ret.put("isIgnoringBatteryOptimizations", isIgnored)
        call.resolve(ret)
    }

    @PluginMethod
    fun requestIgnoreBatteryOptimization(call: PluginCall) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            try {
                val pm = context.getSystemService(Context.POWER_SERVICE) as? PowerManager
                val isAlreadyIgnored = pm?.isIgnoringBatteryOptimizations(context.packageName) ?: false
                if (!isAlreadyIgnored) {
                    val intent = Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS).apply {
                        data = Uri.parse("package:${context.packageName}")
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                    context.startActivity(intent)
                }
            } catch (e: Exception) {
                Log.e(TAG, "Failed to launch ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, fallback to settings", e)
                try {
                    val fallbackIntent = Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS).apply {
                        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    }
                    context.startActivity(fallbackIntent)
                } catch (fallbackEx: Exception) {
                    Log.e(TAG, "Failed to launch battery settings fallback", fallbackEx)
                }
            }
        }
        val ret = JSObject()
        ret.put("requested", true)
        call.resolve(ret)
    }

    @PluginMethod
    fun checkNotificationPermission(call: PluginCall) {
        val context = context
        val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE) as? android.app.NotificationManager
        val areNotificationsEnabled = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            notificationManager?.areNotificationsEnabled() ?: true
        } else {
            true
        }
        val isRuntimeGranted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
        } else {
            true
        }
        val isGranted = areNotificationsEnabled && isRuntimeGranted
        val ret = JSObject()
        ret.put("granted", isGranted)
        ret.put("status", if (isGranted) "granted" else "denied")
        call.resolve(ret)
    }

    @PluginMethod
    fun requestNotificationPermission(call: PluginCall) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val isGranted = ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED

            if (isGranted) {
                val ret = JSObject()
                ret.put("granted", true)
                ret.put("status", "granted")
                call.resolve(ret)
                return
            }

            requestPermissionForAlias("notifications", call, "notificationPermsCallback")
        } else {
            val ret = JSObject()
            ret.put("granted", true)
            ret.put("status", "granted")
            call.resolve(ret)
        }
    }

    @com.getcapacitor.annotation.PermissionCallback
    private fun notificationPermsCallback(call: PluginCall) {
        val isGranted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
        } else {
            true
        }
        val ret = JSObject()
        ret.put("granted", isGranted)
        ret.put("status", if (isGranted) "granted" else "denied")
        call.resolve(ret)
    }

    @PluginMethod
    fun checkOverlayPermission(call: PluginCall) {
        val overlayGranted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            Settings.canDrawOverlays(context)
        } else {
            true
        }
        val fullScreenGranted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
            nm?.canUseFullScreenIntent() ?: true
        } else {
            true
        }
        val ret = JSObject().apply {
            put("granted", overlayGranted)
            put("canUseFullScreenIntent", fullScreenGranted)
            put("sdkInt", Build.VERSION.SDK_INT)
        }
        call.resolve(ret)
    }

    @PluginMethod
    fun requestOverlayPermission(call: PluginCall) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M || Settings.canDrawOverlays(context)) {
            val ret = JSObject().apply {
                put("requested", true)
                put("granted", true)
            }
            call.resolve(ret)
            return
        }
        try {
            val intent = Intent(
                Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:${context.packageName}")
            ).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
            call.resolve(JSObject().apply {
                put("requested", true)
                put("granted", false)
            })
        } catch (e: Exception) {
            Log.w(TAG, "ACTION_MANAGE_OVERLAY_PERMISSION unavailable, falling back to app details", e)
            try {
                val fallback = Intent(
                    Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                    Uri.parse("package:${context.packageName}")
                ).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(fallback)
                call.resolve(JSObject().apply {
                    put("requested", true)
                    put("granted", false)
                })
            } catch (ex: Exception) {
                Log.e(TAG, "Failed opening overlay permission settings", ex)
                call.reject("Failed to open overlay settings: ${ex.message}")
            }
        }
    }

    @PluginMethod
    fun requestFullScreenIntentPermission(call: PluginCall) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            call.resolve(JSObject().apply {
                put("requested", true)
                put("granted", true)
            })
            return
        }
        try {
            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
            if (nm?.canUseFullScreenIntent() == true) {
                call.resolve(JSObject().apply {
                    put("requested", true)
                    put("granted", true)
                })
                return
            }
            val intent = Intent(
                Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT,
                Uri.parse("package:${context.packageName}")
            ).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
            call.resolve(JSObject().apply {
                put("requested", true)
                put("granted", false)
            })
        } catch (e: Exception) {
            Log.w(TAG, "ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT unavailable, falling back", e)
            openNotificationSettings(call)
        }
    }

    @PluginMethod
    fun clearAthanLockScreenFlags(call: PluginCall) {
        try {
            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
            nm?.cancel(MainActivity.OVERLAY_TEST_NOTIFICATION_ID)
            (activity as? MainActivity)?.applyAthanLockScreenFlags(false)
        } catch (e: Exception) {
            Log.w(TAG, "Failed clearing lock-screen flags", e)
        }
        call.resolve(JSObject().apply { put("cleared", true) })
    }

    @PluginMethod
    fun triggerAthanOverlayTest(call: PluginCall) {
        val prayerName = call.getString("prayerName")?.trim()?.takeIf { it.isNotEmpty() } ?: "العصر"
        val delaySeconds = (call.getInt("delaySeconds", 0) ?: 0).coerceIn(0, 15)
        val appCtx = context.applicationContext

        val fireTestOverlay = Runnable {
            try {
                val channelId = "athan_overlay_test_channel_v1"
                val nm = appCtx.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && nm != null) {
                    val channel = NotificationChannel(
                        channelId,
                        "اختبار شاشة الأذان على القفل",
                        NotificationManager.IMPORTANCE_HIGH
                    ).apply {
                        description = "قناة مخصصة لاختبار ظهور شاشة الأذان على شاشة القفل وفوق التطبيقات"
                        setBypassDnd(true)
                        lockscreenVisibility = android.app.Notification.VISIBILITY_PUBLIC
                        enableVibration(true)
                        setSound(null, null)
                    }
                    nm.createNotificationChannel(channel)
                }

                val pendingFlags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                } else {
                    PendingIntent.FLAG_UPDATE_CURRENT
                }

                val openIntent = Intent(appCtx, MainActivity::class.java).apply {
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK or
                        Intent.FLAG_ACTIVITY_CLEAR_TOP or
                        Intent.FLAG_ACTIVITY_SINGLE_TOP
                    putExtra(MainActivity.EXTRA_ATHAN_OVERLAY, true)
                    putExtra(MainActivity.EXTRA_ATHAN_PRAYER_NAME, prayerName)
                    putExtra(MainActivity.EXTRA_ATHAN_IS_TEST, true)
                }
                val openPendingIntent = PendingIntent.getActivity(appCtx, 786091, openIntent, pendingFlags)

                val stopIntent = Intent(appCtx, MainActivity::class.java).apply {
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK or
                        Intent.FLAG_ACTIVITY_CLEAR_TOP or
                        Intent.FLAG_ACTIVITY_SINGLE_TOP
                    putExtra(MainActivity.EXTRA_ATHAN_STOP_TEST, true)
                }
                val stopPendingIntent = PendingIntent.getActivity(appCtx, 786092, stopIntent, pendingFlags)

                val notif = NotificationCompat.Builder(appCtx, channelId)
                    .setContentTitle("اختبار شاشة الأذان — صلاة $prayerName")
                    .setContentText("اضغط لفتح شاشة الأذان التجريبية أو أغلق الاختبار")
                    .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
                    .setPriority(NotificationCompat.PRIORITY_MAX)
                    .setCategory(NotificationCompat.CATEGORY_ALARM)
                    .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                    .setAutoCancel(true)
                    .setContentIntent(openPendingIntent)
                    .setFullScreenIntent(openPendingIntent, true)
                    .addAction(
                        android.R.drawable.ic_menu_close_clear_cancel,
                        "إنهاء الاختبار",
                        stopPendingIntent
                    )
                    .build()

                nm?.notify(MainActivity.OVERLAY_TEST_NOTIFICATION_ID, notif)

                val canOverlay = Build.VERSION.SDK_INT < Build.VERSION_CODES.M || Settings.canDrawOverlays(appCtx)
                if (canOverlay) {
                    try {
                        appCtx.startActivity(openIntent)
                    } catch (ex: Exception) {
                        Log.w(TAG, "Direct startActivity for overlay test fell back to fullScreenIntent", ex)
                    }
                }
            } catch (e: Exception) {
                Log.e(TAG, "Failed firing Athan overlay test", e)
            }
        }

        if (delaySeconds > 0) {
            diagMainHandler.postDelayed(fireTestOverlay, delaySeconds * 1000L)
        } else {
            fireTestOverlay.run()
        }

        val overlayGranted = Build.VERSION.SDK_INT < Build.VERSION_CODES.M || Settings.canDrawOverlays(appCtx)
        call.resolve(JSObject().apply {
            put("triggered", true)
            put("delaySeconds", delaySeconds)
            put("overlayGranted", overlayGranted)
        })
    }

    private fun hasLocationPermission(): Boolean {
        val fine = ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.ACCESS_FINE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        val coarse = ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.ACCESS_COARSE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        return fine || coarse
    }

    @PluginMethod
    fun checkLocationPermission(call: PluginCall) {
        val fine = ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.ACCESS_FINE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        val coarse = ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.ACCESS_COARSE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        val granted = fine || coarse
        val ret = JSObject().apply {
            put("granted", granted)
            put("fineGranted", fine)
            put("coarseGranted", coarse)
            put("status", if (granted) "granted" else "denied")
        }
        call.resolve(ret)
    }

    @PluginMethod
    fun requestAndGetLocation(call: PluginCall) {
        if (!hasLocationPermission()) {
            requestPermissionForAlias("location", call, "locationPermsCallback")
            return
        }
        fetchSingleNativeLocation(call)
    }

    @com.getcapacitor.annotation.PermissionCallback
    private fun locationPermsCallback(call: PluginCall) {
        if (!hasLocationPermission()) {
            val ret = JSObject().apply {
                put("granted", false)
                put("available", false)
                put("errorReason", "permission_denied")
            }
            call.resolve(ret)
            return
        }
        fetchSingleNativeLocation(call)
    }

    @SuppressLint("MissingPermission")
    private fun fetchSingleNativeLocation(call: PluginCall) {
        val lm = context.getSystemService(Context.LOCATION_SERVICE) as? LocationManager
        if (lm == null) {
            call.resolve(JSObject().apply {
                put("granted", true)
                put("available", false)
                put("errorReason", "unavailable")
            })
            return
        }

        val gpsEnabled = try { lm.isProviderEnabled(LocationManager.GPS_PROVIDER) } catch (_: Exception) { false }
        val networkEnabled = try { lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER) } catch (_: Exception) { false }
        val locationSystemEnabled = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            try { lm.isLocationEnabled } catch (_: Exception) { gpsEnabled || networkEnabled }
        } else {
            gpsEnabled || networkEnabled
        }

        // Check cached last known location across providers (prefer fresher / more accurate fix)
        val candidates = listOf(
            LocationManager.GPS_PROVIDER,
            LocationManager.NETWORK_PROVIDER,
            LocationManager.PASSIVE_PROVIDER
        ).mapNotNull { provider ->
            try {
                lm.getLastKnownLocation(provider)
            } catch (_: Exception) {
                null
            }
        }
        val nowMs = System.currentTimeMillis()
        val freshCached = candidates
            .filter { loc -> (nowMs - loc.time) in 0..180_000L }
            .minByOrNull { it.accuracy }

        if (freshCached != null) {
            call.resolve(JSObject().apply {
                put("granted", true)
                put("available", true)
                put("latitude", freshCached.latitude)
                put("longitude", freshCached.longitude)
                put("accuracy", freshCached.accuracy.toDouble())
                put("provider", freshCached.provider ?: "cached")
            })
            return
        }

        if (!locationSystemEnabled && !gpsEnabled && !networkEnabled) {
            val bestOlder = candidates.maxByOrNull { it.time }
            if (bestOlder != null) {
                call.resolve(JSObject().apply {
                    put("granted", true)
                    put("available", true)
                    put("latitude", bestOlder.latitude)
                    put("longitude", bestOlder.longitude)
                    put("accuracy", bestOlder.accuracy.toDouble())
                    put("provider", bestOlder.provider ?: "last_known")
                })
                return
            }
            call.resolve(JSObject().apply {
                put("granted", true)
                put("available", false)
                put("gpsDisabled", true)
                put("errorReason", "gps_disabled")
            })
            return
        }

        val mainHandler = Handler(Looper.getMainLooper())
        mainHandler.post {
            var settled = false
            lateinit var listener: LocationListener

            fun cleanup() {
                try {
                    lm.removeUpdates(listener)
                } catch (_: Exception) {
                }
            }

            listener = object : LocationListener {
                override fun onLocationChanged(location: Location) {
                    if (settled) return
                    settled = true
                    cleanup()
                    call.resolve(JSObject().apply {
                        put("granted", true)
                        put("available", true)
                        put("latitude", location.latitude)
                        put("longitude", location.longitude)
                        put("accuracy", location.accuracy.toDouble())
                        put("provider", location.provider ?: "gps")
                    })
                }

                @Deprecated("Deprecated in Java")
                override fun onStatusChanged(provider: String?, status: Int, extras: Bundle?) {}
                override fun onProviderEnabled(provider: String) {}
                override fun onProviderDisabled(provider: String) {}
            }

            try {
                if (networkEnabled) {
                    lm.requestLocationUpdates(LocationManager.NETWORK_PROVIDER, 0L, 0f, listener, Looper.getMainLooper())
                }
                if (gpsEnabled) {
                    lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 0L, 0f, listener, Looper.getMainLooper())
                }
            } catch (e: Exception) {
                Log.w(TAG, "Failed requesting native location updates", e)
            }

            mainHandler.postDelayed({
                if (settled) return@postDelayed
                settled = true
                cleanup()

                val fallbackLoc = listOf(
                    LocationManager.GPS_PROVIDER,
                    LocationManager.NETWORK_PROVIDER,
                    LocationManager.PASSIVE_PROVIDER
                ).mapNotNull { provider ->
                    try { lm.getLastKnownLocation(provider) } catch (_: Exception) { null }
                }.maxByOrNull { it.time }

                if (fallbackLoc != null) {
                    call.resolve(JSObject().apply {
                        put("granted", true)
                        put("available", true)
                        put("latitude", fallbackLoc.latitude)
                        put("longitude", fallbackLoc.longitude)
                        put("accuracy", fallbackLoc.accuracy.toDouble())
                        put("provider", fallbackLoc.provider ?: "fallback")
                    })
                } else {
                    call.resolve(JSObject().apply {
                        put("granted", true)
                        put("available", false)
                        put("gpsDisabled", !locationSystemEnabled)
                        put("errorReason", if (!locationSystemEnabled) "gps_disabled" else "unavailable")
                    })
                }
            }, 6500L)
        }
    }

    @PluginMethod
    fun openLocationSettings(call: PluginCall) {
        try {
            val openAppPerms = call.getBoolean("appPermissions", false) == true
            val intent = if (openAppPerms) {
                Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
                    data = Uri.parse("package:${context.packageName}")
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
            } else {
                Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
            }
            context.startActivity(intent)
            call.resolve(JSObject().apply { put("opened", true) })
        } catch (e: Exception) {
            try {
                val fallback = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
                    data = Uri.parse("package:${context.packageName}")
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(fallback)
                call.resolve(JSObject().apply { put("opened", true) })
            } catch (_: Exception) {
                call.resolve(JSObject().apply { put("opened", false) })
            }
        }
    }

    @PluginMethod
    fun openNotificationSettings(call: PluginCall) {
        val context = context
        try {
            val intent = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).apply {
                    putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName)
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
            } else {
                Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
                    data = Uri.parse("package:${context.packageName}")
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
            }
            context.startActivity(intent)
            val res = JSObject()
            res.put("opened", true)
            call.resolve(res)
        } catch (e: Exception) {
            try {
                val fallbackIntent = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
                    data = Uri.parse("package:${context.packageName}")
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(fallbackIntent)
                val res = JSObject()
                res.put("opened", true)
                call.resolve(res)
            } catch (fallbackEx: Exception) {
                Log.e(TAG, "Failed to open notification settings", fallbackEx)
                call.reject("Failed to open notification settings: ${e.message}")
            }
        }
    }

    @PluginMethod
    fun sendNotification(call: PluginCall) {
        val title = call.getString("title", "تطبيق هِمَّتِي") ?: "تطبيق هِمَّتِي"
        val body = call.getString("body", "") ?: ""
        val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE) as? android.app.NotificationManager
        if (notificationManager == null) {
            val res = JSObject()
            res.put("success", false)
            call.resolve(res)
            return
        }

        val channelId = "athan_general_notifications"
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = android.app.NotificationChannel(
                channelId,
                "إشعارات هِمَّتِي والتنبيهات العامة",
                android.app.NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "إشعارات الأذكار، التذكيرات الإيمانية، والإشعارات الفورية"
                enableVibration(true)
                setShowBadge(true)
            }
            notificationManager.createNotificationChannel(channel)
        }

        val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
        val pIntent = if (launchIntent != null) {
            val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            } else {
                PendingIntent.FLAG_UPDATE_CURRENT
            }
            PendingIntent.getActivity(context, (System.currentTimeMillis() % 10000).toInt(), launchIntent, flags)
        } else null

        val notifBuilder = androidx.core.app.NotificationCompat.Builder(context, channelId)
            .setSmallIcon(android.R.drawable.ic_dialog_info)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(androidx.core.app.NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(androidx.core.app.NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .setDefaults(androidx.core.app.NotificationCompat.DEFAULT_ALL)

        if (pIntent != null) {
            notifBuilder.setContentIntent(pIntent)
        }

        val notifId = (System.currentTimeMillis() % 100000).toInt() + 3000
        notificationManager.notify(notifId, notifBuilder.build())

        val res = JSObject()
        res.put("success", true)
        res.put("notificationId", notifId)
        call.resolve(res)
    }

    @PluginMethod
    fun updateWidgetData(call: PluginCall) {
        val dataObj = call.getObject("data")
        val cityName = call.getString("cityName", "مواقيت الصلاة")
        if (dataObj != null) {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val merged = try {
                val existingStr = prefs.getString("widget_data_json", null)
                val baseObj = if (!existingStr.isNullOrBlank()) org.json.JSONObject(existingStr) else org.json.JSONObject()
                val keys = dataObj.keys()
                while (keys.hasNext()) {
                    val key = keys.next()
                    val value = dataObj.opt(key)
                    if (value != null && value !== org.json.JSONObject.NULL) {
                        baseObj.put(key, value)
                    }
                }
                baseObj.toString()
            } catch (_: Exception) {
                dataObj.toString()
            }

            val prayedTodayObj = dataObj.optJSONObject("prayedToday")
            val prayedDateKey = dataObj.optString("prayedDateKey", "")
            if (prayedTodayObj != null && prayedDateKey.isNotBlank()) {
                com.salahpro.app.widget.WidgetRenderHelper.applyAppPrayedToday(context, prayedDateKey, prayedTodayObj)
            }
            val prayedYesterdayDateKey = dataObj.optString("prayedYesterdayDateKey", "")
            if (prayedYesterdayDateKey.isNotBlank() && dataObj.has("prayedYesterdayIsha")) {
                val yesterdayIshaPrayed = dataObj.optBoolean("prayedYesterdayIsha", false)
                com.salahpro.app.widget.WidgetRenderHelper.applyAppYesterdayIsha(context, prayedYesterdayDateKey, yesterdayIshaPrayed)
            }

            val editor = prefs.edit()
                .putString("widget_data_json", merged)
                .putString("widget_city_name", cityName)

            val hasActiveKhatma = dataObj.optBoolean("quran_wird_has_active", false)
            if (hasActiveKhatma || dataObj.has("quran_wird_page")) {
                val qTotal = dataObj.optInt("quran_wird_total_pages", 604).coerceAtLeast(1)
                val qPage = dataObj.optInt("quran_wird_page", 1).coerceIn(1, qTotal)
                val qGoal = dataObj.optInt("quran_wird_daily_goal", 4).coerceAtLeast(1)
                val qName = dataObj.optString("quran_wird_name", "")
                val qSurah = dataObj.optString("quran_wird_surah", "")
                val qStreak = if (dataObj.has("quran_wird_streak_days")) dataObj.optInt("quran_wird_streak_days", 0) else -1
                val qDone = if (dataObj.has("quran_wird_completed")) dataObj.optBoolean("quran_wird_completed", false) else null

                editor.putInt("quran_wird_page", qPage)
                editor.putInt("quran_wird_total_pages", qTotal)
                editor.putInt("quran_wird_daily_goal", qGoal)
                if (qName.isNotBlank()) editor.putString("quran_wird_name", qName)
                if (qSurah.isNotBlank()) editor.putString("quran_wird_surah", qSurah)
                if (qStreak >= 0) editor.putInt("quran_wird_streak_days", qStreak)
                if (qDone != null) editor.putBoolean("quran_wird_completed", qDone)

                com.salahpro.app.widget.QuranWirdWidgetPrefs.syncFromAppKhatma(
                    context = context,
                    page = qPage,
                    totalPages = qTotal,
                    dailyGoal = qGoal,
                    khatmaName = qName,
                    surahName = qSurah,
                    streakDays = if (qStreak >= 0) qStreak else null,
                    completedToday = qDone
                )
            }
            editor.apply()

            com.salahpro.app.widget.WidgetRenderHelper.updateAllHemmatyWidgets(context)
        }
        val ret = JSObject()
        ret.put("updated", true)
        call.resolve(ret)
    }

    @PluginMethod
    fun consumeWidgetPrayerLogs(call: PluginCall) {
        val logsArr = com.salahpro.app.widget.WidgetRenderHelper.peekPendingSyncLogs(context)
        val jsArr = JSArray()
        for (i in 0 until logsArr.length()) {
            val item = logsArr.optJSONObject(i) ?: continue
            jsArr.put(JSObject().apply {
                put("eventId", item.optString("eventId", ""))
                put("dateKey", item.optString("dateKey", ""))
                put("prayerKey", item.optString("prayerKey", ""))
                put("status", item.optString("status", "A"))
                put("timestamp", item.optLong("timestamp", System.currentTimeMillis()))
            })
        }
        val ret = JSObject()
        ret.put("logs", jsArr)
        call.resolve(ret)
    }

    @PluginMethod
    fun ackWidgetPrayerLogs(call: PluginCall) {
        val idsArr = call.getArray("eventIds")
        val idSet = mutableSetOf<String>()
        if (idsArr != null) {
            for (i in 0 until idsArr.length()) {
                val id = idsArr.optString(i, "").trim()
                if (id.isNotEmpty()) idSet.add(id)
            }
        }
        val removed = com.salahpro.app.widget.WidgetRenderHelper.ackPendingSyncLogs(context, idSet)
        val ret = JSObject()
        ret.put("removed", removed)
        call.resolve(ret)
    }

    @PluginMethod
    fun consumeWidgetTasbeehLogs(call: PluginCall) {
        val logsArr = com.salahpro.app.widget.WidgetRenderHelper.consumePendingTasbeehLogs(context)
        val jsArr = JSArray()
        for (i in 0 until logsArr.length()) {
            val item = logsArr.optJSONObject(i) ?: continue
            jsArr.put(JSObject().apply {
                put("dateKey", item.optString("dateKey", ""))
                put("delta", item.optInt("delta", 1))
                put("totalCount", item.optInt("totalCount", 0))
                put("timestamp", item.optLong("timestamp", System.currentTimeMillis()))
            })
        }
        val ret = JSObject()
        ret.put("logs", jsArr)
        call.resolve(ret)
    }

    @PluginMethod
    fun requestPinWidget(call: PluginCall) {
        val kind = call.getString("kind", "main")?.lowercase() ?: "main"
        val ret = JSObject()
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            ret.put("supported", false)
            ret.put("requested", false)
            call.resolve(ret)
            return
        }
        try {
            val appWidgetManager = android.appwidget.AppWidgetManager.getInstance(context)
            if (!appWidgetManager.isRequestPinAppWidgetSupported) {
                ret.put("supported", false)
                ret.put("requested", false)
                call.resolve(ret)
                return
            }
            val providerClass = when (kind) {
                "compact" -> com.salahpro.app.widget.CompactCountdownWidgetProvider::class.java
                "strip" -> com.salahpro.app.widget.StripWidgetProvider::class.java
                "dhikr" -> com.salahpro.app.widget.DhikrWidgetProvider::class.java
                "prayer_hub_premium" -> com.salahpro.app.widget.PrayerHubPremiumWidgetProvider::class.java
                "ramadan" -> com.salahpro.app.widget.RamadanCountdownWidgetProvider::class.java
                "quran_wird" -> com.salahpro.app.widget.QuranWirdWidgetProvider::class.java
                "next_prayer_progress" -> com.salahpro.app.widget.NextPrayerProgressWidgetProvider::class.java
                else -> com.salahpro.app.widget.SalahWidgetProvider::class.java
            }
            val provider = android.content.ComponentName(context, providerClass)
            val requested = appWidgetManager.requestPinAppWidget(provider, null, null)
            ret.put("supported", true)
            ret.put("requested", requested)
        } catch (_: Exception) {
            ret.put("supported", false)
            ret.put("requested", false)
        }
        call.resolve(ret)
    }

    @PluginMethod
    fun updatePrayerHubPremiumPrefs(call: PluginCall) {
        val ret = JSObject()
        try {
            val theme = call.getString("theme")
            val showMosqueImage = if (call.data.has("showMosqueImage")) call.getBoolean("showMosqueImage") else null
            val showHijriDate = if (call.data.has("showHijriDate")) call.getBoolean("showHijriDate") else null
            val showPrayerTimeline = if (call.data.has("showPrayerTimeline")) call.getBoolean("showPrayerTimeline") else null
            val showMoonPhase = if (call.data.has("showMoonPhase")) call.getBoolean("showMoonPhase") else null
            val presentationMode = call.getString("presentationMode")

            com.salahpro.app.widget.PrayerHubPremiumPrefs.update(
                context = context,
                theme = theme,
                showMosqueImage = showMosqueImage,
                showHijriDate = showHijriDate,
                showPrayerTimeline = showPrayerTimeline,
                showMoonPhase = showMoonPhase,
                presentationMode = presentationMode
            )
            com.salahpro.app.widget.PrayerHubPremiumWidgetProvider.updateAllWidgets(context)
            ret.put("success", true)
        } catch (_: Exception) {
            ret.put("success", false)
        }
        call.resolve(ret)
    }

    @PluginMethod
    fun updateRamadanWidgetPrefs(call: PluginCall) {
        val ret = JSObject()
        try {
            val bgHex = call.getString("bgHex")
            val texture = call.getString("texture")
            val showBraid = if (call.data.has("showBraid")) call.getBoolean("showBraid") else null
            val sightingOffset = if (call.data.has("sightingOffset")) call.getInt("sightingOffset") else null
            val useEasternDigits = if (call.data.has("useEasternDigits")) call.getBoolean("useEasternDigits") else null
            val autoSeasonalColor = if (call.data.has("autoSeasonalColor")) call.getBoolean("autoSeasonalColor") else null
            val mode = call.getString("mode")

            com.salahpro.app.widget.RamadanWidgetPrefs.update(
                context = context,
                bgHex = bgHex,
                texture = texture,
                showBraid = showBraid,
                sightingOffset = sightingOffset,
                useEasternDigits = useEasternDigits,
                autoSeasonalColor = autoSeasonalColor,
                mode = mode
            )
            com.salahpro.app.widget.RamadanCountdownWidgetProvider.updateAllWidgets(context)
            ret.put("success", true)
        } catch (_: Exception) {
            ret.put("success", false)
        }
        call.resolve(ret)
    }

    @PluginMethod
    fun updateOngoingPrayerNotification(call: PluginCall) {
        val enabled = call.getBoolean("enabled", true) ?: true
        val title = call.getString("title", "مواقيت الصلاة") ?: "مواقيت الصلاة"
        val body = call.getString("body", "") ?: ""
        val targetTimestamp = call.getDouble("targetTimestamp")?.toLong() ?: 0L

        val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE) as? android.app.NotificationManager
        if (notificationManager == null) {
            val res = JSObject()
            res.put("success", false)
            call.resolve(res)
            return
        }

        val channelId = "athan_ongoing_prayer_bar"
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = android.app.NotificationChannel(
                channelId,
                "شريط الصلاة الحي الدائم",
                android.app.NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "يعرض وقت الصلاة القادمة والعد التنازلي بشكل دائم في ستارة الإشعارات"
                setShowBadge(false)
            }
            notificationManager.createNotificationChannel(channel)
        }

        val notificationId = 888801

        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        prefs.edit().putBoolean("ongoing_prayer_bar_enabled", enabled).apply()

        if (!enabled) {
            notificationManager.cancel(notificationId)
            val res = JSObject()
            res.put("success", true)
            res.put("cleared", true)
            call.resolve(res)
            return
        }

        val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
        val pIntent = if (launchIntent != null) {
            val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            } else {
                PendingIntent.FLAG_UPDATE_CURRENT
            }
            PendingIntent.getActivity(context, 0, launchIntent, flags)
        } else null

        val notifBuilder = androidx.core.app.NotificationCompat.Builder(context, channelId)
            .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(androidx.core.app.NotificationCompat.BigTextStyle().bigText(body))
            .setOngoing(true)
            .setPriority(androidx.core.app.NotificationCompat.PRIORITY_LOW)
            .setOnlyAlertOnce(true)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N && targetTimestamp > System.currentTimeMillis()) {
            notifBuilder.setWhen(targetTimestamp)
                .setShowWhen(true)
                .setUsesChronometer(true)
                .setChronometerCountDown(true)
                .setSubText("الوقت المتبقي")
        }

        if (pIntent != null) {
            notifBuilder.setContentIntent(pIntent)
        }

        notificationManager.notify(notificationId, notifBuilder.build())
        val res = JSObject()
        res.put("success", true)
        res.put("posted", true)
        call.resolve(res)
    }

    @PluginMethod
    fun scheduleAthanAlarms(call: PluginCall) {
        val timesArray: JSArray? = call.getArray("times")
        if (timesArray == null || timesArray.length() == 0) {
            call.reject("No times provided for scheduling")
            return
        }

        val context = context
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager
        if (alarmManager == null) {
            call.reject("AlarmManager service not available")
            return
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && !alarmManager.canScheduleExactAlarms()) {
            val ret = JSObject()
            ret.put("scheduledCount", 0)
            ret.put("addedCount", 0)
            ret.put("removedCount", 0)
            ret.put("retainedCount", 0)
            ret.put("failedCount", 0)
            ret.put("failedSample", JSArray())
            ret.put("exactAlarmPermissionMissing", true)
            call.resolve(ret)
            return
        }

        // True State Reconciliation: Diff desired vs current scheduled
        val reconcileResult = reconcileAlarmsInternalStatic(context, alarmManager, timesArray)
        val scheduledCount = (reconcileResult["total"] as? Number)?.toInt() ?: 0

        // Save calculation parameters for offline renewal
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val editor = prefs.edit()
        
        if (call.hasOption("lat")) {
            editor.putFloat("lat", call.getDouble("lat", 30.0444)?.toFloat() ?: 30.0444f)
        }
        if (call.hasOption("lng")) {
            editor.putFloat("lng", call.getDouble("lng", 31.2357)?.toFloat() ?: 31.2357f)
        }
        if (call.hasOption("calcMethod")) {
            editor.putString("calcMethod", call.getString("calcMethod", "Egypt"))
        }
        if (call.hasOption("madhab")) {
            editor.putString("madhab", call.getString("madhab", "standard"))
        }
        if (call.hasOption("timeZoneId")) {
            editor.putString("timeZoneId", call.getString("timeZoneId"))
        }
        if (call.hasOption("fajrOffset")) {
            editor.putFloat("fajrOffset", call.getDouble("fajrOffset", 0.0)?.toFloat() ?: 0f)
        }
        if (call.hasOption("dhuhrOffset")) {
            editor.putFloat("dhuhrOffset", call.getDouble("dhuhrOffset", 0.0)?.toFloat() ?: 0f)
        }
        if (call.hasOption("asrOffset")) {
            editor.putFloat("asrOffset", call.getDouble("asrOffset", 0.0)?.toFloat() ?: 0f)
        }
        if (call.hasOption("maghribOffset")) {
            editor.putFloat("maghribOffset", call.getDouble("maghribOffset", 0.0)?.toFloat() ?: 0f)
        }
        if (call.hasOption("ishaOffset")) {
            editor.putFloat("ishaOffset", call.getDouble("ishaOffset", 0.0)?.toFloat() ?: 0f)
        }
        // B6: System prealert and postalert prefs saving removed; not read anywhere in Kotlin.
        if (call.hasOption("khushuAutoWithIqama")) {
            editor.putBoolean("khushuAutoWithIqama", call.getBoolean("khushuAutoWithIqama", false) ?: false)
        }
        if (call.hasOption("khushuMode")) {
            editor.putString("khushuMode", call.getString("khushuMode", "silent") ?: "silent")
        }
        val prayers = listOf("Fajr", "Dhuhr", "Asr", "Maghrib", "Isha")
        for (prayer in prayers) {
            val key = "athan_enabled_$prayer"
            if (call.hasOption(key)) {
                editor.putBoolean(key, call.getBoolean(key, true) ?: true)
            } else if (!prefs.contains(key)) {
                editor.putBoolean(key, true)
            }
        }
        editor.putString(KEY_SAVED_ALARMS, timesArray.toString())
        editor.apply()

        val ret = JSObject()
        ret.put("scheduledCount", scheduledCount)
        ret.put("addedCount", reconcileResult["added"] ?: 0)
        ret.put("removedCount", reconcileResult["removed"] ?: 0)
        ret.put("retainedCount", reconcileResult["retained"] ?: 0)
        ret.put("failedCount", (reconcileResult["failedCount"] as? Number)?.toInt() ?: 0)
        ret.put("failedSample", toFailureSampleJsArray(reconcileResult["failedSampleJson"] as? String))
        ret.put("exactAlarmPermissionMissing", false)
        call.resolve(ret)
    }

    @PluginMethod
    fun updateAthanPreferences(call: PluginCall) {
        try {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val editor = prefs.edit()
            val prayers = listOf("Fajr", "Dhuhr", "Asr", "Maghrib", "Isha")
            for (prayer in prayers) {
                val key = "athan_enabled_$prayer"
                if (call.hasOption(key)) {
                    editor.putBoolean(key, call.getBoolean(key, true) ?: true)
                }
            }
            // commit() (synchronous) on purpose: JS awaits this before re-orchestrating alarms.
            val committed = editor.commit()
            val ret = JSObject()
            ret.put("success", committed)
            call.resolve(ret)
        } catch (e: Exception) {
            Log.e(TAG, "Failed to update athan preferences", e)
            call.reject("Failed to update athan preferences: ${e.message}", e)
        }
    }

    @PluginMethod
    fun getScheduledAlarms(call: PluginCall) {
        val activeAlarms = getScheduledAlarmsStatic(context)
        val ret = JSObject()
        val alarmsJsArray = JSArray()
        for (i in 0 until activeAlarms.length()) {
            alarmsJsArray.put(activeAlarms.getJSONObject(i))
        }
        ret.put("alarms", alarmsJsArray)
        ret.put("count", alarmsJsArray.length())
        call.resolve(ret)
    }

    @PluginMethod
    fun reconcileAthanAlarms(call: PluginCall) {
        val timesArray: JSArray? = call.getArray("times")
        if (timesArray == null) {
            call.reject("Missing 'times' parameter for reconciliation")
            return
        }

        val context = context
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager
        if (alarmManager == null) {
            call.reject("AlarmManager service not available")
            return
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && !alarmManager.canScheduleExactAlarms()) {
            val ret = JSObject()
            ret.put("scheduledCount", 0)
            ret.put("addedCount", 0)
            ret.put("removedCount", 0)
            ret.put("retainedCount", 0)
            ret.put("failedCount", 0)
            ret.put("failedSample", JSArray())
            ret.put("pi_missing_before", "unknown")
            ret.put("exactAlarmPermissionMissing", true)
            call.resolve(ret)
            return
        }

        val result = reconcileAlarmsInternalStatic(context, alarmManager, timesArray)
        val ret = JSObject()
        ret.put("scheduledCount", (result["total"] as? Number)?.toInt() ?: 0)
        ret.put("addedCount", (result["added"] as? Number)?.toInt() ?: 0)
        ret.put("removedCount", (result["removed"] as? Number)?.toInt() ?: 0)
        ret.put("retainedCount", (result["retained"] as? Number)?.toInt() ?: 0)
        ret.put("failedCount", (result["failedCount"] as? Number)?.toInt() ?: 0)
        ret.put("failedSample", toFailureSampleJsArray(result["failedSampleJson"] as? String))
        ret.put("pi_missing_before", result["pi_missing_before"] as? String ?: "unknown")
        ret.put("exactAlarmPermissionMissing", false)
        call.resolve(ret)
    }

    @PluginMethod
    fun cancelAllAlarms(call: PluginCall) {
        val context = context
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager
        if (alarmManager != null) {
            cancelAlarmsInternalStatic(context, alarmManager)
        }
        val ret = JSObject()
        ret.put("cancelled", true)
        call.resolve(ret)
    }

    @PluginMethod
    fun cancelAlarm(call: PluginCall) {
        val alarmId = call.getString("alarmId")
        val reqCode = call.getInt("requestCode") ?: alarmId?.toIntOrNull()

        val context = context
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager

        if (reqCode != null) {
            var success = false
            if (alarmManager != null) {
                success = cancelSingleAlarmStatic(context, alarmManager, reqCode, reason = "cancel_request_code")
            }
            val ret = JSObject()
            ret.put("cancelled", success)
            ret.put("requestCode", reqCode)
            call.resolve(ret)
            return
        }

        if (!alarmId.isNullOrBlank()) {
            var cancelledCount = 0
            if (alarmManager != null) {
                val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                val rawJson = prefs.getString(KEY_SAVED_ALARMS, null)
                if (rawJson != null) {
                    try {
                        val array = JSONArray(rawJson)
                        val remaining = JSONArray()
                        for (i in 0 until array.length()) {
                            val item = array.getJSONObject(i)
                            val pKey = item.optString("prayerKey", "")
                            val aType = item.optString("alarmType", "")
                            val matches = matchesAlarmId(alarmId, pKey, aType, item.optString("snoozeOf", ""))
                            if (matches) {
                                val timeMs = item.optLong("timeMs", 0L)
                                val code = getDeterministicRequestCode(pKey, timeMs)
                                cancelSingleAlarmStatic(context, alarmManager, code, skipLog = true)
                                cancelledCount++
                            } else {
                                remaining.put(item)
                            }
                        }
                        prefs.edit().putString(KEY_SAVED_ALARMS, remaining.toString()).apply()

                        if (cancelledCount > 0) {
                            logNativeEvent(
                                context,
                                "alarm_cancel",
                                "count=$cancelledCount, reason=cancel_by_alarmId($alarmId)"
                            )
                        }
                    } catch (e: Exception) {
                        Log.e(TAG, "Error cancelling alarms for alarmId=$alarmId", e)
                    }
                }
            }
            val ret = JSObject()
            ret.put("cancelled", true)
            ret.put("cancelledCount", cancelledCount)
            ret.put("alarmId", alarmId)
            call.resolve(ret)
            return
        }

        call.reject("Missing alarmId or requestCode parameter")
    }

    @PluginMethod
    fun stopAthan(call: PluginCall) {
        try {
            diagTestAthanRunnable?.let { diagMainHandler.removeCallbacks(it) }
            diagTestAthanRunnable = null
            AthanForegroundService.stopService(context)
            if (RingFlags.isCoordinatorEnabled(context) ||
                RingCoordinator.isAudioActive() ||
                RingPlaybackService.isServiceRunning
            ) {
                RingCoordinator.stopCurrent(context, "user_stop")
            }
            val ret = JSObject()
            ret.put("stopped", true)
            call.resolve(ret)
        } catch (e: Exception) {
            call.reject("Failed to stop athan service", e)
        }
    }

    @PluginMethod
    fun stopCustomAlarm(call: PluginCall) {
        val alarmId = call.getString("alarmId")?.trim().orEmpty()
        val snoozeOf = call.getString("snoozeOf")?.trim()
        if (alarmId.isEmpty()) {
            call.reject("Missing alarmId")
            return
        }
        try {
            if (RingFlags.isCoordinatorEnabled(context)) {
                RingCoordinator.stopOrDropCustomAlarm(
                    context = context,
                    alarmId = alarmId,
                    snoozeOf = snoozeOf,
                    reason = "user_stop_custom"
                )
            }
            val ret = JSObject()
            ret.put("stopped", true)
            call.resolve(ret)
        } catch (e: Exception) {
            call.reject("Failed to stop custom alarm", e)
        }
    }

    @PluginMethod
    fun isNativeAthanRunning(call: PluginCall) {
        val ret = JSObject()
        val isRunning = AthanForegroundService.isServiceRunning ||
            RingCoordinator.isAudioActive() ||
            RingPlaybackService.isServiceRunning
        ret.put("isRunning", isRunning)
        call.resolve(ret)
    }

    @PluginMethod
    fun saveAthanFileChunk(call: PluginCall) {
        val muezzinId = call.getString("muezzinId")
        if (muezzinId.isNullOrBlank()) {
            call.reject("Missing muezzinId")
            return
        }
        val idRegex = Regex("^[A-Za-z0-9_-]{1,64}$")
        if (!idRegex.matches(muezzinId)) {
            call.reject("Invalid muezzinId: must match ^[A-Za-z0-9_-]{1,64}$")
            return
        }

        val chunkBase64 = call.getString("chunkBase64")
        if (chunkBase64 == null) {
            call.reject("Missing chunkBase64")
            return
        }

        val index = call.getInt("index", 0) ?: 0
        val isLast = call.getBoolean("isLast", false) ?: false

        val dir = File(context.filesDir, "athan")
        if (!dir.exists()) {
            dir.mkdirs()
        }
        val partFile = File(dir, "$muezzinId.part")
        val audioFile = File(dir, "$muezzinId.audio")

        try {
            val bytes = Base64.decode(chunkBase64, Base64.DEFAULT)
            // index == 0 truncates partFile; index > 0 appends to partFile
            FileOutputStream(partFile, index > 0).use { fos ->
                fos.write(bytes)
                fos.flush()
            }

            if (isLast) {
                val size = partFile.length()
                if (size <= 10 * 1024 || size >= 25 * 1024 * 1024) {
                    partFile.delete()
                    call.reject("Invalid file size: $size bytes (must be > 10KB and < 25MB)")
                    return
                }

                // Verify with MediaMetadataRetriever
                val durationMs = measureAudioDurationMs(partFile.absolutePath) ?: 0L

                if (durationMs <= 0L) {
                    partFile.delete()
                    call.reject("Corrupt audio file: duration <= 0")
                    return
                }

                // Atomically rename
                if (audioFile.exists()) {
                    audioFile.delete()
                }
                val renamed = partFile.renameTo(audioFile)
                if (!renamed) {
                    partFile.copyTo(audioFile, overwrite = true)
                    partFile.delete()
                }

                try {
                    val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                    storeFileDurationCache(prefs, audioFile.absolutePath, audioFile.length(), durationMs)
                } catch (e: Exception) {
                    Log.w(TAG, "Non-fatal: failed caching chunk duration for $muezzinId", e)
                }

                val ret = JSObject()
                ret.put("path", audioFile.absolutePath)
                ret.put("saved", true)
                call.resolve(ret)
            } else {
                val ret = JSObject()
                ret.put("saved", true)
                ret.put("chunk", index)
                call.resolve(ret)
            }
        } catch (e: Exception) {
            Log.e(TAG, "Error saving athan file chunk for $muezzinId at index $index", e)
            try {
                if (partFile.exists()) {
                    partFile.delete()
                }
            } catch (_: Exception) {}
            call.reject("Failed to save athan chunk: ${e.message}", e)
        }
    }

    @PluginMethod
    fun saveAthanFile(call: PluginCall) {
        val type = call.getString("type") ?: "general"
        val base64Data = call.getString("base64Data")
        if (base64Data.isNullOrBlank()) {
            call.reject("Missing base64Data")
            return
        }

        val dir = File(context.filesDir, "athan")
        if (!dir.exists()) dir.mkdirs()
        val partFile = File(dir, "$type.part")
        val audioFile = File(dir, "$type.audio")

        try {
            val bytes = Base64.decode(base64Data, Base64.DEFAULT)
            FileOutputStream(partFile, false).use { fos ->
                fos.write(bytes)
                fos.flush()
            }

            val size = partFile.length()
            if (size <= 10 * 1024 || size >= 25 * 1024 * 1024) {
                partFile.delete()
                call.reject("Invalid file size: $size bytes (must be > 10KB and < 25MB)")
                return
            }

            val durationMs = measureAudioDurationMs(partFile.absolutePath) ?: 0L

            if (durationMs <= 0L) {
                partFile.delete()
                call.reject("Corrupt audio file: duration <= 0")
                return
            }

            if (audioFile.exists()) audioFile.delete()
            if (!partFile.renameTo(audioFile)) {
                partFile.copyTo(audioFile, overwrite = true)
                partFile.delete()
            }

            try {
                val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                storeFileDurationCache(prefs, audioFile.absolutePath, audioFile.length(), durationMs)
            } catch (e: Exception) {
                Log.w(TAG, "Non-fatal: failed caching athan file duration for $type", e)
            }

            val ret = JSObject()
            ret.put("path", audioFile.absolutePath)
            ret.put("saved", true)
            call.resolve(ret)
        } catch (e: Exception) {
            if (partFile.exists()) partFile.delete()
            call.reject("Failed to save athan file: ${e.message}", e)
        }
    }

    @PluginMethod
    fun setNativeAthanFiles(call: PluginCall) {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val editor = prefs.edit()
        val keys = listOf("general", "fajr", "dhuhr", "asr", "maghrib", "isha")

        val pathsObj = call.getObject("paths")
        val inCallMeasured = mutableMapOf<String, Long?>()

        for (k in keys) {
            var path: String? = null
            var keyPresent = false

            if (pathsObj != null && pathsObj.has(k)) {
                path = pathsObj.getString(k)
                keyPresent = true
            }

            // Backward compatibility with old { generalPath, fajrPath }
            if (!keyPresent && k == "general" && call.hasOption("generalPath")) {
                path = call.getString("generalPath")
                keyPresent = true
            } else if (!keyPresent && k == "fajr" && call.hasOption("fajrPath")) {
                path = call.getString("fajrPath")
                keyPresent = true
            }

            val prefKey = "athan_file_$k"
            val durationPrefKey = "$KEY_ATHAN_DURATION_PREFIX$k"
            val sigPrefKey = "$KEY_ATHAN_DURATION_SIG_PREFIX$k"
            if (keyPresent && path != null) {
                if (path.isNotEmpty()) {
                    editor.putString(prefKey, path)
                    try {
                        val file = File(path)
                        val currentSize = if (file.exists() && file.isFile) file.length() else 0L
                        if (currentSize > 0L) {
                            val sig = buildDurationCacheSignature(path, currentSize)
                            val slotSig = prefs.getString(sigPrefKey, null)
                            val slotDur = if (prefs.contains(durationPrefKey)) prefs.getLong(durationPrefKey, -1L) else null
                            val cacheDurKey = fileCacheDurationKey(path)
                            val cacheSigKey = fileCacheSigKey(path)
                            val fileSig = prefs.getString(cacheSigKey, null)
                            val fileDur = if (prefs.contains(cacheDurKey)) prefs.getLong(cacheDurKey, -1L) else null

                            val cachedDur = inCallMeasured[sig] ?: resolveReusableAthanDurationMs(
                                currentPath = path,
                                currentSizeBytes = currentSize,
                                slotCachedSignature = slotSig,
                                slotCachedDurationMs = slotDur,
                                fileCachedSignature = fileSig,
                                fileCachedDurationMs = fileDur
                            )

                            val resolvedDuration = if (cachedDur != null && cachedDur > 0L) {
                                cachedDur
                            } else if (inCallMeasured.containsKey(sig)) {
                                null
                            } else {
                                val measured = measureAudioDurationMs(path)
                                inCallMeasured[sig] = measured
                                measured
                            }

                            if (resolvedDuration != null && resolvedDuration > 0L) {
                                editor.putLong(durationPrefKey, resolvedDuration)
                                editor.putString(sigPrefKey, sig)
                                editor.putLong(cacheDurKey, resolvedDuration)
                                editor.putString(cacheSigKey, sig)
                            } else {
                                editor.remove(durationPrefKey)
                                editor.remove(sigPrefKey)
                            }
                        } else {
                            editor.remove(durationPrefKey)
                            editor.remove(sigPrefKey)
                        }
                    } catch (e: Exception) {
                        Log.w(TAG, "Non-fatal: failed resolving duration for slot $k ($path)", e)
                    }
                } else {
                    // Explicit empty string "" removes athan_file_<k> and its duration metadata
                    editor.remove(prefKey)
                    editor.remove(durationPrefKey)
                    editor.remove(sigPrefKey)
                }
            }
            // If key is absent/null in paths, LEAVE UNCHANGED in prefs!
        }
        editor.apply()

        // Delete files in filesDir/athan/ that are not referenced by any pref
        try {
            val referencedPaths = mutableSetOf<String>()
            for (k in keys) {
                val p = prefs.getString("athan_file_$k", null)
                if (!p.isNullOrEmpty()) {
                    try {
                        referencedPaths.add(File(p).canonicalPath)
                    } catch (_: Exception) {
                        referencedPaths.add(p)
                    }
                }
            }

            val dir = File(context.filesDir, "athan")
            if (dir.exists() && dir.isDirectory) {
                dir.listFiles()?.forEach { f ->
                    try {
                        if (!referencedPaths.contains(f.canonicalPath) && !f.name.endsWith(".part")) {
                            val removedPath = f.absolutePath
                            f.delete()
                            prefs.edit()
                                .remove(fileCacheDurationKey(removedPath))
                                .remove(fileCacheSigKey(removedPath))
                                .apply()
                            Log.d(TAG, "Deleted unreferenced athan file: ${f.name}")
                        }
                    } catch (e: Exception) {
                        Log.w(TAG, "Error cleaning unreferenced athan file: ${f.name}", e)
                    }
                }
            }
        } catch (e: Exception) {
            Log.w(TAG, "Error during unreferenced athan file pruning", e)
        }

        val ret = JSObject()
        ret.put("saved", true)
        call.resolve(ret)
    }

    @PluginMethod
    fun listAthanCache(call: PluginCall) {
        val ret = JSObject()
        try {
            val dir = File(context.filesDir, "athan")
            if (dir.exists() && dir.isDirectory) {
                dir.listFiles()?.forEach { f ->
                    if (f.isFile && f.name.endsWith(".audio")) {
                        val muezzinId = f.name.removeSuffix(".audio")
                        val item = JSObject()
                        item.put("exists", true)
                        item.put("sizeBytes", f.length())
                        ret.put(muezzinId, item)
                    }
                }
            }
        } catch (e: Exception) {
            Log.e(TAG, "Error listing athan cache", e)
        }
        call.resolve(ret)
    }

    @PluginMethod
    fun getNativeAthanFiles(call: PluginCall) {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val keys = listOf("general", "fajr", "dhuhr", "asr", "maghrib", "isha")
        val ret = JSObject()
        for (k in keys) {
            val path = prefs.getString("athan_file_$k", null)
            val durationPrefKey = "$KEY_ATHAN_DURATION_PREFIX$k"
            val storedDurationMs = if (!path.isNullOrEmpty() && prefs.contains(durationPrefKey)) {
                prefs.getLong(durationPrefKey, -1L).takeIf { it > 0L }
            } else {
                null
            }
            val info = JSObject()
            info.put("path", path ?: "")
            if (!path.isNullOrEmpty()) {
                val f = File(path)
                val exists = f.exists()
                info.put("exists", exists)
                info.put("sizeBytes", if (exists) f.length() else 0L)
            } else {
                info.put("exists", false)
                info.put("sizeBytes", 0L)
            }
            info.put("durationMs", storedDurationMs ?: JSONObject.NULL)
            ret.put(k, info)
        }
        call.resolve(ret)
    }

    @PluginMethod
    fun getLastAthanPlay(call: PluginCall) {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val raw = prefs.getString("athan_last_play", null)
        val ret = JSObject()
        if (!raw.isNullOrEmpty()) {
            try {
                val json = JSONObject(raw)
                ret.put("hasRecord", true)
                ret.put("prayer", json.optString("prayer", ""))
                ret.put("source", json.optString("source", ""))
                ret.put("track", json.optString("track", ""))
                ret.put("timestampMs", json.optLong("timestampMs", 0L))
            } catch (e: Exception) {
                ret.put("hasRecord", false)
            }
        } else {
            ret.put("hasRecord", false)
        }
        call.resolve(ret)
    }

    @PluginMethod
    fun getAlarmDiagnostics(call: PluginCall) {
        val context = context
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager
        val powerManager = context.getSystemService(Context.POWER_SERVICE) as? PowerManager
        val usageStatsManager = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP_MR1) {
            context.getSystemService(Context.USAGE_STATS_SERVICE) as? android.app.usage.UsageStatsManager
        } else null

        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val ret = JSObject()

        // 1. Saved alarms from SharedPreferences
        val rawJson = prefs.getString(KEY_SAVED_ALARMS, "[]") ?: "[]"
        val scheduledIds = prefs.getStringSet(KEY_SCHEDULED_IDS, emptySet()) ?: emptySet()
        val alarmsArray = JSArray()
        try {
            val parsedArray = JSONArray(rawJson)
            for (i in 0 until parsedArray.length()) {
                val item = parsedArray.getJSONObject(i)
                val timeMs = item.optLong("timeMs", 0L)
                val prayerKey = item.optString("prayerKey", "")
                val reqCode = getDeterministicRequestCode(prayerKey, timeMs)
                val jsItem = JSObject()
                jsItem.put("requestCode", reqCode)
                jsItem.put("prayerKey", prayerKey)
                jsItem.put("prayerName", item.optString("prayerName", ""))
                jsItem.put("timeMs", timeMs)
                jsItem.put("isFajr", item.optBoolean("isFajr", false))
                jsItem.put("alarmType", item.optString("alarmType", "athan"))
                jsItem.put("soundType", item.optString("soundType", "reminder"))
                jsItem.put("notifyMode", item.optString("notifyMode", "both"))
                jsItem.put("autoKhushu", item.optBoolean("autoKhushu", false))
                jsItem.put("durationMinutes", item.optInt("durationMinutes", 15))
                jsItem.put("khushuMode", item.optString("khushuMode", "silent"))
                jsItem.put("isCurrentlyScheduled", scheduledIds.contains(reqCode.toString()))
                alarmsArray.put(jsItem)
            }
        } catch (e: Exception) {
            Log.e(TAG, "Error in getAlarmDiagnostics parsing saved alarms", e)
        }
        ret.put("savedAlarms", alarmsArray)

        // 2. Next system alarm clock (from AlarmManager.getNextAlarmClock)
        val nextAlarmClockMs = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            alarmManager?.nextAlarmClock?.triggerTime ?: 0L
        } else 0L
        ret.put("nextAlarmClockMs", nextAlarmClockMs)

        // 3. Fire events log
        val fireEventsJson = prefs.getString("athan_fire_events", "[]") ?: "[]"
        val fireEventsArray = JSArray()
        try {
            val parsedEvents = JSONArray(fireEventsJson)
            for (i in 0 until parsedEvents.length()) {
                val eventObj = parsedEvents.getJSONObject(i)
                val jsEvent = JSObject()
                jsEvent.put("timestampMs", eventObj.optLong("timestampMs", 0L))
                jsEvent.put("prayerName", eventObj.optString("prayerName", ""))
                jsEvent.put("prayerKey", eventObj.optString("prayerKey", ""))
                jsEvent.put("alarmType", eventObj.optString("alarmType", ""))
                jsEvent.put("decision", eventObj.optString("decision", ""))
                jsEvent.put("reason", eventObj.optString("reason", ""))
                fireEventsArray.put(jsEvent)
            }
        } catch (e: Exception) {
            Log.e(TAG, "Error in getAlarmDiagnostics parsing fire events", e)
        }
        ret.put("fireEvents", fireEventsArray)

        // 4. Power & Battery Optimization
        val isIgnoringBatteryOptimizations = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            powerManager?.isIgnoringBatteryOptimizations(context.packageName) ?: false
        } else true
        ret.put("isIgnoringBatteryOptimizations", isIgnoringBatteryOptimizations)

        // 5. Exact alarm permission
        val canScheduleExactAlarms = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            alarmManager?.canScheduleExactAlarms() ?: false
        } else true
        ret.put("canScheduleExactAlarms", canScheduleExactAlarms)

        // 6. App standby bucket
        val standbyBucket = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            usageStatsManager?.appStandbyBucket ?: -1
        } else -1
        ret.put("standbyBucket", standbyBucket)

        // 7. Native event log (last 100 events, newest first)
        val nativeEventsArray = JSArray()
        try {
            val events = getNativeEventLogStatic(context)
            val total = events.length()
            val count = Math.min(total, 100)
            for (i in 0 until count) {
                val idx = total - 1 - i
                val obj = events.getJSONObject(idx)
                val jsObj = JSObject()
                jsObj.put("timestampMs", obj.optLong("timestampMs", 0L))
                jsObj.put("event", obj.optString("event", ""))
                jsObj.put("details", obj.optString("details", ""))
                if (obj.has("error") && !obj.isNull("error")) {
                    jsObj.put("error", obj.optString("error", ""))
                }
                nativeEventsArray.put(jsObj)
            }
        } catch (e: Exception) {
            Log.e(TAG, "Error in getAlarmDiagnostics reading native events", e)
        }
        val lastBootTimestamp = prefs.getLong("last_device_boot_timestamp", 0L)
        ret.put("lastDeviceBootTimestamp", lastBootTimestamp)
        ret.put("nativeEvents", nativeEventsArray)
        ret.put("lastReconcileFailedCount", prefs.getInt(KEY_LAST_RECONCILE_FAILED_COUNT, 0))
        ret.put("lastReconcileFailedSample", toFailureSampleJsArray(prefs.getString(KEY_LAST_RECONCILE_FAILED_SAMPLE, "[]")))
        ret.put("lastReconcileAtMs", prefs.getLong(KEY_LAST_RECONCILE_AT_MS, 0L))

        call.resolve(ret)
    }

    @PluginMethod
    fun canRequestPackageInstalls(call: PluginCall) {
        val context = context
        val canInstall = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            context.packageManager.canRequestPackageInstalls()
        } else {
            true
        }
        val ret = JSObject()
        ret.put("canInstall", canInstall)
        call.resolve(ret)
    }

    @PluginMethod
    fun openInstallPermissionSettings(call: PluginCall) {
        val context = context
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val intent = Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES).apply {
                    data = Uri.parse("package:${context.packageName}")
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(intent)
                val ret = JSObject()
                ret.put("opened", true)
                call.resolve(ret)
            } else {
                val ret = JSObject()
                ret.put("opened", true)
                call.resolve(ret)
            }
        } catch (e: Exception) {
            Log.e(TAG, "Failed to open unknown app sources settings", e)
            call.reject("Could not open install permission settings: ${e.message}")
        }
    }

    @PluginMethod
    fun downloadAndInstallApk(call: PluginCall) {
        val apkUrl = call.getString("url")
        if (apkUrl.isNullOrBlank()) {
            call.reject("Missing APK download URL")
            return
        }

        val context = context

        // Request POST_NOTIFICATIONS on Android 13+ if not granted
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                try {
                    activity?.requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), 101)
                } catch (e: Exception) {
                    Log.w(TAG, "Could not request notifications permission", e)
                }
            }
        }

        try {
            val downloadManager = context.getSystemService(Context.DOWNLOAD_SERVICE) as? DownloadManager
            if (downloadManager == null) {
                call.reject("DownloadManager service not available")
                return
            }

            val destinationDir = context.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS)
            if (destinationDir != null && !destinationDir.exists()) {
                destinationDir.mkdirs()
            }
            val apkFile = File(destinationDir, "hemmaty-update.apk")
            if (apkFile.exists()) {
                apkFile.delete()
            }

            val request = DownloadManager.Request(Uri.parse(apkUrl)).apply {
                setTitle("تحديث تطبيق هِمَّتِي")
                setDescription("جاري تنزيل أحدث إصدار من التطبيق في الخلفية...")
                setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                setDestinationInExternalFilesDir(context, Environment.DIRECTORY_DOWNLOADS, "hemmaty-update.apk")
                setAllowedOverMetered(true)
                setAllowedOverRoaming(true)
            }

            val downloadId = downloadManager.enqueue(request)
            Log.d(TAG, "Enqueued DownloadManager task: id=$downloadId for $apkUrl")

            // Monitor progress every 1 second while app is open
            val handler = Handler(Looper.getMainLooper())
            var progressRunnable: Runnable? = null
            var downloadReceiver: BroadcastReceiver? = null

            progressRunnable = object : Runnable {
                override fun run() {
                    try {
                        val query = DownloadManager.Query().setFilterById(downloadId)
                        val cursor = downloadManager.query(query)
                        if (cursor != null && cursor.moveToFirst()) {
                            val bytesCol = cursor.getColumnIndex(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR)
                            val totalCol = cursor.getColumnIndex(DownloadManager.COLUMN_TOTAL_SIZE_BYTES)
                            val statusCol = cursor.getColumnIndex(DownloadManager.COLUMN_STATUS)

                            val bytesDownloaded = if (bytesCol >= 0) cursor.getLong(bytesCol) else 0L
                            val totalBytes = if (totalCol >= 0) cursor.getLong(totalCol) else 0L
                            val status = if (statusCol >= 0) cursor.getInt(statusCol) else -1
                            cursor.close()

                            if (totalBytes > 0) {
                                val progressPercent = ((bytesDownloaded * 100) / totalBytes).toInt()
                                val progressData = JSObject().apply {
                                    put("progress", progressPercent)
                                    put("downloadedBytes", bytesDownloaded)
                                    put("totalBytes", totalBytes)
                                }
                                notifyListeners("apkDownloadProgress", progressData)
                            }

                            if (status == DownloadManager.STATUS_SUCCESSFUL || status == DownloadManager.STATUS_FAILED) {
                                return // Stop polling
                            }
                        } else {
                            cursor?.close()
                        }
                    } catch (e: Exception) {
                        Log.w(TAG, "Error checking download progress", e)
                    }
                    handler.postDelayed(this, 1000L)
                }
            }
            handler.postDelayed(progressRunnable, 1000L)

            // Register completion BroadcastReceiver
            downloadReceiver = object : BroadcastReceiver() {
                override fun onReceive(recvContext: Context, intent: Intent) {
                    val completedId = intent.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1L)
                    if (completedId != downloadId) return

                    handler.removeCallbacksAndMessages(null)
                    try {
                        context.unregisterReceiver(this)
                    } catch (_: Exception) {}

                    try {
                        val query = DownloadManager.Query().setFilterById(downloadId)
                        val cursor = downloadManager.query(query)
                        var status = -1
                        if (cursor != null && cursor.moveToFirst()) {
                            val statusCol = cursor.getColumnIndex(DownloadManager.COLUMN_STATUS)
                            if (statusCol >= 0) status = cursor.getInt(statusCol)
                            cursor.close()
                        }

                        if (status == DownloadManager.STATUS_SUCCESSFUL) {
                            if (apkFile.exists() && apkFile.length() > 1024 * 1024L) {
                                Log.d(TAG, "APK download complete and valid (${apkFile.length()} bytes)")

                                val authority = "${context.packageName}.fileprovider"
                                val apkUri = FileProvider.getUriForFile(context, authority, apkFile)

                                val installIntent = Intent(Intent.ACTION_VIEW).apply {
                                    setDataAndType(apkUri, "application/vnd.android.package-archive")
                                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                                }

                                // Show notification "التحديث جاهز، اضغط للتثبيت"
                                val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
                                if (notificationManager != null) {
                                    val updateChannelId = "app_updates_channel"
                                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                                        val channel = NotificationChannel(
                                            updateChannelId,
                                            "تحديثات التطبيق",
                                            NotificationManager.IMPORTANCE_HIGH
                                        ).apply {
                                            description = "إشعارات تنزيل وتثبيت تحديثات هِمَّتِي"
                                            setShowBadge(true)
                                        }
                                        notificationManager.createNotificationChannel(channel)
                                    }

                                    val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                                        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
                                    } else {
                                        PendingIntent.FLAG_UPDATE_CURRENT
                                    }
                                    val pendingIntent = PendingIntent.getActivity(context, 99991, installIntent, flags)

                                    val notif = NotificationCompat.Builder(context, updateChannelId)
                                        .setSmallIcon(android.R.drawable.stat_sys_download_done)
                                        .setContentTitle("التحديث جاهز، اضغط للتثبيت 🚀")
                                        .setContentText("تم تنزيل تحديث هِمَّتِي بنجاح. اضغط هنا لبدء التثبيت الآن.")
                                        .setStyle(NotificationCompat.BigTextStyle().bigText("تم تنزيل تحديث هِمَّتِي بنجاح. اضغط هنا لتثبيت الإصدار الجديد فوراً."))
                                        .setPriority(NotificationCompat.PRIORITY_HIGH)
                                        .setAutoCancel(true)
                                        .setContentIntent(pendingIntent)
                                        .build()

                                    notificationManager.notify(99991, notif)
                                }

                                // If app is in foreground, trigger installer directly
                                val isForeground = activity != null && !activity.isFinishing
                                if (isForeground) {
                                    try {
                                        context.startActivity(installIntent)
                                    } catch (e: Exception) {
                                        Log.w(TAG, "Could not open installer directly from foreground", e)
                                    }
                                }

                                val completeData = JSObject().apply {
                                    put("success", true)
                                    put("message", "Package installer ready")
                                }
                                notifyListeners("apkDownloadComplete", completeData)
                                call.resolve(completeData)
                            } else {
                                Log.e(TAG, "APK file missing or invalid: size=${apkFile.length()}")
                                val errorData = JSObject().apply {
                                    put("success", false)
                                    put("error", "ملف التحديث غير مكتمل أو تالف")
                                }
                                notifyListeners("apkDownloadError", errorData)
                                call.reject("ملف التحديث غير مكتمل أو تالف")
                            }
                        } else {
                            Log.e(TAG, "DownloadManager failed with status: $status")
                            val errorData = JSObject().apply {
                                put("success", false)
                                put("error", "فشل تنزيل ملف التحديث")
                            }
                            notifyListeners("apkDownloadError", errorData)
                            call.reject("فشل تنزيل ملف التحديث")
                        }
                    } catch (e: Exception) {
                        Log.e(TAG, "Error handling download complete", e)
                        val errorData = JSObject().apply {
                            put("success", false)
                            put("error", e.message ?: "خطأ أثناء معالجة التحديث")
                        }
                        notifyListeners("apkDownloadError", errorData)
                        call.reject("خطأ أثناء معالجة التحديث: ${e.message}")
                    }
                }
            }

            val filter = IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                ContextCompat.registerReceiver(context, downloadReceiver, filter, ContextCompat.RECEIVER_EXPORTED)
            } else {
                context.registerReceiver(downloadReceiver, filter)
            }

        } catch (e: Exception) {
            Log.e(TAG, "Failed to start DownloadManager", e)
            val errorData = JSObject().apply {
                put("success", false)
                put("error", e.message ?: "Failed to start download")
            }
            notifyListeners("apkDownloadError", errorData)
            call.reject("Failed to start download: ${e.message}")
        }
    }

    @PluginMethod
    fun getNativeEventLog(call: PluginCall) {
        try {
            val eventsArray = getNativeEventLogStatic(context)
            val limit = call.getInt("limit", 100) ?: 100
            val ret = JSObject()
            val list = com.getcapacitor.JSArray()
            val total = eventsArray.length()
            val count = Math.min(total, limit)
            for (i in 0 until count) {
                val idx = total - 1 - i
                val obj = eventsArray.getJSONObject(idx)
                val jsObj = JSObject()
                jsObj.put("timestampMs", obj.optLong("timestampMs", 0L))
                jsObj.put("event", obj.optString("event", ""))
                jsObj.put("details", obj.optString("details", ""))
                if (obj.has("error") && !obj.isNull("error")) {
                    jsObj.put("error", obj.optString("error", ""))
                }
                list.put(jsObj)
            }
            ret.put("events", list)
            ret.put("total", total)
            call.resolve(ret)
        } catch (e: Exception) {
            Log.e(TAG, "Failed to get native event log", e)
            val ret = JSObject()
            ret.put("events", com.getcapacitor.JSArray())
            ret.put("total", 0)
            call.resolve(ret)
        }
    }

    @PluginMethod
    fun logRingDiagnosticEvent(call: PluginCall) {
        val source = call.getString("source") ?: "JS"
        val alarmType = call.getString("alarmType") ?: "unknown"
        val alarmId = call.getString("alarmId") ?: ""
        val stage = call.getString("stage") ?: ""
        val timeMs = call.data?.optLong("timeMs", System.currentTimeMillis()) ?: System.currentTimeMillis()
        val details = call.getString("details") ?: ""

        logRingDiagEvent(context, source, alarmType, alarmId, stage, timeMs, details)
        val ret = JSObject().apply {
            put("logged", true)
        }
        call.resolve(ret)
    }

    @PluginMethod
    fun getRingDiagnosticLog(call: PluginCall) {
        try {
            val eventsArray = getRingDiagLogStatic(context)
            val limit = call.getInt("limit", 200) ?: 200
            val ret = JSObject()
            val list = com.getcapacitor.JSArray()
            val total = eventsArray.length()
            val count = Math.min(total, limit)
            for (i in 0 until count) {
                val idx = total - 1 - i
                val obj = eventsArray.getJSONObject(idx)
                val jsObj = JSObject()
                jsObj.put("timeMs", obj.optLong("timeMs", 0L))
                jsObj.put("source", obj.optString("source", ""))
                jsObj.put("alarmType", obj.optString("alarmType", ""))
                jsObj.put("alarmId", obj.optString("alarmId", ""))
                jsObj.put("stage", obj.optString("stage", ""))
                jsObj.put("details", obj.optString("details", ""))
                list.put(jsObj)
            }
            ret.put("events", list)
            ret.put("total", total)
            call.resolve(ret)
        } catch (e: Exception) {
            Log.e(TAG, "Failed to get ring diagnostic log", e)
            val ret = JSObject()
            ret.put("events", com.getcapacitor.JSArray())
            ret.put("total", 0)
            call.resolve(ret)
        }
    }

    @PluginMethod
    fun setRingCoordinatorEnabled(call: PluginCall) {
        val enabled = call.getBoolean("enabled") ?: false
        RingFlags.setCoordinatorEnabled(context, enabled)
        val ret = JSObject()
        ret.put("enabled", RingFlags.isCoordinatorEnabled(context))
        call.resolve(ret)
    }

    @PluginMethod
    fun getRingCoordinatorEnabled(call: PluginCall) {
        val ret = JSObject()
        ret.put("enabled", RingFlags.isCoordinatorEnabled(context))
        call.resolve(ret)
    }

    @PluginMethod
    fun enqueueTestAthanForDiagnostics(call: PluginCall) {
        val testsDevMode = call.getBoolean("testsDevMode") ?: false
        if (!testsDevMode) {
            call.reject("Diagnostics Dev Mode is required", "DIAGNOSTICS_DEV_MODE_REQUIRED")
            return
        }
        if (!RingFlags.isCoordinatorEnabled(context)) {
            call.reject("RingCoordinator must be enabled", "RING_COORDINATOR_DISABLED")
            return
        }

        val allowedRawNames = setOf(
            "reminder",
            "alsalatu_khayr",
            "hayya",
            "duaa",
            "salawat",
            "istighfar",
            "takbeer",
            "athan_default",
            "athan_fajr"
        )
        val requestedRaw = call.getString("soundRawName")?.trim()?.lowercase() ?: "reminder"
        val safeRawName = if (requestedRaw in allowedRawNames) requestedRaw else "reminder"
        val prayerKey = call.getString("prayerKey")?.trim()?.takeIf { it.isNotEmpty() } ?: "diag_test_athan"
        val title = call.getString("title")?.trim()?.takeIf { it.isNotEmpty() } ?: "أذان اختباري (تشخيص)"
        val delayMs = (call.data?.optLong("delayMs", 0L) ?: 0L).coerceIn(0L, 120_000L)

        val nowMs = System.currentTimeMillis()
        val scheduledAtMs = nowMs + delayMs
        val minuteBucket = scheduledAtMs / 60_000L
        val triggerId = "${prayerKey}_${scheduledAtMs}"
        val requestId = "${triggerId}_${nowMs}"

        val testRequest = RingRequest(
            requestId = requestId,
            triggerId = triggerId,
            alarmType = "athan",
            listOrder = 0,
            scheduledMinuteBucket = minuteBucket,
            createdAtMs = nowMs,
            soundSource = RingAudioSource.RawResource(safeRawName),
            notifyMode = "both",
            fadeInMs = RingConstants.DEFAULT_ATHAN_FADE_IN_MS,
            measuredDurationMs = null,
            title = title,
            body = "",
            isFajr = false,
            prayerKey = prayerKey,
            soundType = "athan",
            scheduledTimeMs = scheduledAtMs,
            soundSourceSlot = "raw"
        )

        diagTestAthanRunnable?.let { diagMainHandler.removeCallbacks(it) }
        diagTestAthanRunnable = null

        val appCtx = context.applicationContext
        if (delayMs > 0L) {
            val runnable = Runnable {
                diagTestAthanRunnable = null
                if (RingFlags.isCoordinatorEnabled(appCtx)) {
                    RingCoordinator.enqueue(appCtx, testRequest.copy(createdAtMs = System.currentTimeMillis()))
                }
            }
            diagTestAthanRunnable = runnable
            diagMainHandler.postDelayed(runnable, delayMs)
        } else {
            RingCoordinator.enqueue(appCtx, testRequest)
        }

        val ret = JSObject().apply {
            put("enqueued", true)
            put("triggerId", triggerId)
            put("requestId", requestId)
            put("prayerKey", prayerKey)
            put("soundRawName", safeRawName)
            put("scheduledEnqueueAtMs", scheduledAtMs)
        }
        call.resolve(ret)
    }

    private fun processAndScheduleTimes(
        context: Context,
        alarmManager: AlarmManager,
        timesArray: JSArray
    ): Int {
        return restoreOrScheduleAlarms(context, timesArray)
    }

    private fun cancelAlarmsInternal(context: Context, alarmManager: AlarmManager) {
        cancelAlarmsInternalStatic(context, alarmManager)
    }
}
