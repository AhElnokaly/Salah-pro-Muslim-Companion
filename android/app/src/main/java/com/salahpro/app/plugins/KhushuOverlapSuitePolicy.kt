package com.salahpro.app.plugins

/**
 * Pure Kotlin policy & verdict engine for the Khushu Overlap Diagnostics Suite.
 * Free of Android framework dependencies for direct JVM unit testing.
 */
object KhushuOverlapSuitePolicy {

    const val INTERRUPTION_FILTER_UNKNOWN = 0
    const val INTERRUPTION_FILTER_ALL = 1
    const val INTERRUPTION_FILTER_PRIORITY = 2
    const val INTERRUPTION_FILTER_NONE = 3
    const val INTERRUPTION_FILTER_ALARMS = 4

    const val RINGER_MODE_SILENT = 0
    const val RINGER_MODE_VIBRATE = 1
    const val RINGER_MODE_NORMAL = 2

    const val AUDIO_MODE_NORMAL = 0
    const val AUDIO_MODE_RINGTONE = 1
    const val AUDIO_MODE_IN_CALL = 2
    const val AUDIO_MODE_IN_COMMUNICATION = 3
    const val AUDIO_MODE_CALL_SCREENING = 4
    const val AUDIO_MODE_CALL_REDIRECT = 5

    // Decision #3: Fixed 15-minute manual durations and relative offsets
    const val MANUAL_DURATION_MINUTES = 15
    const val T1_T3_PRE_ALARM_LEAD_MS = 5L * 60_000L
    const val T2_POST_ACTIVATION_DELAY_MS = 5L * 60_000L

    // Decision #5: Strict restore timing tolerance
    const val EARLY_RESTORE_TOLERANCE_MS = 30_000L
    const val LATE_RESTORE_TOLERANCE_MS = 120_000L
    const val JUDGE_AFTER_LATE_TOLERANCE_BUFFER_MS = 15_000L

    // Decision #7: Custom autoKhushu alarm must be 1 to 30 min after the same prayer's athan
    const val BINDING_MIN_AFTER_ATHAN_MS = 60_000L
    const val BINDING_MAX_AFTER_ATHAN_MS = 30L * 60_000L
    const val START_BUFFER_MS = 15_000L

    // Decision #1: T4 sets Priority DND itself ("app-set DND")
    const val T4_APP_SET_DND_FILTER = INTERRUPTION_FILTER_PRIORITY
    const val T4_DND_LABEL = "app-set DND"

    // Decision #2: T2 uses native origin="manual_ui" and reports Hero Card UI is not covered
    const val T2_COVERAGE_NOTE = "Hero Card UI (ClockBlock/KhushuModeSheet/useKhushuMode/Capacitor bridge) is not covered; triggered natively with origin=manual_ui."

    enum class OverlapTestId(val title: String) {
        T1("T1: App DND -> Alarm Khushu"),
        T2("T2: Alarm Khushu -> Hero Card (native manual_ui)"),
        T3("T3: Manual Silent -> Alarm Khushu"),
        T4("T4: App-set DND -> Alarm Khushu");

        companion object {
            fun fromString(raw: String?): OverlapTestId? {
                return values().firstOrNull { it.name.equals(raw?.trim(), ignoreCase = true) }
            }
        }
    }

    enum class OverlapVerdict {
        PASS,
        FAIL,
        BLOCKED,
        INVALID
    }

    data class CandidateAlarm(
        val prayerKey: String,
        val prayerName: String,
        val timeMs: Long,
        val alarmType: String,
        val autoKhushu: Boolean,
        val durationMinutes: Int,
        val khushuMode: String,
        val soundType: String,
        val notifyMode: String
    )

    data class BoundSlot(
        val prayerSlotKey: String,
        val prayerToken: String,
        val prayerName: String,
        val athanKey: String,
        val athanTimeMs: Long,
        val alarmKey: String,
        val alarmName: String,
        val alarmTimeMs: Long,
        val alarmDurationMinutes: Int,
        val alarmKhushuMode: String,
        val alarmSoundType: String,
        val alarmNotifyMode: String
    )

