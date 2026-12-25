package com.salahpro.app.plugins

import org.junit.Assert.assertEquals
import org.junit.Test

/**
 * Pure JVM unit tests for Commit 4b-1 listOrder parsing & requestCode stability in AthanAlarmPlugin.
 */
class AthanAlarmListOrderTest {

    @Test
    fun resolveListOrder_parsesNumbersAndStrings_andDefaultsToZeroWhenAbsent() {
        assertEquals(0, AthanAlarmPlugin.resolveListOrder(null))
        assertEquals(0, AthanAlarmPlugin.resolveListOrder(0))
        assertEquals(3, AthanAlarmPlugin.resolveListOrder(3))
        assertEquals(5, AthanAlarmPlugin.resolveListOrder(5L))
        assertEquals(2, AthanAlarmPlugin.resolveListOrder(2.0))
        assertEquals(4, AthanAlarmPlugin.resolveListOrder("4"))
        assertEquals(7, AthanAlarmPlugin.resolveListOrder(" 7 "))
        assertEquals(0, AthanAlarmPlugin.resolveListOrder("invalid"))
        assertEquals(0, AthanAlarmPlugin.resolveListOrder(Any()))
    }

    @Test
    fun extraListOrderConstant_andRequestCodeDeterminism_areStable() {
        assertEquals("extra_list_order", AthanAlarmPlugin.EXTRA_LIST_ORDER)

        val timeMs = 1_735_689_600_000L
        val code1 = AthanAlarmPlugin.getDeterministicRequestCode("custom_a_$timeMs", timeMs)
        val code2 = AthanAlarmPlugin.getDeterministicRequestCode("custom_a_$timeMs", timeMs)
        assertEquals(code1, code2)
    }
}
