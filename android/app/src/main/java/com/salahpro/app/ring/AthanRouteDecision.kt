package com.salahpro.app.ring

/**
 * Pure JVM-testable routing decision for Athan playback in `AthanAlarmReceiver` (Task 10, Commit 4a-2).
 */
enum class AthanRoute {
    LEGACY,
    RING,
    LEGACY_FALLBACK
}

data class AthanRouteResult(
    val route: AthanRoute,
    val error: Throwable? = null
)

object AthanRouteDecision {

    fun decideAthanRoute(
        flagEnabled: Boolean,
        ringEnqueueSucceeded: Boolean
    ): AthanRoute {
        if (!flagEnabled) return AthanRoute.LEGACY
        return if (ringEnqueueSucceeded) AthanRoute.RING else AthanRoute.LEGACY_FALLBACK
    }

    fun executeAthanRoute(
        flagEnabled: Boolean,
        enqueueAction: () -> Unit
    ): AthanRouteResult {
        if (!flagEnabled) {
            return AthanRouteResult(route = AthanRoute.LEGACY)
        }
        return try {
            enqueueAction()
            AthanRouteResult(route = decideAthanRoute(flagEnabled = true, ringEnqueueSucceeded = true))
        } catch (e: Exception) {
            AthanRouteResult(
                route = decideAthanRoute(flagEnabled = true, ringEnqueueSucceeded = false),
                error = e
            )
        }
    }
}
