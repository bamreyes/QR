import type { TextStyle } from "react-native";

import { FONT_FAMILIES } from "@/shared/theme/tokens";

export const TEXT_STYLES = {
  displayLarge: {
    fontFamily: FONT_FAMILIES.sansBold,
    fontSize: 36,
    lineHeight: 40,
    letterSpacing: -1,
  },
  displayMedium: {
    fontFamily: FONT_FAMILIES.sansBold,
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: -0.8,
  },
  displaySmall: {
    fontFamily: FONT_FAMILIES.sansBold,
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.5,
  },
  h1: {
    fontFamily: FONT_FAMILIES.sansBold,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: -0.5,
  },
  h2: {
    fontFamily: FONT_FAMILIES.sansBold,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.3,
  },
  h3: {
    fontFamily: FONT_FAMILIES.sansBold,
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: -0.2,
  },
  h4: {
    fontFamily: FONT_FAMILIES.sansBold,
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: 0,
  },
  bodyLarge: {
    fontFamily: FONT_FAMILIES.sansRegular,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0,
  },
  bodyLargeEmphasis: {
    fontFamily: FONT_FAMILIES.sansSemiBold,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0,
  },
  bodyMedium: {
    fontFamily: FONT_FAMILIES.sansRegular,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
  },
  bodyMediumEmphasis: {
    fontFamily: FONT_FAMILIES.sansSemiBold,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
  },
  bodySmall: {
    fontFamily: FONT_FAMILIES.sansRegular,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0,
  },
  bodySmallEmphasis: {
    fontFamily: FONT_FAMILIES.sansSemiBold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0,
  },
  labelLarge: {
    fontFamily: FONT_FAMILIES.sansBold,
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: 0,
  },
  labelMedium: {
    fontFamily: FONT_FAMILIES.sansSemiBold,
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 0,
  },
  labelSmall: {
    fontFamily: FONT_FAMILIES.sansSemiBold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.1,
  },
  monoLarge: {
    fontFamily: FONT_FAMILIES.monoBold,
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: 0.2,
  },
  monoMedium: {
    fontFamily: FONT_FAMILIES.monoSemiBold,
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 0,
  },
  monoSmall: {
    fontFamily: FONT_FAMILIES.monoMedium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
  },
  monoOverline: {
    fontFamily: FONT_FAMILIES.monoMedium,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.7,
    textTransform: "uppercase",
  },
} as const satisfies Record<string, TextStyle>;

export type TextStyleName = keyof typeof TEXT_STYLES;

/**
 * Returns the `TextStyle` for a named typography token.
 *
 * @param name - Typography style name (e.g. `"h1"`, `"bodyMedium"`, `"monoOverline"`).
 * @returns Matching `TextStyle` object.
 */
export function getTextStyle(name: TextStyleName): TextStyle {
  return TEXT_STYLES[name];
}