    data class SlotBindingResult(
        val slot: BoundSlot?,
        val blockedReason: String?
    )

    data class PreconditionResult(
        val verdict: OverlapVerdict?,
        val reason: String?
    )

    data class ExpectedEnds(
        val firstEndMs: Long,
        val secondEndMs: Long,
        val laterEndMs: Long,
        val secondIsLater: Boolean,
        val warningNote: String?
    )

    data class ActivationRecord(
        val source: String,
        val timeMs: Long,
        val mode: String,
        val durationMinutes: Int,
        val savedOriginalRinger: Int?,
        val savedOriginalFilter: Int?,
        val result: String,
        val ringerAfter: Int = -1,
        val filterAfter: Int = -1
    )

    data class RestoreRecord(
        val timeMs: Long,
        val source: String,
        val beforeRinger: Int,
        val beforeFilter: Int,
        val afterRinger: Int,
        val afterFilter: Int,
        val verified: Boolean,
        val executed: Boolean = true
    )

    data class FilterSample(
        val timeMs: Long,
        val ringerMode: Int,
        val interruptionFilter: Int,
        val source: String,
        val ringVolume: Int = -1,
        val ringMaxVolume: Int = -1,
        val ringMuted: Boolean? = null
    )

    data class JudgeInput(
        val testId: OverlapTestId,
        val judgeSnapshotRinger: Int,
        val judgeSnapshotFilter: Int,
        val finalRinger: Int,
        val finalFilter: Int,
        val laterEndMs: Long,
        val hasRebooted: Boolean,
        val hasPackageReplaced: Boolean,
        val hasCallDetected: Boolean,
        val callDetectedReason: String? = null,
        val athanStartMs: Long? = null,
        val athanCompleteMs: Long? = null,
        val athanStopMs: Long? = null,
        val athanStopReason: String? = null,
        val athanStopSource: String? = null,
        val activations: List<ActivationRecord> = emptyList(),
        val restores: List<RestoreRecord> = emptyList(),
        val filterSamples: List<FilterSample> = emptyList(),
        val dndActiveFromMs: Long? = null,
        val dndActiveUntilMs: Long? = null,
        val dndExpectedFilter: Int? = null
    )

    data class JudgeOutcome(
        val verdict: OverlapVerdict,
        val brokenConditions: List<String>,
        val summary: String,
        val ringerCheckSkippedForActiveDnd: Boolean = false
    )

    private val USER_ATHAN_STOP_REASONS = setOf(
        "user_stop",
        "user_stop_notification",
        "user_stop_custom"
    )
    private val USER_ATHAN_STOP_SOURCES = setOf(
        "notification_stop",
        "ui_stop",
        "legacy_stop_action"
    )
    private val NON_USER_ATHAN_STOP_SOURCES = setOf(
        "service_destroyed",
        "shutdown",
        "timeout",
        "error",
        "preempted_restart",
        "completed"
    )

    fun isUserAthanStop(reason: String?, source: String?): Boolean {
        val cleanSource = source?.trim()?.lowercase().orEmpty()
        val cleanReason = reason?.trim()?.lowercase().orEmpty()
        if (cleanSource in NON_USER_ATHAN_STOP_SOURCES) return false
        if (cleanSource in USER_ATHAN_STOP_SOURCES) return true
        return cleanSource.isEmpty() && cleanReason in USER_ATHAN_STOP_REASONS
    }

    /**
     * Decision #9: Cellular or VoIP call audio modes without requiring READ_PHONE_STATE.
     */
    fun isCallAudioMode(audioMode: Int): Boolean {
        return audioMode == AUDIO_MODE_RINGTONE ||
            audioMode == AUDIO_MODE_IN_CALL ||
            audioMode == AUDIO_MODE_IN_COMMUNICATION ||
            audioMode == AUDIO_MODE_CALL_SCREENING ||
            audioMode == AUDIO_MODE_CALL_REDIRECT
    }

