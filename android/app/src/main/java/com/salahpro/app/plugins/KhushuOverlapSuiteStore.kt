package com.salahpro.app.plugins

import android.content.Context
import android.media.AudioManager
import android.os.Build
import android.util.Log
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.Executors

/**
 * Dedicated native SharedPreferences store for the Khushu Overlap Diagnostics Suite.
 * Completely isolated from the 300-event ring buffers (native_event_log_json, ring_diag_log_json)
 * so long-running multi-prayer suites never lose evidence to log rotation.
 */
object KhushuOverlapSuiteStore {

    private const val TAG = "KhushuOverlapStore"
    const val PREFS_NAME = "KhushuOverlapSuitePrefs"
    const val KEY_STATE_JSON = "suite_state_json"
    const val KEY_RESULTS_JSON = "suite_results_json"
    const val KEY_CLEANUP_PHASE = "suite_cleanup_phase"
    const val KEY_IS_RUNNING = "suite_is_running"

    private val lock = Any()
    private var liveModeListener: AudioManager.OnModeChangedListener? = null
    private val listenerExecutor = Executors.newSingleThreadExecutor()

    private fun prefs(context: Context) =
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    fun isRunning(context: Context): Boolean {
        return try {
            prefs(context).getBoolean(KEY_IS_RUNNING, false)
        } catch (_: Exception) {
            false
        }
    }

    fun isCleanupPhase(context: Context): Boolean {
        return try {
            prefs(context).getBoolean(KEY_CLEANUP_PHASE, false)
        } catch (_: Exception) {
            false
        }
    }

    fun setCleanupPhase(context: Context, active: Boolean) {
        synchronized(lock) {
            prefs(context).edit().putBoolean(KEY_CLEANUP_PHASE, active).commit()
        }
    }

    fun loadState(context: Context): JSONObject? {
        synchronized(lock) {
            return try {
                val raw = prefs(context).getString(KEY_STATE_JSON, null) ?: return null
                JSONObject(raw)
            } catch (e: Exception) {
                Log.w(TAG, "Failed parsing overlap suite state", e)
                null
            }
        }
    }

    fun saveState(context: Context, state: JSONObject) {
        synchronized(lock) {
            val status = state.optString("status", "IDLE")
            prefs(context).edit()
                .putString(KEY_STATE_JSON, state.toString())
                .putBoolean(KEY_IS_RUNNING, status == "RUNNING")
                .commit()
        }
    }

    fun loadResults(context: Context): JSONArray {
        synchronized(lock) {
            return try {
                val raw = prefs(context).getString(KEY_RESULTS_JSON, "[]") ?: "[]"
                JSONArray(raw)
            } catch (e: Exception) {
                Log.w(TAG, "Failed parsing overlap suite results", e)
                JSONArray()
            }
        }
    }

    fun appendResult(context: Context, record: JSONObject) {
        synchronized(lock) {
            try {
                val results = loadResults(context)
                results.put(record)
                prefs(context).edit().putString(KEY_RESULTS_JSON, results.toString()).commit()
            } catch (e: Exception) {
                Log.e(TAG, "Failed appending overlap suite result", e)
            }
        }
    }

    fun updateLastResultCleanup(context: Context, testId: String, suiteId: String, cleanupInfo: JSONObject) {
        synchronized(lock) {
            try {
                val results = loadResults(context)
                for (i in results.length() - 1 downTo 0) {
                    val item = results.optJSONObject(i) ?: continue
                    if (item.optString("suiteId") == suiteId && item.optString("testId") == testId) {
                        item.put("cleanup", cleanupInfo)
                        results.put(i, item)
                        prefs(context).edit().putString(KEY_RESULTS_JSON, results.toString()).commit()
                        return
                    }
                }
            } catch (e: Exception) {
                Log.w(TAG, "Failed updating cleanup info on result", e)
            }
        }
    }

    fun clearResults(context: Context) {
        synchronized(lock) {
            prefs(context).edit().putString(KEY_RESULTS_JSON, "[]").commit()
        }
    }

    fun registerLiveModeListener(context: Context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return
        val appCtx = context.applicationContext
        synchronized(lock) {
            if (liveModeListener != null) return
            try {
                val am = appCtx.getSystemService(Context.AUDIO_SERVICE) as? AudioManager ?: return
                val listener = AudioManager.OnModeChangedListener { mode ->
                    if (KhushuOverlapSuitePolicy.isCallAudioMode(mode) && isRunning(appCtx)) {
                        markCallDetected(appCtx, mode, "mode_changed_listener")
                    }
                }
                am.addOnModeChangedListener(listenerExecutor, listener)
                liveModeListener = listener
            } catch (e: Exception) {
                Log.w(TAG, "Failed registering AudioManager mode listener", e)
            }
        }
    }

