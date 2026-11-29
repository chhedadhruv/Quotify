import {useMemo, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, TextInput, View} from 'react-native';
import {useLocalSearchParams, useRouter} from 'expo-router';
import {Check, Plus} from 'lucide-react-native';
import {AppText} from '@/components/AppText';
import {Button} from '@/components/Button';
import {getQuoteById} from '@/services/QuoteService';
import {createCollection, favoritesStore, setQuoteInCollection} from '@/store/favorites';
import {useTheme} from '@/theme/ThemeProvider';
import {fonts, radius, spacing} from '@/theme/typography';
import {successHaptic} from '@/utils/haptics';

/** Bottom sheet: choose which collections a quote belongs to, or create a new one. */
export default function CollectionsSheet() {
  const {quoteId} = useLocalSearchParams<{quoteId: string}>();
  const {colors} = useTheme();
  const router = useRouter();
  const collections = favoritesStore.use(s => s.collections);
  const favorite = favoritesStore.use(s => s.items[quoteId]);
  const [name, setName] = useState('');

  const quote = useMemo(() => getQuoteById(quoteId) ?? favorite?.quote ?? null, [quoteId, favorite]);
  const memberOf = favorite?.collectionIds ?? [];

  if (!quote) {
    return null;
  }

  const addNew = () => {
    if (!name.trim()) {
      return;
    }
    const id = createCollection(name);
    setQuoteInCollection(quote, id, true);
    successHaptic();
    setName('');
  };

  return (
    <ScrollView
      style={{backgroundColor: colors.background}}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled">
      <AppText variant="heading">Add to collection</AppText>

      {collections.length === 0 ? (
        <AppText muted>Create your first collection, like Morning or Motivation.</AppText>
      ) : (
        collections.map(collection => {
          const included = memberOf.includes(collection.id);
          return (
            <Pressable
              key={collection.id}
              accessibilityRole="checkbox"
              accessibilityState={{checked: included}}
              onPress={() => setQuoteInCollection(quote, collection.id, !included)}
              style={[styles.row, {borderBottomColor: colors.border}]}>
              <AppText variant="label" style={styles.rowLabel}>
                {collection.name}
              </AppText>
              {included ? <Check size={20} color={colors.primary} /> : null}
            </Pressable>
          );
        })
      )}

      <View style={[styles.newRow, {backgroundColor: colors.surfaceMuted}]}>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="New collection name"
          placeholderTextColor={colors.textSecondary}
          accessibilityLabel="New collection name"
          maxLength={40}
          returnKeyType="done"
          onSubmitEditing={addNew}
          style={[styles.input, {color: colors.text}]}
        />
        <Button label="Create" icon={<Plus size={18} color={colors.onPrimary} />} onPress={addNew} disabled={!name.trim()} />
      </View>

      <Button label="Done" variant="secondary" onPress={() => router.back()} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {padding: spacing.xl, gap: spacing.lg},
  row: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowLabel: {flex: 1},
  newRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    paddingLeft: spacing.lg,
    borderRadius: radius.pill,
  },
  input: {flex: 1, fontFamily: fonts.body, fontSize: 16, minHeight: 44},
});
