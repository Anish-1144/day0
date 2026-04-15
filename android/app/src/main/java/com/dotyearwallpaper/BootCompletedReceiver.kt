package com.dotyearwallpaper

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/**
 * Re-schedules the next midnight alarm after reboot when auto wallpaper is enabled.
 */
class BootCompletedReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        if (intent?.action != Intent.ACTION_BOOT_COMPLETED) return
        MidnightAlarmScheduler.scheduleNextMidnight(context.applicationContext)
    }
}
