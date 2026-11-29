import {Share} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as Sharing from 'expo-sharing';
import {captureRef} from 'react-native-view-shot';
import type {Quote} from '@/services/QuoteService';
import type {ViewRef} from './types';

export const quoteText = (quote: Quote) => `“${quote.content}”\n\n— ${quote.author}`;

export async function copyQuote(quote: Quote): Promise<void> {
  await Clipboard.setStringAsync(quoteText(quote));
}

export async function shareQuoteText(quote: Quote): Promise<void> {
  await Share.share({message: `${quoteText(quote)}\n\nShared from Quotify`});
}

/** Renders `view` (the export card) to a PNG and opens the system share sheet. */
export async function shareQuoteImage(view: ViewRef): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('Sharing is not available on this device');
  }
  const uri = await captureRef(view, {format: 'png', quality: 1, result: 'tmpfile', width: 1080, height: 1080});
  await Sharing.shareAsync(uri, {mimeType: 'image/png', dialogTitle: 'Share quote'});
}

export {dateKey as todayKey} from './dateKey';
