import {memo, useCallback, type RefObject} from 'react';
import {Alert, StyleSheet, View} from 'react-native';
import {Copy, FolderPlus, Heart, Image as ImageIcon, Share2} from 'lucide-react-native';
import {useRouter} from 'expo-router';
import type {Quote} from '@/services/QuoteService';
import {favoritesStore, toggleFavoriteQuote} from '@/store/favorites';
import {useTheme} from '@/theme/ThemeProvider';
import {copyQuote, shareQuoteImage, shareQuoteText} from '@/utils/quoteActions';
import {successHaptic} from '@/utils/haptics';
import type {ViewRef} from '@/utils/types';
import {IconButton} from './IconButton';

type Props = {
  quote: Quote;
  /** The off-screen export card, rendered to an image for "Share as image". */
  exportRef: RefObject<ViewRef | null>;
  onCopied: () => void;
};

function QuoteActionsBase({quote, exportRef, onCopied}: Props) {
  const {colors} = useTheme();
  const router = useRouter();
  const saved = favoritesStore.use(s => !!s.items[quote.id]);

  const onFavorite = useCallback(() => {
    toggleFavoriteQuote(quote);
    successHaptic();
  }, [quote]);

  const onCopy = useCallback(async () => {
    await copyQuote(quote);
    successHaptic();
    onCopied();
  }, [quote, onCopied]);

  const onShareText = useCallback(() => {
    shareQuoteText(quote).catch(() => Alert.alert('Could not share', 'Please try again.'));
  }, [quote]);

  const onShareImage = useCallback(() => {
    if (!exportRef.current) {
      return;
    }
    shareQuoteImage(exportRef.current).catch(() => Alert.alert('Could not share', 'Please try again.'));
  }, [exportRef]);

  const onCollections = useCallback(() => {
    router.push({pathname: '/collections', params: {quoteId: quote.id}});
  }, [router, quote.id]);

  return (
    <View style={styles.row}>
      <IconButton label={saved ? 'Remove from saved' : 'Save quote'} onPress={onFavorite} active={saved}>
        <Heart size={22} color={saved ? colors.heart : colors.text} fill={saved ? colors.heart : 'none'} />
      </IconButton>
      <IconButton label="Add to collection" onPress={onCollections}>
        <FolderPlus size={22} color={colors.text} />
      </IconButton>
      <IconButton label="Copy quote" onPress={onCopy}>
        <Copy size={22} color={colors.text} />
      </IconButton>
      <IconButton label="Share as text" onPress={onShareText}>
        <Share2 size={22} color={colors.text} />
      </IconButton>
      <IconButton label="Share as image" onPress={onShareImage}>
        <ImageIcon size={22} color={colors.text} />
      </IconButton>
    </View>
  );
}

export const QuoteActions = memo(QuoteActionsBase);

const styles = StyleSheet.create({
  row: {flexDirection: 'row', justifyContent: 'space-between', alignSelf: 'stretch'},
});
