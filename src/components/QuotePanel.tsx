import {memo, useCallback, useRef, useState} from 'react';
import {Pressable, StyleSheet, View} from 'react-native';
import type {Quote} from '@/services/QuoteService';
import {settingsStore, updateSettings} from '@/store/settings';
import {cardThemes} from '@/theme/palettes';
import {useTheme} from '@/theme/ThemeProvider';
import {spacing} from '@/theme/typography';
import {tapHaptic} from '@/utils/haptics';
import type {ViewRef} from '@/utils/types';
import {AppText} from './AppText';
import {QuoteActions} from './QuoteActions';
import {QuoteCardView} from './QuoteCardView';

/** The quote card with its style picker and action row. Shared by Today and the quote detail screen. */
function QuotePanelBase({quote}: {quote: Quote}) {
  const {colors} = useTheme();
  const exportRef = useRef<ViewRef>(null);
  const cardThemeId = settingsStore.use(s => s.cardThemeId);
  const cardTheme = cardThemes.find(t => t.id === cardThemeId) ?? cardThemes[0];
  const [copied, setCopied] = useState(false);

  const onCopied = useCallback(() => {
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }, []);

  return (
    <View style={styles.panel}>
      <QuoteCardView quote={quote} cardTheme={cardTheme} />

      <View style={styles.swatches} accessibilityRole="radiogroup" accessibilityLabel="Card style">
        {cardThemes.map(theme => {
          const selected = theme.id === cardTheme.id;
          return (
            <Pressable
              key={theme.id}
              accessibilityRole="radio"
              accessibilityLabel={theme.name}
              accessibilityState={{selected}}
              hitSlop={8}
              onPress={() => {
                tapHaptic();
                updateSettings({cardThemeId: theme.id});
              }}
              style={[
                styles.swatch,
                {
                  backgroundColor: theme.colors[0],
                  borderColor: selected ? colors.primary : colors.border,
                  borderWidth: selected ? 3 : 1,
                },
              ]}
            />
          );
        })}
      </View>

      <QuoteActions quote={quote} exportRef={exportRef} onCopied={onCopied} />
      <AppText variant="caption" muted style={styles.copied} accessibilityLiveRegion="polite">
        {copied ? 'Copied to clipboard' : ' '}
      </AppText>

      {/* Rendered off-screen so "Share as image" can capture it at full size. */}
      <View
        style={styles.offscreen}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants">
        <QuoteCardView ref={exportRef} quote={quote} cardTheme={cardTheme} forExport />
      </View>
    </View>
  );
}

export const QuotePanel = memo(QuotePanelBase);

const styles = StyleSheet.create({
  panel: {gap: spacing.lg},
  swatches: {flexDirection: 'row', justifyContent: 'center', gap: spacing.md},
  swatch: {width: 28, height: 28, borderRadius: 14},
  copied: {textAlign: 'center', marginTop: -spacing.sm},
  offscreen: {position: 'absolute', left: -2000, top: 0},
});
