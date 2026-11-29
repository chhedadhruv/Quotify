import {memo, type ReactNode} from 'react';
import {ActivityIndicator, Pressable, StyleSheet, type StyleProp, type ViewStyle} from 'react-native';
import {useTheme} from '@/theme/ThemeProvider';
import {radius} from '@/theme/typography';
import {tapHaptic} from '@/utils/haptics';
import {AppText} from './AppText';

type Props = {
  label: string;
  onPress: () => void;
  icon?: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

function ButtonBase({label, onPress, icon, variant = 'primary', loading, disabled, style}: Props) {
  const {colors} = useTheme();
  const background =
    variant === 'primary' ? colors.primary : variant === 'secondary' ? colors.surfaceMuted : 'transparent';
  const foreground = variant === 'primary' ? colors.onPrimary : colors.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{disabled: !!disabled || !!loading, busy: !!loading}}
      disabled={disabled || loading}
      onPress={() => {
        tapHaptic();
        onPress();
      }}
      style={({pressed}) => [
        styles.base,
        {backgroundColor: background, opacity: disabled ? 0.5 : pressed ? 0.85 : 1},
        style,
      ]}>
      {loading ? <ActivityIndicator color={foreground} /> : icon}
      <AppText variant="label" color={foreground}>
        {label}
      </AppText>
    </Pressable>
  );
}

export const Button = memo(ButtonBase);

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    paddingHorizontal: 20,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
});
