import {createStore} from './createStore';

export type ThemeMode = 'system' | 'light' | 'dark';

export type Settings = {
  themeMode: ThemeMode;
  onboarded: boolean;
  haptics: boolean;
  /** Id of the selected entry in `cardThemes`. */
  cardThemeId: string;
  /** Tags the home screen is filtered to. Empty means every quote. */
  selectedTags: string[];
  notifications: {
    enabled: boolean;
    hour: number;
    minute: number;
    /** Tags the daily quote is drawn from. Empty means every quote. */
    tags: string[];
  };
};

export const defaultSettings: Settings = {
  themeMode: 'system',
  onboarded: false,
  haptics: true,
  cardThemeId: 'dusk',
  selectedTags: [],
  notifications: {enabled: false, hour: 8, minute: 0, tags: []},
};

export const settingsStore = createStore<Settings>('settings', defaultSettings);

export const updateSettings = (patch: Partial<Settings>) =>
  settingsStore.set(current => ({...current, ...patch}));

export const updateNotifications = (patch: Partial<Settings['notifications']>) =>
  settingsStore.set(current => ({
    ...current,
    notifications: {...current.notifications, ...patch},
  }));
