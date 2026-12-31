package com.salahpro.app.plugins

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class KhushuOverlapSuitePolicyTest {

    private val baseMs = 1_700_000_000_000L

    private fun athan(key: String, name: String, offsetMin: Long) =
        KhushuOverlapSuitePolicy.CandidateAlarm(
            prayerKey = key,
            prayerName = name,
            timeMs = baseMs + offsetMin * 60_000L,
            alarmType = "athan",
            autoKhushu = false,
            durationMinutes = 0,
            khushuMode = "silent",
            soundType = "athan",
            notifyMode = "both"
        )

    private fun customAlarm(
        key: String,
        name: String,
        offsetMin: Long,
        autoKhushu: Boolean = true,
        durationMinutes: Int = 15,
        mode: String = "silent"
    ) = KhushuOverlapSuitePolicy.CandidateAlarm(
        prayerKey = key,
        prayerName = name,
        timeMs = baseMs + offsetMin * 60_000L,
        alarmType = "custom",
        autoKhushu = autoKhushu,
        durationMinutes = durationMinutes,
        khushuMode = mode,
        soundType = "reminder",
        notifyMode = "both"
    )

    // --- Slot binding (Decision #7) ---

    @Test
    fun bindSlot_matchesAutoKhushuWithin1To30MinOfSamePrayer() {
        val alarms = listOf(
            athan("dhuhr_today", "الظهر", 20),
            customAlarm("dhuhr_iqama", "إقامة الظهر", 30, autoKhushu = true, durationMinutes = 15)
        )
        val res = KhushuOverlapSuitePolicy.findNextSuitableSlot(
            testId = KhushuOverlapSuitePolicy.OverlapTestId.T1,
            alarms = alarms,
            nowMs = baseMs,
            usedPrayerSlotKeys = emptySet()
        )
        assertNotNull(res.slot)
        assertNull(res.blockedReason)
        assertEquals("dhuhr", res.slot?.prayerToken)
        assertEquals("dhuhr_iqama", res.slot?.alarmKey)
    }

    @Test
    fun bindSlot_rejectsOutOfWindowOrDisabledAutoKhushu() {
        val alarms = listOf(
            athan("dhuhr_today", "الظهر", 20),
            customAlarm("dhuhr_too_late", "بعد الأذان بـ35 دقيقة", 55, autoKhushu = true),
            customAlarm("dhuhr_no_khushu", "إقامة بدون خشوع", 30, autoKhushu = false)
        )
        val res = KhushuOverlapSuitePolicy.findNextSuitableSlot(
            testId = KhushuOverlapSuitePolicy.OverlapTestId.T1,
            alarms = alarms,
            nowMs = baseMs,
            usedPrayerSlotKeys = emptySet()
        )
        assertNull(res.slot)
        assertNotNull(res.blockedReason)
    }

    @Test
    fun bindSlot_enforcesDistinctSlotsAndRejectsShortLeadForT1() {
        val alarms = listOf(
            athan("dhuhr_today", "الظهر", 2),
            customAlarm("dhuhr_soon", "إقامة الظهر", 6, autoKhushu = true), // T1 starts at +1m, fine
            athan("asr_today", "العصر", 60),
            customAlarm("asr_iqama", "إقامة العصر", 75, autoKhushu = true)
        )
        val first = KhushuOverlapSuitePolicy.findNextSuitableSlot(
            KhushuOverlapSuitePolicy.OverlapTestId.T1,
            alarms,
            baseMs,
            emptySet()
        )
        assertNotNull(first.slot)
        assertEquals("dhuhr", first.slot?.prayerToken)

        val second = KhushuOverlapSuitePolicy.findNextSuitableSlot(
            KhushuOverlapSuitePolicy.OverlapTestId.T2,
            alarms,
            baseMs,
            setOf(first.slot!!.prayerSlotKey)
        )
        assertNotNull(second.slot)
        assertEquals("asr", second.slot?.prayerToken)
    }

    // --- Preconditions ---

    @Test
    fun preconditions_blockMissingDndPermissionForT1AndT4Only() {
        val t1 = KhushuOverlapSuitePolicy.checkStartPrecondition(
            KhushuOverlapSuitePolicy.OverlapTestId.T1,
            ringerMode = KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL,
            interruptionFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
            hasDndPermission = false,
            isKhushuAlreadyActive = false,
            audioMode = KhushuOverlapSuitePolicy.AUDIO_MODE_NORMAL
        )
        assertEquals(KhushuOverlapSuitePolicy.OverlapVerdict.BLOCKED, t1.verdict)

        val t4 = KhushuOverlapSuitePolicy.checkStartPrecondition(
            KhushuOverlapSuitePolicy.OverlapTestId.T4,
            ringerMode = KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL,
            interruptionFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
            hasDndPermission = false,
            isKhushuAlreadyActive = false,
            audioMode = KhushuOverlapSuitePolicy.AUDIO_MODE_NORMAL
        )
        assertEquals(KhushuOverlapSuitePolicy.OverlapVerdict.BLOCKED, t4.verdict)

        val t3 = KhushuOverlapSuitePolicy.checkStartPrecondition(
            KhushuOverlapSuitePolicy.OverlapTestId.T3,
            ringerMode = KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL,
            interruptionFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
            hasDndPermission = false,
            isKhushuAlreadyActive = false,
            audioMode = KhushuOverlapSuitePolicy.AUDIO_MODE_NORMAL
        )
        assertNull(t3.verdict)
    }

    @Test
    fun preconditions_invalidOnCallOrActiveKhushuOrNonNormalRinger() {
        val inCall = KhushuOverlapSuitePolicy.checkStartPrecondition(
            KhushuOverlapSuitePolicy.OverlapTestId.T2,
            ringerMode = KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL,
            interruptionFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
            hasDndPermission = true,
            isKhushuAlreadyActive = false,
            audioMode = KhushuOverlapSuitePolicy.AUDIO_MODE_IN_COMMUNICATION
        )
        assertEquals(KhushuOverlapSuitePolicy.OverlapVerdict.INVALID, inCall.verdict)

        val alreadyActive = KhushuOverlapSuitePolicy.checkStartPrecondition(
            KhushuOverlapSuitePolicy.OverlapTestId.T3,
            ringerMode = KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL,
            interruptionFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
            hasDndPermission = true,
            isKhushuAlreadyActive = true,
            audioMode = KhushuOverlapSuitePolicy.AUDIO_MODE_NORMAL
        )
        assertEquals(KhushuOverlapSuitePolicy.OverlapVerdict.INVALID, alreadyActive.verdict)

        val vibrateT1 = KhushuOverlapSuitePolicy.checkStartPrecondition(
            KhushuOverlapSuitePolicy.OverlapTestId.T1,
            ringerMode = KhushuOverlapSuitePolicy.RINGER_MODE_VIBRATE,
            interruptionFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
            hasDndPermission = true,
            isKhushuAlreadyActive = false,
            audioMode = KhushuOverlapSuitePolicy.AUDIO_MODE_NORMAL
        )
        assertEquals(KhushuOverlapSuitePolicy.OverlapVerdict.INVALID, vibrateT1.verdict)

        val vibrateT4 = KhushuOverlapSuitePolicy.checkStartPrecondition(
            KhushuOverlapSuitePolicy.OverlapTestId.T4,
            ringerMode = KhushuOverlapSuitePolicy.RINGER_MODE_VIBRATE,
            interruptionFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
            hasDndPermission = true,
            isKhushuAlreadyActive = false,
            audioMode = KhushuOverlapSuitePolicy.AUDIO_MODE_NORMAL
        )
        assertNull(vibrateT4.verdict)
    }

    // --- DND Weakening (Decision #6) ---

    @Test
    fun dndWeakening_priorityToAlarmsIsNotWeakening() {
        assertFalse(
            KhushuOverlapSuitePolicy.isDndWeakened(
                KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_PRIORITY,
                KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALARMS
            )
        )
        assertFalse(
            KhushuOverlapSuitePolicy.isDndWeakened(
                KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_PRIORITY,
                KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_NONE
            )
        )
        assertTrue(
            KhushuOverlapSuitePolicy.isDndWeakened(
                KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_PRIORITY,
                KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL
            )
        )
        assertTrue(
            KhushuOverlapSuitePolicy.isDndWeakened(
                KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_NONE,
                KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALARMS
            )
        )
        assertTrue(
            KhushuOverlapSuitePolicy.isDndWeakened(
                KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALARMS,
                KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_PRIORITY
            )
        )
        assertTrue(
            KhushuOverlapSuitePolicy.isDndWeakened(
                KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALARMS,
                KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL
            )
        )
    }

    // --- Verdict Matrix (Rule 4 + Decisions #5, #6, #9) ---

    @Test
    fun judge_passWhenAllConditionsHold() {
        val laterEnd = baseMs + 20L * 60_000L
        val outcome = KhushuOverlapSuitePolicy.judge(
            KhushuOverlapSuitePolicy.JudgeInput(
                testId = KhushuOverlapSuitePolicy.OverlapTestId.T1,
                judgeSnapshotRinger = KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL,
                judgeSnapshotFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
                finalRinger = KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL,
                finalFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
                laterEndMs = laterEnd,
                hasRebooted = false,
                hasPackageReplaced = false,
                hasCallDetected = false,
                athanStartMs = baseMs + 60_000L,
                athanCompleteMs = baseMs + 180_000L,
                restores = listOf(
                    KhushuOverlapSuitePolicy.RestoreRecord(
                        timeMs = laterEnd + 5_000L,
                        source = "alarm",
                        beforeRinger = KhushuOverlapSuitePolicy.RINGER_MODE_SILENT,
                        beforeFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALARMS,
                        afterRinger = KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL,
                        afterFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
                        verified = true
                    )
                ),
                filterSamples = listOf(
                    KhushuOverlapSuitePolicy.FilterSample(
                        timeMs = baseMs + 10L * 60_000L,
                        ringerMode = KhushuOverlapSuitePolicy.RINGER_MODE_SILENT,
                        interruptionFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALARMS,
                        source = "periodic_sample"
                    )
                ),
                dndActiveFromMs = baseMs + 5L * 60_000L,
                dndActiveUntilMs = laterEnd,
                dndExpectedFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_PRIORITY
            )
        )
        assertEquals(KhushuOverlapSuitePolicy.OverlapVerdict.PASS, outcome.verdict)
        assertTrue(outcome.brokenConditions.isEmpty())
    }

    @Test
    fun judge_failsWithExactBrokenConditions() {
        val laterEnd = baseMs + 20L * 60_000L
        val outcome = KhushuOverlapSuitePolicy.judge(
            KhushuOverlapSuitePolicy.JudgeInput(
                testId = KhushuOverlapSuitePolicy.OverlapTestId.T1,
                judgeSnapshotRinger = KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL,
                judgeSnapshotFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
                finalRinger = KhushuOverlapSuitePolicy.RINGER_MODE_SILENT,
                finalFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALARMS,
                laterEndMs = laterEnd,
                hasRebooted = false,
                hasPackageReplaced = false,
                hasCallDetected = false,
                athanStartMs = null,
                athanCompleteMs = null,
                restores = listOf(
                    KhushuOverlapSuitePolicy.RestoreRecord(
                        timeMs = laterEnd - 60_000L, // > 30s early
                        source = "alarm",
                        beforeRinger = 0,
                        beforeFilter = 4,
                        afterRinger = 2,
                        afterFilter = 1,
                        verified = true
                    )
                ),
                filterSamples = listOf(
                    KhushuOverlapSuitePolicy.FilterSample(
                        timeMs = baseMs + 10L * 60_000L,
                        ringerMode = 0,
                        interruptionFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
                        source = "periodic_sample"
                    )
                ),
                dndActiveFromMs = baseMs + 5L * 60_000L,
                dndActiveUntilMs = laterEnd,
                dndExpectedFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALARMS
            )
        )
        assertEquals(KhushuOverlapSuitePolicy.OverlapVerdict.FAIL, outcome.verdict)
        assertTrue(outcome.brokenConditions.any { it.startsWith("final_ringer_mismatch") })
        assertTrue(outcome.brokenConditions.any { it.startsWith("final_filter_mismatch") })
        assertTrue(outcome.brokenConditions.any { it.startsWith("restore_too_early") })
        assertTrue(outcome.brokenConditions.any { it.startsWith("dnd_weakened") })
        assertTrue(outcome.brokenConditions.contains("missing_athan_start"))
        assertTrue(outcome.brokenConditions.contains("missing_athan_complete"))
    }

    @Test
    fun judge_failsWhenRestoreTooLate() {
        val laterEnd = baseMs + 20L * 60_000L
        val outcome = KhushuOverlapSuitePolicy.judge(
            KhushuOverlapSuitePolicy.JudgeInput(
                testId = KhushuOverlapSuitePolicy.OverlapTestId.T3,
                judgeSnapshotRinger = 2,
                judgeSnapshotFilter = 1,
                finalRinger = 2,
                finalFilter = 1,
                laterEndMs = laterEnd,
                hasRebooted = false,
                hasPackageReplaced = false,
                hasCallDetected = false,
                athanStartMs = baseMs + 1000L,
                athanCompleteMs = baseMs + 5000L,
                restores = listOf(
                    KhushuOverlapSuitePolicy.RestoreRecord(
                        timeMs = laterEnd + 121_000L, // > 2m late
                        source = "alarm",
                        beforeRinger = 0,
                        beforeFilter = 1,
                        afterRinger = 2,
                        afterFilter = 1,
                        verified = true
                    )
                )
            )
        )
        assertEquals(KhushuOverlapSuitePolicy.OverlapVerdict.FAIL, outcome.verdict)
        assertTrue(outcome.brokenConditions.any { it.startsWith("restore_too_late") })
    }

    @Test
    fun judge_invalidOnRebootOrPackageReplacedOrCall() {
        val laterEnd = baseMs + 20L * 60_000L
        val reboot = KhushuOverlapSuitePolicy.judge(
            KhushuOverlapSuitePolicy.JudgeInput(
                testId = KhushuOverlapSuitePolicy.OverlapTestId.T1,
                judgeSnapshotRinger = 2, judgeSnapshotFilter = 1,
                finalRinger = 2, finalFilter = 1, laterEndMs = laterEnd,
                hasRebooted = true, hasPackageReplaced = false, hasCallDetected = false
            )
        )
        assertEquals(KhushuOverlapSuitePolicy.OverlapVerdict.INVALID, reboot.verdict)

        val pkg = KhushuOverlapSuitePolicy.judge(
            KhushuOverlapSuitePolicy.JudgeInput(
                testId = KhushuOverlapSuitePolicy.OverlapTestId.T1,
                judgeSnapshotRinger = 2, judgeSnapshotFilter = 1,
                finalRinger = 2, finalFilter = 1, laterEndMs = laterEnd,
                hasRebooted = false, hasPackageReplaced = true, hasCallDetected = false
            )
        )
        assertEquals(KhushuOverlapSuitePolicy.OverlapVerdict.INVALID, pkg.verdict)

        val call = KhushuOverlapSuitePolicy.judge(
            KhushuOverlapSuitePolicy.JudgeInput(
                testId = KhushuOverlapSuitePolicy.OverlapTestId.T1,
                judgeSnapshotRinger = 2, judgeSnapshotFilter = 1,
                finalRinger = 2, finalFilter = 1, laterEndMs = laterEnd,
                hasRebooted = false, hasPackageReplaced = false, hasCallDetected = true,
                callDetectedReason = "voip_call"
            )
        )
        assertEquals(KhushuOverlapSuitePolicy.OverlapVerdict.INVALID, call.verdict)
        assertEquals(listOf("voip_call"), call.brokenConditions)
    }

    @Test
    fun notificationFormatAndExpectedEndsWarning() {
        val text = KhushuOverlapSuitePolicy.formatSuiteNotificationText(
            listOf(
                KhushuOverlapSuitePolicy.OverlapVerdict.PASS,
                KhushuOverlapSuitePolicy.OverlapVerdict.FAIL,
                KhushuOverlapSuitePolicy.OverlapVerdict.BLOCKED,
                KhushuOverlapSuitePolicy.OverlapVerdict.INVALID
            )
        )
        assertEquals("نجح 1، فشل 1، لم يُنفَّذ 2", text)

        val endsWarn = KhushuOverlapSuitePolicy.computeExpectedEnds(
            firstActivationMs = baseMs,
            firstDurationMinutes = 15,
            secondActivationMs = baseMs + 5 * 60_000L,
            secondDurationMinutes = 5 // end2 = +10m <= end1 = +15m
        )
        assertFalse(endsWarn.secondIsLater)
        assertEquals(baseMs + 15 * 60_000L, endsWarn.laterEndMs)
        assertNotNull(endsWarn.warningNote)
    }

    // --- Problem 3 & T4 Cleanup verification ---

    @Test
    fun problem3_cleanupFailsWhenDndPermissionRevokedMidTest() {
        val revokedT1 = KhushuOverlapSuitePolicy.evaluateCleanupMatch(
            isActiveAfter = false,
            hasPendingAlarmAfter = false,
            actualRinger = KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL,
            expectedRinger = KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL,
            actualFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
            expectedFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
            hasDndPermission = false,
            testRequiresDnd = true
        )
        assertFalse(revokedT1.matched)
        assertTrue(revokedT1.dndPermissionMissing)

        val revokedFilterMismatch = KhushuOverlapSuitePolicy.evaluateCleanupMatch(
            isActiveAfter = false,
            hasPendingAlarmAfter = false,
            actualRinger = KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL,
            expectedRinger = KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL,
            actualFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_PRIORITY,
            expectedFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
            hasDndPermission = false,
            testRequiresDnd = false
        )
        assertFalse(revokedFilterMismatch.matched)
        assertFalse(revokedFilterMismatch.filterMatches)
        assertTrue(revokedFilterMismatch.dndPermissionMissing)
    }

    @Test
    fun t4_cleanupVerifiesForcedPreTestRingerAndFilterReadBack() {
        val matched = KhushuOverlapSuitePolicy.evaluateCleanupMatch(
            isActiveAfter = false,
            hasPendingAlarmAfter = false,
            actualRinger = KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL,
            expectedRinger = KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL,
            actualFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
            expectedFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
            hasDndPermission = true,
            testRequiresDnd = true
        )
        assertTrue(matched.matched)
        assertTrue(matched.filterMatches)
        assertFalse(matched.dndPermissionMissing)

        // T4 failure shape: filter became ALL(1), ringer stayed SILENT(0)
        val stuckSilent = KhushuOverlapSuitePolicy.evaluateCleanupMatch(
            isActiveAfter = false,
            hasPendingAlarmAfter = false,
            actualRinger = KhushuOverlapSuitePolicy.RINGER_MODE_SILENT,
            expectedRinger = KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL,
            actualFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
            expectedFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
            hasDndPermission = true,
            testRequiresDnd = true
        )
        assertFalse(stuckSilent.matched)
    }

    @Test
    fun t3_callDuringTest_verdictStaysInvalidEvenIfRestoreWasEarly() {
        val laterEnd = baseMs + 20L * 60_000L
        val outcome = KhushuOverlapSuitePolicy.judge(
            KhushuOverlapSuitePolicy.JudgeInput(
                testId = KhushuOverlapSuitePolicy.OverlapTestId.T3,
                judgeSnapshotRinger = KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL,
                judgeSnapshotFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
                finalRinger = KhushuOverlapSuitePolicy.RINGER_MODE_SILENT,
                finalFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
                laterEndMs = laterEnd,
                hasRebooted = false,
                hasPackageReplaced = false,
                hasCallDetected = true,
                callDetectedReason = "in_call",
                restores = listOf(
                    KhushuOverlapSuitePolicy.RestoreRecord(
                        timeMs = baseMs + 15L * 60_000L, // 300s early
                        source = "alarm",
                        beforeRinger = 0,
                        beforeFilter = 1,
                        afterRinger = 2,
                        afterFilter = 1,
                        verified = true
                    )
                )
            )
        )
        assertEquals(KhushuOverlapSuitePolicy.OverlapVerdict.INVALID, outcome.verdict)
        assertEquals(listOf("in_call"), outcome.brokenConditions)
    }

    @Test
    fun problem1_athanUserStopIsInvalid_whileSystemStopRemainsFail() {
        assertTrue(KhushuOverlapSuitePolicy.isUserAthanStop("user_stop", "notification_stop"))
        assertTrue(KhushuOverlapSuitePolicy.isUserAthanStop("user_stop", "ui_stop"))
        assertTrue(KhushuOverlapSuitePolicy.isUserAthanStop("user_stop", "legacy_stop_action"))
        assertFalse(KhushuOverlapSuitePolicy.isUserAthanStop("user_stop", "service_destroyed"))
        assertFalse(KhushuOverlapSuitePolicy.isUserAthanStop("timeout", "timeout"))
        assertFalse(KhushuOverlapSuitePolicy.isUserAthanStop("shutdown", "shutdown"))

        val laterEnd = baseMs + 20L * 60_000L
        val userStopped = KhushuOverlapSuitePolicy.judge(
            KhushuOverlapSuitePolicy.JudgeInput(
                testId = KhushuOverlapSuitePolicy.OverlapTestId.T1,
                judgeSnapshotRinger = KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL,
                judgeSnapshotFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
                finalRinger = KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL,
                finalFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
                laterEndMs = laterEnd,
                hasRebooted = false,
                hasPackageReplaced = false,
                hasCallDetected = false,
                athanStartMs = baseMs + 60_000L,
                athanCompleteMs = null,
                athanStopMs = baseMs + 90_000L,
                athanStopReason = "user_stop",
                athanStopSource = "notification_stop",
                restores = listOf(
                    KhushuOverlapSuitePolicy.RestoreRecord(
                        timeMs = laterEnd + 5_000L,
                        source = "alarm",
                        beforeRinger = 0,
                        beforeFilter = 4,
                        afterRinger = 2,
                        afterFilter = 1,
                        verified = true
                    )
                )
            )
        )
        assertEquals(KhushuOverlapSuitePolicy.OverlapVerdict.INVALID, userStopped.verdict)
        assertTrue(userStopped.brokenConditions.any { it.contains("athan_stopped_by_user") && it.contains("notification_stop") })

        val osKilled = KhushuOverlapSuitePolicy.judge(
            KhushuOverlapSuitePolicy.JudgeInput(
                testId = KhushuOverlapSuitePolicy.OverlapTestId.T1,
                judgeSnapshotRinger = KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL,
                judgeSnapshotFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
                finalRinger = KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL,
                finalFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
                laterEndMs = laterEnd,
                hasRebooted = false,
                hasPackageReplaced = false,
                hasCallDetected = false,
                athanStartMs = baseMs + 60_000L,
                athanCompleteMs = null,
                athanStopMs = baseMs + 90_000L,
                athanStopReason = "user_stop",
                athanStopSource = "service_destroyed",
                restores = listOf(
                    KhushuOverlapSuitePolicy.RestoreRecord(
                        timeMs = laterEnd + 5_000L,
                        source = "alarm",
                        beforeRinger = 0,
                        beforeFilter = 4,
                        afterRinger = 2,
                        afterFilter = 1,
                        verified = true
                    )
                )
            )
        )
        assertEquals(KhushuOverlapSuitePolicy.OverlapVerdict.FAIL, osKilled.verdict)
        assertTrue(osKilled.brokenConditions.any { it.startsWith("missing_athan_complete") && it.contains("service_destroyed") })
    }

    @Test
    fun problem2_t4SkipsRingerMismatchWhileDndActive_butStillEnforcesFilterAndNonDndRinger() {
        val laterEnd = baseMs + 20L * 60_000L
        val passUnderDnd = KhushuOverlapSuitePolicy.judge(
            KhushuOverlapSuitePolicy.JudgeInput(
                testId = KhushuOverlapSuitePolicy.OverlapTestId.T4,
                judgeSnapshotRinger = KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL,
                judgeSnapshotFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_PRIORITY,
                finalRinger = KhushuOverlapSuitePolicy.RINGER_MODE_SILENT,
                finalFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_PRIORITY,
                laterEndMs = laterEnd,
                hasRebooted = false,
                hasPackageReplaced = false,
                hasCallDetected = false,
                athanStartMs = baseMs + 60_000L,
                athanCompleteMs = baseMs + 180_000L,
                restores = listOf(
                    KhushuOverlapSuitePolicy.RestoreRecord(
                        timeMs = laterEnd + 5_000L,
                        source = "alarm",
                        beforeRinger = 0,
                        beforeFilter = 4,
                        afterRinger = 0,
                        afterFilter = 2,
                        verified = true
                    )
                ),
                dndActiveFromMs = baseMs,
                dndActiveUntilMs = laterEnd,
                dndExpectedFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_PRIORITY
            )
        )
        assertEquals(KhushuOverlapSuitePolicy.OverlapVerdict.PASS, passUnderDnd.verdict)
        assertTrue(passUnderDnd.ringerCheckSkippedForActiveDnd)

        // If DND is OFF at judge time in T4, both filter mismatch and ringer mismatch MUST fail.
        val failDndOff = KhushuOverlapSuitePolicy.judge(
            KhushuOverlapSuitePolicy.JudgeInput(
                testId = KhushuOverlapSuitePolicy.OverlapTestId.T4,
                judgeSnapshotRinger = KhushuOverlapSuitePolicy.RINGER_MODE_NORMAL,
                judgeSnapshotFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_PRIORITY,
                finalRinger = KhushuOverlapSuitePolicy.RINGER_MODE_SILENT,
                finalFilter = KhushuOverlapSuitePolicy.INTERRUPTION_FILTER_ALL,
                laterEndMs = laterEnd,
                hasRebooted = false,
                hasPackageReplaced = false,
                hasCallDetected = false,
                athanStartMs = baseMs + 60_000L,
                athanCompleteMs = baseMs + 180_000L,
                restores = listOf(
                    KhushuOverlapSuitePolicy.RestoreRecord(
                        timeMs = laterEnd + 5_000L,
                        source = "alarm",
                        beforeRinger = 0,
                        beforeFilter = 4,
                        afterRinger = 0,
                        afterFilter = 1,
                        verified = false
                    )
                )
            )
        )
        assertEquals(KhushuOverlapSuitePolicy.OverlapVerdict.FAIL, failDndOff.verdict)
        assertFalse(failDndOff.ringerCheckSkippedForActiveDnd)
        assertTrue(failDndOff.brokenConditions.any { it.startsWith("final_filter_mismatch") })
        assertTrue(failDndOff.brokenConditions.any { it.startsWith("final_ringer_mismatch") })
    }

    @Test
    fun resolveQueueForRequest_supportsFullSuiteSingleTestAndRejectsInvalid() {
        val full = listOf(
            KhushuOverlapSuitePolicy.OverlapTestId.T1,
            KhushuOverlapSuitePolicy.OverlapTestId.T2,
            KhushuOverlapSuitePolicy.OverlapTestId.T3,
            KhushuOverlapSuitePolicy.OverlapTestId.T4
        )
        assertEquals(full, KhushuOverlapSuitePolicy.resolveQueueForRequest(null))
        assertEquals(full, KhushuOverlapSuitePolicy.resolveQueueForRequest(""))
        assertEquals(full, KhushuOverlapSuitePolicy.resolveQueueForRequest("   "))

        assertEquals(
            listOf(KhushuOverlapSuitePolicy.OverlapTestId.T1),
            KhushuOverlapSuitePolicy.resolveQueueForRequest("T1")
        )
        assertEquals(
            listOf(KhushuOverlapSuitePolicy.OverlapTestId.T2),
            KhushuOverlapSuitePolicy.resolveQueueForRequest(" T2 ")
        )
        assertEquals(
            listOf(KhushuOverlapSuitePolicy.OverlapTestId.T3),
            KhushuOverlapSuitePolicy.resolveQueueForRequest("t3")
        )
        assertEquals(
            listOf(KhushuOverlapSuitePolicy.OverlapTestId.T4),
            KhushuOverlapSuitePolicy.resolveQueueForRequest("t4")
        )

        assertNull(KhushuOverlapSuitePolicy.resolveQueueForRequest("T9"))
        assertNull(KhushuOverlapSuitePolicy.resolveQueueForRequest("invalid"))
    }

    @Test
    fun formatSuiteNotificationText_countsUnselectedTestsAsNotRunNeverPass() {
        assertEquals(
            "نجح 1، فشل 0، لم يُنفَّذ 3",
            KhushuOverlapSuitePolicy.formatSuiteNotificationText(
                listOf(KhushuOverlapSuitePolicy.OverlapVerdict.PASS),
                notSelectedCount = 3
            )
        )
        assertEquals(
            "نجح 0، فشل 1، لم يُنفَّذ 3",
            KhushuOverlapSuitePolicy.formatSuiteNotificationText(
                listOf(KhushuOverlapSuitePolicy.OverlapVerdict.FAIL),
                notSelectedCount = 3
            )
        )
        assertEquals(
            "نجح 0، فشل 0، لم يُنفَّذ 4",
            KhushuOverlapSuitePolicy.formatSuiteNotificationText(
                listOf(KhushuOverlapSuitePolicy.OverlapVerdict.INVALID),
                notSelectedCount = 3
            )
        )
    }
}