    fun unregisterLiveModeListener(context: Context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return
        synchronized(lock) {
            val listener = liveModeListener ?: return
            liveModeListener = null
            try {
                val am = context.applicationContext.getSystemService(Context.AUDIO_SERVICE) as? AudioManager
                am?.removeOnModeChangedListener(listener)
            } catch (e: Exception) {
                Log.w(TAG, "Failed unregistering AudioManager mode listener", e)
            }
        }
    }

    fun checkAndRecordCallMode(
        context: Context,
        source: String,
        triggerImmediateCleanup: Boolean = true
    ): Boolean {
        return try {
            val am = context.applicationContext.getSystemService(Context.AUDIO_SERVICE) as? AudioManager ?: return false
            val mode = am.mode
            if (KhushuOverlapSuitePolicy.isCallAudioMode(mode)) {
                markCallDetected(context, mode, source, triggerImmediateCleanup)
                true
            } else {
                false
            }
        } catch (_: Exception) {
            false
        }
    }

    fun markCallDetected(
        context: Context,
        audioMode: Int,
        source: String,
        triggerImmediateCleanup: Boolean = true
    ) {
        var shouldTriggerCleanup = false
        synchronized(lock) {
            val state = loadState(context) ?: return
            if (state.optString("status") != "RUNNING") return
            val activeTest = state.optJSONObject("activeTest") ?: return
            if (!activeTest.optBoolean("callDetected", false)) {
                activeTest.put("callDetected", true)
                activeTest.put("callDetectedReason", "phone_or_voip_call (audioMode=$audioMode, source=$source, at=${System.currentTimeMillis()})")
                state.put("activeTest", activeTest)
                saveState(context, state)
                val phase = activeTest.optString("phase", "")
                val safeSource = source != "judge" && source != "cleanup" && !source.startsWith("advance_check")
                if (triggerImmediateCleanup && safeSource && phase != "CLEANUP_VERIFY") {
                    shouldTriggerCleanup = true
                }
            }
        }
        // Trigger outside synchronized(lock) to prevent deadlock/re-entrancy
        if (shouldTriggerCleanup) {
            try {
                KhushuOverlapSuiteReceiver.onCallDetected(context.applicationContext)
            } catch (e: Exception) {
                Log.e(TAG, "Failed triggering immediate call cleanup", e)
            }
        }
    }

    fun markSystemInterrupt(context: Context, action: String) {
        synchronized(lock) {
            val state = loadState(context) ?: return
            if (state.optString("status") != "RUNNING") return
            val activeTest = state.optJSONObject("activeTest") ?: return
            if (action == IntentActions.MY_PACKAGE_REPLACED) {
                activeTest.put("packageReplacedDetected", true)
            } else {
                activeTest.put("rebootDetected", true)
            }
            activeTest.put("systemInterruptAction", action)
            state.put("activeTest", activeTest)
            saveState(context, state)
        }
    }

