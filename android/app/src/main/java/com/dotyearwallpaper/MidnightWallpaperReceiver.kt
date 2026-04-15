package com.dotyearwallpaper

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log

class MidnightWallpaperReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context, intent: Intent?) {
        val appCtx = context.applicationContext
        val prefs = appCtx.getSharedPreferences(WallpaperPrefs.NAME, Context.MODE_PRIVATE)
        if (!prefs.getBoolean(WallpaperPrefs.KEY_AUTO_ENABLED, false)) return

        val settingsJson = prefs.getString(WallpaperPrefs.KEY_SETTINGS_JSON, null)
        if (settingsJson.isNullOrBlank()) {
            Log.w(TAG, "No settings JSON; skipping midnight wallpaper")
            MidnightAlarmScheduler.scheduleNextMidnight(appCtx)
            return
        }

        val specialJson = prefs.getString(WallpaperPrefs.KEY_SPECIAL_JSON, "[]") ?: "[]"
        val target = prefs.getString(WallpaperPrefs.KEY_AUTO_TARGET, "lock") ?: "lock"

        try {
            val bitmap = WallpaperBitmapGenerator.generate(appCtx, settingsJson, specialJson)
            WallpaperHelper.applyBitmap(appCtx, bitmap, target)
            bitmap.recycle()
        } catch (e: Exception) {
            Log.e(TAG, "Midnight wallpaper failed", e)
        } finally {
            MidnightAlarmScheduler.scheduleNextMidnight(appCtx)
        }
    }

    companion object {
        private const val TAG = "MidnightWallpaper"
    }
}
