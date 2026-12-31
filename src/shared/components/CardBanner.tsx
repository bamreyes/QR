import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { PatternArtwork } from "@/shared/components/PatternArtwork";
import { getCardTheme } from "@/shared/theme/cardThemes";
import { MOTION } from "@/shared/theme/motion";
import { TACTILE_SHADOWS } from "@/shared/theme/tokens";
import type { ResolvedCardPatternId, ResolvedCardThemeId } from "@/types/qr";

export type CardBannerSize = "banner" | "feature" | "tile";

export interface CardBannerProps {
  themeId: ResolvedCardThemeId;
  patternId: ResolvedCardPatternId;
  size?: CardBannerSize;
  children?: ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

interface CardPreset {
  baseWidth: number;
  minHeight: number;
  radius: number;
  artWidth: number;
  artHeight: number;
  artRight: number;
  artBottom: number;
  maxWidthRatio: number;
}

const SIZE_CONFIG: Record<CardBannerSize, CardPreset> = {
  banner: {
    baseWidth: 339,
    minHeight: 78,
    radius: 12,
    artWidth: 146,
    artHeight: 153,
    artRight: -12,
    artBottom: -13,
    maxWidthRatio: 0.44,
  },
  feature: {
    baseWidth: 339,
    minHeight: 148,
    radius: 14,
    artWidth: 164,
    artHeight: 172,
    artRight: -6,
    artBottom: 0,
    maxWidthRatio: 0.5,
  },
  tile: {
    baseWidth: 164,
    minHeight: 172,
    radius: 14,
    artWidth: 164,
    artHeight: 172,
    artRight: 0,
    artBottom: 0,
    maxWidthRatio: 1,
  },
};

function computeArtFrame(
  size: CardBannerSize,
  cardWidth: number,
  cardHeight: number,
) {
  const preset = SIZE_CONFIG[size];

  const scale =
    size === "tile"
      ? Math.min(
          cardWidth / preset.artWidth,
          (cardHeight / preset.artHeight) * 1.15,
        )
      : Math.min(
          cardHeight / preset.minHeight,
          (cardWidth * preset.maxWidthRatio) / preset.artWidth,
        );

  const safeScale = Number.isFinite(scale) && scale > 0 ? scale : 1;

  return {
    width: Math.round(preset.artWidth * safeScale),
    height: Math.round(preset.artHeight * safeScale),
    right: Math.round(preset.artRight * safeScale),
    bottom: Math.round(preset.artBottom * safeScale),
  };
}

/**
 * Tinted tactile card surface with responsive right-aligned geometric pattern framing
 * and smooth UI-thread color and pattern transitions when customized.
 *
 * @param props - Theme ID, pattern ID, size preset (`banner` | `feature` | `tile`), and optional foreground children.
 */
export function CardBanner({
  themeId,
  patternId,
  size = "banner",
  children,
  className = "",
  style,
}: CardBannerProps) {
  const palette = getCardTheme(themeId);
  const config = SIZE_CONFIG[size];
  const reducedMotion = useReducedMotion();
  const showLeftFeather = size !== "tile";

  const [layout, setLayout] = useState<{ width: number; height: number }>({
    width: config.baseWidth,
    height: config.minHeight,
  });

  const prevBgRef = useRef(palette.background);
  const fromBg = useSharedValue(palette.background);
  const toBg = useSharedValue(palette.background);
  const bgProgress = useSharedValue(1);

  const prevPatternRef = useRef(patternId);
  const artProgress = useSharedValue(1);

  useEffect(() => {
    if (prevBgRef.current === palette.background) return;
    fromBg.set(prevBgRef.current);
    toBg.set(palette.background);
    prevBgRef.current = palette.background;

    if (reducedMotion) {
      bgProgress.set(1);
      return;
    }

    bgProgress.set(0);
    bgProgress.set(withTiming(1, MOTION.surfaceTransition));
  }, [bgProgress, fromBg, palette.background, reducedMotion, toBg]);

  useEffect(() => {
    if (prevPatternRef.current === patternId) return;
    prevPatternRef.current = patternId;

    if (reducedMotion) {
      artProgress.set(1);
      return;
    }

    artProgress.set(0);
    artProgress.set(withTiming(1, MOTION.artworkSettleTiming));
  }, [artProgress, patternId, reducedMotion]);

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      bgProgress.value,
      [0, 1],
      [fromBg.value, toBg.value],
    ),
  }));

  const artAnimatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(artProgress.value, [0, 1], [0.55, 1]),
    transform: [
      { translateX: interpolate(artProgress.value, [0, 1], [5, 0]) },
      { scale: interpolate(artProgress.value, [0, 1], [0.985, 1]) },
    ],
  }));

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    if (width <= 0 || height <= 0) return;

    setLayout((prev) =>
      Math.abs(prev.width - width) < 1 && Math.abs(prev.height - height) < 1
        ? prev
        : { width, height },
    );
  }, []);

  const artFrame = computeArtFrame(size, layout.width, layout.height);
  const flattenedStyle = StyleSheet.flatten(style);
  const resolvedRadius =
    typeof flattenedStyle?.borderRadius === "number"
      ? flattenedStyle.borderRadius
      : config.radius;

  return (
    <Animated.View
      onLayout={handleLayout}
      style={[
        {
          minHeight: config.minHeight,
          borderRadius: resolvedRadius,
        },
        cardAnimatedStyle,
        style,
      ]}
      className={[
        "relative w-full justify-center overflow-hidden px-5 py-3",
        className,
      ].join(" ")}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          {
            right: artFrame.right,
            bottom: artFrame.bottom,
            width: artFrame.width,
            height: artFrame.height,
          },
          artAnimatedStyle,
        ]}
        className="absolute overflow-hidden"
      >
        <PatternArtwork
          patternId={patternId}
          palette={palette}
          width={artFrame.width}
          height={artFrame.height}
          variant="banner"
          featherLeft={showLeftFeather}
        />
      </Animated.View>

      {/* Tactile bevel overlay above artwork so shadows integrate shapes into the card surface */}
      <View
        pointerEvents="none"
        style={{
          borderRadius: resolvedRadius,
          boxShadow:
            size === "tile"
              ? TACTILE_SHADOWS.tileMatte3d
              : TACTILE_SHADOWS.cardMatte3d,
        }}
        className="absolute inset-0"
      />

      {children}
    </Animated.View>
  );
}
