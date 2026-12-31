import { ScanLine, Upload } from "lucide-react-native";
import { memo, useCallback, useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { AppText } from "@/shared/components/AppText";
import { Button } from "@/shared/components/Button";
import { CardBanner } from "@/shared/components/CardBanner";
import { getCardTheme } from "@/shared/theme/cardThemes";
import { MOTION } from "@/shared/theme/motion";
import { COLORS } from "@/shared/theme/tokens";
import {
  CARD_PATTERN_IDS,
  type CardPatternId,
  type CardThemeId,
} from "@/types/qr";

export interface ReceiveEmptyStateProps {
  onPressScan: () => void;
  onPressUpload: () => void;
  isUploading?: boolean;
}

interface EmptyFeatureTile {
  title: string;
  subtitle: string;
  themeId: CardThemeId;
  patternId: CardPatternId;
}

const TOP_TILES: readonly EmptyFeatureTile[] = [
  {
    title: "Banks",
    subtitle: "BPI, BDO & more",
    themeId: "cobalt",
    patternId: "starburst",
  },
  {
    title: "E-Wallets",
    subtitle: "GCash & Maya",
    themeId: "rose",
    patternId: "target",
  },
];

const BOTTOM_TILES: readonly EmptyFeatureTile[] = [
  {
    title: "Digital",
    subtitle: "GoTyme & MariBank",
    themeId: "tangerine",
    patternId: "portal",
  },
  {
    title: "Instant Pay",
    subtitle: "Preset amounts",
    themeId: "volt",
    patternId: "wave",
  },
];

function FeatureTileCard({
  tile,
  index,
}: {
  tile: EmptyFeatureTile;
  index: number;
}) {
  const reducedMotion = useReducedMotion();
  const palette = getCardTheme(tile.themeId);
  const [patternIndex, setPatternIndex] = useState(() =>
    Math.max(0, CARD_PATTERN_IDS.indexOf(tile.patternId)),
  );

  const enterProgress = useSharedValue(reducedMotion ? 1 : 0);
  const pressProgress = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) {
      enterProgress.set(1);
      return;
    }

    enterProgress.set(withDelay(index * 55, withSpring(1, MOTION.ringSpring)));
  }, [enterProgress, index, reducedMotion]);

  const handlePress = useCallback(() => {
    setPatternIndex((prev) => (prev + 1) % CARD_PATTERN_IDS.length);
  }, []);

  const handlePressIn = useCallback(() => {
    pressProgress.set(withTiming(1, MOTION.softPressInTiming));
  }, [pressProgress]);

  const handlePressOut = useCallback(() => {
    pressProgress.set(withTiming(0, MOTION.softPressOutTiming));
  }, [pressProgress]);

  const animatedStyle = useAnimatedStyle(() => {
    if (reducedMotion) {
      return { opacity: enterProgress.value };
    }

    const enterScale = interpolate(enterProgress.value, [0, 1], [0.95, 1]);
    const enterY = interpolate(enterProgress.value, [0, 1], [10, 0]);
    const pressScale = interpolate(pressProgress.value, [0, 1], [1, 0.96]);
    const pressY = interpolate(pressProgress.value, [0, 1], [0, 1.5]);

    return {
      opacity: enterProgress.value,
      transform: [
        { translateY: enterY + pressY },
        { scale: enterScale * pressScale },
      ],
    };
  });

  const activePatternId = CARD_PATTERN_IDS[patternIndex] ?? tile.patternId;

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityLabel={`${tile.title}, ${tile.subtitle}. Tap to preview another pattern`}
      className="flex-1"
    >
      <Animated.View style={animatedStyle}>
        <CardBanner
          themeId={tile.themeId}
          patternId={activePatternId}
          size="feature"
          style={{
            minHeight: 112,
            borderRadius: 20,
            justifyContent: "flex-start",
          }}
          className="px-3.5 py-3.5"
        >
          <View className="gap-0.5">
            <AppText
              variant="h4"
              numberOfLines={1}
              style={{ color: palette.text }}
            >
              {tile.title}
            </AppText>
            <AppText
              variant="monoSmall"
              numberOfLines={1}
              style={{ color: palette.subtext }}
            >
              {tile.subtitle}
            </AppText>
          </View>
        </CardBanner>
      </Animated.View>
    </Pressable>
  );
}

/**
 * Empty state for the My QRs tab with an intro banner, interactive feature tiles,
 * and Scan/Upload actions.
 */
export const ReceiveEmptyState = memo(function ReceiveEmptyState({
  onPressScan,
  onPressUpload,
  isUploading = false,
}: ReceiveEmptyStateProps) {
  return (
    <View className="gap-2.5">
      <View className="gap-1 rounded-[20px] bg-surface-card px-4 py-4 dark:bg-neutral-900">
        <AppText
          variant="h4"
          className="text-text-primary dark:text-text-inverse"
        >
          No personal QRs saved yet
        </AppText>
        <AppText
          variant="bodySmall"
          className="text-text-secondary dark:text-neutral-400"
        >
          Scan or upload a QR to get paid faster.
        </AppText>
      </View>

      <View className="gap-2.5">
        <View className="flex-row gap-2.5">
          {TOP_TILES.map((tile, index) => (
            <FeatureTileCard key={tile.title} tile={tile} index={index} />
          ))}
        </View>
        <View className="flex-row gap-2.5">
          {BOTTOM_TILES.map((tile, index) => (
            <FeatureTileCard
              key={tile.title}
              tile={tile}
              index={index + TOP_TILES.length}
            />
          ))}
        </View>
      </View>

      <View className="flex-row items-center gap-2.5 pt-0.5">
        <View className="flex-1">
          <Button
            label="Scan Personal QR"
            variant="dark"
            fullWidth
            leftIcon={
              <ScanLine
                size={18}
                color={COLORS.text.inverse}
                strokeWidth={2.1}
              />
            }
            onPress={onPressScan}
          />
        </View>

        <Button
          label="Upload"
          variant="white"
          fullWidth={false}
          loading={isUploading}
          leftIcon={
            <Upload size={16} color={COLORS.text.primary} strokeWidth={2.1} />
          }
          onPress={onPressUpload}
        />
      </View>
    </View>
  );
});
