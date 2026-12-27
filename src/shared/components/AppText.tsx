import { Text, type TextProps } from "react-native";

import { TEXT_STYLES, type TextStyleName } from "@/shared/theme/typography";

export interface AppTextProps extends TextProps {
  variant?: TextStyleName;
}

/**
 * Renders text with a typed `TEXT_STYLES` variant and a capped font-scaling default.
 *
 * @param props - React Native `TextProps` with an optional typography `variant`.
 */
export function AppText({
  variant = "bodyMedium",
  maxFontSizeMultiplier = 1.35,
  style,
  ...rest
}: AppTextProps) {
  return (
    <Text
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      style={[TEXT_STYLES[variant], style]}
      {...rest}
    />
  );
}
