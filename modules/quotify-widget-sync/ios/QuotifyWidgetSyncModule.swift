import ExpoModulesCore
import WidgetKit

/// Hands the app's upcoming quotes to the WidgetKit extension through the shared app group.
public class QuotifyWidgetSyncModule: Module {
  private let appGroupId = "group.com.dhruvchheda.quotify.widgets"
  private let payloadKey = "widget_payload"

  public func definition() -> ModuleDefinition {
    Name("QuotifyWidgetSync")

    Function("setQuotes") { (payload: String) in
      guard let defaults = UserDefaults(suiteName: self.appGroupId) else {
        throw SharedDefaultsUnavailable(self.appGroupId)
      }
      defaults.set(payload, forKey: self.payloadKey)
      WidgetCenter.shared.reloadAllTimelines()
    }
  }
}

private final class SharedDefaultsUnavailable: GenericException<String>, @unchecked Sendable {
  override var reason: String {
    "Could not open the shared app group \(param). Check the App Groups entitlement."
  }
}
