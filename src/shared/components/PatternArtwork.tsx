import { useId } from "react";
import {
  Circle,
  Defs,
  G,
  LinearGradient,
  Mask,
  Path,
  Rect,
  Stop,
  Svg,
} from "react-native-svg";

import type { CardThemePalette } from "@/shared/theme/cardThemes";
import type {
  ResolvedCardPatternId,
  ResolvedCardThemeId,
} from "@/types/qr";

export type PatternArtworkVariant = "banner" | "icon";

export interface PatternArtworkProps {
  patternId: ResolvedCardPatternId;
  palette: CardThemePalette<ResolvedCardThemeId>;
  width: number;
  height: number;
  variant?: PatternArtworkVariant;
  featherLeft?: boolean;
}

interface PatternLayerProps {
  patternId: ResolvedCardPatternId;
  palette: CardThemePalette<ResolvedCardThemeId>;
  gradDeep: string;
  gradAccent: string;
  gradHighlight: string;
}

function BannerPatternShapes({
  patternId,
  palette,
  gradDeep,
  gradAccent,
  gradHighlight,
}: PatternLayerProps) {
  switch (patternId) {
    case "cross":
      return (
        <G>
          <Circle cx={122} cy={126} r={42} fill={`url(#${gradDeep})`} />
          <Rect
            x={52}
            y={90}
            width={18}
            height={64}
            rx={2}
            fill={`url(#${gradHighlight})`}
          />
          <Rect
            x={29}
            y={113}
            width={64}
            height={18}
            rx={2}
            fill={palette.accent}
          />
          <Circle cx={136} cy={98} r={10} fill={palette.highlight} />
        </G>
      );

    case "portal":
      return (
        <G>
          <Path
            d="M 20 172 L 20 114 C 20 93 37 76 58 76 C 79 76 96 93 96 114 L 96 172 L 72 172 L 72 114 C 72 106 66 100 58 100 C 50 100 44 106 44 114 L 44 172 Z"
            fill={`url(#${gradHighlight})`}
          />
          <Circle cx={58} cy={146} r={11} fill={`url(#${gradDeep})`} />
          <Rect
            x={108}
            y={88}
            width={56}
            height={14}
            rx={3}
            fill={`url(#${gradAccent})`}
          />
          <Rect
            x={108}
            y={112}
            width={56}
            height={14}
            rx={3}
            fill={`url(#${gradDeep})`}
          />
          <Rect
            x={108}
            y={136}
            width={56}
            height={14}
            rx={3}
            fill={palette.highlight}
          />
        </G>
      );

    case "prism":
      return (
        <G>
          <Path
            d="M 0 172 L 54 108 L 108 172 Z"
            fill={`url(#${gradDeep})`}
          />
          <Path
            d="M 54 172 L 116 74 L 178 172 Z"
            fill={`url(#${gradAccent})`}
          />
          <Path
            d="M 104 172 L 148 114 L 192 172 Z"
            fill={`url(#${gradHighlight})`}
          />
          <Circle cx={54} cy={146} r={8} fill={palette.highlight} />
        </G>
      );

    case "wave":
      return (
        <G>
          <Path
            d="M 82 118 A 54 54 0 0 1 136 64 L 136 118 Z"
            fill={`url(#${gradAccent})`}
          />
          <Path
            d="M 136 64 A 54 54 0 0 1 190 118 L 136 118 Z"
            fill={`url(#${gradDeep})`}
          />
          <Path
            d="M 28 172 A 54 54 0 0 1 82 118 L 82 172 Z"
            fill={`url(#${gradDeep})`}
          />
          <Path
            d="M 82 172 A 54 54 0 0 1 136 118 L 136 172 Z"
            fill={`url(#${gradHighlight})`}
          />
          <Path
            d="M 136 172 A 54 54 0 0 1 190 118 L 190 172 Z"
            fill={`url(#${gradAccent})`}
          />
        </G>
      );

    case "mosaic":
      return (
        <G>
          <Rect
            x={124}
            y={60}
            width={40}
            height={38}
            fill={`url(#${gradAccent})`}
          />
          <Path
            d="M 124 98 A 38 38 0 0 1 162 60 L 164 60 L 164 98 Z"
            fill={`url(#${gradHighlight})`}
          />
          <Rect
            x={84}
            y={98}
            width={40}
            height={38}
            fill={`url(#${gradDeep})`}
          />
          <Circle cx={104} cy={117} r={11} fill={palette.highlight} />
          <Rect
            x={124}
            y={98}
            width={40}
            height={38}
            fill={palette.accent}
            fillOpacity={0.45}
          />
          <Path
            d="M 124 98 L 164 136 L 124 136 Z"
            fill={`url(#${gradDeep})`}
          />
          <Rect
            x={44}
            y={136}
            width={40}
            height={36}
            fill={`url(#${gradAccent})`}
          />
          <Rect x={84} y={136} width={40} height={36} fill={palette.highlight} />
          <Path d="M 84 172 L 124 136 L 124 172 Z" fill={palette.deep} />
          <Rect
            x={124}
            y={136}
            width={40}
            height={36}
            fill={`url(#${gradDeep})`}
          />
          <Rect
            x={136}
            y={146}
            width={16}
            height={16}
            fill={palette.highlight}
          />
        </G>
      );

    case "hourglass":
      return (
        <G>
          <Path
            d="M 74 78 L 154 78 L 114 125 Z"
            fill={`url(#${gradAccent})`}
          />
          <Path
            d="M 74 172 L 154 172 L 114 125 Z"
            fill={`url(#${gradDeep})`}
          />
          <Path
            d="M 24 132 L 44 108 L 64 132 L 44 156 Z"
            fill={`url(#${gradHighlight})`}
          />
          <Path
            d="M 44 108 L 64 132 L 44 156 Z"
            fill={palette.accent}
            fillOpacity={0.5}
          />
        </G>
      );

    case "starburst":
      return (
        <G>
          <Circle cx={118} cy={126} r={36} fill={`url(#${gradDeep})`} />
          <Path
            d="M 118 80 C 120 110 134 124 164 126 C 134 128 120 142 118 172 C 116 142 102 128 72 126 C 102 124 116 110 118 80 Z"
            fill={`url(#${gradHighlight})`}
          />
          <Circle cx={54} cy={146} r={12} fill={`url(#${gradAccent})`} />
        </G>
      );

    case "stack":
      return (
        <G>
          <Path
            d="M 84 122 A 40 40 0 0 1 164 122 Z"
            fill={`url(#${gradAccent})`}
          />
          <Path
            d="M 24 122 A 40 40 0 0 0 104 122 Z"
            fill={`url(#${gradDeep})`}
          />
          <Path
            d="M 84 172 A 40 40 0 0 1 164 172 Z"
            fill={`url(#${gradHighlight})`}
          />
          <Path
            d="M 12 172 A 36 36 0 0 1 84 172 Z"
            fill={`url(#${gradAccent})`}
          />
        </G>
      );

    case "target":
      return (
        <G>
          <Circle cx={114} cy={126} r={44} fill={`url(#${gradDeep})`} />
          <Path
            d="M 114 82 A 44 44 0 0 1 114 170 Z"
            fill={`url(#${gradAccent})`}
          />
          <Circle cx={114} cy={126} r={26} fill={`url(#${gradHighlight})`} />
          <Path
            d="M 114 100 A 26 26 0 0 0 114 152 Z"
            fill={palette.deep}
          />
          <Circle cx={114} cy={126} r={10} fill={palette.highlight} />
        </G>
      );

    case "pinwheel":
      return (
        <G>
          <Path
            d="M 68 78 A 46 46 0 0 1 114 124 L 68 124 Z"
            fill={`url(#${gradDeep})`}
          />
          <Path
            d="M 114 124 A 46 46 0 0 1 160 78 L 160 124 Z"
            fill={`url(#${gradAccent})`}
          />
          <Path
            d="M 114 124 A 46 46 0 0 0 160 170 L 160 124 Z"
            fill={`url(#${gradHighlight})`}
          />
          <Path
            d="M 114 124 A 46 46 0 0 1 68 170 L 68 124 Z"
            fill={palette.deep}
            fillOpacity={0.5}
          />
          <Circle cx={44} cy={144} r={9} fill={palette.highlight} />
        </G>
      );

    case "origami":
      return (
        <G>
          <Path
            d="M 44 172 L 164 62 L 164 172 Z"
            fill={`url(#${gradDeep})`}
          />
          <Path
            d="M 44 172 L 116 106 L 164 172 Z"
            fill={`url(#${gradAccent})`}
          />
          <Path
            d="M 116 106 L 164 62 L 164 172 Z"
            fill={`url(#${gradHighlight})`}
          />
          <Circle cx={38} cy={134} r={9} fill={palette.highlight} />
        </G>
      );
  }
}

