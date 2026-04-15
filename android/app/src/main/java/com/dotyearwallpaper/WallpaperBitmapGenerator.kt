package com.dotyearwallpaper

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Typeface
import org.json.JSONArray
import org.json.JSONObject
import java.util.Calendar
import java.util.Locale
import kotlin.math.ceil

private data class SpecialDot(val color: Int)

object WallpaperBitmapGenerator {

    fun generate(context: Context, settingsJson: String, specialDaysJson: String): Bitmap {
        val dm = context.resources.displayMetrics
        val density = dm.density
        fun dp(v: Float): Float = v * density

        val w = dm.widthPixels.coerceAtLeast(1)
        val h = dm.heightPixels.coerceAtLeast(1)

        val root = runCatching { JSONObject(settingsJson) }.getOrElse { JSONObject() }
        val dot = root.optJSONObject("dot") ?: JSONObject()
        val text = root.optJSONObject("text") ?: JSONObject()

        val passedColor = parseColor(dot.optString("passedColor", "#FFFFFF"))
        val todayColor = parseColor(dot.optString("todayColor", "#FFD700"))
        val remainingColor = parseColor(dot.optString("remainingColor", "#2A2A2A"))
        val bgColor = parseColor(dot.optString("backgroundColor", "#000000"))
        // Stored values match JS/RN layout (density-independent); Canvas uses physical pixels.
        val dotSize = dp(dot.optDouble("dotSize", 4.0).toFloat())
        val dotSpacing = dp(dot.optDouble("dotSpacing", 20.0).toFloat())
        val columns = dot.optInt("columns", 14).coerceIn(1, 50)
        val gridAlignment = dot.optString("gridAlignment", "center")
        val topOffsetPercent = dot.optDouble("topOffset", 0.0).toFloat()

        val centerText = text.optString("centerText", "")
        val showTopLine = text.optBoolean("showTopLine", true)
        val showProgress = text.optBoolean("showProgress", true)
        val fontSize = dp(text.optDouble("fontSize", 22.0).toFloat())
        val textColor = parseColor(text.optString("textColor", "#FFFFFF"))
        val textPosition = text.optString("textPosition", "top")

        val cal = Calendar.getInstance()
        val year = cal.get(Calendar.YEAR)
        val currentDay = cal.get(Calendar.DAY_OF_YEAR)
        val totalDays = yearLength(year)

        val specialMap = buildSpecialMap(specialDaysJson, year, totalDays)

        val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)
        canvas.drawColor(bgColor)

        val progressStr =
            String.format(Locale.US, "%.1f%%", currentDay * 100.0 / totalDays)
        val lines = mutableListOf<String>()
        if (showTopLine && centerText.isNotBlank()) lines.add(centerText.trim())
        if (showProgress) lines.add(progressStr)

        val lineHeight = fontSize + dp(6f)
        val totalTextH = lines.size * lineHeight
        val textStartY = when (textPosition) {
            "bottom" -> h - totalTextH - dp(24f)
            "center" -> (h - totalTextH) / 2f
            else -> dp(48f)
        }

        val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = textColor
            textSize = fontSize
            typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
            textAlign = Paint.Align.CENTER
        }

        lines.forEachIndexed { i, line ->
            val baselineY = textStartY + i * lineHeight + fontSize
            canvas.drawText(line, w / 2f, baselineY, textPaint)
        }

        val totalDots = totalDays
        val rows = ceil(totalDots / columns.toDouble()).toInt()
        val gridH = rows * dotSpacing

        val headerBottomY =
            if (lines.isNotEmpty() && textPosition == "top") textStartY + totalTextH else 0f

        val gridY = when (gridAlignment) {
            "top" -> (topOffsetPercent / 100f) * h
            "bottom" -> {
                val offsetPx = (topOffsetPercent / 100f) * h
                h - gridH - offsetPx
            }
            else -> {
                if (lines.isNotEmpty() && textPosition == "top" && headerBottomY > 0f && headerBottomY < h) {
                    val gap = dp(24f)
                    val regionTop = headerBottomY + gap
                    val regionH = h - regionTop
                    val offsetPx = (topOffsetPercent / 100f) * regionH
                    regionTop + (regionH - gridH) / 2f + offsetPx
                } else {
                    val offsetPx = (topOffsetPercent / 100f) * h
                    (h - gridH) / 2f + offsetPx
                }
            }
        }

        val dotPaint = Paint(Paint.ANTI_ALIAS_FLAG)

        for (i in 0 until totalDots) {
            val day = i + 1
            val col = i % columns
            val row = i / columns
            val cx = dotCX(col, dotSpacing, columns, w)
            val cy = gridY + row * dotSpacing + dotSpacing / 2f

            val special = specialMap[day]
            val state = when {
                day == currentDay -> "today"
                special != null -> "special"
                day < currentDay -> "passed"
                else -> "remaining"
            }

            val color: Int
            val radius: Float
            when (state) {
                "today" -> {
                    color = todayColor
                    radius = dotSize * 1.5f
                }
                "special" -> {
                    color = special?.color ?: todayColor
                    radius = dotSize * 1.2f
                }
                "passed" -> {
                    color = passedColor
                    radius = dotSize
                }
                else -> {
                    color = remainingColor
                    radius = dotSize
                }
            }

            dotPaint.color = color
            canvas.drawCircle(cx, cy, radius, dotPaint)
        }

        return bmp
    }

    private fun yearLength(year: Int): Int = if (isLeap(year)) 366 else 365

    private fun isLeap(y: Int): Boolean =
        (y % 4 == 0 && y % 100 != 0) || (y % 400 == 0)

    private fun buildSpecialMap(json: String, year: Int, totalDays: Int): Map<Int, SpecialDot> {
        val map = mutableMapOf<Int, SpecialDot>()
        runCatching {
            val arr = JSONArray(json)
            for (i in 0 until arr.length()) {
                val o = arr.optJSONObject(i) ?: continue
                val dateStr = o.optString("date", "")
                if (dateStr.isEmpty()) continue
                val color = parseColor(o.optString("color", "#FFD700"))
                val d = dateStrToDayOfYear(year, dateStr)
                if (d in 1..totalDays) map[d] = SpecialDot(color)
            }
        }
        return map
    }

    private fun dateStrToDayOfYear(year: Int, mmdd: String): Int {
        val parts = mmdd.split("/")
        if (parts.size < 2) return -1
        val m = parts[0].toIntOrNull() ?: return -1
        val d = parts[1].toIntOrNull() ?: return -1
        val c = Calendar.getInstance()
        c.set(Calendar.YEAR, year)
        c.set(Calendar.MONTH, m - 1)
        c.set(Calendar.DAY_OF_MONTH, d)
        c.set(Calendar.HOUR_OF_DAY, 0)
        c.set(Calendar.MINUTE, 0)
        c.set(Calendar.SECOND, 0)
        c.set(Calendar.MILLISECOND, 0)
        if (c.get(Calendar.MONTH) != m - 1 || c.get(Calendar.DAY_OF_MONTH) != d) return -1
        return c.get(Calendar.DAY_OF_YEAR)
    }

    private fun dotCX(col: Int, spacing: Float, columns: Int, canvasW: Int): Float {
        val gridWidth = columns * spacing
        val offsetX = (canvasW - gridWidth) / 2f
        return offsetX + col * spacing + spacing / 2f
    }

    private fun parseColor(hex: String): Int = runCatching { Color.parseColor(hex) }
        .getOrElse { Color.WHITE }
}
