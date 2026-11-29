import {memo} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import {Heart} from 'lucide-react-native';
import type {Quote} from '@/services/QuoteService';
import {favoritesStore} from '@/store/favorites';
import {useTheme} from '@/theme/ThemeProvider';
import {fonts, radius, spacing} from '@/theme/typography';
import {AppText} from './AppText';

type Props = {quote: Quote; onPress: (id: string) => void};

function QuoteRowBase({quote, onPress}: Props) {
  const {colors} = useTheme();
  const saved = favoritesStore.use(s => !!s.items[quote.id]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${quote.content} by ${quote.author}`}
      onPress={() => onPress(quote.id)}
      style={({pressed}) => [
        styles.row,
        {backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.85 : 1},
      ]}>
      <View style={styles.text}>
        <AppText numberOfLines={4} style={styles.quote}>
          {quote.content}
        </AppText>
        <AppText variant="secondary" muted numberOfLines={1}>
          {'— '}
          {quote.author}
        </AppText>
      </View>
      {saved ? <Heart size={18} color={colors.heart} fill={colors.heart} /> : null}
    </Pressable>
  );
}

export const QuoteRow = memo(QuoteRowBase);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: spacing.md,
  },
  text: {flex: 1, gap: spacing.sm},
  quote: {fontFamily: fonts.quote, fontSize: 17, lineHeight: 25},
});
