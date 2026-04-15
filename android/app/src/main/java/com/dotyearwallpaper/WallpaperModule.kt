package com.dotyearwallpaper

import android.app.AlarmManager
import android.content.Context
import android.content.Intent
import android.graphics.BitmapFactory
import android.net.Uri
import android.os.Build
import android.provider.Settings
import android.util.Base64
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class WallpaperModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "WallpaperModule"

    @ReactMethod
    fun setWallpaper(base64Image: String, target: String, promise: Promise) {
        try {
            val bytes = Base64.decode(base64Image, Base64.DEFAULT)
            val bitmap = BitmapFactory.decodeByteArray(bytes, 0, bytes.size)
                ?: return promise.reject("DECODE_ERROR", "Failed to decode image")

            WallpaperHelper.applyBitmap(reactApplicationContext, bitmap, target)
            promise.resolve("Wallpaper set successfully")
        } catch (e: Exception) {
            promise.reject("SET_WALLPAPER_ERROR", e.message)
        }
    }

    @ReactMethod
    fun isLockScreenSupported(promise: Promise) {
        promise.resolve(Build.VERSION.SDK_INT >= Build.VERSION_CODES.N)
    }

    /** Persists settings + special days for native midnight generation (must match JS layout). */
    @ReactMethod
    fun syncWallpaperConfig(settingsJson: String, specialDaysJson: String, promise: Promise) {
        try {
            reactApplicationContext
                .getSharedPreferences(WallpaperPrefs.NAME, Context.MODE_PRIVATE)
                .edit()
                .putString(WallpaperPrefs.KEY_SETTINGS_JSON, settingsJson)
                .putString(WallpaperPrefs.KEY_SPECIAL_JSON, specialDaysJson)
                .apply()
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("SYNC_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun setMidnightAutoWallpaper(enabled: Boolean, target: String, promise: Promise) {
        try {
            val prefs =
                reactApplicationContext.getSharedPreferences(WallpaperPrefs.NAME, Context.MODE_PRIVATE)
            prefs.edit()
                .putBoolean(WallpaperPrefs.KEY_AUTO_ENABLED, enabled)
                .putString(WallpaperPrefs.KEY_AUTO_TARGET, target)
                .apply()

            if (enabled) {
                MidnightAlarmScheduler.cancel(reactApplicationContext)
                MidnightAlarmScheduler.scheduleNextMidnight(reactApplicationContext)
                val settingsJson = prefs.getString(WallpaperPrefs.KEY_SETTINGS_JSON, null)
                if (!settingsJson.isNullOrBlank()) {
                    val special = prefs.getString(WallpaperPrefs.KEY_SPECIAL_JSON, "[]") ?: "[]"
                    val bmp = WallpaperBitmapGenerator.generate(
                        reactApplicationContext,
                        settingsJson,
                        special,
                    )
                    WallpaperHelper.applyBitmap(reactApplicationContext, bmp, target)
                    bmp.recycle()
                }
            } else {
                MidnightAlarmScheduler.cancel(reactApplicationContext)
            }
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("AUTO_WALLPAPER", e.message, e)
        }
    }

    @ReactMethod
    fun getMidnightAutoWallpaper(promise: Promise) {
        val prefs =
            reactApplicationContext.getSharedPreferences(WallpaperPrefs.NAME, Context.MODE_PRIVATE)
        val map = Arguments.createMap()
        map.putBoolean("enabled", prefs.getBoolean(WallpaperPrefs.KEY_AUTO_ENABLED, false))
        map.putString("target", prefs.getString(WallpaperPrefs.KEY_AUTO_TARGET, "lock"))
        promise.resolve(map)
    }

    @ReactMethod
    fun canScheduleExactAlarms(promise: Promise) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val am = reactApplicationContext.getSystemService(Context.ALARM_SERVICE) as AlarmManager
            promise.resolve(am.canScheduleExactAlarms())
        } else {
            promise.resolve(true)
        }
    }

    @ReactMethod
    fun scheduleLockScreenTestInOneMinute(promise: Promise) {
        try {
            TestWallpaperAlarmScheduler.scheduleOneMinute(reactApplicationContext)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("TEST_ALARM", e.message, e)
        }
    }

    @ReactMethod
    fun cancelLockScreenTestAlarm(promise: Promise) {
        try {
            TestWallpaperAlarmScheduler.cancel(reactApplicationContext)
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("TEST_ALARM", e.message, e)
        }
    }

    /** Real calendar bitmap from prefs — restore lock screen after cancelling 1-min test. */
    @ReactMethod
    fun applyLockWallpaperFromSavedSettings(promise: Promise) {
        try {
            val ok = LockWallpaperFromPrefs.apply(reactApplicationContext, "lock")
            promise.resolve(ok)
        } catch (e: Exception) {
            promise.reject("APPLY_PREFS", e.message, e)
        }
    }

    @ReactMethod
    fun openExactAlarmSettings(promise: Promise) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                val intent = Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM).apply {
                    data = Uri.parse("package:${reactApplicationContext.packageName}")
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                reactApplicationContext.startActivity(intent)
            }
            promise.resolve(true)
        } catch (e: Exception) {
            promise.reject("SETTINGS", e.message, e)
        }
    }
}
