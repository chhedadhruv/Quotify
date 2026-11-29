import {memo, useCallback, useDeferredValue, useMemo, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, TextInput, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {FlashList} from '@shopify/flash-list';
import {useRouter} from 'expo-router';
import {ChevronRight, Search} from 'lucide-react-native';
import {AppText} from '@/components/AppText';
import {QuoteList} from '@/components/QuoteList';
import {getAuthors, getTags, searchQuotes, type AuthorInfo} from '@/services/QuoteService';
import {useTheme} from '@/theme/ThemeProvider';
import {fonts, radius, spacing} from '@/theme/typography';

type Segment = 'categories' | 'authors';

const AuthorRow = memo(function AuthorRow({author, onPress}: {author: AuthorInfo; onPress: (slug: string) => void}) {
  const {colors} = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${author.name}, ${author.count} quotes`}
      onPress={() => onPress(author.slug)}
      style={[styles.authorRow, {borderBottomColor: colors.border}]}>
      <View style={styles.authorText}>
        <AppText variant="label">{author.name}</AppText>
        <AppText variant="caption" muted>
          {author.count} {author.count === 1 ? 'quote' : 'quotes'}
        </AppText>
      </View>
      <ChevronRight size={18} color={colors.textSecondary} />
    </Pressable>
  );
});

export default function BrowseScreen() {
  const {colors} = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [segment, setSegment] = useState<Segment>('categories');
  const deferredQuery = useDeferredValue(query.trim());

  const results = useMemo(() => (deferredQuery ? searchQuotes(deferredQuery, 100) : []), [deferredQuery]);
  const tags = getTags();
  const authors = getAuthors();

  const openAuthor = useCallback(
    (slug: string) => router.push({pathname: '/author/[slug]', params: {slug}}),
    [router],
  );
  const openTag = useCallback((tag: string) => router.push({pathname: '/tag/[tag]', params: {tag}}), [router]);
  const renderAuthor = useCallback(
    ({item}: {item: AuthorInfo}) => <AuthorRow author={item} onPress={openAuthor} />,
    [openAuthor],
  );

  const searching = query.trim().length > 0;

  return (
    <View style={[styles.screen, {backgroundColor: colors.background, paddingTop: insets.top + spacing.lg}]}>
      <View style={styles.header}>
        <AppText variant="title">Browse</AppText>
        <View style={[styles.search, {backgroundColor: colors.surfaceMuted}]}>
          <Search size={18} color={colors.textSecondary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search quotes, authors, topics"
            placeholderTextColor={colors.textSecondary}
            accessibilityLabel="Search quotes"
            returnKeyType="search"
            autoCorrect={false}
            clearButtonMode="while-editing"
            style={[styles.input, {color: colors.text}]}
          />
        </View>
        {!searching ? (
          <View style={styles.segments} accessibilityRole="tablist">
            {(['categories', 'authors'] as Segment[]).map(item => {
              const selected = item === segment;
              return (
                <Pressable
                  key={item}
                  accessibilityRole="tab"
                  accessibilityState={{selected}}
                  onPress={() => setSegment(item)}
                  style={[styles.segment, {backgroundColor: selected ? colors.primary : colors.surfaceMuted}]}>
                  <AppText variant="label" color={selected ? colors.onPrimary : colors.text}>
                    {item === 'categories' ? 'Categories' : 'Authors'}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </View>

      {searching ? (
        <QuoteList quotes={results} emptyText={`No quotes match “${deferredQuery}”.`} />
      ) : segment === 'categories' ? (
        <ScrollView contentContainerStyle={styles.chips} keyboardShouldPersistTaps="handled">
          {tags.map(({tag, count}) => (
            <Pressable
              key={tag}
              accessibilityRole="button"
              accessibilityLabel={`${tag}, ${count} quotes`}
              onPress={() => openTag(tag)}
              style={[styles.chip, {backgroundColor: colors.surface, borderColor: colors.border}]}>
              <AppText variant="label">{tag}</AppText>
              <AppText variant="caption" muted>
                {count}
              </AppText>
            </Pressable>
          ))}
        </ScrollView>
      ) : (
        <FlashList
          data={authors}
          renderItem={renderAuthor}
          keyExtractor={author => author.slug}
          contentContainerStyle={styles.authorList}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1},
  header: {paddingHorizontal: spacing.xl, gap: spacing.md, paddingBottom: spacing.md},
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    minHeight: 48,
  },
  input: {flex: 1, fontFamily: fonts.body, fontSize: 16, paddingVertical: 12},
  segments: {flexDirection: 'row', gap: spacing.sm},
  segment: {paddingHorizontal: spacing.lg, minHeight: 40, borderRadius: radius.pill, justifyContent: 'center'},
  chips: {flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, padding: spacing.xl},
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    minHeight: 44,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  authorList: {paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl},
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  authorText: {flex: 1},
});
