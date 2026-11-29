import WidgetKit
import SwiftUI

/// What the app writes through the quotify-widget-sync module: the next days' quotes of the day.
struct DayQuote: Codable {
    let date: String   // yyyy-MM-dd, local time
    let content: String
    let author: String
}

struct QuotePayload: Codable {
    let days: [DayQuote]
}

struct QuoteData {
    let content: String
    let author: String

    static let placeholder = QuoteData(
        content: "Open Quotify to load your quote of the day.",
        author: "Quotify"
    )
}

struct SimpleEntry: TimelineEntry {
    let date: Date
    let quote: QuoteData
}

struct Provider: TimelineProvider {
    private let appGroupId = "group.com.dhruvchheda.quotify.widgets"
    private let payloadKey = "widget_payload"

    func placeholder(in context: Context) -> SimpleEntry {
        SimpleEntry(date: Date(), quote: QuoteData.placeholder)
    }

    func getSnapshot(in context: Context, completion: @escaping (SimpleEntry) -> Void) {
        completion(makeEntries(now: Date()).first ?? SimpleEntry(date: Date(), quote: QuoteData.placeholder))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<SimpleEntry>) -> Void) {
        let entries = makeEntries(now: Date())
        // Reload after the last known day, and sooner when the app has not written anything yet.
        let policy: TimelineReloadPolicy = entries.count > 1 ? .atEnd : .after(Date().addingTimeInterval(3600))
        completion(Timeline(entries: entries, policy: policy))
    }

    /// One entry per day, switching at local midnight, so the widget changes without the app running.
    private func makeEntries(now: Date) -> [SimpleEntry] {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.timeZone = .current
        formatter.dateFormat = "yyyy-MM-dd"

        let days = loadDays()
            .compactMap { day in formatter.date(from: day.date).map { (start: $0, day: day) } }
            .sorted { $0.start < $1.start }

        var entries: [SimpleEntry] = []
        // Today's quote, or the latest known one if the app has not run for a while.
        if let current = days.last(where: { $0.start <= now }) {
            entries.append(SimpleEntry(date: now, quote: QuoteData(content: current.day.content, author: current.day.author)))
        }
        for upcoming in days where upcoming.start > now {
            entries.append(SimpleEntry(date: upcoming.start, quote: QuoteData(content: upcoming.day.content, author: upcoming.day.author)))
        }
        if entries.isEmpty {
            entries.append(SimpleEntry(date: now, quote: QuoteData.placeholder))
        }
        return entries
    }

    private func loadDays() -> [DayQuote] {
        guard
            let raw = UserDefaults(suiteName: appGroupId)?.string(forKey: payloadKey),
            let data = raw.data(using: .utf8),
            let payload = try? JSONDecoder().decode(QuotePayload.self, from: data)
        else {
            return []
        }
        return payload.days.filter { !$0.content.isEmpty && !$0.author.isEmpty }
    }
}

struct QuotifyWidgetEntryView: View {
    var entry: Provider.Entry
    @Environment(\.widgetFamily) var family

    var body: some View {
        ZStack {
            LinearGradient(
                gradient: Gradient(colors: [
                    Color(red: 0.19, green: 0.18, blue: 0.51),
                    Color(red: 0.49, green: 0.23, blue: 0.93)
                ]),
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )

            VStack(alignment: .center, spacing: 8) {
                Text(entry.quote.content)
                    .font(.system(size: family == .systemSmall ? 14 : 16, weight: .medium, design: .serif))
                    .italic()
                    .foregroundColor(.white)
                    .multilineTextAlignment(.center)
                    .lineLimit(family == .systemSmall ? 5 : 6)
                    .minimumScaleFactor(0.7)

                Text("\u{2014} \(entry.quote.author)")
                    .font(.system(size: family == .systemSmall ? 12 : 14, weight: .medium))
                    .foregroundColor(.white.opacity(0.85))
                    .multilineTextAlignment(.center)
                    .lineLimit(2)
            }
            .padding(.horizontal, 14)
            .padding(.vertical, 12)
        }
        .containerBackground(for: .widget) {
            Color(red: 0.19, green: 0.18, blue: 0.51)
        }
    }
}

struct QuotifyWidget: Widget {
    let kind: String = "QuotifyWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: Provider()) { entry in
            QuotifyWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("Quotify")
        .description("Your quote of the day on the home screen")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}