    /**
     * Observe-only hook called from KhushuRestoreReceiver.activateKhushuDirectly
     * strictly when isRunning(context) == true. Does NOT alter Khushu logic.
     */
    fun recordActivation(
        context: Context,
        source: String,
        mode: String,
        durationMinutes: Int,
        savedOriginalRinger: Int?,
        savedOriginalFilter: Int?,
        result: String,
        ringerAfter: Int,
        filterAfter: Int,
        ringerUntouchedForDnd: Boolean = false
    ) {
        if (!isRunning(context)) return
        val nowMs = System.currentTimeMillis()
        val ringInfo = readRingAudioTelemetry(context)
        var triggerT2FollowUp = false
        synchronized(lock) {
            val state = loadState(context) ?: return
            if (state.optString("status") != "RUNNING") return
            val activeTest = state.optJSONObject("activeTest") ?: return
            if (activeTest.optString("phase") == "WAITING_SLOT") return

            val activations = activeTest.optJSONArray("activations") ?: JSONArray()
            val item = JSONObject().apply {
                put("source", source)
                put("timeMs", nowMs)
                put("mode", mode)
                put("durationMinutes", durationMinutes)
                put("savedOriginalRinger", savedOriginalRinger ?: JSONObject.NULL)
                put("savedOriginalFilter", savedOriginalFilter ?: JSONObject.NULL)
                put("ringerUntouchedForDnd", ringerUntouchedForDnd)
                put("result", result)
                put("ringerAfter", ringerAfter)
                put("filterAfter", filterAfter)
                put("ringVolume", ringInfo.ringVolume)
                put("ringMaxVolume", ringInfo.ringMaxVolume)
                if (ringInfo.ringMuted != null) put("ringMuted", ringInfo.ringMuted)
            }
            activations.put(item)
            activeTest.put("activations", activations)

            // Record sample right after activation
            val samples = activeTest.optJSONArray("filterSamples") ?: JSONArray()
            samples.put(JSONObject().apply {
                put("timeMs", nowMs)
                put("ringerMode", ringerAfter)
                put("interruptionFilter", filterAfter)
                put("source", "activation:$source")
                put("ringVolume", ringInfo.ringVolume)
                put("ringMaxVolume", ringInfo.ringMaxVolume)
                if (ringInfo.ringMuted != null) put("ringMuted", ringInfo.ringMuted)
            })
            activeTest.put("filterSamples", samples)

            val testId = activeTest.optString("testId")
            val isEffectiveActivation = result == KhushuActivationResult.ACTIVATED.name ||
                result == KhushuActivationResult.EXTENDED.name
            if (isEffectiveActivation) {
                if (!activeTest.has("firstActivationMs") || activeTest.optLong("firstActivationMs", 0L) <= 0L) {
                    activeTest.put("firstActivationMs", nowMs)
                    activeTest.put("firstDurationMinutes", durationMinutes)
                    if (mode == "dnd" && !activeTest.has("dndActiveFromMs")) {
                        activeTest.put("dndActiveFromMs", nowMs)
                        activeTest.put("dndExpectedFilter", KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALARMS)
                    }
                    if (testId == KhushuOverlapSuitePolicy.OverlapTestId.T2.name &&
                        source.contains("custom_alarm")
                    ) {
                        triggerT2FollowUp = true
                    }
                } else if (!activeTest.has("secondActivationMs") || activeTest.optLong("secondActivationMs", 0L) <= 0L) {
                    activeTest.put("secondActivationMs", nowMs)
                    activeTest.put("secondDurationMinutes", durationMinutes)
                    if (mode == "dnd" && !activeTest.has("dndActiveFromMs")) {
                        activeTest.put("dndActiveFromMs", nowMs)
                        activeTest.put("dndExpectedFilter", KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALARMS)
                    }
                }
            }

            state.put("activeTest", activeTest)
            saveState(context, state)
        }

        checkAndRecordCallMode(context, "activation:$source")
        if (triggerT2FollowUp) {
            try {
                KhushuOverlapSuiteReceiver.onT2AlarmKhushuActivated(context, nowMs)
            } catch (e: Exception) {
                Log.w(TAG, "Failed notifying T2 follow-up scheduler", e)
            }
        }
    }

    /**
     * Observe-only hook called from KhushuRestoreReceiver.restoreOriginalState
     * strictly when isRunning(context) == true. Ignores cleanup restores so Rule 6 holds.
     */
    fun recordRestore(
        context: Context,
        source: String,
        beforeRinger: Int,
        beforeFilter: Int,
        afterRinger: Int,
        afterFilter: Int,
        verified: Boolean,
        executed: Boolean
    ) {
        if (!isRunning(context)) return
        if (isCleanupPhase(context) || source == "overlap_suite_cleanup" || source == "overlap_suite_cancel") {
            return
        }
        val nowMs = System.currentTimeMillis()
        synchronized(lock) {
            val state = loadState(context) ?: return
            if (state.optString("status") != "RUNNING") return
            val activeTest = state.optJSONObject("activeTest") ?: return
            if (activeTest.optString("phase") == "WAITING_SLOT") return

            val restores = activeTest.optJSONArray("restores") ?: JSONArray()
            restores.put(JSONObject().apply {
                put("timeMs", nowMs)
                put("source", source)
                put("beforeRinger", beforeRinger)
                put("beforeFilter", beforeFilter)
                put("afterRinger", afterRinger)
                put("afterFilter", afterFilter)
                put("verified", verified)
                put("executed", executed)
            })
            activeTest.put("restores", restores)

            val ringInfo = readRingAudioTelemetry(context)
            val samples = activeTest.optJSONArray("filterSamples") ?: JSONArray()
            samples.put(JSONObject().apply {
                put("timeMs", nowMs)
                put("ringerMode", afterRinger)
                put("interruptionFilter", afterFilter)
                put("source", "restore:$source")
                put("ringVolume", ringInfo.ringVolume)
                put("ringMaxVolume", ringInfo.ringMaxVolume)
                if (ringInfo.ringMuted != null) put("ringMuted", ringInfo.ringMuted)
            })
            activeTest.put("filterSamples", samples)

            state.put("activeTest", activeTest)
            saveState(context, state)
        }
        checkAndRecordCallMode(context, "restore:$source")
    }

