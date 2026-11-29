import {useCallback, useEffect, useRef, useState} from 'react';
import {ScrollView, StyleSheet, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useLocalSearchParams, useRouter} from 'expo-router';
import {RefreshCw, SlidersHorizontal} from 'lucide-react-native';
import {AppText} from '@/components/AppText';
import {Button} from '@/components/Button';
import {IconButton} from '@/components/IconButton';
import {QuotePanel} from '@/components/QuotePanel';
import {getQuoteById, getQuoteOfTheDay, getRandomQuote, type Quote} from '@/services/QuoteService';
import {settingsStore} from '@/store/settings';
import {useTheme} from '@/theme/ThemeProvider';
import {spacing} from '@/theme/typography';
import {todayKey} from '@/utils/quoteActions';

export default function TodayScreen() {
  const {colors} = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const selectedTags = settingsStore.use(s => s.selectedTags);

  // `quotify://?quote=<id>` opens Today on that quote. Otherwise it opens on the quote of the day,
  // the same one the daily notification and the widget show.
  const {quote: requestedId} = useLocalSearchParams<{quote?: string}>();
  const [quote, setQuote] = useState<Quote | null>(
    () => (requestedId ? getQuoteById(requestedId) : null) ?? getQuoteOfTheDay(todayKey()),
  );
  useEffect(() => {
    const requested = requestedId ? getQuoteById(requestedId) : null;
    if (requested) {
      setQuote(requested);
    }
  }, [requestedId]);

  const nextQuote = useCallback(() => {
    setQuote(current => getRandomQuote(settingsStore.get().selectedTags, current?.id) ?? current);
  }, []);

  // When the categories change, swap to a matching quote right away instead of leaving a stale one.
  // The quote stays if it already fits, or if the filter was cleared.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setQuote(current => {
      if (selectedTags.length === 0 || current?.tags.some(tag => selectedTags.includes(tag))) {
        return current;
      }
      return getRandomQuote(selectedTags, current?.id) ?? current;
    });
  }, [selectedTags]);

  const openFilter = useCallback(() => router.push('/filter'), [router]);

  if (!quote) {
    return null;
  }

  return (
    <ScrollView
      style={{backgroundColor: colors.background}}
      contentContainerStyle={[styles.content, {paddingTop: insets.top + spacing.lg}]}
      showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View>
          <AppText variant="title">Today</AppText>
          <AppText variant="secondary" muted>
            {selectedTags.length === 0
              ? 'A quote for your day'
              : selectedTags.length === 1
                ? `Filtered to ${selectedTags[0]}`
                : `Filtered to ${selectedTags.length} categories`}
          </AppText>
        </View>
        <IconButton label="Filter categories" onPress={openFilter} active={selectedTags.length > 0}>
          <SlidersHorizontal size={22} color={colors.text} />
        </IconButton>
      </View>

      <QuotePanel quote={quote} />

      <Button label="New quote" icon={<RefreshCw size={20} color={colors.onPrimary} />} onPress={nextQuote} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl, gap: spacing.lg},
  header: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
});
