package com.salahpro.app.plugins

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.media.AudioManager
import android.os.Build
import android.util.Log
import androidx.core.app.NotificationCompat
import com.salahpro.app.MainActivity
import org.json.JSONArray
import org.json.JSONObject

/**
 * Native AlarmManager-driven orchestrator for the 4-test Khushu Overlap Suite (T1..T4).
 * Survives WebView close, locked screen, and app process death.
 * Never creates, edits, or deletes user alarms.
 */
class KhushuOverlapSuiteReceiver : BroadcastReceiver() {

    companion object {
        private const val TAG = "KhushuOverlapSuite"

        const val ACTION_PREPARE_SLOT = "com.salahpro.app.overlap.ACTION_PREPARE_SLOT"
        const val ACTION_MANUAL_ACTIVATE = "com.salahpro.app.overlap.ACTION_MANUAL_ACTIVATE"
        const val ACTION_T4_SET_DND = "com.salahpro.app.overlap.ACTION_T4_SET_DND"
        const val ACTION_MONITOR_SAMPLE = "com.salahpro.app.overlap.ACTION_MONITOR_SAMPLE"
        const val ACTION_JUDGE_AND_CLEANUP = "com.salahpro.app.overlap.ACTION_JUDGE_AND_CLEANUP"
        const val ACTION_ADVANCE_NEXT = "com.salahpro.app.overlap.ACTION_ADVANCE_NEXT"
        const val ACTION_CALL_IMMEDIATE_CLEANUP = "com.salahpro.app.overlap.ACTION_CALL_IMMEDIATE_CLEANUP"

        private const val EXTRA_SUITE_ID = "extra_overlap_suite_id"
        private const val EXTRA_TEST_ID = "extra_overlap_test_id"
        private const val EXTRA_RETRY_COUNT = "extra_overlap_retry_count"

        // Dedicated request codes (do not collide with 998877..998881 or user alarms)
        const val REQ_PREPARE_SLOT = 998901
        const val REQ_MANUAL_ACTIVATE = 998902
        const val REQ_MONITOR_SAMPLE = 998903
        const val REQ_JUDGE_AND_CLEANUP = 998904
        const val REQ_ADVANCE_NEXT = 998905
        const val REQ_T4_SET_DND = 998906
        const val REQ_CALL_IMMEDIATE_CLEANUP = 998907

        const val SUITE_CHANNEL_ID = "khushu_overlap_suite_channel_v1"
        const val SUITE_NOTIFICATION_ID = 8895

        private const val MONITOR_INTERVAL_MS = 60_000L
        private const val ADVANCE_DELAY_MS = 3_500L
        private const val MAX_CLEANUP_RETRIES = 3

        private val SUITE_ORDER = listOf(
            KhushuOverlapSuitePolicy.OverlapTestId.T1,
            KhushuOverlapSuitePolicy.OverlapTestId.T2,
            KhushuOverlapSuitePolicy.OverlapTestId.T3,
            KhushuOverlapSuitePolicy.OverlapTestId.T4
        )

        fun startSuite(context: Context, commitHash: String, testIdRaw: String? = null): JSONObject {
            val appCtx = context.applicationContext
            if (KhushuOverlapSuiteStore.isRunning(appCtx)) {
                return JSONObject().apply {
                    put("started", false)
                    put("error", "مجموعة اختبارات التداخل قيد التشغيل بالفعل.")
                }
            }

            val resolvedQueue = KhushuOverlapSuitePolicy.resolveQueueForRequest(testIdRaw)
            if (resolvedQueue == null) {
                return JSONObject().apply {
                    put("started", false)
                    put("error", "معرّف اختبار غير صالح: ${testIdRaw?.trim()} (المتاح: T1, T2, T3, T4).")
                }
            }
            val selectedTestId = if (resolvedQueue.size == 1) resolvedQueue.first().name else null

            cancelAllSuiteAlarms(appCtx)
            KhushuOverlapSuiteStore.setCleanupPhase(appCtx, false)

            val nowMs = System.currentTimeMillis()
            val suiteId = "overlap_${nowMs}"
            val cleanCommit = commitHash.trim().ifEmpty { "unknown" }

            val queue = JSONArray()
            resolvedQueue.forEach { queue.put(it.name) }

            val state = JSONObject().apply {
                put("suiteId", suiteId)
                put("status", "RUNNING")
                put("commitHash", cleanCommit)
                put("startedAt", nowMs)
                put("currentIndex", 0)
                put("queue", queue)
                put("selectedTestId", selectedTestId ?: JSONObject.NULL)
                put("usedPrayerSlotKeys", JSONArray())
                put("verdicts", JSONArray())
                put("stopReason", JSONObject.NULL)
                put("callDetectionMode", if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) "audio_manager_mode_sampling_plus_listener_when_alive" else "audio_manager_mode_sampling")
            }

            KhushuOverlapSuiteStore.saveState(appCtx, state)
            KhushuOverlapSuiteStore.registerLiveModeListener(appCtx)

            prepareCurrentTest(appCtx)

            val refreshed = KhushuOverlapSuiteStore.loadState(appCtx) ?: state
            return JSONObject().apply {
                put("started", true)
                put("suiteId", suiteId)
                put("state", refreshed)
            }
        }

        fun cancelSuite(context: Context, reason: String = "cancelled_by_user"): JSONObject {
            val appCtx = context.applicationContext
            cancelAllSuiteAlarms(appCtx)
            KhushuOverlapSuiteStore.unregisterLiveModeListener(appCtx)

            val state = KhushuOverlapSuiteStore.loadState(appCtx)
            val preTestSnap = state?.optJSONObject("activeTest")?.optJSONObject("preTestSnapshot")
            val cleanupResult = if (preTestSnap != null) {
                performRealPathCleanup(
                    appCtx,
                    preTestRinger = preTestSnap.optInt("ringerMode", KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL),
                    preTestFilter = preTestSnap.optInt("interruptionFilter", KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL),
                    source = "overlap_suite_cancel"
                )
            } else {
                // Still clear any active Khushu if user hit cancel during an active test
                val currentRinger = readRingerMode(appCtx)
                val currentFilter = readInterruptionFilter(appCtx)
                performRealPathCleanup(
                    appCtx,
                    preTestRinger = currentRinger,
                    preTestFilter = currentFilter,
                    source = "overlap_suite_cancel"
                )
            }

            if (state != null) {
                state.put("status", "CANCELLED")
                state.put("finishedAt", System.currentTimeMillis())
                state.put("stopReason", reason)
                state.put("cancelCleanup", cleanupResult)
                state.remove("activeTest")
                KhushuOverlapSuiteStore.saveState(appCtx, state)
            }
            KhushuOverlapSuiteStore.setCleanupPhase(appCtx, false)

            return JSONObject().apply {
                put("cancelled", true)
                put("cleanup", cleanupResult)
            }
        }

        fun getStatus(context: Context): JSONObject {
            val appCtx = context.applicationContext
            val state = KhushuOverlapSuiteStore.loadState(appCtx)
            val results = KhushuOverlapSuiteStore.loadResults(appCtx)
            return JSONObject().apply {
                put("running", KhushuOverlapSuiteStore.isRunning(appCtx))
                put("state", state ?: JSONObject.NULL)
                put("results", results)
            }
        }

