package com.salahpro.app.ring

/**
 * Pure, deterministic state machine for Task 10 (RingCoordinator).
 * Free of Android Context/Framework dependencies and wall-clock calls so all
 * queue, preemption, coalescing, gap, DHIKR expiry, and safety-timeout logic
 * can be verified directly in plain JVM JUnit tests.
 */
class RingCoordinatorEngine(
    private val staleAthanWindowMs: Long = RingConstants.DEFAULT_STALE_ATHAN_WINDOW_MS
) {
    sealed class CoordinatorCommand {
        data class StartPlayback(
            val request: RingRequest,
            val playId: Long,
            val safetyTimeoutMs: Long
        ) : CoordinatorCommand()

        data class StopPlayback(
            val requestId: String,
            val reason: String
        ) : CoordinatorCommand()

        data class ScheduleGapTimer(
            val delayMs: Long
        ) : CoordinatorCommand()

        object CancelGapTimer : CoordinatorCommand()

        data class ScheduleCoalesceTimer(
            val delayMs: Long
        ) : CoordinatorCommand()

        object CancelCoalesceTimer : CoordinatorCommand()

        data class ScheduleSafetyTimer(
            val requestId: String,
            val delayMs: Long
        ) : CoordinatorCommand()

        data class CancelSafetyTimer(
            val requestId: String
        ) : CoordinatorCommand()

        data class EmitEvent(
            val event: RingEvent
        ) : CoordinatorCommand()

        data class RecordLog(
            val stage: String,
            val alarmType: String,
            val alarmId: String,
            val requestId: String,
            val triggerId: String,
            val outcome: RingOutcome,
            val reason: String,
            val playId: Long = 0L
        ) : CoordinatorCommand()
    }

    private var activeRequest: RingRequest? = null
    private var activePlayId: Long = 0L
    private var activePlaybackStarted: Boolean = false
    private var activePreStartEnqueuedAtMs: Long? = null

    private var inGap: Boolean = false
    private var queue: List<RingRequest> = emptyList()
    private val coalesceBuffer = mutableListOf<RingRequest>()
    private val completedTriggerIds = mutableSetOf<String>()
    private var lastPlayId: Long = 0L

    fun isAudioActive(): Boolean = activeRequest != null

    fun getActiveRequest(): RingRequest? = activeRequest

    fun getQueuedRequests(): List<RingRequest> = queue.toList()

    fun isInGap(): Boolean = inGap

    fun enqueue(request: RingRequest, nowMs: Long): List<CoordinatorCommand> {
        val commands = mutableListOf<CoordinatorCommand>()

        val inCoalesce = coalesceBuffer.any { it.triggerId == request.triggerId }
        if (inCoalesce) {
            commands += logCmd(
                stage = "ring_coord_skip",
                request = request,
                outcome = RingOutcome.SKIPPED,
                reason = "duplicate_or_stale"
            )
            return commands
        }

        // Pre-validate against RingQueuePolicy (unknown type, silent/notification-only, duplicates, stale athan)
        val validation = RingQueuePolicy.decideIncoming(
            currentActive = currentActiveWithPreservedDeferTimestamp(),
            newRequest = request,
            queue = queue,
            nowMs = nowMs,
            completedTriggerIds = completedTriggerIds,
            staleAthanWindowMs = staleAthanWindowMs
        )

        if (validation.outcome == RingOutcome.ERROR || validation.outcome == RingOutcome.SKIPPED) {
            val stage = if (validation.outcome == RingOutcome.ERROR) "ring_coord_error" else "ring_coord_skip"
            commands += logCmd(
                stage = stage,
                request = request,
                outcome = validation.outcome,
                reason = validation.reason
            )
            return commands
        }

        // ATHAN bypasses the 200ms coalescing window (0ms) and any pending post-playback gap
        if (request.priority == RingPriority.ATHAN) {
            if (coalesceBuffer.isNotEmpty()) {
                val flushed = coalesceBuffer.toList()
                coalesceBuffer.clear()
                commands += CoordinatorCommand.CancelCoalesceTimer
                val deferredBatch = flushed.map { it.copy(enqueuedAtMs = nowMs) }
                queue = (queue + deferredBatch).sortedWith(RingQueuePolicy.queueComparator)
                for (item in deferredBatch) {
                    commands += logCmd(
                        stage = "ring_coord_defer",
                        request = item,
                        outcome = RingOutcome.DEFERRED,
                        reason = "queued_behind_athan"
                    )
                }
            }
            if (inGap && activeRequest == null) {
                inGap = false
                commands += CoordinatorCommand.CancelGapTimer
            }
            commands += applyIncomingPolicy(request, nowMs)
            return commands
        }

        // Non-athan while idle and not in gap enters the 200ms coalesce window to preserve listOrder
        if (activeRequest == null && !inGap) {
            val wasEmpty = coalesceBuffer.isEmpty()
            coalesceBuffer.add(request)
            commands += logCmd(
                stage = "ring_coord_coalesce",
                request = request,
                outcome = RingOutcome.DEFERRED,
                reason = "coalesce_window_${RingConstants.COALESCE_WINDOW_MS}ms"
            )
            if (wasEmpty) {
                commands += CoordinatorCommand.ScheduleCoalesceTimer(RingConstants.COALESCE_WINDOW_MS)
            }
            return commands
        }

        // Non-athan while busy or during the 2000ms post-playback gap enters the sorted queue
        commands += applyIncomingPolicy(request, nowMs)
        return commands
    }

    fun onCoalesceTimeout(nowMs: Long): List<CoordinatorCommand> {
        if (coalesceBuffer.isEmpty()) return emptyList()
        val batch = coalesceBuffer.sortedWith(RingQueuePolicy.queueComparator)
        coalesceBuffer.clear()

        val commands = mutableListOf<CoordinatorCommand>()
        for (req in batch) {
            commands += applyIncomingPolicy(req, nowMs)
        }
        return commands
    }

    fun onPlaybackStarted(requestId: String, nowMs: Long): List<CoordinatorCommand> {
        val current = activeRequest ?: return emptyList()
        if (current.requestId != requestId) return emptyList()

        activePlaybackStarted = true
        activePreStartEnqueuedAtMs = null

        return listOf(
            CoordinatorCommand.EmitEvent(
                RingEvent(
                    type = RingEventType.AUDIO_STARTED,
                    requestId = current.requestId,
                    triggerId = current.triggerId,
                    alarmType = current.alarmType,
                    timestampMs = nowMs,
                    reason = "started"
                )
            )
        )
    }

    fun onPlaybackCompleted(requestId: String, reason: String, nowMs: Long): List<CoordinatorCommand> {
        val current = activeRequest ?: return emptyList()
        if (current.requestId != requestId) return emptyList()

        return finishActiveAndStartGap(
            completed = current,
            eventReason = reason,
            logStage = "ring_coord_complete",
            outcome = RingOutcome.PLAYED,
            emitStop = false,
            nowMs = nowMs
        )
    }

    fun onPlaybackError(requestId: String, reason: String, nowMs: Long): List<CoordinatorCommand> {
        val current = activeRequest ?: return emptyList()
        if (current.requestId != requestId) return emptyList()

        return finishActiveAndStartGap(
            completed = current,
            eventReason = "error:$reason",
            logStage = "ring_coord_error",
            outcome = RingOutcome.ERROR,
            emitStop = false,
            nowMs = nowMs
        )
    }

    fun onSafetyTimeout(requestId: String, nowMs: Long): List<CoordinatorCommand> {
        val current = activeRequest ?: return emptyList()
        if (current.requestId != requestId) return emptyList()

        return finishActiveAndStartGap(
            completed = current,
            eventReason = "safety_timeout",
            logStage = "ring_coord_timeout",
            outcome = RingOutcome.ERROR,
            emitStop = true,
            nowMs = nowMs
        )
    }

    fun stopCurrent(reason: String = "user_stop", nowMs: Long): List<CoordinatorCommand> {
        val current = activeRequest ?: return emptyList()

        return finishActiveAndStartGap(
            completed = current,
            eventReason = reason,
            logStage = "ring_coord_complete",
            outcome = RingOutcome.PLAYED,
            emitStop = true,
            nowMs = nowMs
        )
    }

    fun stopOrDropCustomAlarm(
        alarmId: String,
        snoozeOf: String? = null,
        reason: String = "user_stop_custom",
        nowMs: Long
    ): List<CoordinatorCommand> {
        val cleanId = alarmId.trim()
        if (cleanId.isEmpty()) return emptyList()

        val commands = mutableListOf<CoordinatorCommand>()

        val droppedCoalesce = coalesceBuffer.filter {
            RingQueuePolicy.matchesCustomAlarmId(it, cleanId, snoozeOf)
        }
        if (droppedCoalesce.isNotEmpty()) {
            coalesceBuffer.removeAll { RingQueuePolicy.matchesCustomAlarmId(it, cleanId, snoozeOf) }
            if (coalesceBuffer.isEmpty()) {
                commands += CoordinatorCommand.CancelCoalesceTimer
            }
            for (req in droppedCoalesce) {
                completedTriggerIds.add(req.triggerId)
                commands += logCmd(
                    stage = "ring_coord_skip",
                    request = req,
                    outcome = RingOutcome.SKIPPED,
                    reason = "user_dismissed_custom"
                )
            }
        }

        val (droppedQueue, remainingQueue) = queue.partition {
            RingQueuePolicy.matchesCustomAlarmId(it, cleanId, snoozeOf)
        }
        if (droppedQueue.isNotEmpty()) {
            queue = remainingQueue
            for (req in droppedQueue) {
                completedTriggerIds.add(req.triggerId)
                commands += logCmd(
                    stage = "ring_coord_skip",
                    request = req,
                    outcome = RingOutcome.SKIPPED,
                    reason = "user_dismissed_custom"
                )
            }
        }

        val current = activeRequest
        if (current != null && RingQueuePolicy.matchesCustomAlarmId(current, cleanId, snoozeOf)) {
            commands += finishActiveAndStartGap(
                completed = current,
                eventReason = reason,
                logStage = "ring_coord_complete",
                outcome = RingOutcome.PLAYED,
                emitStop = true,
                nowMs = nowMs
            )
        }

        return commands
    }

    fun onGapTimeout(nowMs: Long): List<CoordinatorCommand> {
        if (!inGap) return emptyList()
        inGap = false
        if (activeRequest != null) return emptyList()

        val commands = mutableListOf<CoordinatorCommand>()
        val originalEnqueuedAtByReqId = queue.associate { it.requestId to it.enqueuedAtMs }
        val popResult = RingQueuePolicy.popNextPlayable(queue, nowMs)
        queue = popResult.remainingQueue

        for (skipped in popResult.skippedRequests) {
            completedTriggerIds.add(skipped.request.triggerId)
            commands += logCmd(
                stage = "ring_coord_skip",
                request = skipped.request,
                outcome = skipped.outcome,
                reason = skipped.reason
            )
        }

        val next = popResult.nextRequest
        if (next != null) {
            val preservedEnqueuedAtMs = originalEnqueuedAtByReqId[next.requestId]
            commands += startPlayback(next, preservedEnqueuedAtMs, nowMs)
        }

        return commands
    }

    private fun applyIncomingPolicy(request: RingRequest, nowMs: Long): List<CoordinatorCommand> {
        val commands = mutableListOf<CoordinatorCommand>()

        // During the 2000ms post-playback gap, non-athan arrivals must wait in the queue
        if (activeRequest == null && inGap && request.priority != RingPriority.ATHAN) {
            val deferred = request.copy(enqueuedAtMs = nowMs)
            queue = (queue + deferred).sortedWith(RingQueuePolicy.queueComparator)
            commands += logCmd(
                stage = "ring_coord_defer",
                request = deferred,
                outcome = RingOutcome.DEFERRED,
                reason = "queued_during_gap"
            )
            return commands
        }

        val decision = RingQueuePolicy.decideIncoming(
            currentActive = currentActiveWithPreservedDeferTimestamp(),
            newRequest = request,
            queue = queue,
            nowMs = nowMs,
            completedTriggerIds = completedTriggerIds,
            staleAthanWindowMs = staleAthanWindowMs
        )

        queue = decision.updatedQueue

        when (decision.outcome) {
            RingOutcome.ERROR -> {
                commands += logCmd(
                    stage = "ring_coord_error",
                    request = request,
                    outcome = RingOutcome.ERROR,
                    reason = decision.reason
                )
            }
            RingOutcome.SKIPPED -> {
                commands += logCmd(
                    stage = "ring_coord_skip",
                    request = request,
                    outcome = RingOutcome.SKIPPED,
                    reason = decision.reason
                )
            }
            RingOutcome.DEFERRED -> {
                commands += logCmd(
                    stage = "ring_coord_defer",
                    request = request,
                    outcome = RingOutcome.DEFERRED,
                    reason = decision.reason
                )
            }
            RingOutcome.PLAYED -> {
                val previous = activeRequest
                if (decision.shouldStopCurrentImmediately && previous != null) {
                    commands += CoordinatorCommand.CancelSafetyTimer(previous.requestId)
                    commands += CoordinatorCommand.StopPlayback(previous.requestId, decision.reason)
                    val preempted = decision.preemptedRequest
                    if (preempted != null) {
                        commands += logCmd(
                            stage = "ring_coord_preempt",
                            request = preempted,
                            outcome = RingOutcome.DEFERRED,
                            reason = "preempted_by_${request.alarmType}",
                            playId = activePlayId
                        )
                    }
                }
                if (decision.shouldStartNewImmediately && decision.activeRequest != null) {
                    commands += startPlayback(decision.activeRequest, preservedEnqueuedAtMs = null, nowMs = nowMs)
                }
            }
        }

        return commands
    }

    private fun startPlayback(
        request: RingRequest,
        preservedEnqueuedAtMs: Long?,
        nowMs: Long
    ): List<CoordinatorCommand> {
        val playId = maxOf(nowMs, lastPlayId + 1L)
        lastPlayId = playId

        activeRequest = request
        activePlayId = playId
        activePlaybackStarted = false
        activePreStartEnqueuedAtMs = preservedEnqueuedAtMs

        val safetyTimeoutMs = request.resolveSafetyTimeoutMs()

        return listOf(
            CoordinatorCommand.StartPlayback(
                request = request,
                playId = playId,
                safetyTimeoutMs = safetyTimeoutMs
            ),
            CoordinatorCommand.ScheduleSafetyTimer(
                requestId = request.requestId,
                delayMs = safetyTimeoutMs
            ),
            logCmd(
                stage = "ring_coord_start",
                request = request,
                outcome = RingOutcome.PLAYED,
                reason = "playback_dispatched",
                playId = playId
            )
        )
    }

    private fun finishActiveAndStartGap(
        completed: RingRequest,
        eventReason: String,
        logStage: String,
        outcome: RingOutcome,
        emitStop: Boolean,
        nowMs: Long
    ): List<CoordinatorCommand> {
        val playId = activePlayId
        activeRequest = null
        activePlayId = 0L
        activePlaybackStarted = false
        activePreStartEnqueuedAtMs = null
        completedTriggerIds.add(completed.triggerId)
        inGap = true

        val commands = mutableListOf<CoordinatorCommand>()
        commands += CoordinatorCommand.CancelSafetyTimer(completed.requestId)
        if (emitStop) {
            commands += CoordinatorCommand.StopPlayback(completed.requestId, eventReason)
        }
        commands += CoordinatorCommand.EmitEvent(
            RingEvent(
                type = RingEventType.AUDIO_COMPLETED,
                requestId = completed.requestId,
                triggerId = completed.triggerId,
                alarmType = completed.alarmType,
                timestampMs = nowMs,
                reason = eventReason
            )
        )
        commands += logCmd(
            stage = logStage,
            request = completed,
            outcome = outcome,
            reason = eventReason,
            playId = playId
        )
        commands += CoordinatorCommand.ScheduleGapTimer(RingConstants.GAP_AFTER_MS)
        return commands
    }

    private fun currentActiveWithPreservedDeferTimestamp(): RingRequest? {
        val current = activeRequest ?: return null
        if (activePlaybackStarted) return current
        val preserved = activePreStartEnqueuedAtMs ?: return current
        return current.copy(enqueuedAtMs = preserved)
    }

    private fun logCmd(
        stage: String,
        request: RingRequest,
        outcome: RingOutcome,
        reason: String,
        playId: Long = 0L
    ): CoordinatorCommand.RecordLog {
        return CoordinatorCommand.RecordLog(
            stage = stage,
            alarmType = request.alarmType,
            alarmId = request.prayerKey.ifEmpty { request.triggerId },
            requestId = request.requestId,
            triggerId = request.triggerId,
            outcome = outcome,
            reason = reason,
            playId = playId
        )
    }
}
