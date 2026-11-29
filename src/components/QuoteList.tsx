import {useCallback, type ReactElement} from 'react';
import {StyleSheet} from 'react-native';
import {FlashList} from '@shopify/flash-list';
import {useRouter} from 'expo-router';
import type {Quote} from '@/services/QuoteService';
import {spacing} from '@/theme/typography';
import {AppText} from './AppText';
import {QuoteRow} from './QuoteRow';

type Props = {
  quotes: Quote[];
  header?: ReactElement | null;
  emptyText?: string;
  /** Called when the end is near, for lists that load one page at a time. */
  onEndReached?: () => void;
};

const keyExtractor = (quote: Quote) => quote.id;

/** Virtualised list of quote rows. Tapping one opens the quote detail screen. */
export function QuoteList({quotes, header, emptyText = 'No quotes found.', onEndReached}: Props) {
  const router = useRouter();

  const onPressQuote = useCallback(
    (id: string) => router.push({pathname: '/quote/[id]', params: {id}}),
    [router],
  );

  const renderItem = useCallback(
    ({item}: {item: Quote}) => <QuoteRow quote={item} onPress={onPressQuote} />,
    [onPressQuote],
  );

  return (
    <FlashList
      data={quotes}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      onEndReached={onEndReached}
      onEndReachedThreshold={0.5}
      ListHeaderComponent={header}
      ListEmptyComponent={
        <AppText muted style={styles.empty}>
          {emptyText}
        </AppText>
      }
      contentInsetAdjustmentBehavior="automatic"
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}
    />
  );
}

const styles = StyleSheet.create({
  content: {paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl},
  empty: {textAlign: 'center', paddingVertical: spacing.xxl},
});