        fun onSystemInterrupt(context: Context, action: String) {
            val appCtx = context.applicationContext
            if (!KhushuOverlapSuiteStore.isRunning(appCtx)) return
            KhushuOverlapSuiteStore.markSystemInterrupt(appCtx, action)
            val state = KhushuOverlapSuiteStore.loadState(appCtx) ?: return
            val activeTest = state.optJSONObject("activeTest")
            cancelAllSuiteAlarms(appCtx)
            KhushuOverlapSuiteStore.unregisterLiveModeListener(appCtx)

            val isPkgReplaced = action == Intent.ACTION_MY_PACKAGE_REPLACED
            val reason = if (isPkgReplaced) "app_updated_during_test" else "device_rebooted_during_test"

            if (activeTest != null) {
                val testIdStr = activeTest.optString("testId", "")
                val suiteId = state.optString("suiteId", "")
                val commitHash = state.optString("commitHash", "unknown")
                val result = buildTerminalRecord(
                    suiteId = suiteId,
                    commitHash = commitHash,
                    activeTest = activeTest,
                    verdict = KhushuOverlapSuitePolicy.OverlapVerdict.INVALID,
                    brokenConditions = listOf(reason),
                    summary = if (isPkgReplaced) "تم تحديث التطبيق أثناء الاختبار." else "أُعيد تشغيل الجهاز أثناء الاختبار.",
                    finalRinger = readRingerMode(appCtx),
                    finalFilter = readInterruptionFilter(appCtx)
                )
                KhushuOverlapSuiteStore.appendResult(appCtx, result)
                recordVerdictOnState(state, KhushuOverlapSuitePolicy.OverlapVerdict.INVALID)

                val preTestSnap = activeTest.optJSONObject("preTestSnapshot")
                if (preTestSnap != null) {
                    val cleanup = performRealPathCleanup(
                        appCtx,
                        preTestRinger = preTestSnap.optInt("ringerMode", KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL),
                        preTestFilter = preTestSnap.optInt("interruptionFilter", KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL),
                        source = "overlap_suite_cleanup"
                    )
                    KhushuOverlapSuiteStore.updateLastResultCleanup(appCtx, testIdStr, suiteId, cleanup)
                }
            }

            // Mark remaining unexecuted tests as INVALID because suite was interrupted
            val queue = state.optJSONArray("queue") ?: JSONArray()
            val verdicts = state.optJSONArray("verdicts") ?: JSONArray()
            while (verdicts.length() < queue.length()) {
                val nextId = queue.optString(verdicts.length(), "")
                if (nextId.isNotEmpty()) {
                    KhushuOverlapSuiteStore.appendResult(
                        appCtx,
                        JSONObject().apply {
                            put("suiteId", state.optString("suiteId", ""))
                            put("testId", nextId)
                            put("verdict", KhushuOverlapSuitePolicy.OverlapVerdict.INVALID.name)
                            put("brokenConditions", JSONArray().put("suite_interrupted:$reason"))
                            put("summary", "أُلغيت المجموعة بسبب: $reason")
                            put("commitHash", state.optString("commitHash", "unknown"))
                            put("recordedAtMs", System.currentTimeMillis())
                        }
                    )
                }
                verdicts.put(KhushuOverlapSuitePolicy.OverlapVerdict.INVALID.name)
            }
            state.put("verdicts", verdicts)
            state.put("status", "COMPLETED")
            state.put("finishedAt", System.currentTimeMillis())
            state.put("stopReason", reason)
            state.remove("activeTest")
            KhushuOverlapSuiteStore.saveState(appCtx, state)

            postCompletionNotification(appCtx, verdictsFromJson(verdicts))
        }

        /**
         * Problem 3: When a call is detected mid-test, cancel remaining step alarms and
         * immediately run judge-before-cleanup (verdict stays INVALID).
         */
        fun onCallDetected(context: Context) {
            val appCtx = context.applicationContext
            val state = KhushuOverlapSuiteStore.loadState(appCtx) ?: return
            if (state.optString("status") != "RUNNING") return
            val activeTest = state.optJSONObject("activeTest") ?: return
            if (activeTest.optString("phase") == "CLEANUP_VERIFY") return

            cancelAlarm(appCtx, REQ_MANUAL_ACTIVATE, ACTION_MANUAL_ACTIVATE)
            cancelAlarm(appCtx, REQ_T4_SET_DND, ACTION_T4_SET_DND)
            cancelAlarm(appCtx, REQ_MONITOR_SAMPLE, ACTION_MONITOR_SAMPLE)
            cancelAlarm(appCtx, REQ_JUDGE_AND_CLEANUP, ACTION_JUDGE_AND_CLEANUP)

            val suiteId = state.optString("suiteId", "")
            val testId = activeTest.optString("testId", "")
            scheduleExact(
                appCtx,
                REQ_CALL_IMMEDIATE_CLEANUP,
                ACTION_CALL_IMMEDIATE_CLEANUP,
                System.currentTimeMillis() + 500L,
                suiteId,
                testId
            )
        }

        /**
         * Called by KhushuOverlapSuiteStore when T2's alarm Khushu actually activates,
         * anchoring the manual 15m Hero Card trigger strictly to activationMs + 5m (Decision #3).
         */
        fun onT2AlarmKhushuActivated(context: Context, activationMs: Long) {
            val appCtx = context.applicationContext
            val state = KhushuOverlapSuiteStore.loadState(appCtx) ?: return
            if (state.optString("status") != "RUNNING") return
            val activeTest = state.optJSONObject("activeTest") ?: return
            if (activeTest.optString("testId") != KhushuOverlapSuitePolicy.OverlapTestId.T2.name) return
            if (activeTest.optBoolean("manualStepScheduled", false)) return

            val slot = activeTest.optJSONObject("slot") ?: return
            val alarmDurationMinutes = slot.optInt("alarmDurationMinutes", 15)
            val manualAtMs = activationMs + KhushuOverlapSuitePolicy.T2_POST_ACTIVATION_DELAY_MS

            val expectedEnds = KhushuOverlapSuitePolicy.computeExpectedEnds(
                firstActivationMs = activationMs,
                firstDurationMinutes = alarmDurationMinutes,
                secondActivationMs = manualAtMs,
                secondDurationMinutes = KhushuOverlapSuitePolicy.MANUAL_DURATION_MINUTES
            )
            val judgeAtMs = expectedEnds.laterEndMs +
                KhushuOverlapSuitePolicy.LATE_RESTORE_TOLERANCE_MS +
                KhushuOverlapSuitePolicy.JUDGE_AFTER_LATE_TOLERANCE_BUFFER_MS

            activeTest.put("manualStepScheduled", true)
            activeTest.put("manualScheduledAtMs", manualAtMs)
            activeTest.put("expectedFirstEndMs", expectedEnds.firstEndMs)
            activeTest.put("expectedSecondEndMs", expectedEnds.secondEndMs)
            activeTest.put("laterEndMs", expectedEnds.laterEndMs)
            activeTest.put("dndActiveUntilMs", expectedEnds.laterEndMs)
            if (expectedEnds.warningNote != null) {
                activeTest.put("durationWarning", expectedEnds.warningNote)
            }
            state.put("activeTest", activeTest)
            KhushuOverlapSuiteStore.saveState(appCtx, state)

            val suiteId = state.optString("suiteId", "")
            scheduleExact(
                appCtx,
                REQ_MANUAL_ACTIVATE,
                ACTION_MANUAL_ACTIVATE,
                manualAtMs,
                suiteId,
                KhushuOverlapSuitePolicy.OverlapTestId.T2.name
            )
            scheduleExact(
                appCtx,
                REQ_JUDGE_AND_CLEANUP,
                ACTION_JUDGE_AND_CLEANUP,
                judgeAtMs,
                suiteId,
                KhushuOverlapSuitePolicy.OverlapTestId.T2.name
            )
        }

