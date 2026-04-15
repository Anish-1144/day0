package com.dotyearwallpaper

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import android.util.Log

/** One-shot alarm ~1 minute from now — same delivery path as midnight (exact alarm). */
object TestWallpaperAlarmScheduler {
    private const val TAG = "TestWallpaperAlarm"
    private const val REQ = 7103

    fun scheduleOneMinute(context: Context) {
        val appCtx = context.applicationContext
        cancel(appCtx)

        val am = appCtx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val intent = Intent(appCtx, TestWallpaperReceiver::class.java)
        val pi = PendingIntent.getBroadcast(
            appCtx,
            REQ,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )

        val triggerAt = System.currentTimeMillis() + 60_000L

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pi)
            } else {
                @Suppress("DEPRECATION")
                am.setExact(AlarmManager.RTC_WAKEUP, triggerAt, pi)
            }
            Log.i(TAG, "Scheduled test wallpaper at $triggerAt")
        } catch (e: SecurityException) {
            Log.e(TAG, "Exact alarm not permitted", e)
            throw e
        }
    }

    fun cancel(context: Context) {
        val appCtx = context.applicationContext
        val am = appCtx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val intent = Intent(appCtx, TestWallpaperReceiver::class.java)
        val pi = PendingIntent.getBroadcast(
            appCtx,
            REQ,
            intent,
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_NO_CREATE,
        )
        pi?.let { am.cancel(it) }
    }
}
