import type { ReactNode } from "react";
import {
  Pressable,
  type GestureResponderEvent,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
  useColorScheme,
} from "react-native";
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { MOTION } from "@/shared/theme/motion";
import { COLORS, TACTILE_SHADOWS } from "@/shared/theme/tokens";

export type IconButtonVariant = "surface" | "dark";

export interface IconButtonProps
  extends Omit<PressableProps, "children" | "style"> {
  icon: ReactNode;
  variant?: IconButtonVariant;
  accessibilityLabel: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Square `38x38` tactile icon button (`r: 12`) for headers, toolbars, and modal controls.
 *
 * @param props - Icon element, variant, accessibility label, and pressable props.
 */
export function IconButton({
  icon,
  variant = "surface",
  disabled = false,
  accessibilityLabel,
  style,
  onPressIn,
  onPressOut,
  ...rest
}: IconButtonProps) {
  const isDark = useColorScheme() === "dark";
  const reducedMotion = useReducedMotion();
  const pressProgress = useSharedValue(0);

  const restBg =
    variant === "dark"
      ? COLORS.neutral[900]
      : isDark
        ? COLORS.neutral[900]
        : COLORS.surface.card;

  const pressedBg =
    variant === "dark"
      ? COLORS.neutral[800]
      : isDark
        ? COLORS.neutral[800]
        : COLORS.surface.muted;

  const boxShadow =
    variant === "dark"
      ? TACTILE_SHADOWS.buttonDark
      : TACTILE_SHADOWS.buttonSurface;

  const handlePressIn = (event: GestureResponderEvent) => {
    if (!disabled) {
      pressProgress.set(withTiming(1, MOTION.pressInTiming));
    }
    onPressIn?.(event);
  };

  const handlePressOut = (event: GestureResponderEvent) => {
    pressProgress.set(
      reducedMotion
        ? withTiming(0, MOTION.pressInTiming)
        : withSpring(0, MOTION.pressOutSpring),
    );
    onPressOut?.(event);
  };

  const animatedStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      pressProgress.value,
      [0, 1],
      [restBg, pressedBg],
    );

    if (reducedMotion) {
      return { backgroundColor };
    }

    return {
      backgroundColor,
      transform: [
        { scale: interpolate(pressProgress.value, [0, 1], [1, 0.92]) },
      ],
    };
  });

  return (
    <Pressable
      disabled={disabled}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: Boolean(disabled) }}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      {...rest}
    >
      <Animated.View
        style={[{ boxShadow }, animatedStyle, style]}
        className={[
          "h-[38px] w-[38px] items-center justify-center rounded-[8px]",
          disabled ? "opacity-50" : "",
        ].join(" ")}
      >
        {icon}
      </Animated.View>
    </Pressable>
  );
}
