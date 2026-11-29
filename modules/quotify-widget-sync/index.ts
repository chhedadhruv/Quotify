import {requireOptionalNativeModule} from 'expo';

type QuotifyWidgetSyncNative = {
  /** Stores the JSON payload where the home-screen widgets read it, then refreshes them. */
  setQuotes(payload: string): void;
};

// Optional so the app (and the Jest tests) still run where the native module is absent.
const native = requireOptionalNativeModule<QuotifyWidgetSyncNative>('QuotifyWidgetSync');

export function setWidgetQuotes(payload: string): void {
  native?.setQuotes(payload);
}
