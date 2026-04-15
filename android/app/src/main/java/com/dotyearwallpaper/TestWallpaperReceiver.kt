package com.dotyearwallpaper

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log

/**
 * Fires after JS schedules a 1-minute test — real calendar day in [WallpaperBitmapGenerator]
 * (restores lock screen “today” dot to device date after test preview).
 */
class TestWallpaperReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context, intent: Intent?) {
        val appCtx = context.applicationContext
        try {
            if (LockWallpaperFromPrefs.apply(appCtx, "lock")) {
                Log.i(TAG, "Test wallpaper applied (real date)")
            } else {
                Log.w(TAG, "No settings JSON; skipping test wallpaper")
            }
        } catch (e: Exception) {
            Log.e(TAG, "Test wallpaper failed", e)
        }
    }

    companion object {
        private const val TAG = "TestWallpaper"
    }
}
