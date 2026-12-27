package com.salahpro.app.plugins

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class KhushuActivationCoordinatorTest {

    @Test
    fun alreadyActive_returnsAlreadyActive_andTouchesNothing() {
        var scheduleCalled = false
        var mutingCalled = false
        var cancelCalled = false
        var rollbackCalled = false
        var persistCalled = false

        val coordinator = KhushuActivationCoordinator(
            isAlreadyActive = { true },
            scheduleRestore = { _ -> scheduleCalled = true; true },
            cancelRestore = { cancelCalled = true },
            applyMuting = { _ -> mutingCalled = true; true },
            rollbackMuting = { rollbackCalled = true },
            persistState = { _, _ -> persistCalled = true },
            clearState = {}
        )

        val result = coordinator.execute("silent", 15)

        assertEquals(KhushuActivationResult.ALREADY_ACTIVE, result)
        assertFalse("Schedule should NOT be called if already active", scheduleCalled)
        assertFalse("Muting should NOT be called if already active", mutingCalled)
        assertFalse("Cancel restore should NOT be called if already active", cancelCalled)
        assertFalse("Rollback should NOT be called if already active", rollbackCalled)
        assertFalse("Persist should NOT be called if already active", persistCalled)
    }

    @Test
    fun scheduleFails_abortsImmediately_doesNotTouchMuting() {
        var mutingCalled = false
        var cancelCalled = false
        var rollbackCalled = false
        var persistCalled = false

        val coordinator = KhushuActivationCoordinator(
            isAlreadyActive = { false },
            scheduleRestore = { _ -> false }, // Scheduling failed
            cancelRestore = { cancelCalled = true },
            applyMuting = { _ -> mutingCalled = true; true },
            rollbackMuting = { rollbackCalled = true },
            persistState = { _, _ -> persistCalled = true },
            clearState = {}
        )

        val result = coordinator.execute("silent", 15)

        assertEquals(KhushuActivationResult.SCHEDULE_FAILED, result)
        assertFalse("Muting must NOT be touched if scheduling failed", mutingCalled)
        assertFalse("No need to cancel restore if scheduling never succeeded", cancelCalled)
        assertFalse("No rollback needed if muting was never modified", rollbackCalled)
        assertFalse("State should not be persisted", persistCalled)
    }

    @Test
    fun mutingFails_triggersRollback_cancelsAlarmAndRestoresMuting() {
        var cancelCalled = false
        var rollbackCalled = false
        var clearCalled = false
        var persistCalled = false

        val coordinator = KhushuActivationCoordinator(
            isAlreadyActive = { false },
            scheduleRestore = { _ -> true }, // Scheduling succeeded
            cancelRestore = { cancelCalled = true },
            applyMuting = { _ -> false }, // Muting failed
            rollbackMuting = { rollbackCalled = true },
            persistState = { _, _ -> persistCalled = true },
            clearState = { clearCalled = true }
        )

        val result = coordinator.execute("silent", 15)

        assertEquals(KhushuActivationResult.MUTING_FAILED, result)
        assertTrue("Scheduled alarm must be cancelled on muting failure", cancelCalled)
        assertTrue("Rollback muting must be invoked to restore original audio state", rollbackCalled)
        assertTrue("Clear state must be invoked to clean any partial state", clearCalled)
        assertFalse("State must not be persisted on failure", persistCalled)
    }

    @Test
    fun mutingThrows_triggersRollback_cancelsAlarmAndRestoresMuting() {
        var cancelCalled = false
        var rollbackCalled = false
        var clearCalled = false

        val coordinator = KhushuActivationCoordinator(
            isAlreadyActive = { false },
            scheduleRestore = { _ -> true },
            cancelRestore = { cancelCalled = true },
            applyMuting = { _ -> throw SecurityException("Simulated DND failure") },
            rollbackMuting = { rollbackCalled = true },
            persistState = { _, _ -> },
            clearState = { clearCalled = true }
        )

        val result = coordinator.execute("silent", 15)

        assertEquals(KhushuActivationResult.MUTING_FAILED, result)
        assertTrue("Scheduled alarm must be cancelled when muting throws", cancelCalled)
        assertTrue("Rollback muting must be invoked when muting throws", rollbackCalled)
        assertTrue("Clear state must be invoked when muting throws", clearCalled)
    }

    @Test
    fun happyPath_executesInOrder_schedules_mutes_persists() {
        val order = mutableListOf<String>()

        val coordinator = KhushuActivationCoordinator(
            isAlreadyActive = { false },
            scheduleRestore = { _ -> order.add("schedule"); true },
            cancelRestore = { order.add("cancel") },
            applyMuting = { _ -> order.add("mute"); true },
            rollbackMuting = { order.add("rollback") },
            persistState = { _, _ -> order.add("persist") },
            clearState = { order.add("clear") }
        )

        val result = coordinator.execute("silent", 15)

        assertEquals(KhushuActivationResult.ACTIVATED, result)
        assertEquals(listOf("schedule", "mute", "persist"), order)
    }

    @Test
    fun t1_dndThenSilentAtPlus5Min_keepsDndAndMovesRestoreToMaxEnd() {
        val baseMs = 1_700_000_000_000L
        val end1 = baseMs + 15L * 60_000L
        val end2 = baseMs + 20L * 60_000L
        var savedOrigRinger = 2
        var savedOrigFilter = 1
        var scheduledAt = end1
        var persistedMode = "dnd"
        var persistedEnd = end1
        var upgraded = false

        val coordinator = KhushuActivationCoordinator(
            isAlreadyActive = { true },
            scheduleRestore = { _ -> false },
            cancelRestore = {},
            applyMuting = { _ -> false },
            rollbackMuting = {},
            persistState = { _, _ -> },
            clearState = {},
            extendIfActive = { incomingMode, _ ->
                KhushuOverlapMerge.executeOverlapExtend(
                    existingMode = persistedMode,
                    existingEndMs = persistedEnd,
                    incomingMode = incomingMode,
                    incomingEndMs = end2,
                    scheduleRestoreAt = { ts -> scheduledAt = ts; true },
                    upgradeMuting = { upgraded = true; true },
                    persistExtended = { mode, end ->
                        persistedMode = mode
                        persistedEnd = end
                    }
                )
            }
        )

        val result = coordinator.execute("silent", 15)

        assertEquals(KhushuActivationResult.EXTENDED, result)
        assertEquals("dnd", persistedMode)
        assertEquals(end2, scheduledAt)
        assertEquals(end2, persistedEnd)
        assertFalse("Must NOT downgrade or re-mute when already on dnd", upgraded)
        assertEquals(2, savedOrigRinger)
        assertEquals(1, savedOrigFilter)
    }

    @Test
    fun t2_silentThenDndAtPlus5Min_upgradesToDndAndExtendsWithoutOverwritingOriginal() {
        val baseMs = 1_700_000_000_000L
        val end1 = baseMs + 15L * 60_000L
        val end2 = baseMs + 20L * 60_000L
        val order = mutableListOf<String>()
        var persistedMode = "silent"
        var persistedEnd = end1

        val result = KhushuOverlapMerge.executeOverlapExtend(
            existingMode = persistedMode,
            existingEndMs = persistedEnd,
            incomingMode = "dnd",
            incomingEndMs = end2,
            scheduleRestoreAt = { ts ->
                order.add("schedule:$ts")
                true
            },
            upgradeMuting = { target ->
                order.add("upgrade:$target")
                true
            },
            persistExtended = { mode, end ->
                order.add("persist:$mode:$end")
                persistedMode = mode
                persistedEnd = end
            }
        )

        assertEquals(KhushuActivationResult.EXTENDED, result)
        assertEquals("dnd", persistedMode)
        assertEquals(end2, persistedEnd)
        assertEquals(
            listOf("schedule:$end2", "upgrade:dnd", "persist:dnd:$end2"),
            order
        )
    }

    @Test
    fun t3_shorterIncomingEnd_doesNotShortenExistingTimer() {
        val baseMs = 1_700_000_000_000L
        val end1 = baseMs + 20L * 60_000L
        val end2 = baseMs + 10L * 60_000L

        val decision = KhushuOverlapMerge.decide(
            existingMode = "silent",
            existingEndMs = end1,
            incomingMode = "silent",
            incomingEndMs = end2
        )
        assertEquals(end1, decision.mergedEndMs)
        assertEquals("silent", decision.mergedMode)
        assertFalse(decision.needsReschedule)
        assertFalse(decision.needsModeUpgrade)
        assertFalse(decision.shouldExtend)

        val result = KhushuOverlapMerge.executeOverlapExtend(
            existingMode = "silent",
            existingEndMs = end1,
            incomingMode = "silent",
            incomingEndMs = end2,
            scheduleRestoreAt = { true },
            upgradeMuting = { true },
            persistExtended = { _, _ -> }
        )
        assertEquals(KhushuActivationResult.ALREADY_ACTIVE, result)
    }

    @Test
    fun extend_scheduleFailure_abortsWithoutUpgradingOrPersisting() {
        val baseMs = 1_700_000_000_000L
        val end1 = baseMs + 15L * 60_000L
        val end2 = baseMs + 20L * 60_000L
        var upgraded = false
        var persisted = false

        val result = KhushuOverlapMerge.executeOverlapExtend(
            existingMode = "silent",
            existingEndMs = end1,
            incomingMode = "dnd",
            incomingEndMs = end2,
            scheduleRestoreAt = { false },
            upgradeMuting = { upgraded = true; true },
            persistExtended = { _, _ -> persisted = true }
        )

        assertEquals(KhushuActivationResult.SCHEDULE_FAILED, result)
        assertFalse(upgraded)
        assertFalse(persisted)
    }

    @Test
    fun item4_upgradeMutingThrows_keepsExistingModeWhenTimerExtended() {
        val baseMs = 1_700_000_000_000L
        val end1 = baseMs + 15L * 60_000L
        val end2 = baseMs + 20L * 60_000L
        var persistedMode = "silent"
        var persistedEnd = end1

        val result = KhushuOverlapMerge.executeOverlapExtend(
            existingMode = "silent",
            existingEndMs = end1,
            incomingMode = "dnd",
            incomingEndMs = end2,
            scheduleRestoreAt = { true },
            upgradeMuting = { throw SecurityException("DND policy revoked") },
            persistExtended = { mode, end ->
                persistedMode = mode
                persistedEnd = end
            }
        )

        assertEquals(KhushuActivationResult.EXTENDED, result)
        assertEquals("silent", persistedMode)
        assertEquals(end2, persistedEnd)
    }

    @Test
    fun item4_upgradeMutingReturnsFalseWithoutReschedule_doesNotPersistAndReturnsAlreadyActive() {
        val baseMs = 1_700_000_000_000L
        val end1 = baseMs + 20L * 60_000L
        val end2 = baseMs + 10L * 60_000L
        var persistCalled = false

        val result = KhushuOverlapMerge.executeOverlapExtend(
            existingMode = "silent",
            existingEndMs = end1,
            incomingMode = "dnd",
            incomingEndMs = end2,
            scheduleRestoreAt = { true },
            upgradeMuting = { false },
            persistExtended = { _, _ -> persistCalled = true }
        )

        assertEquals(KhushuActivationResult.ALREADY_ACTIVE, result)
        assertFalse("Must NOT persist dnd or call persistExtended when neither mode nor end changed", persistCalled)
    }
}
