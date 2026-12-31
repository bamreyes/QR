import { MoreHorizontal, Star } from "lucide-react-native";
import { memo } from "react";
import { Pressable, View } from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { AppText } from "@/shared/components/AppText";
import { CardBanner } from "@/shared/components/CardBanner";
import { getCardTheme } from "@/shared/theme/cardThemes";
import { MOTION } from "@/shared/theme/motion";
import { COLORS } from "@/shared/theme/tokens";
import type { ResolvedCardPatternId, ResolvedCardThemeId } from "@/types/qr";

export interface VaultRecipientTileProps {
  displayName: string;
  category: string;
  isPinned?: boolean;
  themeId: ResolvedCardThemeId;
  patternId: ResolvedCardPatternId;
  onPress?: () => void;
  onLongPress?: () => void;
  onPressOptions?: () => void;
}

export const VaultRecipientTile = memo(function VaultRecipientTile({
  displayName,
  category,
  isPinned = false,
  themeId,
  patternId,
  onPress,
  onLongPress,
  onPressOptions,
}: VaultRecipientTileProps) {
  const theme = getCardTheme(themeId);
  const reducedMotion = useReducedMotion();
  const pressProgress = useSharedValue(0);

  const handlePressIn = () => {
    pressProgress.set(withTiming(1, MOTION.pressInTiming));
  };

  const handlePressOut = () => {
    pressProgress.set(
      reducedMotion
        ? withTiming(0, MOTION.pressInTiming)
        : withSpring(0, MOTION.pressOutSpring),
    );
  };

  const tileAnimatedStyle = useAnimatedStyle(() => {
    if (reducedMotion) {
      return {};
    }

    return {
      transform: [
        { scale: interpolate(pressProgress.value, [0, 1], [1, 0.97]) },
      ],
    };
  });

  const pressScrimStyle = useAnimatedStyle(() => ({
    opacity: interpolate(pressProgress.value, [0, 1], [0, 0.08]),
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${displayName}`}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={{ flex: 1, minWidth: 0 }}
    >
      <Animated.View style={[{ width: "100%" }, tileAnimatedStyle]}>
        <CardBanner
          themeId={themeId}
          patternId={patternId}
          size="tile"
          style={{ width: "100%", aspectRatio: 1, minHeight: 0 }}
          className="justify-start px-4 pt-3.5"
        >
          <Animated.View
            pointerEvents="none"
            style={[
              {
                position: "absolute",
                inset: 0,
                backgroundColor: COLORS.surface.ink,
              },
              pressScrimStyle,
            ]}
          />
          <View className="gap-0.5">
            <View className="flex-row items-center justify-between gap-1.5">
              <AppText
                variant="labelLarge"
                numberOfLines={1}
                className="flex-1"
                style={{ color: theme.text }}
              >
                {displayName}
              </AppText>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Options for ${displayName}`}
                hitSlop={8}
                onPress={onPressOptions}
                className="active:opacity-60"
              >
                <MoreHorizontal
                  size={18}
                  color={theme.text}
                  strokeWidth={2.2}
                />
              </Pressable>
            </View>

            <View className="flex-row items-center gap-1">
              {isPinned ? (
                <Star
                  size={12}
                  color={COLORS.primary[500]}
                  fill={COLORS.primary[500]}
                  strokeWidth={2}
                />
              ) : null}
              <AppText
                variant="monoSmall"
                numberOfLines={1}
                style={{ color: theme.subtext }}
              >
                {category}
              </AppText>
            </View>
          </View>
        </CardBanner>
      </Animated.View>
    </Pressable>
  );
});