function IconPatternShapes({
  patternId,
  palette,
  gradDeep,
  gradAccent,
  gradHighlight,
}: PatternLayerProps) {
  switch (patternId) {
    case "cross":
      return (
        <G>
          <Circle cx={24} cy={22} r={10} fill={`url(#${gradDeep})`} />
          <Rect
            x={11}
            y={7}
            width={6}
            height={22}
            rx={1}
            fill={`url(#${gradHighlight})`}
          />
          <Rect
            x={3}
            y={15}
            width={22}
            height={6}
            rx={1}
            fill={palette.accent}
          />
        </G>
      );

    case "portal":
      return (
        <G>
          <Path
            d="M 7 36 L 7 18 C 7 11.9 11.9 7 18 7 C 24.1 7 29 11.9 29 18 L 29 36 L 22 36 L 22 18 C 22 15.8 20.2 14 18 14 C 15.8 14 14 15.8 14 18 L 14 36 Z"
            fill={`url(#${gradHighlight})`}
          />
          <Circle cx={18} cy={28} r={4} fill={palette.deep} />
        </G>
      );

    case "prism":
      return (
        <G>
          <Path d="M 0 36 L 14 14 L 28 36 Z" fill={`url(#${gradDeep})`} />
          <Path
            d="M 12 36 L 24 10 L 36 36 Z"
            fill={`url(#${gradHighlight})`}
          />
          <Circle cx={11} cy={12} r={4} fill={palette.accent} />
        </G>
      );

    case "wave":
      return (
        <G>
          <Path
            d="M 0 18 A 18 18 0 0 1 18 0 L 18 18 Z"
            fill={`url(#${gradDeep})`}
          />
          <Path
            d="M 18 18 A 18 18 0 0 1 36 0 L 36 18 Z"
            fill={`url(#${gradAccent})`}
          />
          <Path
            d="M 18 36 A 18 18 0 0 1 36 18 L 36 36 Z"
            fill={`url(#${gradHighlight})`}
          />
        </G>
      );

    case "mosaic":
      return (
        <G>
          <Rect
            x={18}
            y={4}
            width={14}
            height={14}
            fill={`url(#${gradHighlight})`}
          />
          <Rect
            x={4}
            y={18}
            width={14}
            height={14}
            fill={`url(#${gradAccent})`}
          />
          <Rect
            x={18}
            y={18}
            width={14}
            height={14}
            fill={`url(#${gradDeep})`}
          />
          <Circle cx={11} cy={25} r={4} fill={palette.highlight} />
        </G>
      );

    case "hourglass":
      return (
        <G>
          <Path d="M 6 6 L 30 6 L 18 18 Z" fill={`url(#${gradHighlight})`} />
          <Path d="M 6 30 L 30 30 L 18 18 Z" fill={`url(#${gradDeep})`} />
        </G>
      );

    case "starburst":
      return (
        <G>
          <Circle cx={18} cy={18} r={12} fill={`url(#${gradDeep})`} />
          <Path
            d="M 18 4 C 19 14 22 17 32 18 C 22 19 19 22 18 32 C 17 22 14 19 4 18 C 14 17 17 14 18 4 Z"
            fill={`url(#${gradHighlight})`}
          />
        </G>
      );

    case "stack":
      return (
        <G>
          <Path
            d="M 4 18 A 14 14 0 0 1 32 18 Z"
            fill={`url(#${gradHighlight})`}
          />
          <Path
            d="M 4 18 A 14 14 0 0 0 32 18 Z"
            fill={`url(#${gradDeep})`}
          />
        </G>
      );

    case "target":
      return (
        <G>
          <Circle cx={18} cy={18} r={13} fill={`url(#${gradDeep})`} />
          <Path
            d="M 18 5 A 13 13 0 0 1 18 31 Z"
            fill={`url(#${gradAccent})`}
          />
          <Circle cx={18} cy={18} r={7} fill={`url(#${gradHighlight})`} />
        </G>
      );

    case "pinwheel":
      return (
        <G>
          <Path
            d="M 5 5 A 13 13 0 0 1 18 18 L 5 18 Z"
            fill={`url(#${gradDeep})`}
          />
          <Path
            d="M 18 18 A 13 13 0 0 1 31 5 L 31 18 Z"
            fill={`url(#${gradAccent})`}
          />
          <Path
            d="M 18 18 A 13 13 0 0 0 31 31 L 31 18 Z"
            fill={`url(#${gradHighlight})`}
          />
          <Path
            d="M 18 18 A 13 13 0 0 1 5 31 L 5 18 Z"
            fill={palette.deep}
            fillOpacity={0.5}
          />
        </G>
      );

    case "origami":
      return (
        <G>
          <Path d="M 4 32 L 32 4 L 32 32 Z" fill={`url(#${gradDeep})`} />
          <Path d="M 4 32 L 20 16 L 32 32 Z" fill={`url(#${gradAccent})`} />
          <Path
            d="M 20 16 L 32 4 L 32 32 Z"
            fill={`url(#${gradHighlight})`}
          />
        </G>
      );
  }
}

