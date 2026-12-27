package com.salahpro.app.plugins

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import android.util.Log
import org.json.JSONArray

class AthanBootReceiver : BroadcastReceiver() {

    companion object {
        const val TAG = "AthanBootReceiver"
    }

    override fun onReceive(context: Context, intent: Intent) {
        val action = intent.action
        Log.d(TAG, "Received boot/package intent: $action")

        val now = System.currentTimeMillis()
        val prefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)

        if (action == Intent.ACTION_BOOT_COMPLETED || action == "android.intent.action.QUICKBOOT_POWERON") {
            prefs.edit().putLong("last_device_boot_timestamp", now).apply()
        }

        if (action == Intent.ACTION_MY_PACKAGE_REPLACED) {
            prefs.edit().putLong("last_package_replaced_timestamp", now).apply()
            AthanAlarmPlugin.logNativeEvent(context, "package_replaced", "action=$action")
        }

        if (action == Intent.ACTION_BOOT_COMPLETED ||
            action == Intent.ACTION_MY_PACKAGE_REPLACED ||
            action == "android.intent.action.QUICKBOOT_POWERON") {

            restoreAlarms(context, action)
            restoreKhushuState(context)
            KhushuOverlapSuiteReceiver.onSystemInterrupt(context, action ?: "unknown")
            com.salahpro.app.widget.WidgetRenderHelper.updateAllHemmatyWidgets(context)
        }
    }

    private fun restoreKhushuState(context: Context) {
        try {
            val prefs = context.getSharedPreferences(KhushuRestoreReceiver.PREFS_NAME, Context.MODE_PRIVATE)
            val isActive = KhushuRestoreReceiver.isKhushuActive(context)
            val hasPendingManualRestore = prefs.getBoolean(KhushuRestoreReceiver.KEY_PENDING_MANUAL_RESTORE, false)
            val endAtMs = if (isActive) KhushuRestoreReceiver.getEndAtMs(context) else 0L
            val now = System.currentTimeMillis()
            val rescheduleSucceeded = if (isActive && endAtMs > now) {
                Log.d(TAG, "Khushu mode still active after boot, rescheduling restore at $endAtMs")
                KhushuRestoreReceiver.scheduleRestoreAlarmAtSafely(context, endAtMs)
            } else {
                false
            }
            when (
                KhushuRestoreDecision.decideBootAction(
                    isActive = isActive,
                    endAtMs = endAtMs,
                    nowMs = now,
                    rescheduleSucceeded = rescheduleSucceeded,
                    hasPendingManualRestore = hasPendingManualRestore
                )
            ) {
                KhushuRestoreDecision.BootKhushuAction.RESCHEDULED -> {
                    // Restore alarm successfully rescheduled
                }
                KhushuRestoreDecision.BootKhushuAction.RESTORE_NOW_SCHEDULE_FAILED -> {
                    Log.w(TAG, "Failed rescheduling Khushu restore alarm on boot; restoring immediately")
                    try {
                        AthanAlarmPlugin.logNativeEvent(
                            context,
                            "KHUSHU_BOOT_RESTORE_SCHEDULE_FAILED",
                            "endAtMs=$endAtMs, nowMs=$now"
                        )
                    } catch (_: Exception) {}
                    KhushuAudioService.startRestore(context, source = "boot_schedule_failed")
                }
                KhushuRestoreDecision.BootKhushuAction.RESTORE_NOW_EXPIRED -> {
                    Log.d(TAG, "Khushu mode expired during reboot, restoring original sound state via FGS")
                    KhushuAudioService.startRestore(context, source = "boot_expired")
                }
                KhushuRestoreDecision.BootKhushuAction.RESTORE_NOW_PENDING_AFTER_BOOT -> {
                    Log.w(TAG, "Pending Khushu restore detected after boot/update; retrying immediately")
                    try {
                        AthanAlarmPlugin.logNativeEvent(
                            context,
                            "KHUSHU_BOOT_PENDING_RESTORE_TRIGGERED",
                            "retryCount=${prefs.getInt(KhushuRestoreReceiver.KEY_RESTORE_RETRY_COUNT, 0)}"
                        )
                    } catch (_: Exception) {}
                    KhushuAudioService.startRestore(
                        context = context,
                        source = "boot_pending",
                        allowPendingRestore = true
                    )
                }
                KhushuRestoreDecision.BootKhushuAction.NONE -> Unit
            }
        } catch (e: Exception) {
            Log.e(TAG, "Failed handling Khushu state on boot", e)
        }
    }

    private fun restoreAlarms(context: Context, action: String? = null) {
        val actionLabel = action?.takeIf { it.isNotBlank() } ?: "unknown"
        try {
            val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager
            if (alarmManager == null) {
                Log.w(TAG, "AlarmManager service not available on boot")
                AthanAlarmPlugin.logNativeEvent(context, "boot_restore", "result=aborted_alarm_manager_null, action=$actionLabel")
                return
            }

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && !alarmManager.canScheduleExactAlarms()) {
                Log.w(TAG, "Exact alarm permission missing on boot. Alarms will be scheduled when user opens app.")
                AthanAlarmPlugin.logNativeEvent(context, "boot_restore", "result=aborted_permission_not_granted, action=$actionLabel")
                return
            }

            val prefs = context.getSharedPreferences(AthanAlarmPlugin.PREFS_NAME, Context.MODE_PRIVATE)
            // On reboot or app update, the OS AlarmManager has been wiped.
            // Do NOT trust the stored scheduled IDs ledger: clear it so all alarms are freshly re-registered.
            prefs.edit()
                .remove(AthanAlarmPlugin.KEY_SCHEDULED_IDS)
                .apply()

            val jsonString = prefs.getString(AthanAlarmPlugin.KEY_SAVED_ALARMS, null)
            if (jsonString == null) {
                AthanAlarmPlugin.logNativeEvent(context, "boot_restore", "result=no_saved_alarms, action=$actionLabel")
                return
            }

            val jsonArray = JSONArray(jsonString)
            val cleanArray = JSONArray()
            var diagCount = 0
            for (i in 0 until jsonArray.length()) {
                val item = jsonArray.getJSONObject(i)
                val pKey = item.optString("prayerKey", "")
                val aId = item.optString("alarmId", "")
                if (pKey.contains("diag_") || aId.startsWith("diag_")) {
                    diagCount++
                } else {
                    cleanArray.put(item)
                }
            }

            if (diagCount > 0) {
                prefs.edit().putString(AthanAlarmPlugin.KEY_SAVED_ALARMS, cleanArray.toString()).apply()
                Log.d(TAG, "Purged $diagCount diagnostic alarms from boot restoration ledger")
            }

            val restoredCount = AthanAlarmPlugin.restoreOrScheduleAlarms(context, cleanArray)

            Log.d(TAG, "Restored $restoredCount exact athan alarms after boot (forced re-registration)")
            AthanAlarmPlugin.logNativeEvent(context, "boot_restore", "result=success, restoredCount=$restoredCount, action=$actionLabel")
        } catch (e: Exception) {
            Log.e(TAG, "Failed to restore athan alarms on boot", e)
            AthanAlarmPlugin.logNativeEvent(context, "boot_restore", "result=failed, action=$actionLabel", e)
        }
    }
}
