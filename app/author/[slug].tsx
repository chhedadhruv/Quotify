import {useMemo} from 'react';
import {View} from 'react-native';
import {Stack, useLocalSearchParams} from 'expo-router';
import {AppText} from '@/components/AppText';
import {QuoteList} from '@/components/QuoteList';
import {getAuthorBySlug, getQuotesByAuthor} from '@/services/QuoteService';
import {useTheme} from '@/theme/ThemeProvider';
import {spacing} from '@/theme/typography';

export default function AuthorScreen() {
  const {slug} = useLocalSearchParams<{slug: string}>();
  const {colors} = useTheme();
  const author = useMemo(() => getAuthorBySlug(slug), [slug]);
  const quotes = useMemo(() => getQuotesByAuthor(slug), [slug]);
  const name = author?.name ?? 'Author';

  return (
    <View style={{flex: 1, backgroundColor: colors.background}}>
      <Stack.Screen options={{headerTitle: name, headerTintColor: colors.text, headerStyle: {backgroundColor: colors.background}}} />
      <QuoteList
        quotes={quotes}
        header={
          <View style={{paddingVertical: spacing.lg}}>
            <AppText variant="title">{name}</AppText>
            <AppText muted>
              {quotes.length} {quotes.length === 1 ? 'quote' : 'quotes'}
            </AppText>
          </View>
        }
      />
    </View>
  );
}