        private fun prepareCurrentTest(context: Context) {
            val state = KhushuOverlapSuiteStore.loadState(context) ?: return
            if (state.optString("status") != "RUNNING") return

            val queue = state.optJSONArray("queue") ?: JSONArray()
            val idx = state.optInt("currentIndex", 0)
            if (idx >= queue.length()) {
                finishSuite(context, state)
                return
            }

            val testId = KhushuOverlapSuitePolicy.OverlapTestId.fromString(queue.optString(idx))
                ?: run {
                    finishSuite(context, state)
                    return
                }

            val nowMs = System.currentTimeMillis()
            val suiteId = state.optString("suiteId", "")
            val commitHash = state.optString("commitHash", "unknown")

            // 1. Check permissions & start preconditions before waiting for a slot
            val hasDndPerm = hasDndPermission(context)
            val preRinger = readRingerMode(context)
            val preFilter = readInterruptionFilter(context)
            val audioMode = readAudioMode(context)
            val isKhushuActive = KhushuRestoreReceiver.isKhushuActive(context)

            val preCheck = KhushuOverlapSuitePolicy.checkStartPrecondition(
                testId = testId,
                ringerMode = preRinger,
                interruptionFilter = preFilter,
                hasDndPermission = hasDndPerm,
                isKhushuAlreadyActive = isKhushuActive,
                audioMode = audioMode
            )
            if (preCheck.verdict != null) {
                val rec = JSONObject().apply {
                    put("suiteId", suiteId)
                    put("testId", testId.name)
                    put("verdict", preCheck.verdict.name)
                    put("brokenConditions", JSONArray().put(preCheck.reason ?: "precondition_failed"))
                    put("summary", preCheck.reason ?: "تعذر بدء الاختبار")
                    put("commitHash", commitHash)
                    put("recordedAtMs", nowMs)
                    put("preTestSnapshot", snapshotJson(preRinger, preFilter))
                    if (testId == KhushuOverlapSuitePolicy.OverlapTestId.T2) {
                        put("coverageNote", KhushuOverlapSuitePolicy.T2_COVERAGE_NOTE)
                    }
                    if (testId == KhushuOverlapSuitePolicy.OverlapTestId.T4) {
                        put("dndSourceLabel", KhushuOverlapSuitePolicy.T4_DND_LABEL)
                    }
                }
                KhushuOverlapSuiteStore.appendResult(context, rec)
                recordVerdictOnState(state, preCheck.verdict)
                state.put("currentIndex", idx + 1)
                state.remove("activeTest")
                KhushuOverlapSuiteStore.saveState(context, state)
                prepareCurrentTest(context)
                return
            }

            // 2. Bind to the next suitable unused prayer slot (read-only)
            val candidates = loadCandidateAlarms(context)
            val usedSlots = mutableSetOf<String>()
            val usedArr = state.optJSONArray("usedPrayerSlotKeys") ?: JSONArray()
            for (i in 0 until usedArr.length()) {
                usedSlots.add(usedArr.optString(i))
            }

            val binding = KhushuOverlapSuitePolicy.findNextSuitableSlot(
                testId = testId,
                alarms = candidates,
                nowMs = nowMs,
                usedPrayerSlotKeys = usedSlots
            )
            val slot = binding.slot
            if (slot == null) {
                val rec = JSONObject().apply {
                    put("suiteId", suiteId)
                    put("testId", testId.name)
                    put("verdict", KhushuOverlapSuitePolicy.OverlapVerdict.BLOCKED.name)
                    put("brokenConditions", JSONArray().put(binding.blockedReason ?: "no_suitable_alarm"))
                    put("summary", binding.blockedReason ?: "لا يوجد منبه مناسب")
                    put("commitHash", commitHash)
                    put("recordedAtMs", nowMs)
                    put("preTestSnapshot", snapshotJson(preRinger, preFilter))
                    if (testId == KhushuOverlapSuitePolicy.OverlapTestId.T2) {
                        put("coverageNote", KhushuOverlapSuitePolicy.T2_COVERAGE_NOTE)
                    }
                    if (testId == KhushuOverlapSuitePolicy.OverlapTestId.T4) {
                        put("dndSourceLabel", KhushuOverlapSuitePolicy.T4_DND_LABEL)
                    }
                }
                KhushuOverlapSuiteStore.appendResult(context, rec)
                recordVerdictOnState(state, KhushuOverlapSuitePolicy.OverlapVerdict.BLOCKED)
                state.put("currentIndex", idx + 1)
                state.remove("activeTest")
                KhushuOverlapSuiteStore.saveState(context, state)
                prepareCurrentTest(context)
                return
            }

            // Mark prayer slot as reserved for this test
            usedArr.put(slot.prayerSlotKey)
            state.put("usedPrayerSlotKeys", usedArr)

            val alarmPrefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
            val deferredDelayMs = estimateDeferredDelayMs(context, slot.alarmSoundType, slot.alarmNotifyMode)
            val estAlarmActivateMs = slot.alarmTimeMs + deferredDelayMs

            val activeTest = JSONObject().apply {
                put("testId", testId.name)
                put("phase", "WAITING_SLOT")
                put("startedAt", nowMs)
                put("startBootTs", alarmPrefs.getLong("last_device_boot_timestamp", 0L))
                put("startPkgReplacedTs", alarmPrefs.getLong("last_package_replaced_timestamp", 0L))
                put("preTestSnapshot", snapshotJson(preRinger, preFilter))
                put("slot", slotToJson(slot))
                put("deferredDelayMs", deferredDelayMs)
                put("activations", JSONArray())
                put("restores", JSONArray())
                put("filterSamples", JSONArray())
                put("callDetected", false)
                put("rebootDetected", false)
                put("packageReplacedDetected", false)
                if (testId == KhushuOverlapSuitePolicy.OverlapTestId.T2) {
                    put("coverageNote", KhushuOverlapSuitePolicy.T2_COVERAGE_NOTE)
                }
                if (testId == KhushuOverlapSuitePolicy.OverlapTestId.T4) {
                    put("dndSourceLabel", KhushuOverlapSuitePolicy.T4_DND_LABEL)
                }
            }

            when (testId) {
                KhushuOverlapSuitePolicy.OverlapTestId.T1,
                KhushuOverlapSuitePolicy.OverlapTestId.T3 -> {
                    val manualAtMs = slot.alarmTimeMs - KhushuOverlapSuitePolicy.T1_T3_PRE_ALARM_LEAD_MS
                    val expectedEnds = KhushuOverlapSuitePolicy.computeExpectedEnds(
                        firstActivationMs = manualAtMs,
                        firstDurationMinutes = KhushuOverlapSuitePolicy.MANUAL_DURATION_MINUTES,
                        secondActivationMs = estAlarmActivateMs,
                        secondDurationMinutes = slot.alarmDurationMinutes
                    )
                    val judgeAtMs = expectedEnds.laterEndMs +
                        KhushuOverlapSuitePolicy.LATE_RESTORE_TOLERANCE_MS +
                        KhushuOverlapSuitePolicy.JUDGE_AFTER_LATE_TOLERANCE_BUFFER_MS

                    activeTest.put("manualScheduledAtMs", manualAtMs)
                    activeTest.put("expectedFirstEndMs", expectedEnds.firstEndMs)
                    activeTest.put("expectedSecondEndMs", expectedEnds.secondEndMs)
                    activeTest.put("laterEndMs", expectedEnds.laterEndMs)
                    if (expectedEnds.warningNote != null) {
                        activeTest.put("durationWarning", expectedEnds.warningNote)
                    }
                    state.put("activeTest", activeTest)
                    KhushuOverlapSuiteStore.saveState(context, state)

                    scheduleExact(context, REQ_MANUAL_ACTIVATE, ACTION_MANUAL_ACTIVATE, manualAtMs, suiteId, testId.name)
                    scheduleExact(context, REQ_MONITOR_SAMPLE, ACTION_MONITOR_SAMPLE, maxOf(nowMs + 30_000L, minOf(slot.athanTimeMs, manualAtMs) - 30_000L), suiteId, testId.name)
                    scheduleExact(context, REQ_JUDGE_AND_CLEANUP, ACTION_JUDGE_AND_CLEANUP, judgeAtMs, suiteId, testId.name)
                }
                KhushuOverlapSuitePolicy.OverlapTestId.T2 -> {
                    val estManualAtMs = estAlarmActivateMs + KhushuOverlapSuitePolicy.T2_POST_ACTIVATION_DELAY_MS
                    val expectedEnds = KhushuOverlapSuitePolicy.computeExpectedEnds(
                        firstActivationMs = estAlarmActivateMs,
                        firstDurationMinutes = slot.alarmDurationMinutes,
                        secondActivationMs = estManualAtMs,
                        secondDurationMinutes = KhushuOverlapSuitePolicy.MANUAL_DURATION_MINUTES
                    )
                    val judgeAtMs = expectedEnds.laterEndMs +
                        KhushuOverlapSuitePolicy.LATE_RESTORE_TOLERANCE_MS +
                        KhushuOverlapSuitePolicy.JUDGE_AFTER_LATE_TOLERANCE_BUFFER_MS

                    activeTest.put("phase", "ACTIVE")
                    activeTest.put("manualStepScheduled", false)
                    activeTest.put("expectedFirstEndMs", expectedEnds.firstEndMs)
                    activeTest.put("expectedSecondEndMs", expectedEnds.secondEndMs)
                    activeTest.put("laterEndMs", expectedEnds.laterEndMs)
                    if (expectedEnds.warningNote != null) {
                        activeTest.put("durationWarning", expectedEnds.warningNote)
                    }
                    state.put("activeTest", activeTest)
                    KhushuOverlapSuiteStore.saveState(context, state)

                    scheduleExact(context, REQ_MONITOR_SAMPLE, ACTION_MONITOR_SAMPLE, maxOf(nowMs + 30_000L, slot.athanTimeMs), suiteId, testId.name)
                    scheduleExact(context, REQ_JUDGE_AND_CLEANUP, ACTION_JUDGE_AND_CLEANUP, judgeAtMs, suiteId, testId.name)
                }
                KhushuOverlapSuitePolicy.OverlapTestId.T4 -> {
                    val setDndAtMs = maxOf(nowMs + 2_000L, minOf(slot.athanTimeMs, slot.alarmTimeMs) - 60_000L)
                    val alarmEndMs = estAlarmActivateMs + slot.alarmDurationMinutes * 60_000L
                    val judgeAtMs = alarmEndMs +
                        KhushuOverlapSuitePolicy.LATE_RESTORE_TOLERANCE_MS +
                        KhushuOverlapSuitePolicy.JUDGE_AFTER_LATE_TOLERANCE_BUFFER_MS

                    activeTest.put("setDndScheduledAtMs", setDndAtMs)
                    activeTest.put("expectedFirstEndMs", alarmEndMs)
                    activeTest.put("expectedSecondEndMs", alarmEndMs)
                    activeTest.put("laterEndMs", alarmEndMs)
                    state.put("activeTest", activeTest)
                    KhushuOverlapSuiteStore.saveState(context, state)

                    scheduleExact(context, REQ_T4_SET_DND, ACTION_T4_SET_DND, setDndAtMs, suiteId, testId.name)
                    scheduleExact(context, REQ_JUDGE_AND_CLEANUP, ACTION_JUDGE_AND_CLEANUP, judgeAtMs, suiteId, testId.name)
                }
            }
            // Decision #5: Log initial ringer, filter, and ring volume at test preparation
            KhushuOverlapSuiteStore.recordFilterSample(context, preRinger, preFilter, "prepare_test:${testId.name}")
        }

