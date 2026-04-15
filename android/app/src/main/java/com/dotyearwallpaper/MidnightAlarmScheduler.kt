package com.dotyearwallpaper

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import android.util.Log
import java.util.Calendar

object MidnightAlarmScheduler {
    private const val TAG = "MidnightAlarm"
    private const val REQ = 7101

    fun scheduleNextMidnight(context: Context) {
        val appCtx = context.applicationContext
        val prefs = appCtx.getSharedPreferences(WallpaperPrefs.NAME, Context.MODE_PRIVATE)
        if (!prefs.getBoolean(WallpaperPrefs.KEY_AUTO_ENABLED, false)) return

        val am = appCtx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val intent = Intent(appCtx, MidnightWallpaperReceiver::class.java)
        val pi = PendingIntent.getBroadcast(
            appCtx,
            REQ,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )

        val cal = Calendar.getInstance().apply {
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }
        if (cal.timeInMillis <= System.currentTimeMillis()) {
            cal.add(Calendar.DAY_OF_YEAR, 1)
        }
        val triggerAt = cal.timeInMillis

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pi)
            } else {
                @Suppress("DEPRECATION")
                am.setExact(AlarmManager.RTC_WAKEUP, triggerAt, pi)
            }
        } catch (e: SecurityException) {
            Log.e(TAG, "Exact alarm not permitted", e)
        }
    }

    fun cancel(context: Context) {
        val appCtx = context.applicationContext
        val am = appCtx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val intent = Intent(appCtx, MidnightWallpaperReceiver::class.java)
        val pi = PendingIntent.getBroadcast(
            appCtx,
            REQ,
            intent,
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_NO_CREATE,
        )
        pi?.let { am.cancel(it) }
    }
}
