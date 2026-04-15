package com.dotyearwallpaper

import android.content.Context

/** Generates from saved JSON + applies bitmap (real device calendar in [WallpaperBitmapGenerator]). */
object LockWallpaperFromPrefs {

    fun apply(context: Context, target: String = "lock"): Boolean {
        val appCtx = context.applicationContext
        val prefs = appCtx.getSharedPreferences(WallpaperPrefs.NAME, Context.MODE_PRIVATE)
        val settingsJson = prefs.getString(WallpaperPrefs.KEY_SETTINGS_JSON, null)
        if (settingsJson.isNullOrBlank()) return false

        val specialJson = prefs.getString(WallpaperPrefs.KEY_SPECIAL_JSON, "[]") ?: "[]"
        val bitmap = WallpaperBitmapGenerator.generate(appCtx, settingsJson, specialJson)
        WallpaperHelper.applyBitmap(appCtx, bitmap, target)
        bitmap.recycle()
        return true
    }
}
