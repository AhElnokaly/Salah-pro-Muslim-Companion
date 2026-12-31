package com.salahpro.app.plugins

import android.app.AlarmManager
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.media.AudioManager
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.ResultReceiver
import android.provider.Settings
import android.util.Log
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.salahpro.app.widget.SalahWidgetProvider
import java.util.concurrent.atomic.AtomicBoolean

@CapacitorPlugin(name = "KhushuMode")
class KhushuModePlugin : Plugin() {

    companion object {
        const val TAG = "KhushuModePlugin"
        private const val RESTORE_RESULT_TIMEOUT_MS = 5_000L
    }

    private val prefs by lazy {
        context.getSharedPreferences(KhushuRestoreReceiver.PREFS_NAME, Context.MODE_PRIVATE)
    }

    private val notificationManager by lazy {
        context.getSystemService(NotificationManager::class.java)
    }

    private val audioManager by lazy {
        context.getSystemService(Context.AUDIO_SERVICE) as? AudioManager
    }

    private val alarmManager by lazy {
        context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager
    }

    // 1. فحص الإذن — هل عندنا ACCESS_NOTIFICATION_POLICY فعليًا ممنوح؟
    @PluginMethod
    fun checkPermission(call: PluginCall) {
        val granted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            notificationManager?.isNotificationPolicyAccessGranted == true
        } else {
            true
        }
        val ret = JSObject()
        ret.put("granted", granted)
        call.resolve(ret)
    }

    // 2. طلب الإذن — يفتح شاشة النظام (توجيه يدوي لصفحة سياسة الإشعارات)
    @PluginMethod
    fun requestPermission(call: PluginCall) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                val intent = Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(intent)
            }
            val ret = JSObject()
            ret.put("requested", true)
            call.resolve(ret)
        } catch (e: Exception) {
            Log.e(TAG, "Failed to launch notification policy settings", e)
            call.reject("Could not open notification policy settings: ${e.message}")
        }
    }

    // 3. تفعيل الوضع — بيحفظ الحالة الأصلية قبل التغيير ويجدول منبه استعادة عبر AlarmManager
    @PluginMethod
    fun activate(call: PluginCall) {
        val mode = call.getString("mode") ?: "silent" // "silent" | "dnd"
        val durationMinutes = call.getInt("durationMinutes") ?: 30
        val origin = call.getString("origin") ?: "manual_ui"

        try {
            val result = KhushuRestoreReceiver.activateKhushuDirectly(context, mode, durationMinutes, sourceKey = "", origin = origin)

            when (result) {
                KhushuActivationResult.ACTIVATED,
                KhushuActivationResult.EXTENDED,
                KhushuActivationResult.ALREADY_ACTIVE -> {
                    val effectiveMode = prefs.getString(KhushuRestoreReceiver.KEY_MODE, mode) ?: mode
                    val effectiveDuration = prefs.getInt(KhushuRestoreReceiver.KEY_DURATION_MINUTES, durationMinutes)
                    val endAtMs = KhushuRestoreReceiver.getEndAtMs(context)
                    val ret = JSObject()
                    ret.put("active", true)
                    ret.put("mode", effectiveMode)
                    ret.put("durationMinutes", effectiveDuration)
                    ret.put("endAtMs", endAtMs)
                    ret.put("alreadyActive", result == KhushuActivationResult.ALREADY_ACTIVE)
                    ret.put("extended", result == KhushuActivationResult.EXTENDED)
                    call.resolve(ret)
                }
                KhushuActivationResult.SCHEDULE_FAILED -> {
                    Log.e(TAG, "Failed to activate Khushu mode: SCHEDULE_FAILED")
                    call.reject("Failed to activate Khushu mode: Restore schedule failed", "SCHEDULE_FAILED")
                }
                KhushuActivationResult.MUTING_FAILED -> {
                    Log.e(TAG, "Failed to activate Khushu mode: MUTING_FAILED")
                    call.reject("Failed to activate Khushu mode: Muting application failed", "MUTING_FAILED")
                }
            }
        } catch (e: Exception) {
            Log.e(TAG, "Failed to activate Khushu mode", e)
            call.reject("Failed to activate Khushu mode: ${e.message}")
        }
    }

    // 4. استعادة يدوية فورية (تمر عبر KhushuAudioService وتُرجع نتيجة التحقق الفعلية)
    @PluginMethod
    fun deactivate(call: PluginCall) {
        val answered = AtomicBoolean(false)
        val mainHandler = Handler(Looper.getMainLooper())

        val timeoutRunnable = Runnable {
            if (answered.compareAndSet(false, true)) {
                val activeNow = prefs.getBoolean(KhushuRestoreReceiver.KEY_IS_ACTIVE, false)
                val actualRinger = try { audioManager?.ringerMode ?: -1 } catch (_: Exception) { -1 }
                val actualFilter = try {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                        notificationManager?.currentInterruptionFilter ?: -1
                    } else -1
                } catch (_: Exception) { -1 }
                val ret = JSObject().apply {
                    put("active", activeNow)
                    put("executed", false)
                    put("verified", false)
                    put("ringerMode", actualRinger)
                    put("interruptionFilter", actualFilter)
                    put("pendingManualRestore", prefs.getBoolean(KhushuRestoreReceiver.KEY_PENDING_MANUAL_RESTORE, false))
                    put("reason", "service_timeout")
                }
                call.resolve(ret)
            }
        }

        val receiver = object : ResultReceiver(mainHandler) {
            override fun onReceiveResult(resultCode: Int, resultData: Bundle?) {
                mainHandler.removeCallbacks(timeoutRunnable)
                if (!answered.compareAndSet(false, true)) return
                val activeNow = prefs.getBoolean(KhushuRestoreReceiver.KEY_IS_ACTIVE, false)
                val verified = resultData?.getBoolean(KhushuAudioService.RESULT_KEY_VERIFIED, resultCode == KhushuAudioService.RESULT_CODE_VERIFIED)
                    ?: (resultCode == KhushuAudioService.RESULT_CODE_VERIFIED)
                val ret = JSObject().apply {
                    put("active", activeNow)
                    put("executed", resultData?.getBoolean(KhushuAudioService.RESULT_KEY_EXECUTED, false) ?: false)
                    put("verified", verified)
                    if (resultData != null) {
                        put("ringerMode", resultData.getInt(KhushuAudioService.RESULT_KEY_ACTUAL_RINGER, -1))
                        put("interruptionFilter", resultData.getInt(KhushuAudioService.RESULT_KEY_ACTUAL_FILTER, -1))
                        put("requestedRinger", resultData.getInt(KhushuAudioService.RESULT_KEY_REQUESTED_RINGER, -1))
                        put("requestedFilter", resultData.getInt(KhushuAudioService.RESULT_KEY_REQUESTED_FILTER, -1))
                        put("pendingManualRestore", resultData.getBoolean(KhushuAudioService.RESULT_KEY_PENDING_MANUAL_RESTORE, false))
                        val ringerStatus = resultData.getString(KhushuAudioService.RESULT_KEY_RINGER_STATUS)
                        val filterStatus = resultData.getString(KhushuAudioService.RESULT_KEY_FILTER_STATUS)
                        val reason = resultData.getString(KhushuAudioService.RESULT_KEY_REASON)
                        if (!ringerStatus.isNullOrEmpty()) put("ringerStatus", ringerStatus)
                        if (!filterStatus.isNullOrEmpty()) put("filterStatus", filterStatus)
                        if (!reason.isNullOrEmpty()) put("reason", reason)
                    }
                }
                call.resolve(ret)
            }
        }

        try {
            mainHandler.postDelayed(timeoutRunnable, RESTORE_RESULT_TIMEOUT_MS)
            KhushuAudioService.startRestore(
                context = context,
                source = "manual",
                allowPendingRestore = true,
                resultReceiver = receiver
            )
        } catch (e: Exception) {
            mainHandler.removeCallbacks(timeoutRunnable)
            if (answered.compareAndSet(false, true)) {
                Log.e(TAG, "Failed to deactivate Khushu mode", e)
                call.reject("Failed to deactivate Khushu mode: ${e.message}")
            }
        }
    }

    // 5. حالة الوضع الحالية (للـUI عشان يعرف يعرض إيه والوقت المتبقي)
    @PluginMethod
    fun getStatus(call: PluginCall) {
        val isActive = KhushuRestoreReceiver.isKhushuActive(context)
        val mode = prefs.getString(KhushuRestoreReceiver.KEY_MODE, "silent") ?: "silent"
        val durationMinutes = prefs.getInt(KhushuRestoreReceiver.KEY_DURATION_MINUTES, 30)
        val activatedAt = prefs.getLong(KhushuRestoreReceiver.KEY_ACTIVATED_AT, 0L)

        val hasPermission = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            notificationManager?.isNotificationPolicyAccessGranted == true
        } else {
            true
        }

        val endAtMs = KhushuRestoreReceiver.getEndAtMs(context)
        var remainingSeconds = 0
        if (isActive && endAtMs > 0L) {
            val leftMs = endAtMs - System.currentTimeMillis()
            remainingSeconds = if (leftMs > 0L) (leftMs / 1000L).toInt() else 0
            if (leftMs <= 0L) {
                KhushuAudioService.startRestore(context, source = "expired_heal")
            }
        }

        val ringerMode = audioManager?.ringerMode ?: -1
        val interruptionFilter = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            notificationManager?.currentInterruptionFilter ?: -1
        } else {
            -1
        }
        val hasPendingRestoreAlarm = KhushuRestoreReceiver.hasPendingRestoreAlarm(context)
        val pendingManualRestore = prefs.getBoolean(KhushuRestoreReceiver.KEY_PENDING_MANUAL_RESTORE, false)

        val ret = JSObject()
        ret.put("active", isActive && remainingSeconds > 0)
        ret.put("mode", mode)
        ret.put("durationMinutes", durationMinutes)
        ret.put("remainingSeconds", remainingSeconds)
        ret.put("hasPermission", hasPermission)
        ret.put("activatedAt", activatedAt)
        ret.put("endAtMs", endAtMs)
        ret.put("hasPendingRestoreAlarm", hasPendingRestoreAlarm)
        ret.put("pendingManualRestore", pendingManualRestore)
        ret.put("ringerMode", ringerMode)
        ret.put("interruptionFilter", interruptionFilter)
        call.resolve(ret)
    }

    @PluginMethod
    fun startOverlapSuite(call: PluginCall) {
        try {
            val commitHash = call.getString("commitHash") ?: "unknown"
            val testId = call.getString("testId")
            val result = KhushuOverlapSuiteReceiver.startSuite(context, commitHash, testId)
            call.resolve(JSObject.fromJSONObject(result))
        } catch (e: Exception) {
            Log.e(TAG, "Failed to start overlap suite", e)
            call.reject("Failed to start overlap suite: ${e.message}")
        }
    }

    @PluginMethod
    fun cancelOverlapSuite(call: PluginCall) {
        try {
            val reason = call.getString("reason") ?: "cancelled_by_user"
            val result = KhushuOverlapSuiteReceiver.cancelSuite(context, reason)
            call.resolve(JSObject.fromJSONObject(result))
        } catch (e: Exception) {
            Log.e(TAG, "Failed to cancel overlap suite", e)
            call.reject("Failed to cancel overlap suite: ${e.message}")
        }
    }

    @PluginMethod
    fun getOverlapSuiteStatus(call: PluginCall) {
        try {
            val result = KhushuOverlapSuiteReceiver.getStatus(context)
            call.resolve(JSObject.fromJSONObject(result))
        } catch (e: Exception) {
            Log.e(TAG, "Failed to get overlap suite status", e)
            call.reject("Failed to get overlap suite status: ${e.message}")
        }
    }

    @PluginMethod
    fun clearOverlapSuiteResults(call: PluginCall) {
        try {
            if (KhushuOverlapSuiteStore.isRunning(context)) {
                val ret = JSObject()
                ret.put("cleared", false)
                ret.put("error", "Cannot clear results while overlap suite is running")
                call.resolve(ret)
                return
            }
            KhushuOverlapSuiteStore.clearResults(context)
            val ret = JSObject()
            ret.put("cleared", true)
            call.resolve(ret)
        } catch (e: Exception) {
            Log.e(TAG, "Failed to clear overlap suite results", e)
            call.reject("Failed to clear overlap suite results: ${e.message}")
        }
    }
}