        private fun finishSuite(context: Context, state: JSONObject) {
            cancelAllSuiteAlarms(context)
            KhushuOverlapSuiteStore.unregisterLiveModeListener(context)
            KhushuOverlapSuiteStore.setCleanupPhase(context, false)

            val verdicts = verdictsFromJson(state.optJSONArray("verdicts") ?: JSONArray())
            val queueLength = (state.optJSONArray("queue") ?: JSONArray()).length()
            val notSelectedCount = (SUITE_ORDER.size - queueLength).coerceAtLeast(0)
            state.put("status", "COMPLETED")
            state.put("finishedAt", System.currentTimeMillis())
            state.remove("activeTest")
            KhushuOverlapSuiteStore.saveState(context, state)

            postCompletionNotification(context, verdicts, notSelectedCount)
        }

        private fun postCompletionNotification(
            context: Context,
            verdicts: List<KhushuOverlapSuitePolicy.OverlapVerdict>,
            notSelectedCount: Int = 0
        ) {
            try {
                val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager ?: return
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    val channel = NotificationChannel(
                        SUITE_CHANNEL_ID,
                        "نتائج اختبارات تداخل الخشوع",
                        NotificationManager.IMPORTANCE_HIGH
                    ).apply {
                        description = "إشعار ملخص واحد عند اكتمال مجموعة اختبارات تداخل وضع الخشوع"
                        setShowBadge(true)
                    }
                    nm.createNotificationChannel(channel)
                }

                val openIntent = Intent(context, MainActivity::class.java).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)
                }
                val flags = PendingIntent.FLAG_UPDATE_CURRENT or
                    (if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0)
                val openPI = PendingIntent.getActivity(context, SUITE_NOTIFICATION_ID, openIntent, flags)

                val text = KhushuOverlapSuitePolicy.formatSuiteNotificationText(verdicts, notSelectedCount)
                val notification = NotificationCompat.Builder(context, SUITE_CHANNEL_ID)
                    .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
                    .setContentTitle("اكتملت اختبارات تداخل الخشوع")
                    .setContentText(text)
                    .setStyle(NotificationCompat.BigTextStyle().bigText(text))
                    .setPriority(NotificationCompat.PRIORITY_HIGH)
                    .setAutoCancel(true)
                    .setContentIntent(openPI)
                    .build()

                nm.notify(SUITE_NOTIFICATION_ID, notification)
            } catch (e: Exception) {
                Log.e(TAG, "Failed posting overlap suite completion notification", e)
            }
        }

        /**
         * Decision #8 + Problem 2 + Problem 3:
         * - Runs real restore path if Khushu is active or restore alarm is pending.
         * - If real restore had nothing to do OR live audio still differs from preTestSnapshot,
         *   forces pre-test filter (first) and ringer via KhushuAudioService FGS with settle delay.
         * - Never treats revoked DND permission as cleanup success.
         */
        private fun performRealPathCleanup(
            context: Context,
            preTestRinger: Int,
            preTestFilter: Int,
            source: String,
            testRequiresDnd: Boolean = false
        ): JSONObject {
            KhushuOverlapSuiteStore.setCleanupPhase(context, true)
            val errors = mutableListOf<String>()
            var restoreExecuted = false
            var forcedPreTestState = false
            try {
                KhushuRestoreReceiver.cancelDeferredKhushu(context)

                val beforeRinger = readRingerMode(context)
                val beforeFilter = readInterruptionFilter(context)
                KhushuOverlapSuiteStore.recordFilterSample(
                    context,
                    beforeRinger,
                    beforeFilter,
                    "cleanup_before:$source",
                    allowDuringCleanup = true
                )

                val needsRealRestore = KhushuRestoreReceiver.isKhushuActive(context) ||
                    KhushuRestoreReceiver.hasPendingRestoreAlarm(context)
                if (needsRealRestore) {
                    val fgsStarted = KhushuAudioService.startRestore(
                        context = context,
                        source = source,
                        allowPendingRestore = true
                    )
                    restoreExecuted = true
                    if (!fgsStarted) {
                        try {
                            KhushuRestoreReceiver.restoreOriginalState(
                                context = context,
                                source = source,
                                allowPendingRestore = true
                            )
                        } catch (e: Exception) {
                            errors.add("direct_restore_failed=${e.javaClass.simpleName}:${e.message}")
                        }
                    }
                }

                // Force preTestSnapshot when real restore had nothing to do OR live state still differs
                val curRinger = readRingerMode(context)
                val curFilter = readInterruptionFilter(context)
                val needsForce = curRinger != preTestRinger || curFilter != preTestFilter
                if (needsForce) {
                    forcedPreTestState = true
                    val dndPermNow = hasDndPermission(context)
                    if (!dndPermNow && curFilter != preTestFilter) {
                        errors.add("dnd_permission_revoked_during_cleanup")
                    }
                    val forceFgsStarted = KhushuAudioService.startForceAudioState(
                        context = context,
                        targetRinger = preTestRinger,
                        targetFilter = preTestFilter,
                        source = source
                    )
                    if (!forceFgsStarted) {
                        // Direct fallback only if FGS could not be started
                        val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
                        val am = context.getSystemService(Context.AUDIO_SERVICE) as? AudioManager
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M &&
                            nm != null &&
                            nm.isNotificationPolicyAccessGranted &&
                            nm.currentInterruptionFilter != preTestFilter
                        ) {
                            try {
                                nm.setInterruptionFilter(preTestFilter)
                            } catch (e: Exception) {
                                errors.add("pre_test_filter_restore=${e.javaClass.simpleName}:${e.message}")
                            }
                        }
                        if (am != null && am.ringerMode != preTestRinger) {
                            try {
                                am.ringerMode = preTestRinger
                            } catch (e: Exception) {
                                errors.add("pre_test_ringer_restore=${e.javaClass.simpleName}:${e.message}")
                            }
                        }
                    }
                }
            } finally {
                KhushuOverlapSuiteStore.setCleanupPhase(context, false)
            }

            val finalRinger = readRingerMode(context)
            val finalFilter = readInterruptionFilter(context)
            val ringInfo = KhushuOverlapSuiteStore.readRingAudioTelemetry(context)
            val dndPermAfter = hasDndPermission(context)
            val isActiveAfter = KhushuRestoreReceiver.isKhushuActive(context)
            val hasPendingAfter = KhushuRestoreReceiver.hasPendingRestoreAlarm(context)
            val cleanupCheck = KhushuOverlapSuitePolicy.evaluateCleanupMatch(
                isActiveAfter = isActiveAfter,
                hasPendingAlarmAfter = hasPendingAfter,
                actualRinger = finalRinger,
                expectedRinger = preTestRinger,
                actualFilter = finalFilter,
                expectedFilter = preTestFilter,
                hasDndPermission = dndPermAfter,
                testRequiresDnd = testRequiresDnd
            )
            if (cleanupCheck.dndPermissionMissing && !errors.contains("dnd_permission_revoked_during_cleanup")) {
                errors.add("dnd_permission_revoked_during_cleanup")
            }

            KhushuOverlapSuiteStore.recordFilterSample(
                context,
                finalRinger,
                finalFilter,
                "cleanup_after:$source",
                allowDuringCleanup = true
            )

            return JSONObject().apply {
                put("executedRealRestore", restoreExecuted)
                put("forcedPreTestState", forcedPreTestState)
                put("dndPermissionGranted", dndPermAfter)
                put("preTestRinger", preTestRinger)
                put("preTestFilter", preTestFilter)
                put("afterRinger", finalRinger)
                put("afterFilter", finalFilter)
                put("afterRingVolume", ringInfo.ringVolume)
                put("afterRingMaxVolume", ringInfo.ringMaxVolume)
                if (ringInfo.ringMuted != null) put("afterRingMuted", ringInfo.ringMuted)
                put("isActiveCleared", !isActiveAfter)
                put("pendingAlarmCleared", !hasPendingAfter)
                put("matchesPreTest", cleanupCheck.matched)
                put("timeMs", System.currentTimeMillis())
                if (errors.isNotEmpty()) {
                    put("errors", JSONArray(errors))
                }
            }
        }

        private fun loadCandidateAlarms(context: Context): List<KhushuOverlapSuitePolicy.CandidateAlarm> {
            val prefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
            val raw = prefs.getString(AthanAlarmPlugin.KEY_SAVED_ALARMS, "[]") ?: "[]"
            val list = mutableListOf<KhushuOverlapSuitePolicy.CandidateAlarm>()
            try {
                val arr = JSONArray(raw)
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    val pKey = obj.optString("prayerKey", "")
                    if (pKey.startsWith("diag_")) continue
                    list.add(
                        KhushuOverlapSuitePolicy.CandidateAlarm(
                            prayerKey = pKey,
                            prayerName = obj.optString("prayerName", ""),
                            timeMs = obj.optLong("timeMs", 0L),
                            alarmType = obj.optString("alarmType", "athan"),
                            autoKhushu = obj.optBoolean("autoKhushu", false),
                            durationMinutes = obj.optInt("durationMinutes", 15),
                            khushuMode = obj.optString("khushuMode", "silent"),
                            soundType = obj.optString("soundType", "reminder"),
                            notifyMode = obj.optString("notifyMode", "both")
                        )
                    )
                }
            } catch (e: Exception) {
                Log.w(TAG, "Failed reading candidate alarms from saved_alarms_json", e)
            }
            return list
        }

        private fun estimateDeferredDelayMs(context: Context, soundType: String, notifyMode: String): Long {
            val cleanSound = soundType.lowercase().trim()
            if (cleanSound == "silent" || cleanSound == "vibrate" || notifyMode.lowercase().trim() == "notification") {
                return 0L
            }
            val durationMs = AthanAlarmReceiver.getSoundDurationMs(context, soundType)
            return if (durationMs == null || durationMs <= 0L) {
                CustomAlarmKhushuDecision.FALLBACK_ERROR_DELAY_MS
            } else {
                durationMs + CustomAlarmKhushuDecision.AUDIO_BUFFER_MARGIN_MS
            }
        }

        private fun scheduleExact(
            context: Context,
            requestCode: Int,
            action: String,
            triggerAtMs: Long,
            suiteId: String,
            testId: String,
            retryCount: Int = 0
        ) {
            val am = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
            val intent = Intent(context, KhushuOverlapSuiteReceiver::class.java).apply {
                this.action = action
                putExtra(EXTRA_SUITE_ID, suiteId)
                putExtra(EXTRA_TEST_ID, testId)
                putExtra(EXTRA_RETRY_COUNT, retryCount)
            }
            val flags = PendingIntent.FLAG_UPDATE_CURRENT or
                (if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0)
            val pi = PendingIntent.getBroadcast(context, requestCode, intent, flags) ?: return

            val safeTrigger = maxOf(System.currentTimeMillis() + 500L, triggerAtMs)
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    if (am.canScheduleExactAlarms()) {
                        am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, safeTrigger, pi)
                    } else {
                        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, safeTrigger, pi)
                    }
                } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, safeTrigger, pi)
                } else {
                    am.setExact(AlarmManager.RTC_WAKEUP, safeTrigger, pi)
                }
            } catch (e: Exception) {
                Log.e(TAG, "Failed scheduling suite action=$action", e)
            }
        }

        private fun cancelAlarm(context: Context, requestCode: Int, action: String) {
            val am = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
            val intent = Intent(context, KhushuOverlapSuiteReceiver::class.java).apply {
                this.action = action
            }
            val flags = PendingIntent.FLAG_NO_CREATE or
                (if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0)
            val pi = PendingIntent.getBroadcast(context, requestCode, intent, flags)
            if (pi != null) {
                am.cancel(pi)
                pi.cancel()
            }
        }

        fun cancelAllSuiteAlarms(context: Context) {
            cancelAlarm(context, REQ_PREPARE_SLOT, ACTION_PREPARE_SLOT)
            cancelAlarm(context, REQ_MANUAL_ACTIVATE, ACTION_MANUAL_ACTIVATE)
            cancelAlarm(context, REQ_MONITOR_SAMPLE, ACTION_MONITOR_SAMPLE)
            cancelAlarm(context, REQ_JUDGE_AND_CLEANUP, ACTION_JUDGE_AND_CLEANUP)
            cancelAlarm(context, REQ_ADVANCE_NEXT, ACTION_ADVANCE_NEXT)
            cancelAlarm(context, REQ_T4_SET_DND, ACTION_T4_SET_DND)
            cancelAlarm(context, REQ_CALL_IMMEDIATE_CLEANUP, ACTION_CALL_IMMEDIATE_CLEANUP)
        }

        private fun snapshotJson(ringer: Int, filter: Int, ringVol: Int = -1, ringMaxVol: Int = -1, ringMuted: Boolean? = null) = JSONObject().apply {
            put("ringerMode", ringer)
            put("interruptionFilter", filter)
            put("ringerLabel", KhushuOverlapSuitePolicy.ringerModeLabel(ringer))
            put("filterLabel", KhushuOverlapSuitePolicy.filterLabel(filter))
            if (ringVol >= 0) put("ringVolume", ringVol)
            if (ringMaxVol >= 0) put("ringMaxVolume", ringMaxVol)
            if (ringMuted != null) put("ringMuted", ringMuted)
        }

        private fun slotToJson(slot: KhushuOverlapSuitePolicy.BoundSlot) = JSONObject().apply {
            put("prayerSlotKey", slot.prayerSlotKey)
            put("prayerToken", slot.prayerToken)
            put("prayerName", slot.prayerName)
            put("athanKey", slot.athanKey)
            put("athanTimeMs", slot.athanTimeMs)
            put("alarmKey", slot.alarmKey)
            put("alarmName", slot.alarmName)
            put("alarmTimeMs", slot.alarmTimeMs)
            put("alarmDurationMinutes", slot.alarmDurationMinutes)
            put("alarmKhushuMode", slot.alarmKhushuMode)
            put("alarmSoundType", slot.alarmSoundType)
            put("alarmNotifyMode", slot.alarmNotifyMode)
        }

        private fun recordVerdictOnState(state: JSONObject, verdict: KhushuOverlapSuitePolicy.OverlapVerdict) {
            val verdicts = state.optJSONArray("verdicts") ?: JSONArray()
            verdicts.put(verdict.name)
            state.put("verdicts", verdicts)
        }

        private fun verdictsFromJson(arr: JSONArray): List<KhushuOverlapSuitePolicy.OverlapVerdict> {
            val out = mutableListOf<KhushuOverlapSuitePolicy.OverlapVerdict>()
            for (i in 0 until arr.length()) {
                val v = try {
                    KhushuOverlapSuitePolicy.OverlapVerdict.valueOf(arr.optString(i))
                } catch (_: Exception) {
                    KhushuOverlapSuitePolicy.OverlapVerdict.INVALID
                }
                out.add(v)
            }
            return out
        }

        private fun buildTerminalRecord(
            suiteId: String,
            commitHash: String,
            activeTest: JSONObject,
            verdict: KhushuOverlapSuitePolicy.OverlapVerdict,
            brokenConditions: List<String>,
            summary: String,
            finalRinger: Int,
            finalFilter: Int
        ): JSONObject {
            val preTest = activeTest.optJSONObject("preTestSnapshot")
            val judgeSnap = activeTest.optJSONObject("preFirstActivationSnapshot") ?: preTest
            val testIdStr = activeTest.optString("testId")
            val skipRingerForActiveDnd = testIdStr == KhushuOverlapSuitePolicy.OverlapTestId.T4.name &&
                KhushuOverlapSuitePolicy.isDndActiveFilter(finalFilter)
            val expectedVsActual = JSONArray().apply {
                put(JSONObject().apply {
                    put("parameter", "finalRingerMode")
                    if (skipRingerForActiveDnd) {
                        put("expected", "skipped_under_active_dnd (preFirst=${judgeSnap?.optInt("ringerMode", -1) ?: -1})")
                        put("actual", finalRinger)
                        put("match", true)
                    } else {
                        put("expected", judgeSnap?.optInt("ringerMode", -1) ?: -1)
                        put("actual", finalRinger)
                        put("match", judgeSnap != null && finalRinger == judgeSnap.optInt("ringerMode", -1))
                    }
                })
                put(JSONObject().apply {
                    put("parameter", "finalInterruptionFilter")
                    put("expected", judgeSnap?.optInt("interruptionFilter", -1) ?: -1)
                    put("actual", finalFilter)
                    put("match", judgeSnap != null && finalFilter == judgeSnap.optInt("interruptionFilter", -1))
                })
                put(JSONObject().apply {
                    put("parameter", "laterEndMs")
                    put("expected", activeTest.optLong("laterEndMs", 0L))
                    val restores = activeTest.optJSONArray("restores") ?: JSONArray()
                    val lastRestoreMs = if (restores.length() > 0) restores.optJSONObject(restores.length() - 1)?.optLong("timeMs", 0L) ?: 0L else 0L
                    put("actual", lastRestoreMs)
                    val laterEnd = activeTest.optLong("laterEndMs", 0L)
                    put("match", lastRestoreMs in (laterEnd - KhushuOverlapSuitePolicy.EARLY_RESTORE_TOLERANCE_MS)..(laterEnd + KhushuOverlapSuitePolicy.LATE_RESTORE_TOLERANCE_MS))
                })
                put(JSONObject().apply {
                    put("parameter", "athanStartComplete")
                    put("expected", "start+complete")
                    val s = activeTest.optLong("athanStartMs", 0L)
                    val c = activeTest.optLong("athanCompleteMs", 0L)
                    val stopMs = activeTest.optLong("athanStopMs", 0L)
                    val stopReason = activeTest.optString("athanStopReason", "")
                    val stopSource = activeTest.optString("athanStopSource", "")
                    val stopPart = if (stopMs > 0L) ", stop=$stopMs($stopReason/$stopSource)" else ""
                    put("actual", "start=$s, complete=$c$stopPart")
                    put("match", s > 0L && c > 0L)
                })
            }

            return JSONObject().apply {
                put("suiteId", suiteId)
                put("testId", testIdStr)
                put("verdict", verdict.name)
                put("brokenConditions", JSONArray(brokenConditions))
                put("summary", summary)
                put("commitHash", commitHash)
                put("recordedAtMs", System.currentTimeMillis())
                put("startedAt", activeTest.optLong("startedAt", 0L))
                put("slot", activeTest.optJSONObject("slot") ?: JSONObject.NULL)
                put("preTestSnapshot", preTest ?: JSONObject.NULL)
                put("preFirstActivationSnapshot", judgeSnap ?: JSONObject.NULL)
                put("finalRingerMode", finalRinger)
                put("finalInterruptionFilter", finalFilter)
                put("expectedFirstEndMs", activeTest.optLong("expectedFirstEndMs", 0L))
                put("expectedSecondEndMs", activeTest.optLong("expectedSecondEndMs", 0L))
                put("laterEndMs", activeTest.optLong("laterEndMs", 0L))
                put("athanStartMs", activeTest.optLong("athanStartMs", 0L))
                put("athanCompleteMs", activeTest.optLong("athanCompleteMs", 0L))
                val athanStopMs = activeTest.optLong("athanStopMs", 0L)
                if (athanStopMs > 0L) {
                    put("athanStopMs", athanStopMs)
                    put("athanStopReason", activeTest.optString("athanStopReason", ""))
                    put("athanStopSource", activeTest.optString("athanStopSource", ""))
                }
                put("activations", activeTest.optJSONArray("activations") ?: JSONArray())
                put("restores", activeTest.optJSONArray("restores") ?: JSONArray())
                put("filterSamples", activeTest.optJSONArray("filterSamples") ?: JSONArray())
                put("expectedVsActual", expectedVsActual)
                if (activeTest.has("dndSourceLabel")) {
                    put("dndSourceLabel", activeTest.optString("dndSourceLabel"))
                }
                if (activeTest.has("coverageNote")) {
                    put("coverageNote", activeTest.optString("coverageNote"))
                }
                if (activeTest.has("durationWarning")) {
                    put("durationWarning", activeTest.optString("durationWarning"))
                }
            }
        }

        private fun readRingerMode(context: Context): Int {
            return try {
                (context.getSystemService(Context.AUDIO_SERVICE) as? AudioManager)?.ringerMode ?: -1
            } catch (_: Exception) {
                -1
            }
        }

        private fun readInterruptionFilter(context: Context): Int {
            return try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    context.getSystemService(NotificationManager::class.java)?.currentInterruptionFilter ?: -1
                } else {
                    KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL
                }
            } catch (_: Exception) {
                -1
            }
        }

        private fun readAudioMode(context: Context): Int {
            return try {
                (context.getSystemService(Context.AUDIO_SERVICE) as? AudioManager)?.mode ?: AudioManager.MODE_NORMAL
            } catch (_: Exception) {
                AudioManager.MODE_NORMAL
            }
        }

        private fun hasDndPermission(context: Context): Boolean {
            return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                context.getSystemService(NotificationManager::class.java)?.isNotificationPolicyAccessGranted == true
            } else true
        }
    }

    override fun onReceive(context: Context, intent: Intent?) {
        val action = intent?.action ?: return
        val appCtx = context.applicationContext
        val state = KhushuOverlapSuiteStore.loadState(appCtx) ?: return
        if (state.optString("status") != "RUNNING") return

        val suiteId = state.optString("suiteId", "")
        val incomingSuiteId = intent.getStringExtra(EXTRA_SUITE_ID)
        if (!incomingSuiteId.isNullOrEmpty() && incomingSuiteId != suiteId) return

        when (action) {
            ACTION_T4_SET_DND -> handleT4SetDnd(appCtx, state)
            ACTION_MANUAL_ACTIVATE -> handleManualActivate(appCtx, state)
            ACTION_MONITOR_SAMPLE -> handleMonitorSample(appCtx, state)
            ACTION_JUDGE_AND_CLEANUP,
            ACTION_CALL_IMMEDIATE_CLEANUP -> handleJudgeAndCleanup(appCtx, state)
            ACTION_ADVANCE_NEXT -> handleAdvanceNext(appCtx, state, intent.getIntExtra(EXTRA_RETRY_COUNT, 0))
            ACTION_PREPARE_SLOT -> prepareCurrentTest(appCtx)
        }
    }

    private fun handleT4SetDnd(context: Context, state: JSONObject) {
        val activeTest = state.optJSONObject("activeTest") ?: return
        val slot = activeTest.optJSONObject("slot") ?: return
        val suiteId = state.optString("suiteId", "")
        val testId = activeTest.optString("testId")

        KhushuOverlapSuiteStore.checkAndRecordCallMode(context, "t4_set_dnd")

        // Refresh pre-test snapshot right before suite alters DND
        val preRinger = readRingerMode(context)
        val preFilter = readInterruptionFilter(context)
        val preRing = KhushuOverlapSuiteStore.readRingAudioTelemetry(context)
        activeTest.put("preTestSnapshot", snapshotJson(preRinger, preFilter, preRing.ringVolume, preRing.ringMaxVolume, preRing.ringMuted))
        KhushuOverlapSuiteStore.recordFilterSample(context, preRinger, preFilter, "t4_pre_dnd")

        if (!hasDndPermission(context)) {
            val rec = buildTerminalRecord(
                suiteId = suiteId,
                commitHash = state.optString("commitHash", "unknown"),
                activeTest = activeTest,
                verdict = KhushuOverlapSuitePolicy.OverlapVerdict.BLOCKED,
                brokenConditions = listOf("missing_dnd_permission"),
                summary = "صلاحية عدم الإزعاج غير ممنوحة.",
                finalRinger = preRinger,
                finalFilter = preFilter
            )
            KhushuOverlapSuiteStore.appendResult(context, rec)
            recordVerdictOnState(state, KhushuOverlapSuitePolicy.OverlapVerdict.BLOCKED)
            state.put("currentIndex", state.optInt("currentIndex", 0) + 1)
            state.remove("activeTest")
            KhushuOverlapSuiteStore.saveState(context, state)
            prepareCurrentTest(context)
            return
        }

        // Decision #1: Suite turns DND ON itself ("app-set DND")
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                context.getSystemService(NotificationManager::class.java)
                    ?.setInterruptionFilter(KhushuOverlapSuitePolicy.T4_APP_SET_DND_FILTER)
            }
        } catch (e: Exception) {
            Log.e(TAG, "Failed setting app-set DND for T4", e)
        }

        val nowMs = System.currentTimeMillis()
        val afterRinger = readRingerMode(context)
        val afterFilter = readInterruptionFilter(context)
        val afterRing = KhushuOverlapSuiteStore.readRingAudioTelemetry(context)

        // Decision #1: pre-first-activation snapshot (judge against THIS)
        activeTest.put("phase", "ACTIVE")
        activeTest.put("preFirstActivationSnapshot", snapshotJson(afterRinger, afterFilter, afterRing.ringVolume, afterRing.ringMaxVolume, afterRing.ringMuted))
        activeTest.put("dndSourceLabel", KhushuOverlapSuitePolicy.T4_DND_LABEL)
        activeTest.put("dndActiveFromMs", nowMs)
        activeTest.put("dndExpectedFilter", afterFilter)
        val alarmEndMs = slot.optLong("alarmTimeMs", nowMs) +
            activeTest.optLong("deferredDelayMs", 0L) +
            slot.optInt("alarmDurationMinutes", 15) * 60_000L
        activeTest.put("dndActiveUntilMs", alarmEndMs)
        state.put("activeTest", activeTest)
        KhushuOverlapSuiteStore.saveState(context, state)

        KhushuOverlapSuiteStore.recordFilterSample(context, afterRinger, afterFilter, "t4_app_set_dnd")
        scheduleExact(context, REQ_MONITOR_SAMPLE, ACTION_MONITOR_SAMPLE, nowMs + MONITOR_INTERVAL_MS, suiteId, testId)
    }

    private fun handleManualActivate(context: Context, state: JSONObject) {
        val activeTest = state.optJSONObject("activeTest") ?: return
        val testId = KhushuOverlapSuitePolicy.OverlapTestId.fromString(activeTest.optString("testId")) ?: return
        val suiteId = state.optString("suiteId", "")

        KhushuOverlapSuiteStore.checkAndRecordCallMode(context, "manual_activate:${testId.name}")

        if (testId == KhushuOverlapSuitePolicy.OverlapTestId.T1 || testId == KhushuOverlapSuitePolicy.OverlapTestId.T3) {
            val preRinger = readRingerMode(context)
            val preFilter = readInterruptionFilter(context)
            val preRing = KhushuOverlapSuiteStore.readRingAudioTelemetry(context)
            activeTest.put("preTestSnapshot", snapshotJson(preRinger, preFilter, preRing.ringVolume, preRing.ringMaxVolume, preRing.ringMuted))
            activeTest.put("preFirstActivationSnapshot", snapshotJson(preRinger, preFilter, preRing.ringVolume, preRing.ringMaxVolume, preRing.ringMuted))
            KhushuOverlapSuiteStore.recordFilterSample(context, preRinger, preFilter, "manual_pre_activate:${testId.name}")
            activeTest.put("phase", "ACTIVE")
            if (preRinger != KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL) {
                activeTest.put("startPreconditionBroken", "ringer_not_normal_at_start (ringerMode=$preRinger)")
                state.put("activeTest", activeTest)
                KhushuOverlapSuiteStore.saveState(context, state)
                cancelAlarm(context, REQ_MONITOR_SAMPLE, ACTION_MONITOR_SAMPLE)
                scheduleExact(
                    context,
                    REQ_JUDGE_AND_CLEANUP,
                    ACTION_JUDGE_AND_CLEANUP,
                    System.currentTimeMillis() + 1_000L,
                    suiteId,
                    testId.name
                )
                return
            }
            if (testId == KhushuOverlapSuitePolicy.OverlapTestId.T1) {
                activeTest.put("dndActiveUntilMs", activeTest.optLong("laterEndMs", System.currentTimeMillis()))
            }
            state.put("activeTest", activeTest)
            KhushuOverlapSuiteStore.saveState(context, state)
        }

        val mode = when (testId) {
            KhushuOverlapSuitePolicy.OverlapTestId.T1 -> "dnd"
            KhushuOverlapSuitePolicy.OverlapTestId.T3 -> "silent"
            KhushuOverlapSuitePolicy.OverlapTestId.T2 -> {
                activeTest.optJSONObject("slot")?.optString("alarmKhushuMode", "silent") ?: "silent"
            }
            KhushuOverlapSuitePolicy.OverlapTestId.T4 -> return
        }

        KhushuAudioService.startActivate(
            context = context,
            mode = mode,
            durationMinutes = KhushuOverlapSuitePolicy.MANUAL_DURATION_MINUTES,
            sourceKey = "",
            origin = "manual_ui",
            prayerName = "اختبار التداخل ${testId.name}",
            logEventSource = "overlap_suite_${testId.name.lowercase()}",
            showNotification = false
        )

        scheduleExact(
            context,
            REQ_MONITOR_SAMPLE,
            ACTION_MONITOR_SAMPLE,
            System.currentTimeMillis() + MONITOR_INTERVAL_MS,
            suiteId,
            testId.name
        )
    }

    private fun handleMonitorSample(context: Context, state: JSONObject) {
        val activeTest = state.optJSONObject("activeTest") ?: return
        val suiteId = state.optString("suiteId", "")
        val testId = activeTest.optString("testId")
        val nowMs = System.currentTimeMillis()

        KhushuOverlapSuiteStore.recordFilterSample(
            context = context,
            ringerMode = readRingerMode(context),
            interruptionFilter = readInterruptionFilter(context),
            source = "periodic_sample"
        )

        val laterEndMs = activeTest.optLong("laterEndMs", 0L)
        if (laterEndMs <= 0L || nowMs < laterEndMs + KhushuOverlapSuitePolicy.LATE_RESTORE_TOLERANCE_MS) {
            scheduleExact(context, REQ_MONITOR_SAMPLE, ACTION_MONITOR_SAMPLE, nowMs + MONITOR_INTERVAL_MS, suiteId, testId)
        }
    }

    private fun handleJudgeAndCleanup(context: Context, state: JSONObject) {
        cancelAlarm(context, REQ_MONITOR_SAMPLE, ACTION_MONITOR_SAMPLE)
        val activeTest = state.optJSONObject("activeTest") ?: return
        val testId = KhushuOverlapSuitePolicy.OverlapTestId.fromString(activeTest.optString("testId")) ?: return
        val suiteId = state.optString("suiteId", "")
        val commitHash = state.optString("commitHash", "unknown")

        // Final live read BEFORE cleanup (Rule 6!)
        val finalRinger = readRingerMode(context)
        val finalFilter = readInterruptionFilter(context)
        KhushuOverlapSuiteStore.recordFilterSample(
            context,
            finalRinger,
            finalFilter,
            "judge_before_cleanup",
            allowDuringCleanup = true
        )
        KhushuOverlapSuiteStore.checkAndRecordCallMode(context, "judge", triggerImmediateCleanup = false)

        // Reload activeTest in case call check updated it
        val latestState = KhushuOverlapSuiteStore.loadState(context) ?: state
        val latestActive = latestState.optJSONObject("activeTest") ?: activeTest

        val alarmPrefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
        val bootNow = alarmPrefs.getLong("last_device_boot_timestamp", 0L)
        val pkgNow = alarmPrefs.getLong("last_package_replaced_timestamp", 0L)
        val hasRebooted = latestActive.optBoolean("rebootDetected", false) ||
            bootNow > latestActive.optLong("startBootTs", 0L)
        val hasPkgReplaced = latestActive.optBoolean("packageReplacedDetected", false) ||
            pkgNow > latestActive.optLong("startPkgReplacedTs", 0L)
        val hasCall = latestActive.optBoolean("callDetected", false)

        val judgeSnap = latestActive.optJSONObject("preFirstActivationSnapshot")
            ?: latestActive.optJSONObject("preTestSnapshot")
        val judgeRinger = judgeSnap?.optInt("ringerMode", KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL)
            ?: KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL
        val judgeFilter = judgeSnap?.optInt("interruptionFilter", KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL)
            ?: KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL

        val activationsList = parseActivations(latestActive.optJSONArray("activations"))
        val restoresList = parseRestores(latestActive.optJSONArray("restores"))
        val samplesList = parseSamples(latestActive.optJSONArray("filterSamples"))

        val outcome = if (latestActive.has("startPreconditionBroken")) {
            val reason = latestActive.optString("startPreconditionBroken")
            KhushuOverlapSuitePolicy.JudgeOutcome(
                verdict = KhushuOverlapSuitePolicy.OverlapVerdict.INVALID,
                brokenConditions = listOf(reason),
                summary = reason
            )
        } else {
            KhushuOverlapSuitePolicy.judge(
                KhushuOverlapSuitePolicy.JudgeInput(
                    testId = testId,
                    judgeSnapshotRinger = judgeRinger,
                    judgeSnapshotFilter = judgeFilter,
                    finalRinger = finalRinger,
                    finalFilter = finalFilter,
                    laterEndMs = latestActive.optLong("laterEndMs", 0L),
                    hasRebooted = hasRebooted,
                    hasPackageReplaced = hasPkgReplaced,
                    hasCallDetected = hasCall,
                    callDetectedReason = if (latestActive.has("callDetectedReason") && !latestActive.isNull("callDetectedReason")) {
                        latestActive.optString("callDetectedReason")
                    } else null,
                    athanStartMs = latestActive.optLong("athanStartMs", 0L).takeIf { it > 0L },
                    athanCompleteMs = latestActive.optLong("athanCompleteMs", 0L).takeIf { it > 0L },
                    athanStopMs = latestActive.optLong("athanStopMs", 0L).takeIf { it > 0L },
                    athanStopReason = latestActive.optString("athanStopReason", "").takeIf { it.isNotBlank() },
                    athanStopSource = latestActive.optString("athanStopSource", "").takeIf { it.isNotBlank() },
                    activations = activationsList,
                    restores = restoresList,
                    filterSamples = samplesList,
                    dndActiveFromMs = if (latestActive.has("dndActiveFromMs")) latestActive.optLong("dndActiveFromMs") else null,
                    dndActiveUntilMs = if (latestActive.has("dndActiveUntilMs")) latestActive.optLong("dndActiveUntilMs") else null,
                    dndExpectedFilter = if (latestActive.has("dndExpectedFilter")) latestActive.optInt("dndExpectedFilter") else null
                )
            )
        }

        // RULE 6: Record actual state and verdict FIRST, BEFORE any cleanup!
        val record = buildTerminalRecord(
            suiteId = suiteId,
            commitHash = commitHash,
            activeTest = latestActive,
            verdict = outcome.verdict,
            brokenConditions = outcome.brokenConditions,
            summary = outcome.summary,
            finalRinger = finalRinger,
            finalFilter = finalFilter
        )
        KhushuOverlapSuiteStore.appendResult(context, record)
        recordVerdictOnState(latestState, outcome.verdict)

        // Decision #8: Cleanup through the real restore path back to preTestSnapshot
        val preTestSnap = latestActive.optJSONObject("preTestSnapshot") ?: judgeSnap
        val preTestRinger = preTestSnap?.optInt("ringerMode", KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL)
            ?: KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL
        val preTestFilter = preTestSnap?.optInt("interruptionFilter", KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL)
            ?: KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL

        val testRequiresDnd = testId == KhushuOverlapSuitePolicy.OverlapTestId.T1 ||
            testId == KhushuOverlapSuitePolicy.OverlapTestId.T4
        val cleanup = performRealPathCleanup(
            context = context,
            preTestRinger = preTestRinger,
            preTestFilter = preTestFilter,
            source = "overlap_suite_cleanup",
            testRequiresDnd = testRequiresDnd
        )
        KhushuOverlapSuiteStore.updateLastResultCleanup(context, testId.name, suiteId, cleanup)

        latestActive.put("phase", "CLEANUP_VERIFY")
        latestActive.put("cleanupPreTestRinger", preTestRinger)
        latestActive.put("cleanupPreTestFilter", preTestFilter)
        latestActive.put("cleanupRequiresDnd", testRequiresDnd)
        latestState.put("activeTest", latestActive)
        KhushuOverlapSuiteStore.saveState(context, latestState)

        scheduleExact(context, REQ_ADVANCE_NEXT, ACTION_ADVANCE_NEXT, System.currentTimeMillis() + ADVANCE_DELAY_MS, suiteId, testId.name, 0)
    }

    private fun handleAdvanceNext(context: Context, state: JSONObject, retryCount: Int) {
        val activeTest = state.optJSONObject("activeTest")
        val suiteId = state.optString("suiteId", "")
        val testId = activeTest?.optString("testId") ?: ""

        if (activeTest != null) {
            val expectedRinger = activeTest.optInt("cleanupPreTestRinger", KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL)
            val expectedFilter = activeTest.optInt("cleanupPreTestFilter", KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL)
            val testRequiresDnd = activeTest.optBoolean("cleanupRequiresDnd", testId == "T1" || testId == "T4")
            val actualRinger = readRingerMode(context)
            val actualFilter = readInterruptionFilter(context)
            val dndPerm = hasDndPermission(context)
            val isActive = KhushuRestoreReceiver.isKhushuActive(context)
            val hasPending = KhushuRestoreReceiver.hasPendingRestoreAlarm(context)
            KhushuOverlapSuiteStore.recordFilterSample(
                context,
                actualRinger,
                actualFilter,
                "advance_check_retry_$retryCount",
                allowDuringCleanup = true
            )
            val cleanupCheck = KhushuOverlapSuitePolicy.evaluateCleanupMatch(
                isActiveAfter = isActive,
                hasPendingAlarmAfter = hasPending,
                actualRinger = actualRinger,
                expectedRinger = expectedRinger,
                actualFilter = actualFilter,
                expectedFilter = expectedFilter,
                hasDndPermission = dndPerm,
                testRequiresDnd = testRequiresDnd
            )
            val matched = cleanupCheck.matched

            if (!matched) {
                if (retryCount < MAX_CLEANUP_RETRIES) {
                    val cleanup = performRealPathCleanup(
                        context,
                        expectedRinger,
                        expectedFilter,
                        "overlap_suite_cleanup",
                        testRequiresDnd = testRequiresDnd
                    )
                    KhushuOverlapSuiteStore.updateLastResultCleanup(context, testId, suiteId, cleanup)
                    scheduleExact(
                        context,
                        REQ_ADVANCE_NEXT,
                        ACTION_ADVANCE_NEXT,
                        System.currentTimeMillis() + 5_000L,
                        suiteId,
                        testId,
                        retryCount + 1
                    )
                    return
                }
                // Do NOT start next test on a dirty phone (Rule 5)
                cancelAllSuiteAlarms(context)
                KhushuOverlapSuiteStore.unregisterLiveModeListener(context)
                state.put("status", "COMPLETED")
                state.put("finishedAt", System.currentTimeMillis())
                state.put("stopReason", "cleanup_failed_to_restore_snapshot (isActive=$isActive, hasPending=$hasPending, ringer=$actualRinger/$expectedRinger, filter=$actualFilter/$expectedFilter)")
                val queue = state.optJSONArray("queue") ?: JSONArray()
                val verdicts = state.optJSONArray("verdicts") ?: JSONArray()
                while (verdicts.length() < queue.length()) {
                    val skippedId = queue.optString(verdicts.length(), "")
                    if (skippedId.isNotEmpty()) {
                        KhushuOverlapSuiteStore.appendResult(
                            context,
                            JSONObject().apply {
                                put("suiteId", suiteId)
                                put("testId", skippedId)
                                put("verdict", KhushuOverlapSuitePolicy.OverlapVerdict.INVALID.name)
                                put("brokenConditions", JSONArray().put("previous_test_cleanup_incomplete"))
                                put("summary", "لم يبدأ لأن الهاتف لم يعد للحالة الأصلية بعد الاختبار السابق.")
                                put("commitHash", state.optString("commitHash", "unknown"))
                                put("recordedAtMs", System.currentTimeMillis())
                            }
                        )
                    }
                    verdicts.put(KhushuOverlapSuitePolicy.OverlapVerdict.INVALID.name)
                }
                state.put("verdicts", verdicts)
                state.remove("activeTest")
                KhushuOverlapSuiteStore.saveState(context, state)
                val notSelectedCount = (SUITE_ORDER.size - queue.length()).coerceAtLeast(0)
                postCompletionNotification(context, verdictsFromJson(verdicts), notSelectedCount)
                return
            }
        }

        state.put("currentIndex", state.optInt("currentIndex", 0) + 1)
        state.remove("activeTest")
        KhushuOverlapSuiteStore.saveState(context, state)
        prepareCurrentTest(context)
    }

    private fun parseActivations(arr: JSONArray?): List<KhushuOverlapSuitePolicy.ActivationRecord> {
        if (arr == null) return emptyList()
        val list = mutableListOf<KhushuOverlapSuitePolicy.ActivationRecord>()
        for (i in 0 until arr.length()) {
            val o = arr.optJSONObject(i) ?: continue
            list.add(
                KhushuOverlapSuitePolicy.ActivationRecord(
                    source = o.optString("source"),
                    timeMs = o.optLong("timeMs"),
                    mode = o.optString("mode"),
                    durationMinutes = o.optInt("durationMinutes"),
                    savedOriginalRinger = if (o.isNull("savedOriginalRinger")) null else o.optInt("savedOriginalRinger"),
                    savedOriginalFilter = if (o.isNull("savedOriginalFilter")) null else o.optInt("savedOriginalFilter"),
                    result = o.optString("result"),
                    ringerAfter = o.optInt("ringerAfter", -1),
                    filterAfter = o.optInt("filterAfter", -1)
                )
            )
        }
        return list
    }

    private fun parseRestores(arr: JSONArray?): List<KhushuOverlapSuitePolicy.RestoreRecord> {
        if (arr == null) return emptyList()
        val list = mutableListOf<KhushuOverlapSuitePolicy.RestoreRecord>()
        for (i in 0 until arr.length()) {
            val o = arr.optJSONObject(i) ?: continue
            list.add(
                KhushuOverlapSuitePolicy.RestoreRecord(
                    timeMs = o.optLong("timeMs"),
                    source = o.optString("source"),
                    beforeRinger = o.optInt("beforeRinger"),
                    beforeFilter = o.optInt("beforeFilter"),
                    afterRinger = o.optInt("afterRinger"),
                    afterFilter = o.optInt("afterFilter"),
                    verified = o.optBoolean("verified"),
                    executed = o.optBoolean("executed", true)
                )
            )
        }
        return list
    }

    private fun parseSamples(arr: JSONArray?): List<KhushuOverlapSuitePolicy.FilterSample> {
        if (arr == null) return emptyList()
        val list = mutableListOf<KhushuOverlapSuitePolicy.FilterSample>()
        for (i in 0 until arr.length()) {
            val o = arr.optJSONObject(i) ?: continue
            list.add(
                KhushuOverlapSuitePolicy.FilterSample(
                    timeMs = o.optLong("timeMs"),
                    ringerMode = o.optInt("ringerMode"),
                    interruptionFilter = o.optInt("interruptionFilter"),
                    source = o.optString("source"),
                    ringVolume = o.optInt("ringVolume", -1),
                    ringMaxVolume = o.optInt("ringMaxVolume", -1),
                    ringMuted = if (o.has("ringMuted") && !o.isNull("ringMuted")) o.optBoolean("ringMuted") else null
                )
            )
        }
        return list
    }
}
