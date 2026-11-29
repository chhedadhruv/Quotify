package com.dhruvchheda.quotify

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.widget.RemoteViews
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * Home-screen quote widget.
 *
 * The app writes the next days' quotes of the day to SharedPreferences (see the
 * quotify-widget-sync module). The widget shows today's entry, so it rolls over at midnight without
 * the app running. The refresh button swaps in another quote from the same list for today.
 */
class QuoteWidgetProvider : AppWidgetProvider() {

    private data class Entry(val date: String, val content: String, val author: String)

    companion object {
        const val ACTION_REFRESH_WIDGET = "com.dhruvchheda.quotify.REFRESH_WIDGET"

        private const val PREFS_NAME = "QuotifyWidget"
        private const val PAYLOAD_KEY = "widget_payload"
        private const val OVERRIDE_DATE_KEY = "widget_override_date"
        private const val OVERRIDE_QUOTE_KEY = "widget_override_quote"
        private const val OVERRIDE_AUTHOR_KEY = "widget_override_author"

        private const val FALLBACK_QUOTE = "Open Quotify to load your quote of the day."
        private const val FALLBACK_AUTHOR = "Quotify"
    }

    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray) {
        appWidgetIds.forEach { updateAppWidget(context, appWidgetManager, it) }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        if (intent.action != ACTION_REFRESH_WIDGET) {
            return
        }
        showAnotherQuote(context)
        val manager = AppWidgetManager.getInstance(context)
        val ids = manager.getAppWidgetIds(ComponentName(context, QuoteWidgetProvider::class.java))
        ids.forEach { updateAppWidget(context, manager, it) }
    }

    private fun updateAppWidget(context: Context, manager: AppWidgetManager, appWidgetId: Int) {
        val (quote, author) = currentQuote(prefs(context))
        val views = RemoteViews(context.packageName, R.layout.quote_widget)
        views.setTextViewText(R.id.widget_quote_text, quote)
        views.setTextViewText(R.id.widget_author_text, "— $author")

        val refreshIntent = Intent(context, QuoteWidgetProvider::class.java).apply {
            action = ACTION_REFRESH_WIDGET
        }
        views.setOnClickPendingIntent(
            R.id.widget_refresh_button,
            PendingIntent.getBroadcast(
                context, 0, refreshIntent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
        )
        views.setOnClickPendingIntent(
            R.id.widget_quote_text,
            PendingIntent.getActivity(
                context, 1, Intent(context, MainActivity::class.java),
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
        )
        manager.updateAppWidget(appWidgetId, views)
    }

    /** A refresh-button pick for today wins; otherwise today's entry from the app's payload. */
    private fun currentQuote(prefs: SharedPreferences): Pair<String, String> {
        val today = todayKey()
        if (prefs.getString(OVERRIDE_DATE_KEY, null) == today) {
            val quote = prefs.getString(OVERRIDE_QUOTE_KEY, null)
            val author = prefs.getString(OVERRIDE_AUTHOR_KEY, null)
            if (!quote.isNullOrEmpty() && !author.isNullOrEmpty()) {
                return Pair(quote, author)
            }
        }
        val entries = loadEntries(prefs)
        // If the app has not run for a while, keep showing the latest known day rather than nothing.
        val entry = entries.firstOrNull { it.date == today }
            ?: entries.lastOrNull { it.date <= today }
            ?: entries.firstOrNull()
        return if (entry != null) Pair(entry.content, entry.author) else Pair(FALLBACK_QUOTE, FALLBACK_AUTHOR)
    }

    private fun showAnotherQuote(context: Context) {
        val prefs = prefs(context)
        val entries = loadEntries(prefs)
        if (entries.isEmpty()) {
            return
        }
        val shown = currentQuote(prefs).first
        val choices = entries.filter { it.content != shown }.ifEmpty { entries }
        val pick = choices.random()
        prefs.edit()
            .putString(OVERRIDE_DATE_KEY, todayKey())
            .putString(OVERRIDE_QUOTE_KEY, pick.content)
            .putString(OVERRIDE_AUTHOR_KEY, pick.author)
            .apply()
    }

    private fun loadEntries(prefs: SharedPreferences): List<Entry> {
        val raw = prefs.getString(PAYLOAD_KEY, null) ?: return emptyList()
        return try {
            val days = JSONObject(raw).getJSONArray("days")
            (0 until days.length()).mapNotNull { index ->
                val day = days.getJSONObject(index)
                val content = day.optString("content")
                val author = day.optString("author")
                if (content.isEmpty() || author.isEmpty()) null
                else Entry(day.optString("date"), content, author)
            }
        } catch (e: Exception) {
            emptyList()
        }
    }

    private fun prefs(context: Context): SharedPreferences =
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    /** Local date as yyyy-MM-dd, the same key the app uses for the quote of the day. */
    private fun todayKey(): String = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
}
