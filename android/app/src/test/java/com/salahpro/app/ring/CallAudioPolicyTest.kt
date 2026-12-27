package com.salahpro.app.ring

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class CallAudioPolicyTest {

    @Test
    fun isCallAudioMode_identifiesCellularVoipAndRingingModes() {
        assertFalse(CallAudioPolicy.isCallAudioMode(CallAudioPolicy.AUDIO_MODE_NORMAL))
        assertTrue(CallAudioPolicy.isCallAudioMode(CallAudioPolicy.AUDIO_MODE_RINGTONE))
        assertTrue(CallAudioPolicy.isCallAudioMode(CallAudioPolicy.AUDIO_MODE_IN_CALL))
        assertTrue(CallAudioPolicy.isCallAudioMode(CallAudioPolicy.AUDIO_MODE_IN_COMMUNICATION))
        assertTrue(CallAudioPolicy.isCallAudioMode(CallAudioPolicy.AUDIO_MODE_CALL_SCREENING))
        assertTrue(CallAudioPolicy.isCallAudioMode(CallAudioPolicy.AUDIO_MODE_CALL_REDIRECT))
    }

    @Test
    fun decideBehavior_ringtoneIsAlwaysVibrateOnlyAndActiveCallUsesSwitchConstant() {
        // Default switch is LOW_VOLUME_AND_VIBRATE
        assertEquals(
            CallAudioPolicy.CallAudioBehavior.LOW_VOLUME_AND_VIBRATE,
            CallAudioPolicy.ACTIVE_CALL_AUDIO_POLICY
        )
        assertEquals(
            CallAudioPolicy.CallPlaybackAction.NORMAL,
            CallAudioPolicy.decideBehavior(CallAudioPolicy.AUDIO_MODE_NORMAL)
        )
        // Decision #2: MODE_RINGTONE is vibrate-only even when active call policy is low volume
        assertEquals(
            CallAudioPolicy.CallPlaybackAction.VIBRATE_ONLY,
            CallAudioPolicy.decideBehavior(
                CallAudioPolicy.AUDIO_MODE_RINGTONE,
                CallAudioPolicy.CallAudioBehavior.LOW_VOLUME_AND_VIBRATE
            )
        )
        // Decision #1: Active calls follow the single policy constant
        assertEquals(
            CallAudioPolicy.CallPlaybackAction.LOW_VOLUME_AND_VIBRATE,
            CallAudioPolicy.decideBehavior(
                CallAudioPolicy.AUDIO_MODE_IN_CALL,
                CallAudioPolicy.CallAudioBehavior.LOW_VOLUME_AND_VIBRATE
            )
        )
        assertEquals(
            CallAudioPolicy.CallPlaybackAction.LOW_VOLUME_AND_VIBRATE,
            CallAudioPolicy.decideBehavior(
                CallAudioPolicy.AUDIO_MODE_IN_COMMUNICATION,
                CallAudioPolicy.CallAudioBehavior.LOW_VOLUME_AND_VIBRATE
            )
        )
        assertEquals(
            CallAudioPolicy.CallPlaybackAction.VIBRATE_ONLY,
            CallAudioPolicy.decideBehavior(
                CallAudioPolicy.AUDIO_MODE_IN_CALL,
                CallAudioPolicy.CallAudioBehavior.VIBRATE_ONLY
            )
        )
    }

    @Test
    fun resolveEffectiveVolume_capsAt0125WithoutBoostingLowerFadeValue() {
        assertEquals(1.0f, CallAudioPolicy.resolveEffectiveVolume(1.0f, isDuckedForCall = false), 0.0001f)
        assertEquals(0.05f, CallAudioPolicy.resolveEffectiveVolume(0.05f, isDuckedForCall = true), 0.0001f)
        assertEquals(0.125f, CallAudioPolicy.resolveEffectiveVolume(0.125f, isDuckedForCall = true), 0.0001f)
        assertEquals(0.125f, CallAudioPolicy.resolveEffectiveVolume(0.6f, isDuckedForCall = true), 0.0001f)
        assertEquals(0.125f, CallAudioPolicy.resolveEffectiveVolume(1.0f, isDuckedForCall = true), 0.0001f)
        assertEquals(0.0f, CallAudioPolicy.resolveEffectiveVolume(-0.2f, isDuckedForCall = true), 0.0001f)
    }

    @Test
    fun shouldSuppressFullScreenIntent_trueDuringCallOrRinging() {
        assertFalse(CallAudioPolicy.shouldSuppressFullScreenIntent(CallAudioPolicy.AUDIO_MODE_NORMAL))
        assertTrue(CallAudioPolicy.shouldSuppressFullScreenIntent(CallAudioPolicy.AUDIO_MODE_RINGTONE))
        assertTrue(CallAudioPolicy.shouldSuppressFullScreenIntent(CallAudioPolicy.AUDIO_MODE_IN_CALL))
        assertTrue(CallAudioPolicy.shouldSuppressFullScreenIntent(CallAudioPolicy.AUDIO_MODE_IN_COMMUNICATION))
    }

    @Test
    fun displayLabelAndTimeFormat_matchRequestedArabicExample() {
        assertEquals("أذان العصر", CallAudioPolicy.resolveDisplayLabel("athan", "العصر"))
        assertEquals("أذان العصر", CallAudioPolicy.resolveDisplayLabel("athan", "أذان العصر"))
        assertEquals("أذان الفجر", CallAudioPolicy.resolveDisplayLabel("athan", "حان الآن وقت صلاة الفجر"))
        assertEquals("أذكار المساء", CallAudioPolicy.resolveDisplayLabel("custom", "أذكار المساء"))

        assertEquals("2:46", CallAudioPolicy.formatTime12HourShort(14, 46))
        assertEquals("12:05", CallAudioPolicy.formatTime12HourShort(0, 5))
        assertEquals("12:00", CallAudioPolicy.formatTime12HourShort(12, 0))
    }

    @Test
    fun dedupePruneAndSummaryFormatting_workCleanly() {
        val t0 = 1_700_000_000_000L
        assertNull(CallAudioPolicy.formatPostCallSummaryBody(emptyList()))

        val athan = CallAudioPolicy.CallFiredItem("asr_1", "أذان العصر", "2:46", t0)
        val athanDup = CallAudioPolicy.CallFiredItem("asr_1", "أذان العصر", "2:46", t0 + 10_000L)
        val alarm = CallAudioPolicy.CallFiredItem("custom_1", "منبه الورد", "2:50", t0 + 240_000L)

        var list = emptyList<CallAudioPolicy.CallFiredItem>()
        list = CallAudioPolicy.addItemDeduped(list, athan, t0)
        list = CallAudioPolicy.addItemDeduped(list, athanDup, t0 + 10_000L)
        list = CallAudioPolicy.addItemDeduped(list, alarm, t0 + 240_000L)

        assertEquals(2, list.size)
        assertEquals("أذان العصر 2:46\nمنبه الورد 2:50", CallAudioPolicy.formatPostCallSummaryBody(list))
        assertEquals("أثناء المكالمة", CallAudioPolicy.POST_CALL_NOTIFICATION_TITLE)

        // TTL pruning drops stale items after 4h
        val afterTtl = t0 + CallAudioPolicy.CALL_ITEM_TTL_MS + 1L
        val pruned = CallAudioPolicy.pruneExpired(list, afterTtl)
        assertEquals(1, pruned.size)
        assertEquals("custom_1", pruned[0].triggerId)
    }

    @Test
    fun postCallSummaryAndFollowUpPredicates() {
        assertFalse(CallAudioPolicy.shouldPostSummaryNow(0, CallAudioPolicy.AUDIO_MODE_NORMAL))
        assertFalse(CallAudioPolicy.shouldScheduleFollowUp(0, CallAudioPolicy.AUDIO_MODE_IN_CALL))

        assertTrue(CallAudioPolicy.shouldPostSummaryNow(1, CallAudioPolicy.AUDIO_MODE_NORMAL))
        assertFalse(CallAudioPolicy.shouldScheduleFollowUp(1, CallAudioPolicy.AUDIO_MODE_NORMAL))

        assertFalse(CallAudioPolicy.shouldPostSummaryNow(1, CallAudioPolicy.AUDIO_MODE_IN_CALL))
        assertTrue(CallAudioPolicy.shouldScheduleFollowUp(1, CallAudioPolicy.AUDIO_MODE_IN_CALL))
    }
}
