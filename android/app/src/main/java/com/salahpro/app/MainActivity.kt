package com.salahpro.app

import android.app.KeyguardManager
import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.view.WindowManager
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import com.getcapacitor.BridgeActivity
import com.salahpro.app.plugins.AthanAlarmPlugin
import com.salahpro.app.plugins.KhushuModePlugin
import com.salahpro.app.plugins.KhushuRestoreReceiver
import com.salahpro.app.plugins.ScheduleRenewalWorker
import com.salahpro.app.ring.RingFlags
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicBoolean

class MainActivity : BridgeActivity() {
    companion object {
        const val EXTRA_ATHAN_OVERLAY = "hemmaty_athan_overlay"
        const val EXTRA_ATHAN_PRAYER_NAME = "hemmaty_athan_prayer_name"
        const val EXTRA_ATHAN_IS_TEST = "hemmaty_athan_is_test"
        const val EXTRA_ATHAN_STOP_TEST = "hemmaty_athan_stop_test"
        const val OVERLAY_TEST_NOTIFICATION_ID = 786099

        private val startupFlagLogged = AtomicBoolean(false)
        private val ALLOWED_TABS = setOf("home", "salah", "quran", "adhkar", "qibla", "fasting", "settings", "alarms")
        private val ALLOWED_SHORTCUTS = setOf("morning", "evening", "tasbeeh", "qibla")
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        registerPlugin(AthanAlarmPlugin::class.java)
        registerPlugin(KhushuModePlugin::class.java)
        super.onCreate(savedInstanceState)

        if (savedInstanceState == null && startupFlagLogged.compareAndSet(false, true)) {
            try {
                val enabled = RingFlags.isCoordinatorEnabled(this)
                AthanAlarmPlugin.logRingDiagEvent(
                    context = this,
                    source = "NATIVE",
                    alarmType = "ring_flag",
                    alarmId = "startup",
                    stage = "ring_flag_init",
                    details = "ring_coordinator_enabled=$enabled"
                )
            } catch (t: Throwable) {
                Log.w("MainActivity", "Failed logging ring_coordinator_enabled startup state", t)
            }
        }

        try {
            val renewalWorkRequest = PeriodicWorkRequestBuilder<ScheduleRenewalWorker>(3, TimeUnit.DAYS).build()
            WorkManager.getInstance(this).enqueueUniquePeriodicWork(
                "AthanScheduleRenewal",
                ExistingPeriodicWorkPolicy.KEEP,
                renewalWorkRequest
            )
            Log.d("MainActivity", "Enqueued AthanScheduleRenewal WorkManager job successfully")
        } catch (t: Throwable) {
            Log.e("MainActivity", "Failed to enqueue AthanScheduleRenewal WorkManager job", t)
        }

        dispatchPendingKhushuRestoreFromIntent(intent)
        dispatchAthanOverlayFromIntent(intent, delayMs = 950L)
        dispatchTargetTabFromIntent(intent, delayMs = 900L)

        try {
            bridge?.webView?.addJavascriptInterface(
                object {
                    @android.webkit.JavascriptInterface
                    fun setVolumeCounterActive(active: Boolean) {
                        volumeCounterActive = active
                    }
                },
                "HemmatyHwBridge"
            )
        } catch (t: Throwable) {
            Log.w("MainActivity", "Failed registering HemmatyHwBridge", t)
        }
    }

    @Volatile
    private var volumeCounterActive: Boolean = false

    override fun onKeyDown(keyCode: Int, event: android.view.KeyEvent?): Boolean {
        if (
            volumeCounterActive &&
            (keyCode == android.view.KeyEvent.KEYCODE_VOLUME_UP || keyCode == android.view.KeyEvent.KEYCODE_VOLUME_DOWN)
        ) {
            val dir = if (keyCode == android.view.KeyEvent.KEYCODE_VOLUME_UP) "up" else "down"
            try {
                bridge?.webView?.post {
                    bridge?.eval(
                        "window.dispatchEvent(new CustomEvent('hemmaty-volume-key-press', { detail: { direction: '$dir' } }));",
                        null
                    )
                }
            } catch (_: Throwable) {
            }
            return true
        }
        return super.onKeyDown(keyCode, event)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        dispatchPendingKhushuRestoreFromIntent(intent)
        dispatchAthanOverlayFromIntent(intent, delayMs = 150L)
        dispatchTargetTabFromIntent(intent, delayMs = 150L)
    }

    private fun dispatchPendingKhushuRestoreFromIntent(intent: Intent?) {
        if (intent == null) return
        try {
            if (!intent.getBooleanExtra(KhushuRestoreReceiver.EXTRA_RESTORE_KHUSHU_ON_OPEN, false)) return
            intent.removeExtra(KhushuRestoreReceiver.EXTRA_RESTORE_KHUSHU_ON_OPEN)
            val decor = window?.decorView
            if (decor != null) {
                decor.post {
                    try {
                        KhushuRestoreReceiver.restoreOriginalState(
                            context = this,
                            source = "fallback_notification",
                            allowPendingRestore = true
                        )
                    } catch (t: Throwable) {
                        Log.w("MainActivity", "Failed restoring pending Khushu state on open", t)
                    }
                }
            } else {
                KhushuRestoreReceiver.restoreOriginalState(
                    context = this,
                    source = "fallback_notification",
                    allowPendingRestore = true
                )
            }
        } catch (t: Throwable) {
            Log.w("MainActivity", "Failed handling pending Khushu restore intent", t)
        }
    }

