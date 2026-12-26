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
  Easing,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { AppText } from "@/shared/components/AppText";
import { COLORS, TACTILE_SHADOWS } from "@/shared/theme/tokens";

export type ButtonVariant = "volt" | "dark" | "surface" | "danger";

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

const PRESS_IN_CONFIG = {
  duration: 90,
  easing: Easing.out(Easing.quad),
};

const RELEASE_SPRING_CONFIG = {
  damping: 18,
  stiffness: 320,
  mass: 0.7,
};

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
      pressProgress.value = withTiming(1, PRESS_IN_CONFIG);
    }
    onPressIn?.(event);
  };

  const handlePressOut = (event: GestureResponderEvent) => {
    pressProgress.value = reducedMotion
      ? withTiming(0, PRESS_IN_CONFIG)
      : withSpring(0, RELEASE_SPRING_CONFIG);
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
