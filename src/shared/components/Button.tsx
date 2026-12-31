import type { ReactNode } from "react";
import {
  ActivityIndicator,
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

import { AppText } from "@/shared/components/AppText";
import { MOTION } from "@/shared/theme/motion";
import { COLORS, TACTILE_SHADOWS } from "@/shared/theme/tokens";

export type ButtonVariant = "volt" | "dark" | "surface" | "white" | "danger";

export interface ButtonProps extends Omit<PressableProps, "children" | "style"> {
  label: string;
  variant?: ButtonVariant;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
  loading?: boolean;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

interface VariantPalette {
  restBg: string;
  pressedBg: string;
  borderClass: string;
  textClass: string;
  indicatorColor: string;
  boxShadow: string;
}

function getVariantPalette(
  variant: ButtonVariant,
  isDark: boolean,
): VariantPalette {
  switch (variant) {
    case "volt":
      return {
        restBg: COLORS.primary[500],
        pressedBg: COLORS.primary[600],
        borderClass: "",
        textClass: "text-text-on-volt",
        indicatorColor: COLORS.text.onVolt,
        boxShadow: TACTILE_SHADOWS.buttonVolt,
      };
    case "dark":
      return {
        restBg: isDark ? COLORS.neutral[800] : COLORS.surface.ink,
        pressedBg: isDark ? COLORS.neutral[700] : COLORS.neutral[800],
        borderClass: "",
        textClass: "text-text-inverse",
        indicatorColor: COLORS.text.inverse,
        boxShadow: TACTILE_SHADOWS.buttonDark,
      };
    case "surface":
      return {
        restBg: isDark ? COLORS.neutral[900] : COLORS.surface.subtle,
        pressedBg: isDark ? COLORS.neutral[800] : COLORS.surface.muted,
        borderClass: "border border-surface-border dark:border-neutral-800",
        textClass: "text-text-primary dark:text-text-inverse",
        indicatorColor: isDark ? COLORS.text.inverse : COLORS.text.primary,
        boxShadow: TACTILE_SHADOWS.buttonSurface,
      };
    case "white":
      return {
        restBg: COLORS.base.white,
        pressedBg: COLORS.surface.muted,
        borderClass: "",
        textClass: "text-text-primary",
        indicatorColor: COLORS.text.primary,
        boxShadow: TACTILE_SHADOWS.buttonSurface,
      };
    case "danger":
      return {
        restBg: COLORS.cardAccent.coralAlert,
        pressedBg: "#E04828",
        borderClass: "",
        textClass: "text-text-inverse",
        indicatorColor: COLORS.text.inverse,
        boxShadow: TACTILE_SHADOWS.buttonDanger,
      };
  }
}

/**
 * Tactile action button with smooth spring press motion, color feedback, optional icons, and loading state.
 *
 * @param props - Button label, variant, icons, press handler, and pressable props.
 */
export function Button({
  label,
  variant = "volt",
  leftIcon,
  rightIcon,
  fullWidth = true,
  disabled = false,
  loading = false,
  className = "",
  style,
  accessibilityLabel,
  onPressIn,
  onPressOut,
  ...rest
}: ButtonProps) {
  const isDark = useColorScheme() === "dark";
  const reducedMotion = useReducedMotion();
  const pressProgress = useSharedValue(0);
  const tokens = getVariantPalette(variant, isDark);
  const isDisabled = disabled || loading;

  const handlePressIn = (event: GestureResponderEvent) => {
    if (!isDisabled) {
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
      [tokens.restBg, tokens.pressedBg],
    );

    if (reducedMotion) {
      return { backgroundColor };
    }

    return {
      backgroundColor,
      transform: [
        { scale: interpolate(pressProgress.value, [0, 1], [1, 0.97]) },
        { translateY: interpolate(pressProgress.value, [0, 1], [0, 1]) },
      ],
    };
  });

  return (
    <Pressable
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      className={fullWidth ? "w-full" : "self-start"}
      {...rest}
    >
      <Animated.View
        style={[{ boxShadow: tokens.boxShadow }, animatedStyle, style]}
        className={[
          "h-[52px] flex-row items-center justify-center gap-2 rounded-2xl px-5",
          fullWidth ? "w-full" : "",
          tokens.borderClass,
          isDisabled ? "opacity-50" : "",
          className,
        ].join(" ")}
      >
        {loading ? (
          <ActivityIndicator size="small" color={tokens.indicatorColor} />
        ) : (
          <>
            {leftIcon}
            <AppText variant="labelLarge" className={tokens.textClass}>
              {label}
            </AppText>
            {rightIcon}
          </>
        )}
      </Animated.View>
    </Pressable>
  );
}
