package com.salahpro.app.ring

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/**
 * Pure JVM unit tests for Commit 4a-2 (AthanRouteDecision).
 */
class AthanRouteDecisionTest {

    @Test
    fun flagDisabled_returnsLegacy_andNeverCallsEnqueue() {
        var enqueueCalled = false
        val result = AthanRouteDecision.executeAthanRoute(flagEnabled = false) {
            enqueueCalled = true
        }

        assertFalse(enqueueCalled)
        assertEquals(AthanRoute.LEGACY, result.route)
        assertNull(result.error)
        assertEquals(AthanRoute.LEGACY, AthanRouteDecision.decideAthanRoute(flagEnabled = false, ringEnqueueSucceeded = true))
        assertEquals(AthanRoute.LEGACY, AthanRouteDecision.decideAthanRoute(flagEnabled = false, ringEnqueueSucceeded = false))
    }

    @Test
    fun flagEnabled_enqueueSucceeds_returnsRing() {
        var enqueueCalled = false
        val result = AthanRouteDecision.executeAthanRoute(flagEnabled = true) {
            enqueueCalled = true
        }

        assertTrue(enqueueCalled)
        assertEquals(AthanRoute.RING, result.route)
        assertNull(result.error)
        assertEquals(AthanRoute.RING, AthanRouteDecision.decideAthanRoute(flagEnabled = true, ringEnqueueSucceeded = true))
    }

    @Test
    fun flagEnabled_enqueueThrows_returnsLegacyFallbackWithError() {
        val result = AthanRouteDecision.executeAthanRoute(flagEnabled = true) {
            throw IllegalStateException("handler_start_failed")
        }

        assertEquals(AthanRoute.LEGACY_FALLBACK, result.route)
        assertNotNull(result.error)
        assertEquals("handler_start_failed", result.error?.message)
        assertEquals(AthanRoute.LEGACY_FALLBACK, AthanRouteDecision.decideAthanRoute(flagEnabled = true, ringEnqueueSucceeded = false))
    }
}
