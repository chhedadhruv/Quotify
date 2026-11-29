import {memo, type ReactNode} from 'react';
import {Pressable, StyleSheet} from 'react-native';
import {useTheme} from '@/theme/ThemeProvider';
import {tapHaptic} from '@/utils/haptics';

type Props = {
  label: string;
  onPress: () => void;
  children: ReactNode;
  active?: boolean;
};

/** 44pt round icon button. `label` is required: it is the accessibility name. */
function IconButtonBase({label, onPress, children, active}: Props) {
  const {colors} = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{selected: !!active}}
      hitSlop={6}
      onPress={() => {
        tapHaptic();
        onPress();
      }}
      style={({pressed}) => [
        styles.base,
        {backgroundColor: active ? colors.primarySoft : colors.surfaceMuted, opacity: pressed ? 0.8 : 1},
      ]}>
      {children}
    </Pressable>
  );
}

export const IconButton = memo(IconButtonBase);

const styles = StyleSheet.create({
  base: {width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center'},
});