    fun applyAthanLockScreenFlags(enable: Boolean) {
        runOnUiThread {
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
                    setShowWhenLocked(enable)
                    setTurnScreenOn(enable)
                }
                if (enable) {
                    @Suppress("DEPRECATION")
                    window?.addFlags(
                        WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or
                            WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON or
                            WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
                    )
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        val keyguard = getSystemService(Context.KEYGUARD_SERVICE) as? KeyguardManager
                        keyguard?.requestDismissKeyguard(this, null)
                    }
                } else {
                    @Suppress("DEPRECATION")
                    window?.clearFlags(
                        WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or
                            WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON or
                            WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
                    )
                }
            } catch (t: Throwable) {
                Log.w("MainActivity", "Failed updating lock-screen overlay flags (enable=$enable)", t)
            }
        }
    }

    private fun dispatchAthanOverlayFromIntent(intent: Intent?, delayMs: Long) {
        if (intent == null) return
        try {
            if (intent.getBooleanExtra(EXTRA_ATHAN_STOP_TEST, false)) {
                intent.removeExtra(EXTRA_ATHAN_STOP_TEST)
                val nm = getSystemService(Context.NOTIFICATION_SERVICE) as? NotificationManager
                nm?.cancel(OVERLAY_TEST_NOTIFICATION_ID)
                applyAthanLockScreenFlags(false)
                bridge?.eval(
                    "window.dispatchEvent(new CustomEvent('hemmaty-native-stop-athan-overlay'));",
                    null
                )
                return
            }

            if (!intent.getBooleanExtra(EXTRA_ATHAN_OVERLAY, false)) return
            val rawPrayer = intent.getStringExtra(EXTRA_ATHAN_PRAYER_NAME)?.trim().orEmpty()
            val isTest = intent.getBooleanExtra(EXTRA_ATHAN_IS_TEST, false)
            intent.removeExtra(EXTRA_ATHAN_OVERLAY)
            intent.removeExtra(EXTRA_ATHAN_PRAYER_NAME)
            intent.removeExtra(EXTRA_ATHAN_IS_TEST)

            applyAthanLockScreenFlags(true)
            val safePrayer = rawPrayer.replace("'", "").replace("\\", "").replace("\n", " ")

            val webView = bridge?.webView ?: return
            val jsPayload = """
                (function() {
                  var detail = { prayerName: '$safePrayer', isTest: $isTest };
                  window.__hemmatyPendingAthanOverlay = detail;
                  window.dispatchEvent(new CustomEvent('hemmaty-native-open-athan-overlay', { detail: detail }));
                })();
            """.trimIndent()
            webView.postDelayed({
                try {
                    bridge?.eval(jsPayload, null)
                } catch (e: Throwable) {
                    Log.w("MainActivity", "Failed evaluating native Athan overlay event", e)
                }
            }, delayMs)
            // Safety re-dispatch for cold starts where React finishes mounting slightly later
            if (delayMs >= 700L) {
                webView.postDelayed({
                    try {
                        bridge?.eval(
                            "if (window.__hemmatyPendingAthanOverlay) { window.dispatchEvent(new CustomEvent('hemmaty-native-open-athan-overlay', { detail: window.__hemmatyPendingAthanOverlay })); }",
                            null
                        )
                    } catch (_: Throwable) {}
                }, delayMs + 1100L)
            }
        } catch (t: Throwable) {
            Log.w("MainActivity", "Failed dispatching Athan overlay from intent", t)
        }
    }

    private fun dispatchTargetTabFromIntent(intent: Intent?, delayMs: Long) {
        if (intent == null) return
        try {
            val shortcutAction = intent.getStringExtra("hemmaty_shortcut_action")?.trim()?.lowercase()
            intent.removeExtra("hemmaty_shortcut_action")
            val targetTab = intent.getStringExtra("hemmaty_target_tab")?.trim()?.lowercase()
            intent.removeExtra("hemmaty_target_tab")

            val validShortcut = shortcutAction?.takeIf { it in ALLOWED_SHORTCUTS }
            val validTab = targetTab?.takeIf { it in ALLOWED_TABS }
            if (validShortcut == null && validTab == null) return

            val webView = bridge?.webView ?: return
            if (validShortcut != null) {
                val jsPayload = """
                    (function() {
                      var detail = { action: '$validShortcut' };
                      window.__hemmatyPendingShortcut = detail;
                      window.dispatchEvent(new CustomEvent('hemmaty-native-open-shortcut', { detail: detail }));
                    })();
                """.trimIndent()
                webView.postDelayed({
                    try {
                        bridge?.eval(jsPayload, null)
                    } catch (e: Throwable) {
                        Log.w("MainActivity", "Failed evaluating shortcut action", e)
                    }
                }, delayMs)
                if (delayMs >= 700L) {
                    webView.postDelayed({
                        try {
                            bridge?.eval(
                                "if (window.__hemmatyPendingShortcut) { window.dispatchEvent(new CustomEvent('hemmaty-native-open-shortcut', { detail: window.__hemmatyPendingShortcut })); }",
                                null
                            )
                        } catch (_: Throwable) {}
                    }, delayMs + 1100L)
                }
            } else if (validTab != null) {
                webView.postDelayed({
                    try {
                        bridge?.eval(
                            "window.dispatchEvent(new CustomEvent('hemmaty-native-open-tab', { detail: { tab: '$validTab' } }));",
                            null
                        )
                    } catch (e: Throwable) {
                        Log.w("MainActivity", "Failed evaluating target tab navigation", e)
                    }
                }, delayMs)
            }
        } catch (t: Throwable) {
            Log.w("MainActivity", "Failed dispatching target tab from intent", t)
        }
    }
}

