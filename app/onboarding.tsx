import {useCallback, useRef, useState} from 'react';
import {FlatList, StyleSheet, useWindowDimensions, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {FolderHeart, Share2, type LucideIcon} from 'lucide-react-native';
import {Button} from '@/components/Button';
import {AppText} from '@/components/AppText';
import {QuoteCardView} from '@/components/QuoteCardView';
import {onboardingPages, type OnboardingPage} from '@/constants/onboardingContent';
import {getQuoteOfTheDay} from '@/services/QuoteService';
import {updateSettings} from '@/store/settings';
import {cardThemes} from '@/theme/palettes';
import {useTheme} from '@/theme/ThemeProvider';
import {radius, spacing} from '@/theme/typography';
import {todayKey} from '@/utils/quoteActions';

/** Pages without a card preview get an icon, keyed by the page id in onboardingContent. */
const PAGE_ICONS: Record<string, LucideIcon> = {
  collect: FolderHeart,
  share: Share2,
};

export default function OnboardingScreen() {
  const {colors} = useTheme();
  const insets = useSafeAreaInsets();
  const {width} = useWindowDimensions();
  const listRef = useRef<FlatList<OnboardingPage>>(null);
  const [index, setIndex] = useState(0);
  const sample = getQuoteOfTheDay(todayKey());
  const last = index === onboardingPages.length - 1;

  const finish = useCallback(() => updateSettings({onboarded: true}), []);

  const onViewable = useRef(({viewableItems}: {viewableItems: {index?: number | null}[]}) => {
    if (viewableItems[0]?.index != null) {
      setIndex(viewableItems[0].index);
    }
  }).current;

  const next = () => {
    if (last) {
      finish();
    } else {
      listRef.current?.scrollToIndex({index: index + 1});
    }
  };

  return (
    <View style={[styles.screen, {backgroundColor: colors.background, paddingTop: insets.top, paddingBottom: insets.bottom + spacing.lg}]}>
      <View style={styles.skipRow}>
        {!last ? <Button label="Skip" variant="ghost" onPress={finish} /> : null}
      </View>

      <FlatList
        ref={listRef}
        data={onboardingPages}
        keyExtractor={page => page.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewable}
        viewabilityConfig={{itemVisiblePercentThreshold: 60}}
        renderItem={({item, index: pageIndex}) => (
          <View style={[styles.page, {width}]}>
            {pageIndex === 0 && sample ? (
              <View style={styles.preview}>
                <QuoteCardView quote={sample} cardTheme={cardThemes[0]} />
              </View>
            ) : null}
            {PAGE_ICONS[item.id] ? (
              <View style={[styles.iconCircle, {backgroundColor: colors.primarySoft}]}>
                {(() => {
                  const Icon = PAGE_ICONS[item.id];
                  return <Icon size={44} color={colors.primary} strokeWidth={1.75} />;
                })()}
              </View>
            ) : null}
            <AppText variant="title" style={styles.title}>
              {item.title}
            </AppText>
            <AppText muted style={styles.body}>
              {item.body}
            </AppText>
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.dots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {onboardingPages.map((page, dot) => (
            <View
              key={page.id}
              style={[styles.dot, {backgroundColor: dot === index ? colors.primary : colors.border, width: dot === index ? 24 : 8}]}
            />
          ))}
        </View>
        <Button label={last ? 'Get started' : 'Next'} onPress={next} style={styles.cta} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1},
  skipRow: {height: 56, alignItems: 'flex-end', justifyContent: 'center', paddingHorizontal: spacing.lg},
  page: {paddingHorizontal: spacing.xl, justifyContent: 'center', gap: spacing.md},
  preview: {marginBottom: spacing.lg},
  iconCircle: {
    width: 104,
    height: 104,
    borderRadius: 52,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: spacing.lg,
  },
  title: {textAlign: 'center'},
  body: {textAlign: 'center', paddingHorizontal: spacing.md},
  footer: {paddingHorizontal: spacing.xl, gap: spacing.xl, alignItems: 'center'},
  dots: {flexDirection: 'row', gap: spacing.sm},
  dot: {height: 8, borderRadius: radius.pill},
  cta: {alignSelf: 'stretch'},
});
