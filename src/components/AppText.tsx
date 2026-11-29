import {Text, type TextProps} from 'react-native';
import {useTheme} from '@/theme/ThemeProvider';
import {fonts} from '@/theme/typography';

type Variant = 'title' | 'heading' | 'body' | 'secondary' | 'caption' | 'label';

const variants: Record<Variant, {fontFamily: string; fontSize: number; lineHeight: number}> = {
  title: {fontFamily: fonts.display, fontSize: 30, lineHeight: 38},
  heading: {fontFamily: fonts.semibold, fontSize: 18, lineHeight: 24},
  body: {fontFamily: fonts.body, fontSize: 16, lineHeight: 24},
  secondary: {fontFamily: fonts.body, fontSize: 14, lineHeight: 20},
  caption: {fontFamily: fonts.medium, fontSize: 12, lineHeight: 16},
  label: {fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20},
};

type Props = TextProps & {variant?: Variant; muted?: boolean; color?: string};

/** Text with the theme colour and font applied. Use it instead of the bare `Text`. */
export function AppText({variant = 'body', muted, color, style, ...rest}: Props) {
  const {colors} = useTheme();
  return (
    <Text
      {...rest}
      style={[variants[variant], {color: color ?? (muted ? colors.textSecondary : colors.text)}, style]}
    />
  );
}