    fun isDndActiveFilter(filter: Int): Boolean {
        return filter == INTERRUPTION_FILTER_PRIORITY ||
            filter == INTERRUPTION_FILTER_NONE ||
            filter == INTERRUPTION_FILTER_ALARMS
    }

    /**
     * Decision #6: PRIORITY -> ALARMS is NOT counted as weakening.
     * Any transition from active DND to ALL (DND off), or from NONE to ALARMS/PRIORITY,
     * or from ALARMS to PRIORITY IS counted as weakening.
     */
    fun isDndWeakened(expectedFilter: Int, actualFilter: Int): Boolean {
        if (!isDndActiveFilter(expectedFilter)) return false
        if (actualFilter == expectedFilter) return false
        if (actualFilter == INTERRUPTION_FILTER_UNKNOWN || actualFilter < 0) return false
        if (actualFilter == INTERRUPTION_FILTER_ALL) return true

        return when (expectedFilter) {
            INTERRUPTION_FILTER_NONE -> {
                actualFilter == INTERRUPTION_FILTER_ALARMS ||
                    actualFilter == INTERRUPTION_FILTER_PRIORITY
            }
            INTERRUPTION_FILTER_ALARMS -> {
                actualFilter == INTERRUPTION_FILTER_PRIORITY
            }
            INTERRUPTION_FILTER_PRIORITY -> {
                // PRIORITY -> ALARMS (Decision #6) and PRIORITY -> NONE are stricter/equal, never weakened
                false
            }
            else -> false
        }
    }

    fun normalizePrayerToken(raw: String?): String {
        if (raw.isNullOrBlank()) return ""
        val clean = raw.trim().lowercase()
        return when {
            clean.contains("fajr") || clean.contains("فجر") -> "fajr"
            clean.contains("dhuhr") || clean.contains("ظهر") -> "dhuhr"
            clean.contains("asr") || clean.contains("عصر") -> "asr"
            clean.contains("maghrib") || clean.contains("مغرب") -> "maghrib"
            clean.contains("isha") || clean.contains("عشاء") -> "isha"
            else -> ""
        }
    }

