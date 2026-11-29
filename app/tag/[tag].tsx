import {useCallback, useMemo, useState} from 'react';
import {View} from 'react-native';
import {Stack, useLocalSearchParams} from 'expo-router';
import {AppText} from '@/components/AppText';
import {QuoteList} from '@/components/QuoteList';
import {getQuotesByTag, getTags, type Quote} from '@/services/QuoteService';
import {useTheme} from '@/theme/ThemeProvider';
import {spacing} from '@/theme/typography';

const PAGE = 100;

export default function TagScreen() {
  const {tag} = useLocalSearchParams<{tag: string}>();
  const {colors} = useTheme();
  const total = useMemo(() => getTags().find(t => t.tag === tag)?.count ?? 0, [tag]);
  const [quotes, setQuotes] = useState<Quote[]>(() => getQuotesByTag(tag, PAGE, 0));

  // The biggest tags hold thousands of quotes, so more are read as the list scrolls.
  const loadMore = useCallback(() => {
    setQuotes(current => {
      if (current.length >= total) {
        return current;
      }
      return [...current, ...getQuotesByTag(tag, PAGE, current.length)];
    });
  }, [tag, total]);

  return (
    <View style={{flex: 1, backgroundColor: colors.background}}>
      <Stack.Screen options={{headerTitle: tag, headerTintColor: colors.text, headerStyle: {backgroundColor: colors.background}}} />
      <QuoteList
        quotes={quotes}
        onEndReached={loadMore}
        header={
          <View style={{paddingVertical: spacing.lg}}>
            <AppText variant="title">{tag}</AppText>
            <AppText muted>
              {total.toLocaleString()} {total === 1 ? 'quote' : 'quotes'}
            </AppText>
          </View>
        }
      />
    </View>
  );
}
