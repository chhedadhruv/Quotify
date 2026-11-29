import {setWidgetQuotes} from '../../modules/quotify-widget-sync';
import {planWidgetQuotes} from './widgetPlan';

/** Writes the next two weeks of quotes where the home-screen widgets read them. */
export function syncWidget(now: Date = new Date()): void {
  try {
    setWidgetQuotes(JSON.stringify(planWidgetQuotes(now)));
  } catch {
    // The widget is a convenience: never let a sync failure affect the app.
  }
}
