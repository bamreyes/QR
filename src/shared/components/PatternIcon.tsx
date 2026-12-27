import { View } from "react-native";

import { PatternArtwork } from "@/shared/components/PatternArtwork";
import { getCardTheme } from "@/shared/theme/cardThemes";
import { TACTILE_SHADOWS } from "@/shared/theme/tokens";
import type {
  ResolvedCardPatternId,
  ResolvedCardThemeId,
} from "@/types/qr";

export interface PatternIconProps {
  themeId: ResolvedCardThemeId;
  patternId: ResolvedCardPatternId;
  size?: number;
}

/**
 * Compact tactile card identity badge (`36x36`, `r: 10`) combining a card theme and geometric pattern.
 *
 * @param props - Card theme ID, pattern ID, and optional square pixel size (defaults to `36`).
 */
export function PatternIcon({
  themeId,
  patternId,
  size = 36,
}: PatternIconProps) {
  const palette = getCardTheme(themeId);
  const borderRadius = Math.round(size * (10 / 36));

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius,
        backgroundColor: palette.background,
      }}
      className="relative items-center justify-center overflow-hidden"
    >
      <PatternArtwork
        patternId={patternId}
        palette={palette}
        width={size}
        height={size}
        variant="icon"
      />
      {/* Tactile bevel overlay above artwork so shadows integrate shapes into the icon surface */}
      <View
        pointerEvents="none"
        style={{
          borderRadius,
          boxShadow: TACTILE_SHADOWS.iconMatte3d,
        }}
        className="absolute inset-0"
      />
    </View>
  );
}