    /**
     * Observe-only hook called from RingPlaybackService & AthanForegroundService
     * to record athan start/complete directly into dedicated storage (immune to 300-event eviction).
     */
    fun recordAthanStage(
        context: Context,
        alarmId: String,
        prayerKey: String,
        stage: String,
        timeMs: Long,
        stopReason: String = "",
        stopSource: String = ""
    ) {
        if (!isRunning(context)) return
        if (stage != "native_mp_start" && stage != "native_mp_complete" && stage != "native_mp_stop") return
        synchronized(lock) {
            val state = loadState(context) ?: return
            if (state.optString("status") != "RUNNING") return
            val activeTest = state.optJSONObject("activeTest") ?: return
            val slot = activeTest.optJSONObject("slot") ?: return

            val boundAthanKey = slot.optString("athanKey", "")
            val boundToken = KhushuOverlapSuitePolicy.normalizePrayerToken(slot.optString("prayerToken", ""))
            val eventToken = KhushuOverlapSuitePolicy.normalizePrayerToken(prayerKey)
                .ifEmpty { KhushuOverlapSuitePolicy.normalizePrayerToken(alarmId) }

            val keyMatches = boundAthanKey.isNotEmpty() && (alarmId == boundAthanKey || prayerKey == boundAthanKey)
            val tokenMatches = boundToken.isNotEmpty() && eventToken == boundToken
            val athanTimeMs = slot.optLong("athanTimeMs", 0L)
            val inTimeWindow = athanTimeMs <= 0L || kotlin.math.abs(timeMs - athanTimeMs) <= 20L * 60_000L

            if ((keyMatches || tokenMatches) && inTimeWindow) {
                if (stage == "native_mp_start" && activeTest.optLong("athanStartMs", 0L) <= 0L) {
                    activeTest.put("athanStartMs", timeMs)
                    activeTest.put("athanStartAlarmId", alarmId)
                } else if (stage == "native_mp_complete") {
                    activeTest.put("athanCompleteMs", timeMs)
                    activeTest.put("athanCompleteAlarmId", alarmId)
                } else if (stage == "native_mp_stop" && activeTest.optLong("athanStopMs", 0L) <= 0L) {
                    activeTest.put("athanStopMs", timeMs)
                    activeTest.put("athanStopAlarmId", alarmId)
                    activeTest.put("athanStopReason", stopReason)
                    activeTest.put("athanStopSource", stopSource)
                }
                state.put("activeTest", activeTest)
                saveState(context, state)
            }
        }
        checkAndRecordCallMode(context, "athan:$stage")
    }

    data class RingAudioTelemetry(
        val ringVolume: Int,
        val ringMaxVolume: Int,
        val ringMuted: Boolean?
    )

    fun readRingAudioTelemetry(context: Context): RingAudioTelemetry {
        return try {
            val am = context.applicationContext.getSystemService(Context.AUDIO_SERVICE) as? AudioManager
            val vol = am?.getStreamVolume(AudioManager.STREAM_RING) ?: -1
            val max = am?.getStreamMaxVolume(AudioManager.STREAM_RING) ?: -1
            val muted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && am != null) {
                am.isStreamMute(AudioManager.STREAM_RING)
            } else null
            RingAudioTelemetry(ringVolume = vol, ringMaxVolume = max, ringMuted = muted)
        } catch (_: Exception) {
            RingAudioTelemetry(ringVolume = -1, ringMaxVolume = -1, ringMuted = null)
        }
    }

    fun recordFilterSample(
        context: Context,
        ringerMode: Int,
        interruptionFilter: Int,
        source: String,
        allowDuringCleanup: Boolean = false
    ) {
        if (!isRunning(context)) return
        val nowMs = System.currentTimeMillis()
        val ringInfo = readRingAudioTelemetry(context)
        synchronized(lock) {
            val state = loadState(context) ?: return
            if (state.optString("status") != "RUNNING") return
            val activeTest = state.optJSONObject("activeTest") ?: return
            val samples = activeTest.optJSONArray("filterSamples") ?: JSONArray()
            samples.put(JSONObject().apply {
                put("timeMs", nowMs)
                put("ringerMode", ringerMode)
                put("interruptionFilter", interruptionFilter)
                put("source", source)
                put("ringVolume", ringInfo.ringVolume)
                put("ringMaxVolume", ringInfo.ringMaxVolume)
                if (ringInfo.ringMuted != null) put("ringMuted", ringInfo.ringMuted)
            })
            activeTest.put("filterSamples", samples)
            state.put("activeTest", activeTest)
            saveState(context, state)
        }
        if (!allowDuringCleanup && !source.startsWith("cleanup") && !source.startsWith("advance_check") && !source.startsWith("force_fgs") && source != "judge_before_cleanup") {
            checkAndRecordCallMode(context, "sample:$source")
        }
    }

    private object IntentActions {
        const val MY_PACKAGE_REPLACED = "android.intent.action.MY_PACKAGE_REPLACED"
    }
}
