import {useCallback, useMemo, useState} from 'react';
import {Alert, Pressable, ScrollView, Share, StyleSheet, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Download} from 'lucide-react-native';
import {AppText} from '@/components/AppText';
import {IconButton} from '@/components/IconButton';
import {QuoteList} from '@/components/QuoteList';
import {deleteCollection, favoritesStore} from '@/store/favorites';
import {favoritesToText, listFavorites} from '@/store/favoritesLogic';
import {useTheme} from '@/theme/ThemeProvider';
import {radius, spacing} from '@/theme/typography';

export default function SavedScreen() {
  const {colors} = useTheme();
  const insets = useSafeAreaInsets();
  const items = favoritesStore.use(s => s.items);
  const collections = favoritesStore.use(s => s.collections);
  const [collectionId, setCollectionId] = useState<string | undefined>();

  // Fall back to "All" if the selected collection was deleted.
  const activeId = collections.some(c => c.id === collectionId) ? collectionId : undefined;
  const favorites = useMemo(() => listFavorites({items, collections}, activeId), [items, collections, activeId]);
  const quotes = useMemo(() => favorites.map(f => f.quote), [favorites]);

  const onExport = useCallback(() => {
    if (favorites.length === 0) {
      return;
    }
    Share.share({message: favoritesToText(favorites), title: 'My Quotify favourites'}).catch(() => {});
  }, [favorites]);

  const confirmDelete = useCallback((id: string, name: string) => {
    Alert.alert(`Delete “${name}”?`, 'The quotes stay in your saved list.', [
      {text: 'Cancel', style: 'cancel'},
      {text: 'Delete', style: 'destructive', onPress: () => deleteCollection(id)},
    ]);
  }, []);

  const chips = [{id: undefined as string | undefined, name: 'All'}, ...collections];

  return (
    <View style={[styles.screen, {backgroundColor: colors.background, paddingTop: insets.top + spacing.lg}]}>
      <View style={styles.header}>
        <View>
          <AppText variant="title">Saved</AppText>
          <AppText variant="secondary" muted>
            {favorites.length} {favorites.length === 1 ? 'quote' : 'quotes'}
          </AppText>
        </View>
        <IconButton label="Export saved quotes" onPress={onExport}>
          <Download size={22} color={colors.text} />
        </IconButton>
      </View>

      {collections.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipScroll}
          contentContainerStyle={styles.chips}>
          {chips.map(chip => {
            const selected = chip.id === activeId;
            return (
              <Pressable
                key={chip.id ?? 'all'}
                accessibilityRole="button"
                accessibilityState={{selected}}
                accessibilityHint={chip.id ? 'Long press to delete this collection' : undefined}
                onPress={() => setCollectionId(chip.id)}
                onLongPress={chip.id ? () => confirmDelete(chip.id!, chip.name) : undefined}
                style={[styles.chip, {backgroundColor: selected ? colors.primary : colors.surfaceMuted}]}>
                <AppText variant="label" color={selected ? colors.onPrimary : colors.text}>
                  {chip.name}
                </AppText>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      <QuoteList
        quotes={quotes}
        emptyText="Tap the heart on any quote to keep it here. Add quotes to collections from the folder button."
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1},
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
  },
  // A ScrollView grows to fill free space by default. Without this the chip row stretched to the full
  // height of the screen; a horizontal row must be only as tall as its chips.
  chipScroll: {flexGrow: 0, flexShrink: 0},
  chips: {paddingHorizontal: spacing.xl, gap: spacing.sm, paddingBottom: spacing.md},
  chip: {paddingHorizontal: spacing.lg, minHeight: 40, borderRadius: radius.pill, justifyContent: 'center'},
});
