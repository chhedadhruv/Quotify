import {useEffect, useState} from 'react';
import {AppState, StyleSheet, Text, View} from 'react-native';
import {StatusBar} from 'expo-status-bar';
import {Stack, useRouter} from 'expo-router';
import * as Notifications from 'expo-notifications';
import * as SplashScreen from 'expo-splash-screen';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {initLibrary} from '@/data/initLibrary';
import {scheduleDailyQuotes} from '@/services/NotificationService';
import {syncWidget} from '@/services/WidgetService';
import {importLegacyFavorites} from '@/store/favorites';
import {settingsStore} from '@/store/settings';
import {ThemeProvider, useTheme} from '@/theme/ThemeProvider';

SplashScreen.preventAutoHideAsync().catch(() => {});

function RootStack() {
  const {colors, isDark} = useTheme();
  const onboarded = settingsStore.use(s => s.onboarded);

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: {backgroundColor: colors.background},
        }}>
        <Stack.Protected guard={!onboarded}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
        <Stack.Protected guard={onboarded}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="filter" options={{presentation: 'formSheet', sheetAllowedDetents: [0.7, 1]}} />
          <Stack.Screen name="collections" options={{presentation: 'formSheet', sheetAllowedDetents: [0.6, 1]}} />
          <Stack.Screen name="author/[slug]" options={{headerShown: true, headerTitle: ''}} />
          <Stack.Screen name="tag/[tag]" options={{headerShown: true, headerTitle: ''}} />
          <Stack.Screen name="quote/[id]" />
          <Stack.Screen name="credits" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

/** Shown if the bundled quote library cannot be opened, instead of a blank screen. */
function LibraryError() {
  return (
    <View style={styles.error}>
      <Text style={styles.errorTitle}>Quotify could not open its quotes</Text>
      <Text style={styles.errorBody}>Please close the app and open it again. If it keeps happening, reinstall it.</Text>
    </View>
  );
}

export default function RootLayout() {
  const router = useRouter();
  const response = Notifications.useLastNotificationResponse();
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');

  useEffect(() => {
    let cancelled = false;
    initLibrary()
      .then(() => {
        if (cancelled) {
          return;
        }
        setState('ready');
        importLegacyFavorites();
        // Keep the rolling windows of daily quotes (notifications and widget) topped up.
        scheduleDailyQuotes().catch(() => {});
        syncWidget();
      })
      .catch(() => !cancelled && setState('failed'))
      .finally(() => SplashScreen.hideAsync().catch(() => {}));

    const subscription = AppState.addEventListener('change', next => {
      if (next === 'active') {
        syncWidget();
      }
    });
    return () => {
      cancelled = true;
      subscription.remove();
    };
  }, []);

  // Open the quote when its notification is tapped (also when it launched the app).
  useEffect(() => {
    const quoteId = response?.notification.request.content.data?.quoteId;
    if (state === 'ready' && typeof quoteId === 'string' && settingsStore.get().onboarded) {
      router.push({pathname: '/quote/[id]', params: {id: quoteId}});
    }
  }, [response, router, state]);

  if (state === 'loading') {
    return null;
  }

  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <ThemeProvider>{state === 'ready' ? <RootStack /> : <LibraryError />}</ThemeProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  error: {flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 12, backgroundColor: '#FAF7F2'},
  errorTitle: {fontSize: 20, fontWeight: '700', textAlign: 'center', color: '#1B1A17'},
  errorBody: {fontSize: 16, textAlign: 'center', color: '#5E5A52'},
});
