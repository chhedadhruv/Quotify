import {memo, type Ref} from 'react';
import {StyleSheet, View} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import type {Quote} from '@/services/QuoteService';
import type {CardTheme} from '@/theme/palettes';
import {fonts, radius} from '@/theme/typography';
import type {ViewRef} from '@/utils/types';
import {AppText} from './AppText';

type Props = {
  quote: Quote;
  cardTheme: CardTheme;
  /** Fixed square-ish layout used when rendering the image to share. */
  forExport?: boolean;
  ref?: Ref<ViewRef>;
};

/** Longer quotes get a smaller size so they always fit the card. */
export function quoteFontSize(length: number): number {
  if (length < 80) {
    return 30;
  }
  if (length < 160) {
    return 26;
  }
  if (length < 260) {
    return 22;
  }
  return 19;
}

function QuoteCardViewBase({quote, cardTheme, forExport, ref}: Props) {
  const size = quoteFontSize(quote.content.length);
  const scale = forExport ? 1.25 : 1;

  return (
    <View ref={ref} collapsable={false} style={forExport ? styles.exportFrame : styles.frame}>
      <LinearGradient
        colors={cardTheme.colors}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
        style={[styles.gradient, forExport && styles.fill]}>
        <AppText variant="title" color={cardTheme.muted} style={styles.mark} accessible={false}>
          {'“'}
        </AppText>
        <AppText
          accessibilityRole="text"
          color={cardTheme.text}
          style={{
            fontFamily: fonts.quote,
            fontSize: size * scale,
            lineHeight: size * scale * 1.4,
            textAlign: 'center',
          }}>
          {quote.content}
        </AppText>
        <AppText variant="label" color={cardTheme.muted} style={[styles.author, {fontSize: 15 * scale}]}>
          {'— '}
          {quote.author}
        </AppText>
        {forExport ? (
          <AppText variant="caption" color={cardTheme.muted} style={styles.brand}>
            Quotify
          </AppText>
        ) : null}
      </LinearGradient>
    </View>
  );
}

export const QuoteCardView = memo(QuoteCardViewBase);

const styles = StyleSheet.create({
  frame: {borderRadius: radius.xl, overflow: 'hidden', alignSelf: 'stretch'},
  exportFrame: {width: 1080 / 2, height: 1080 / 2, overflow: 'hidden'},
  // No flex: 1 here. In a container with a fixed height (like an onboarding page) it squeezes the card
  // below its content, so the text overflows and the quote mark is clipped. Sizing to the content works
  // everywhere; only the fixed-size export image needs to fill its frame.
  gradient: {
    minHeight: 280,
    paddingHorizontal: 28,
    paddingVertical: 32,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  fill: {height: '100%'},
  mark: {fontSize: 64, lineHeight: 64, opacity: 0.7, marginBottom: -12},
  author: {textAlign: 'center'},
  brand: {position: 'absolute', bottom: 16, letterSpacing: 2, opacity: 0.8},
});