    /**
     * Decision #7: Finds the next suitable unused prayer slot with an existing
     * autoKhushu=true custom alarm scheduled 1 to 30 minutes after the same prayer's athan.
     * Never creates, edits, or deletes user alarms.
     */
    fun findNextSuitableSlot(
        testId: OverlapTestId,
        alarms: List<CandidateAlarm>,
        nowMs: Long,
        usedPrayerSlotKeys: Set<String>
    ): SlotBindingResult {
        val athans = alarms
            .filter { it.alarmType == "athan" && it.timeMs >= nowMs + START_BUFFER_MS }
            .sortedBy { it.timeMs }

        if (athans.isEmpty()) {
            return SlotBindingResult(
                slot = null,
                blockedReason = "لا توجد صلاة أذان قادمة متاحة للربط."
            )
        }

        val khushuCustomAlarms = alarms
            .filter { it.alarmType == "custom" && it.autoKhushu }
            .sortedBy { it.timeMs }

        if (khushuCustomAlarms.isEmpty()) {
            return SlotBindingResult(
                slot = null,
                blockedReason = "لا يوجد منبه مخصص مفعّل عليه الخشوع التلقائي (autoKhushu=true)."
            )
        }

        var hadMatchingWindowButShortLead = false
        var hadMatchingWindowButUsedSlot = false

        for (athan in athans) {
            val athanToken = normalizePrayerToken(athan.prayerKey).ifEmpty {
                normalizePrayerToken(athan.prayerName)
            }
            if (athanToken.isEmpty()) continue

            val slotKey = "${athanToken}_${athan.timeMs / 60_000L}"
            val matchedCustom = khushuCustomAlarms.firstOrNull { custom ->
                val delta = custom.timeMs - athan.timeMs
                if (delta < BINDING_MIN_AFTER_ATHAN_MS || delta > BINDING_MAX_AFTER_ATHAN_MS) {
                    return@firstOrNull false
                }
                val customToken = normalizePrayerToken(custom.prayerKey)
                if (customToken.isNotEmpty()) {
                    customToken == athanToken
                } else {
                    true
                }
            } ?: continue

            if (usedPrayerSlotKeys.contains(slotKey)) {
                hadMatchingWindowButUsedSlot = true
                continue
            }

            val earliestActionMs = when (testId) {
                OverlapTestId.T1, OverlapTestId.T3 -> matchedCustom.timeMs - T1_T3_PRE_ALARM_LEAD_MS
                OverlapTestId.T2, OverlapTestId.T4 -> athan.timeMs
            }

            if (earliestActionMs < nowMs + START_BUFFER_MS) {
                hadMatchingWindowButShortLead = true
                continue
            }

            return SlotBindingResult(
                slot = BoundSlot(
                    prayerSlotKey = slotKey,
                    prayerToken = athanToken,
                    prayerName = athan.prayerName.ifBlank { athanToken },
                    athanKey = athan.prayerKey,
                    athanTimeMs = athan.timeMs,
                    alarmKey = matchedCustom.prayerKey,
                    alarmName = matchedCustom.prayerName.ifBlank { matchedCustom.prayerKey },
                    alarmTimeMs = matchedCustom.timeMs,
                    alarmDurationMinutes = matchedCustom.durationMinutes.coerceAtLeast(1),
                    alarmKhushuMode = matchedCustom.khushuMode.ifBlank { "silent" },
                    alarmSoundType = matchedCustom.soundType.ifBlank { "reminder" },
                    alarmNotifyMode = matchedCustom.notifyMode.ifBlank { "both" }
                ),
                blockedReason = null
            )
        }

        val reason = when {
            hadMatchingWindowButUsedSlot && !hadMatchingWindowButShortLead ->
                "كل مواقيت الصلاة المناسبة محجوزة لاختبارات أخرى في نفس المجموعة."
            hadMatchingWindowButShortLead ->
                "أقرب منبه خشوع تلقائي بعد الأذان لا يوفر مهلة كافية قبل بدء الخطوة الأولى."
            else ->
                "لا يوجد منبه خشوع تلقائي (autoKhushu=true) خلال 1 إلى 30 دقيقة بعد أذان نفس الصلاة."
        }
        return SlotBindingResult(slot = null, blockedReason = reason)
    }

    fun checkStartPrecondition(
        testId: OverlapTestId,
        ringerMode: Int,
        interruptionFilter: Int,
        hasDndPermission: Boolean,
        isKhushuAlreadyActive: Boolean,
        audioMode: Int
    ): PreconditionResult {
        if ((testId == OverlapTestId.T1 || testId == OverlapTestId.T4) && !hasDndPermission) {
            return PreconditionResult(
                verdict = OverlapVerdict.BLOCKED,
                reason = "missing_dnd_permission"
            )
        }
        if (isCallAudioMode(audioMode)) {
            return PreconditionResult(
                verdict = OverlapVerdict.INVALID,
                reason = "call_in_progress_at_start (audioMode=$audioMode)"
            )
        }
        if (isKhushuAlreadyActive) {
            return PreconditionResult(
                verdict = OverlapVerdict.INVALID,
                reason = "khushu_already_active_at_start"
            )
        }
        if (testId != OverlapTestId.T4 && ringerMode != RINGER_MODE_NORMAL) {
            return PreconditionResult(
                verdict = OverlapVerdict.INVALID,
                reason = "ringer_not_normal_at_start (ringerMode=$ringerMode)"
            )
        }
        if (testId == OverlapTestId.T1 && interruptionFilter == INTERRUPTION_FILTER_UNKNOWN) {
            return PreconditionResult(
                verdict = OverlapVerdict.INVALID,
                reason = "interruption_filter_unknown_at_start"
            )
        }
        return PreconditionResult(verdict = null, reason = null)
    }

