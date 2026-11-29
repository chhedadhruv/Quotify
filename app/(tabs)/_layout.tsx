import {NativeTabs} from 'expo-router/native-tabs';
import {useTheme} from '@/theme/ThemeProvider';

// The tab icons are Lucide icons rendered to PNG (assets/tab-icons), with @2x and @3x for sharper
// screens. The native tab bar cannot draw React components, but it tints images with the tab colour,
// so the icons match the Lucide icons used everywhere else in the app.
const icons = {
  today: require('../../assets/tab-icons/quote.png'),
  browse: require('../../assets/tab-icons/search.png'),
  saved: require('../../assets/tab-icons/heart.png'),
  settings: require('../../assets/tab-icons/settings.png'),
};

export default function TabsLayout() {
  const {colors} = useTheme();

  return (
    <NativeTabs tintColor={colors.primary} backgroundColor={colors.surface} indicatorColor={colors.primarySoft}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Today</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon src={icons.today} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="browse">
        <NativeTabs.Trigger.Label>Browse</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon src={icons.browse} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="favorites">
        <NativeTabs.Trigger.Label>Saved</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon src={icons.saved} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>Settings</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon src={icons.settings} />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
