package com.salahpro.app.widget

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log
import com.salahpro.app.MainActivity

/**
 * Guards home-screen widget launches behind an intentional double-tap (within 520ms)
 * so accidental single touches while swiping home screens never open the app.
 */
class WidgetDoubleTapReceiver : BroadcastReceiver() {

    companion object {
        private const val TAG = "WidgetDoubleTap"
        const val ACTION_DOUBLE_TAP_LAUNCH = "com.salahpro.app.widget.ACTION_DOUBLE_TAP_LAUNCH"
        const val EXTRA_TAP_KEY = "extra_tap_key"
        const val EXTRA_TARGET_TAB = "extra_target_tab"

        private const val PREFS_NAME = "hemmaty_widget_double_tap_prefs"
        private const val DOUBLE_TAP_WINDOW_MS = 520L

        fun createPendingIntent(
            context: Context,
            requestCode: Int,
            targetTab: String? = null
        ): PendingIntent {
            val intent = Intent(context, WidgetDoubleTapReceiver::class.java).apply {
                action = ACTION_DOUBLE_TAP_LAUNCH
                putExtra(EXTRA_TAP_KEY, requestCode)
                if (!targetTab.isNullOrBlank()) {
                    putExtra(EXTRA_TARGET_TAB, targetTab)
                }
            }
            return PendingIntent.getBroadcast(
                context,
                9100 + (requestCode and 0x7FFF),
                intent,
                WidgetRenderHelper.pendingIntentFlags()
            )
        }
    }

    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != ACTION_DOUBLE_TAP_LAUNCH) return

        val tapKey = intent.getIntExtra(EXTRA_TAP_KEY, 0)
        val targetTab = intent.getStringExtra(EXTRA_TARGET_TAB)
        val now = System.currentTimeMillis()
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val keyName = "last_tap_$tapKey"
        val lastTap = prefs.getLong(keyName, 0L)

        if (now - lastTap in 1..DOUBLE_TAP_WINDOW_MS) {
            prefs.edit().putLong(keyName, 0L).apply()
            try {
                val launchIntent = Intent(context, MainActivity::class.java).apply {
                    flags = Intent.FLAG_ACTIVITY_NEW_TASK or
                        Intent.FLAG_ACTIVITY_CLEAR_TOP or
                        Intent.FLAG_ACTIVITY_SINGLE_TOP
                    if (!targetTab.isNullOrBlank()) {
                        putExtra("hemmaty_target_tab", targetTab)
                    }
                }
                context.startActivity(launchIntent)
            } catch (e: Exception) {
                Log.w(TAG, "Could not launch MainActivity on widget double-tap", e)
            }
        } else {
            prefs.edit().putLong(keyName, now).apply()
        }
    }
}
