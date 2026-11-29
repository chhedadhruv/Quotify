import type {ComponentRef} from 'react';
import type {View} from 'react-native';

/** The instance a `ref` on a `View` receives (React Native 0.88 no longer lets you use `View` itself). */
export type ViewRef = ComponentRef<typeof View>;
