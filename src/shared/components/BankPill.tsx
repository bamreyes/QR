import { memo, useCallback, useEffect } from "react";
import { Pressable, useColorScheme } from "react-native";
import Animated, {
  Easing,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { getBankMetadata } from "@/lib/banks/bankRegistry";
import { MOTION } from "@/shared/theme/motion";
import { COLORS } from "@/shared/theme/tokens";
import { TEXT_STYLES } from "@/shared/theme/typography";
import type { BankCode } from "@/types/bank";

export type BankPillTone = "subtle" | "card";

export interface BankPillProps {
  bankCode: BankCode;
  label?: string;
  selected?: boolean;
  tone?: BankPillTone;
  onPress?: () => void;
}

const DOT_SPRING = {
  damping: 14,
  stiffness: 320,
  mass: 0.6,
};

/**
 * Rounded bank/e-wallet badge or selectable filter pill with a semantic bank color dot
 * and smooth UI-thread color, press, and selection micro-interactions.
 *
 * @param props - Bank code, optional label override, selected state, surface tone, and press handler.
 */
export const BankPill = memo(function BankPill({
  bankCode,
  label,
  selected = false,
  tone = "subtle",
  onPress,
}: BankPillProps) {
  const isDark = useColorScheme() === "dark";
  const reducedMotion = useReducedMotion();
  const bank = getBankMetadata(bankCode);
  const displayLabel = label ?? bank.displayName;

  const selectProgress = useSharedValue(selected ? 1 : 0);
  const pressProgress = useSharedValue(0);
  const dotScale = useSharedValue(selected ? 1.08 : 1);

  useEffect(() => {
    if (reducedMotion) {
      selectProgress.set(selected ? 1 : 0);
      dotScale.set(selected ? 1.08 : 1);
      return;
    }

    selectProgress.set(withTiming(selected ? 1 : 0, MOTION.selectionTiming));
    dotScale.set(
      selected
        ? withSequence(
            withTiming(1.3, { duration: 90, easing: Easing.out(Easing.quad) }),
            withSpring(1.08, DOT_SPRING),
          )
        : withTiming(1, MOTION.selectionTiming),
    );
  }, [dotScale, reducedMotion, selectProgress, selected]);

  const unselectedBg = isDark
    ? tone === "card"
      ? COLORS.neutral[900]
      : COLORS.neutral[800]
    : tone === "card"
      ? COLORS.surface.card
      : COLORS.surface.subtle;

  const selectedBg = isDark ? COLORS.primary[500] : COLORS.surface.ink;

  const unselectedText = isDark ? COLORS.neutral[300] : COLORS.text.secondary;
  const selectedText = isDark ? COLORS.text.onVolt : COLORS.text.inverse;

  const unselectedDot = bank.brandColor;
  const selectedDot = isDark ? COLORS.text.onVolt : bank.brandColor;

  const handlePressIn = useCallback(() => {
    if (reducedMotion) return;
    pressProgress.set(withTiming(1, MOTION.pressInTiming));
  }, [pressProgress, reducedMotion]);

  const handlePressOut = useCallback(() => {
    if (reducedMotion) return;
    pressProgress.set(withSpring(0, MOTION.pressOutSpring));
  }, [pressProgress, reducedMotion]);

  const containerAnimatedStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      selectProgress.value,
      [0, 1],
      [unselectedBg, selectedBg],
    );

    if (reducedMotion) {
      return { backgroundColor };
    }

    return {
      backgroundColor,
      transform: [
        { scale: interpolate(pressProgress.value, [0, 1], [1, 0.94]) },
      ],
    };
  });

  const dotAnimatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      selectProgress.value,
      [0, 1],
      [unselectedDot, selectedDot],
    ),
    transform: [{ scale: dotScale.value }],
  }));

  const textAnimatedStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      selectProgress.value,
      [0, 1],
      [unselectedText, selectedText],
    ),
  }));

  const content = (
    <Animated.View
      style={containerAnimatedStyle}
      className="h-9 flex-row items-center justify-center gap-2 self-start rounded-full px-3.5"
    >
      <Animated.View
        style={dotAnimatedStyle}
        className="h-2 w-2 rounded-full"
      />
      <Animated.Text
        maxFontSizeMultiplier={1.35}
        style={[
          selected ? TEXT_STYLES.bodyMediumEmphasis : TEXT_STYLES.bodyMedium,
          textAnimatedStyle,
        ]}
      >
        {displayLabel}
      </Animated.Text>
    </Animated.View>
  );

  if (!onPress) {
    return content;
  }

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityLabel={displayLabel}
      accessibilityState={{ selected }}
      className="self-start"
    >
      {content}
    </Pressable>
  );
});
