package com.salahpro.app.plugins

/**
 * Pure overlap merge rules for overlapping Khushu sources.
 * Free of Android dependencies for direct JVM unit testing.
 */
object KhushuOverlapMerge {
    data class OverlapMergeDecision(
        val mergedMode: String,
        val mergedEndMs: Long,
        val needsReschedule: Boolean,
        val needsModeUpgrade: Boolean,
        val shouldExtend: Boolean
    )

    fun modeStrength(mode: String): Int {
        return when (mode.trim().lowercase()) {
            "dnd" -> 2
            else -> 1
        }
    }

    fun strongerMode(existingMode: String, incomingMode: String): String {
        return if (modeStrength(incomingMode) > modeStrength(existingMode)) {
            incomingMode.trim().lowercase()
        } else {
            existingMode.trim().lowercase().ifEmpty { "silent" }
        }
    }

    fun decide(
        existingMode: String,
        existingEndMs: Long,
        incomingMode: String,
        incomingEndMs: Long
    ): OverlapMergeDecision {
        val mergedMode = strongerMode(existingMode, incomingMode)
        val mergedEndMs = maxOf(existingEndMs, incomingEndMs)
        val needsReschedule = mergedEndMs > existingEndMs
        val needsModeUpgrade = modeStrength(mergedMode) > modeStrength(existingMode)
        return OverlapMergeDecision(
            mergedMode = mergedMode,
            mergedEndMs = mergedEndMs,
            needsReschedule = needsReschedule,
            needsModeUpgrade = needsModeUpgrade,
            shouldExtend = needsReschedule || needsModeUpgrade
        )
    }

    /**
     * Transactional overlap extension:
     * 1. If mergedEndMs > existingEndMs, schedule new restore alarm FIRST.
     *    If scheduling fails, abort without touching existing timer, mode, or saved snapshot.
     * 2. If stronger mode requires upgrade (silent -> dnd), apply upgrade without overwriting orig snapshot.
     * 3. Persist merged end time and mode.
     */
    fun executeOverlapExtend(
        existingMode: String,
        existingEndMs: Long,
        incomingMode: String,
        incomingEndMs: Long,
        scheduleRestoreAt: (triggerAtMs: Long) -> Boolean,
        upgradeMuting: (targetMode: String) -> Boolean,
        persistExtended: (mergedMode: String, mergedEndMs: Long) -> Unit
    ): KhushuActivationResult {
        val decision = decide(existingMode, existingEndMs, incomingMode, incomingEndMs)
        if (!decision.shouldExtend) {
            return KhushuActivationResult.ALREADY_ACTIVE
        }

        if (decision.needsReschedule) {
            val scheduled = try {
                scheduleRestoreAt(decision.mergedEndMs)
            } catch (_: Exception) {
                false
            }
            if (!scheduled) {
                return KhushuActivationResult.SCHEDULE_FAILED
            }
        }

        val normalizedExistingMode = existingMode.trim().lowercase().ifEmpty { "silent" }
        val effectiveMergedMode = if (decision.needsModeUpgrade) {
            val upgraded = try {
                upgradeMuting(decision.mergedMode)
            } catch (_: Exception) {
                false
            }
            if (upgraded) decision.mergedMode else normalizedExistingMode
        } else {
            decision.mergedMode
        }

        if (!decision.needsReschedule && effectiveMergedMode == normalizedExistingMode) {
            return KhushuActivationResult.ALREADY_ACTIVE
        }

        return try {
            persistExtended(effectiveMergedMode, decision.mergedEndMs)
            KhushuActivationResult.EXTENDED
        } catch (_: Exception) {
            KhushuActivationResult.MUTING_FAILED
        }
    }
}

/**
 * Transactional coordinator for Khushu activation.
 * Enforces safe execution order, overlap extension, and clean rollback on partial failures.
 *
 * Execution Order (fresh activation):
 * 1. Check if already active -> Delegate to extendIfActive (or return ALREADY_ACTIVE if omitted).
 * 2. Schedule restore alarm FIRST -> If scheduling fails, abort immediately without touching ringer.
 * 3. Apply silence / DND -> If applying muting throws or fails, rollback: cancel alarm & restore original state.
 * 4. Persist active state -> Commit to persistent storage only when all steps succeed.
 */
class KhushuActivationCoordinator(
    private val isAlreadyActive: () -> Boolean,
    private val scheduleRestore: (durationMinutes: Int) -> Boolean,
    private val cancelRestore: () -> Unit,
    private val applyMuting: (mode: String) -> Boolean,
    private val rollbackMuting: () -> Unit,
    private val persistState: (durationMinutes: Int, mode: String) -> Unit,
    private val clearState: () -> Unit,
    private val extendIfActive: ((mode: String, durationMinutes: Int) -> KhushuActivationResult)? = null
) {
    fun execute(mode: String, durationMinutes: Int): KhushuActivationResult {
        // 1. Overlap guard: If already active, extend timer/mode while preserving first saved snapshot
        if (isAlreadyActive()) {
            return extendIfActive?.invoke(mode, durationMinutes)
                ?: KhushuActivationResult.ALREADY_ACTIVE
        }

        // 2. Schedule restore alarm BEFORE modifying ringer
        val scheduled = try {
            scheduleRestore(durationMinutes)
        } catch (_: Exception) {
            false
        }

        if (!scheduled) {
            // Abort without touching ringer or state
            return KhushuActivationResult.SCHEDULE_FAILED
        }

        // 3. Apply silence / DND
        val mutingApplied = try {
            applyMuting(mode)
        } catch (_: Exception) {
            false
        }

        if (!mutingApplied) {
            // Partial failure rollback: cancel the scheduled alarm, restore audio/filter, wipe state
            try { cancelRestore() } catch (_: Exception) {}
            try { rollbackMuting() } catch (_: Exception) {}
            try { clearState() } catch (_: Exception) {}
            return KhushuActivationResult.MUTING_FAILED
        }

        // 4. Persist state
        try {
            persistState(durationMinutes, mode)
        } catch (_: Exception) {
            // If persistence fails, rollback
            try { cancelRestore() } catch (_: Exception) {}
            try { rollbackMuting() } catch (_: Exception) {}
            try { clearState() } catch (_: Exception) {}
            return KhushuActivationResult.MUTING_FAILED
        }

        return KhushuActivationResult.ACTIVATED
    }
}