/**
 * Renders one of the 10 selectable geometric patterns (or the `"origami"` empty fallback)
 * using 135-degree shaded gradients derived from the active card palette.
 *
 * - `"banner"` uses the `164x172` bottom-right card framing coordinate space.
 * - `"icon"` uses the `36x36` centered swatch coordinate space.
 *
 * @param props - Pattern ID, resolved theme palette, dimensions, and layout variant.
 */
export function PatternArtwork({
  patternId,
  palette,
  width,
  height,
  variant = "banner",
  featherLeft = false,
}: PatternArtworkProps) {
  const uid = useId().replace(/:/g, "");
  const gradDeep = `gd-${uid}`;
  const gradAccent = `ga-${uid}`;
  const gradHighlight = `gh-${uid}`;
  const featherGrad = `fg-${uid}`;
  const featherMask = `fm-${uid}`;

  const viewBox = variant === "icon" ? "0 0 36 36" : "0 0 164 172";
  const preserveAspectRatio =
    variant === "icon" ? "xMidYMid meet" : "xMaxYMax meet";

  return (
    <Svg
      width={width}
      height={height}
      viewBox={viewBox}
      preserveAspectRatio={preserveAspectRatio}
    >
      <Defs>
        <LinearGradient
          id={gradDeep}
          gradientUnits="objectBoundingBox"
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <Stop offset="0%" stopColor={palette.deep} stopOpacity={0.72} />
          <Stop offset="100%" stopColor={palette.deep} stopOpacity={1} />
        </LinearGradient>
        <LinearGradient
          id={gradAccent}
          gradientUnits="objectBoundingBox"
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <Stop offset="0%" stopColor={palette.accent} stopOpacity={0.95} />
          <Stop
            offset="100%"
            stopColor={palette.background}
            stopOpacity={0.22}
          />
        </LinearGradient>
        <LinearGradient
          id={gradHighlight}
          gradientUnits="objectBoundingBox"
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <Stop offset="0%" stopColor={palette.highlight} stopOpacity={0.95} />
          <Stop offset="100%" stopColor={palette.accent} stopOpacity={0.62} />
        </LinearGradient>

        {featherLeft && variant === "banner" ? (
          <>
            <LinearGradient
              id={featherGrad}
              gradientUnits="userSpaceOnUse"
              x1={0}
              y1={0}
              x2={164}
              y2={0}
            >
              <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.08} />
              <Stop offset="22%" stopColor="#FFFFFF" stopOpacity={0.55} />
              <Stop offset="42%" stopColor="#FFFFFF" stopOpacity={1} />
              <Stop offset="100%" stopColor="#FFFFFF" stopOpacity={1} />
            </LinearGradient>
            <Mask id={featherMask}>
              <Rect
                x={0}
                y={0}
                width={164}
                height={172}
                fill={`url(#${featherGrad})`}
              />
            </Mask>
          </>
        ) : null}
      </Defs>

      {variant === "icon" ? (
        <IconPatternShapes
          patternId={patternId}
          palette={palette}
          gradDeep={gradDeep}
          gradAccent={gradAccent}
          gradHighlight={gradHighlight}
        />
      ) : (
        <G mask={featherLeft ? `url(#${featherMask})` : undefined}>
          <BannerPatternShapes
            patternId={patternId}
            palette={palette}
            gradDeep={gradDeep}
            gradAccent={gradAccent}
            gradHighlight={gradHighlight}
          />
        </G>
      )}
    </Svg>
  );
}