    fun computeExpectedEnds(
        firstActivationMs: Long,
        firstDurationMinutes: Int,
        secondActivationMs: Long,
        secondDurationMinutes: Int
    ): ExpectedEnds {
        val end1 = firstActivationMs + firstDurationMinutes * 60_000L
        val end2 = secondActivationMs + secondDurationMinutes * 60_000L
        val laterEnd = maxOf(end1, end2)
        val secondIsLater = end2 > end1
        val warning = if (!secondIsLater) {
            "second_end_not_later_than_first (end1=$end1, end2=$end2)"
        } else null
        return ExpectedEnds(
            firstEndMs = end1,
            secondEndMs = end2,
            laterEndMs = laterEnd,
            secondIsLater = secondIsLater,
            warningNote = warning
        )
    }

    /**
     * Pure Rule 4 + Decisions #1, #5, #6, #9 verdict judge.
     * MUST be invoked BEFORE cleanup so cleanup can never turn a FAIL into a PASS.
     */
    fun judge(input: JudgeInput): JudgeOutcome {
        if (input.hasRebooted) {
            return JudgeOutcome(
                verdict = OverlapVerdict.INVALID,
                brokenConditions = listOf("device_rebooted_during_test"),
                summary = "أُعيد تشغيل الجهاز أثناء الاختبار."
            )
        }
        if (input.hasPackageReplaced) {
            return JudgeOutcome(
                verdict = OverlapVerdict.INVALID,
                brokenConditions = listOf("app_updated_during_test"),
                summary = "تم تحديث التطبيق أثناء الاختبار."
            )
        }
        if (input.hasCallDetected) {
            val detail = input.callDetectedReason?.takeIf { it.isNotBlank() }
                ?: "phone_or_voip_call_during_test"
            return JudgeOutcome(
                verdict = OverlapVerdict.INVALID,
                brokenConditions = listOf(detail),
                summary = "حدثت مكالمة هاتفية أو VoIP أثناء الاختبار."
            )
        }

        val athanCompleted = input.athanCompleteMs != null && input.athanCompleteMs > 0L
        if (!athanCompleted && isUserAthanStop(input.athanStopReason, input.athanStopSource)) {
            val stopReason = input.athanStopReason?.takeIf { it.isNotBlank() } ?: "user_stop"
            val stopSource = input.athanStopSource?.takeIf { it.isNotBlank() } ?: "unknown"
            return JudgeOutcome(
                verdict = OverlapVerdict.INVALID,
                brokenConditions = listOf("athan_stopped_by_user (reason=$stopReason, source=$stopSource)"),
                summary = "أوقف المستخدم الأذان يدوياً أثناء الاختبار (reason=$stopReason, source=$stopSource)."
            )
        }

        val broken = mutableListOf<String>()

        // 1. Final ringer & interruption filter equal judgeSnapshot (pre-first-activation snapshot).
        //    In T4, DND stays active at judge time and some devices (e.g. One UI) report ringerMode=SILENT(0)
        //    under active DND while Khushu leaves ringer untouched (Decision #3). Skip ringer comparison while
        //    DND is still active; keep filter check strict.
        val skipRingerCheckForActiveDnd =
            input.testId == OverlapTestId.T4 && isDndActiveFilter(input.finalFilter)
        if (!skipRingerCheckForActiveDnd && input.finalRinger != input.judgeSnapshotRinger) {
            broken.add("final_ringer_mismatch (expected=${input.judgeSnapshotRinger}, actual=${input.finalRinger})")
        }
        if (input.finalFilter != input.judgeSnapshotFilter) {
            broken.add("final_filter_mismatch (expected=${input.judgeSnapshotFilter}, actual=${input.finalFilter})")
        }

        // 2. Restore timing tolerance (Decision #5):
        //    earlier than laterEnd by > 30s = FAIL; later than laterEnd by > 2 min = FAIL
        val executedRestores = input.restores.filter { it.executed }.sortedBy { it.timeMs }
        val earlyCutoffMs = input.laterEndMs - EARLY_RESTORE_TOLERANCE_MS
        val lateCutoffMs = input.laterEndMs + LATE_RESTORE_TOLERANCE_MS

        val earlyRestore = executedRestores.firstOrNull { it.timeMs < earlyCutoffMs }
        if (earlyRestore != null) {
            val earlyBySec = (input.laterEndMs - earlyRestore.timeMs) / 1000L
            broken.add("restore_too_early (source=${earlyRestore.source}, timeMs=${earlyRestore.timeMs}, laterEndMs=${input.laterEndMs}, earlyBySec=$earlyBySec)")
        }

        val latestRestore = executedRestores.lastOrNull()
        if (latestRestore == null) {
            broken.add("missing_restore (laterEndMs=${input.laterEndMs}, lateToleranceMs=$LATE_RESTORE_TOLERANCE_MS)")
        } else if (latestRestore.timeMs > lateCutoffMs) {
            val lateBySec = (latestRestore.timeMs - input.laterEndMs) / 1000L
            broken.add("restore_too_late (source=${latestRestore.source}, timeMs=${latestRestore.timeMs}, laterEndMs=${input.laterEndMs}, lateBySec=$lateBySec)")
        }

        // 3. DND never weakened while its period is still running (Decision #6)
        val expectedDnd = input.dndExpectedFilter
        val dndFrom = input.dndActiveFromMs
        val dndUntil = input.dndActiveUntilMs
        if (expectedDnd != null && isDndActiveFilter(expectedDnd) && dndFrom != null && dndUntil != null) {
            val weakenedSample = input.filterSamples.firstOrNull { sample ->
                sample.timeMs in dndFrom..(dndUntil - EARLY_RESTORE_TOLERANCE_MS) &&
                    isDndWeakened(expectedDnd, sample.interruptionFilter)
            }
            if (weakenedSample != null) {
                broken.add("dnd_weakened (expected=$expectedDnd, actual=${weakenedSample.interruptionFilter}, timeMs=${weakenedSample.timeMs}, source=${weakenedSample.source})")
            } else {
                val weakenedByRestore = executedRestores.firstOrNull { r ->
                    r.timeMs in dndFrom..(dndUntil - EARLY_RESTORE_TOLERANCE_MS) &&
                        isDndWeakened(expectedDnd, r.afterFilter)
                }
                if (weakenedByRestore != null) {
                    broken.add("dnd_weakened_by_restore (expected=$expectedDnd, actual=${weakenedByRestore.afterFilter}, timeMs=${weakenedByRestore.timeMs}, source=${weakenedByRestore.source})")
                }
            }
        }

        // 4. Athan event for the bound slot has BOTH start and complete
        if (input.athanStartMs == null || input.athanStartMs <= 0L) {
            broken.add("missing_athan_start")
        }
        if (!athanCompleted) {
            val stopDetail = if (!input.athanStopReason.isNullOrBlank() || !input.athanStopSource.isNullOrBlank()) {
                " (stopReason=${input.athanStopReason ?: ""}, stopSource=${input.athanStopSource ?: ""})"
            } else {
                ""
            }
            broken.add("missing_athan_complete$stopDetail")
        }

        val dndRingerNote = if (skipRingerCheckForActiveDnd) {
            " (تم تخطي فحص ringerMode أثناء تفعيل DND)"
        } else {
            ""
        }

        return if (broken.isEmpty()) {
            JudgeOutcome(
                verdict = OverlapVerdict.PASS,
                brokenConditions = emptyList(),
                summary = "نجحت جميع شروط الاختبار (${input.testId.name})$dndRingerNote.",
                ringerCheckSkippedForActiveDnd = skipRingerCheckForActiveDnd
            )
        } else {
            JudgeOutcome(
                verdict = OverlapVerdict.FAIL,
                brokenConditions = broken,
                summary = "فشل ${input.testId.name}: ${broken.joinToString("; ")}$dndRingerNote",
                ringerCheckSkippedForActiveDnd = skipRingerCheckForActiveDnd
            )
        }
    }

