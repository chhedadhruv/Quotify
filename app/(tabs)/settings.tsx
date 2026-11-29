import {useCallback, useState, type ComponentProps, type ReactNode} from 'react';
import {Alert, Linking, Platform, Pressable, ScrollView, StyleSheet, Switch, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import DateTimePicker, {type DateTimePickerEvent} from '@react-native-community/datetimepicker';
import Constants from 'expo-constants';
import {useRouter} from 'expo-router';
import {AppText} from '@/components/AppText';
import {cancelDailyQuotes, requestNotificationPermission, scheduleDailyQuotes} from '@/services/NotificationService';
import {settingsStore, updateNotifications, updateSettings, type ThemeMode} from '@/store/settings';
import {useTheme} from '@/theme/ThemeProvider';
import {radius, spacing} from '@/theme/typography';
import {tapHaptic} from '@/utils/haptics';

const THEME_OPTIONS: {mode: ThemeMode; label: string}[] = [
  {mode: 'system', label: 'System'},
  {mode: 'light', label: 'Light'},
  {mode: 'dark', label: 'Dark'},
];

/** A switch in the brand colours, instead of the system accent (teal on many Android phones). */
function BrandSwitch(props: ComponentProps<typeof Switch>) {
  const {colors} = useTheme();
  return (
    <Switch
      trackColor={{false: colors.border, true: colors.primarySoft}}
      thumbColor={props.value ? colors.primary : colors.textSecondary}
      ios_backgroundColor={colors.border}
      {...props}
    />
  );
}

function Section({title, children}: {title: string; children: ReactNode}) {
  const {colors} = useTheme();
  return (
    <View style={styles.section}>
      <AppText variant="caption" muted style={styles.sectionTitle}>
        {title.toUpperCase()}
      </AppText>
      <View style={[styles.card, {backgroundColor: colors.surface, borderColor: colors.border}]}>{children}</View>
    </View>
  );
}

function Row({label, hint, right, onPress}: {label: string; hint?: string; right?: ReactNode; onPress?: () => void}) {
  const {colors} = useTheme();
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={[styles.row, {borderBottomColor: colors.border}]}>
      <View style={styles.rowText}>
        <AppText variant="label">{label}</AppText>
        {hint ? (
          <AppText variant="caption" muted>
            {hint}
          </AppText>
        ) : null}
      </View>
      {right}
    </Pressable>
  );
}

const formatTime = (hour: number, minute: number) =>
  new Date(2000, 0, 1, hour, minute).toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'});

export default function SettingsScreen() {
  const {colors} = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const themeMode = settingsStore.use(s => s.themeMode);
  const haptics = settingsStore.use(s => s.haptics);
  const notifications = settingsStore.use(s => s.notifications);
  const selectedTags = settingsStore.use(s => s.selectedTags);
  const [pickingTime, setPickingTime] = useState(false);

  const onToggleNotifications = useCallback(async (enabled: boolean) => {
    if (!enabled) {
      updateNotifications({enabled: false});
      await cancelDailyQuotes();
      return;
    }
    const allowed = await requestNotificationPermission();
    if (!allowed) {
      Alert.alert('Notifications are off', 'Allow notifications for Quotify in system settings to get a daily quote.', [
        {text: 'Not now', style: 'cancel'},
        {text: 'Open settings', onPress: () => Linking.openSettings()},
      ]);
      return;
    }
    updateNotifications({enabled: true});
    await scheduleDailyQuotes();
  }, []);

  const onTimeChange = useCallback(async (event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') {
      setPickingTime(false);
    }
    if (event.type === 'set' && date) {
      updateNotifications({hour: date.getHours(), minute: date.getMinutes()});
      await scheduleDailyQuotes();
    }
  }, []);

  const onUseCategories = useCallback(async (use: boolean) => {
    updateNotifications({tags: use ? settingsStore.get().selectedTags : []});
    await scheduleDailyQuotes();
  }, []);

  const version = Constants.expoConfig?.version ?? '';

  return (
    <ScrollView
      style={{backgroundColor: colors.background}}
      contentContainerStyle={[styles.content, {paddingTop: insets.top + spacing.lg}]}>
      <AppText variant="title">Settings</AppText>

      <Section title="Appearance">
        <View style={[styles.segments, {backgroundColor: colors.surfaceMuted}]} accessibilityRole="radiogroup">
          {THEME_OPTIONS.map(({mode, label}) => {
            const selected = mode === themeMode;
            return (
              <Pressable
                key={mode}
                accessibilityRole="radio"
                accessibilityState={{selected}}
                onPress={() => {
                  tapHaptic();
                  updateSettings({themeMode: mode});
                }}
                style={[styles.segment, selected && {backgroundColor: colors.primary}]}>
                <AppText variant="label" color={selected ? colors.onPrimary : colors.text}>
                  {label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </Section>

      <Section title="Daily quote">
        <Row
          label="Daily notification"
          hint="One quote a day, the same one shown on Today"
          right={<BrandSwitch value={notifications.enabled} onValueChange={onToggleNotifications} />}
        />
        {notifications.enabled ? (
          <>
            <Row
              label="Time"
              onPress={() => setPickingTime(value => !value)}
              right={
                <AppText variant="label" color={colors.primary}>
                  {formatTime(notifications.hour, notifications.minute)}
                </AppText>
              }
            />
            {pickingTime ? (
              <DateTimePicker
                mode="time"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                value={new Date(2000, 0, 1, notifications.hour, notifications.minute)}
                onChange={onTimeChange}
              />
            ) : null}
            <Row
              label="Use my Today categories"
              hint={selectedTags.length > 0 ? `${selectedTags.length} selected` : 'None selected, so every quote'}
              right={
                <BrandSwitch
                  value={notifications.tags.length > 0}
                  onValueChange={onUseCategories}
                  disabled={selectedTags.length === 0 && notifications.tags.length === 0}
                />
              }
            />
          </>
        ) : null}
      </Section>

      <Section title="Feedback">
        <Row label="Haptics" right={<BrandSwitch value={haptics} onValueChange={value => updateSettings({haptics: value})} />} />
      </Section>

      <Section title="About">
        <Row label="Version" right={<AppText muted>{version}</AppText>} />
        <Row label="Privacy policy" onPress={() => Linking.openURL('https://quotify.dhruvchheda.com/privacy')} />
        <Row label="Quote sources and licences" onPress={() => router.push('/credits')} />
      </Section>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl, gap: spacing.xl},
  section: {gap: spacing.sm},
  sectionTitle: {letterSpacing: 1, paddingLeft: spacing.sm},
  card: {borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden'},
  row: {
    minHeight: 56,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowText: {flex: 1},
  segments: {flexDirection: 'row', padding: spacing.xs, margin: spacing.md, borderRadius: radius.pill},
  segment: {flex: 1, minHeight: 40, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center'},
});
