import {Pressable, ScrollView, StyleSheet, View} from 'react-native';
import {useRouter} from 'expo-router';
import {AppText} from '@/components/AppText';
import {Button} from '@/components/Button';
import {getTags} from '@/services/QuoteService';
import {settingsStore, updateSettings} from '@/store/settings';
import {useTheme} from '@/theme/ThemeProvider';
import {radius, spacing} from '@/theme/typography';
import {tapHaptic} from '@/utils/haptics';

/** Bottom sheet: limit the Today screen to chosen categories. */
export default function FilterSheet() {
  const {colors} = useTheme();
  const router = useRouter();
  const selected = settingsStore.use(s => s.selectedTags);
  const tags = getTags();

  const toggle = (tag: string) => {
    tapHaptic();
    updateSettings({selectedTags: selected.includes(tag) ? selected.filter(t => t !== tag) : [...selected, tag]});
  };

  return (
    <ScrollView style={{backgroundColor: colors.background}} contentContainerStyle={styles.content}>
      <AppText variant="heading">Categories</AppText>
      <AppText variant="secondary" muted>
        New quotes on the Today screen come from the categories you pick. Pick none for everything.
      </AppText>

      <View style={styles.chips}>
        {tags.map(({tag, count}) => {
          const on = selected.includes(tag);
          return (
            <Pressable
              key={tag}
              accessibilityRole="checkbox"
              accessibilityState={{checked: on}}
              accessibilityLabel={`${tag}, ${count} quotes`}
              onPress={() => toggle(tag)}
              style={[
                styles.chip,
                {backgroundColor: on ? colors.primary : colors.surface, borderColor: on ? colors.primary : colors.border},
              ]}>
              <AppText variant="label" color={on ? colors.onPrimary : colors.text}>
                {tag}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.actions}>
        <Button
          label="Clear"
          variant="secondary"
          disabled={selected.length === 0}
          onPress={() => updateSettings({selectedTags: []})}
          style={styles.action}
        />
        <Button label="Done" onPress={() => router.back()} style={styles.action} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {padding: spacing.xl, gap: spacing.lg},
  chips: {flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm},
  chip: {
    paddingHorizontal: spacing.lg,
    minHeight: 44,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: 'center',
  },
  actions: {flexDirection: 'row', gap: spacing.md},
  action: {flex: 1},
});