    /**
     * Resolves the execution queue for a suite start request.
     * - null/blank rawTestId -> full suite (T1, T2, T3, T4)
     * - valid T1..T4 -> single-element queue [testId]
     * - invalid non-blank value -> null (caller returns error)
     */
    fun resolveQueueForRequest(rawTestId: String?): List<OverlapTestId>? {
        val clean = rawTestId?.trim()
        if (clean.isNullOrEmpty()) {
            return listOf(
                OverlapTestId.T1,
                OverlapTestId.T2,
                OverlapTestId.T3,
                OverlapTestId.T4
            )
        }
        val parsed = OverlapTestId.fromString(clean) ?: return null
        return listOf(parsed)
    }

    /**
     * Decision #4: Exact suite completion notification wording.
     * Unselected tests (when running a single test) are counted under "لم يُنفَّذ", never as PASS.
     */
    fun formatSuiteNotificationText(
        verdicts: List<OverlapVerdict>,
        notSelectedCount: Int = 0
    ): String {
        val passed = verdicts.count { it == OverlapVerdict.PASS }
        val failed = verdicts.count { it == OverlapVerdict.FAIL }
        val notRun = verdicts.count { it == OverlapVerdict.BLOCKED || it == OverlapVerdict.INVALID } +
            notSelectedCount.coerceAtLeast(0)
        return "نجح $passed، فشل $failed، لم يُنفَّذ $notRun"
    }

