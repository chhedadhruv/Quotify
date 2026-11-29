import {ScrollView, StyleSheet} from 'react-native';
import {Stack, useLocalSearchParams} from 'expo-router';
import {AppText} from '@/components/AppText';
import {QuotePanel} from '@/components/QuotePanel';
import {getQuoteById} from '@/services/QuoteService';
import {favoritesStore} from '@/store/favorites';
import {useTheme} from '@/theme/ThemeProvider';
import {spacing} from '@/theme/typography';

export default function QuoteScreen() {
  const {id} = useLocalSearchParams<{id: string}>();
  const {colors} = useTheme();
  // Saved quotes keep a snapshot, so legacy ones still open if they are not in the dataset.
  const saved = favoritesStore.use(s => s.items[id]?.quote);
  const quote = getQuoteById(id) ?? saved ?? null;

  return (
    <ScrollView
      style={{backgroundColor: colors.background}}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic">
      <Stack.Screen options={{headerShown: true, headerTitle: '', headerTransparent: true, headerTintColor: colors.text}} />
      {quote ? <QuotePanel quote={quote} /> : <AppText muted>This quote is no longer available.</AppText>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({content: {padding: spacing.xl, paddingTop: 96}});
