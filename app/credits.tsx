import {Linking, ScrollView, StyleSheet} from 'react-native';
import {Stack} from 'expo-router';
import {AppText} from '@/components/AppText';
import {Button} from '@/components/Button';
import {useTheme} from '@/theme/ThemeProvider';
import {spacing} from '@/theme/typography';

const WIKIQUOTE = 'https://en.wikiquote.org';
const LICENSE = 'https://creativecommons.org/licenses/by-sa/3.0/';

/** Attribution required by the Wikiquote licence (CC BY-SA 3.0). Keep this in the app. */
export default function CreditsScreen() {
  const {colors} = useTheme();

  return (
    <ScrollView style={{backgroundColor: colors.background}} contentContainerStyle={styles.content}>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: 'Quote sources',
          headerTintColor: colors.text,
          headerStyle: {backgroundColor: colors.background},
        }}
      />

      <AppText variant="heading">Wikiquote</AppText>
      <AppText>
        Most quotes in Quotify come from Wikiquote, written by its contributors and available under the Creative
        Commons Attribution-ShareAlike 3.0 licence. Each quote is credited to the author whose Wikiquote page it
        appears on.
      </AppText>
      <AppText>
        The quote collection in this app is shared under the same licence. You may copy and adapt it if you credit
        Wikiquote and share your version under CC BY-SA 3.0. Quotify&apos;s code and design are not covered by this
        licence.
      </AppText>
      <Button label="Open Wikiquote" variant="secondary" onPress={() => Linking.openURL(WIKIQUOTE)} />
      <Button label="Read the licence" variant="secondary" onPress={() => Linking.openURL(LICENSE)} />

      <AppText variant="heading" style={styles.gap}>
        Original collection
      </AppText>
      <AppText>
        The first quotes in Quotify came from the Quotable collection. They are included in the same library.
      </AppText>

      <AppText variant="heading" style={styles.gap}>
        Accuracy
      </AppText>
      <AppText muted>
        Quotes marked as disputed or misattributed on Wikiquote are left out, but quotation history is hard and
        mistakes can still occur. Quotes are chosen and ranked automatically, so a few weaker lines can get through,
        and topic tags are assigned automatically and may not always fit.
      </AppText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {padding: spacing.xl, gap: spacing.lg},
  gap: {marginTop: spacing.md},
});