    fun ringerModeLabel(mode: Int): String = when (mode) {
        RINGER_MODE_SILENT -> "SILENT(0)"
        RINGER_MODE_VIBRATE -> "VIBRATE(1)"
        RINGER_MODE_NORMAL -> "NORMAL(2)"
        else -> "UNKNOWN($mode)"
    }

    data class CleanupMatchResult(
        val matched: Boolean,
        val filterMatches: Boolean,
        val dndPermissionMissing: Boolean
    )

    /**
     * Problem 3: Cleanup MUST NOT pass when DND permission was revoked mid-test.
     * - Unconditionally requires actualFilter == expectedFilter.
     * - Fails if !hasDndPermission when the test required DND permission or filter does not match.
     */
    fun evaluateCleanupMatch(
        isActiveAfter: Boolean,
        hasPendingAlarmAfter: Boolean,
        actualRinger: Int,
        expectedRinger: Int,
        actualFilter: Int,
        expectedFilter: Int,
        hasDndPermission: Boolean,
        testRequiresDnd: Boolean = false
    ): CleanupMatchResult {
        val filterMatches = actualFilter == expectedFilter
        val dndMissing = !hasDndPermission && (!filterMatches || testRequiresDnd)
        val matched = !isActiveAfter &&
            !hasPendingAlarmAfter &&
            actualRinger == expectedRinger &&
            filterMatches &&
            !dndMissing
        return CleanupMatchResult(
            matched = matched,
            filterMatches = filterMatches,
            dndPermissionMissing = dndMissing
        )
    }

    fun filterLabel(filter: Int): String = when (filter) {
        INTERRUPTION_FILTER_ALL -> "ALL(1)"
        INTERRUPTION_FILTER_PRIORITY -> "PRIORITY(2)"
        INTERRUPTION_FILTER_NONE -> "NONE(3)"
        INTERRUPTION_FILTER_ALARMS -> "ALARMS(4)"
        INTERRUPTION_FILTER_UNKNOWN -> "UNKNOWN(0)"
        else -> "UNKNOWN($filter)"
    }
}
