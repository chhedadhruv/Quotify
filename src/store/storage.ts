import {createMMKV} from 'react-native-mmkv';

/** The one MMKV instance for app data (settings, favourites, library build id). */
export const storage = createMMKV({id: 'quotify'});
