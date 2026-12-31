import { useCallback, useEffect, useId, useState, type ReactNode } from "react";
import {
  Pressable,
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
  useColorScheme,
} from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { Defs, LinearGradient, Rect, Stop, Svg } from "react-native-svg";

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
        borderClass: "",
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
        restBg: COLORS.status.danger,
        pressedBg: "#C62828",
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
  const gradientId = useId();
  const pressProgress = useSharedValue(0);
  const shimmerProgress = useSharedValue(0);
  const [buttonWidth, setButtonWidth] = useState(160);
  const tokens = getVariantPalette(variant, isDark);
  const isDisabled = disabled || loading;

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const nextWidth = Math.ceil(event.nativeEvent.layout.width);
    if (nextWidth > 0) {
      setButtonWidth((prev) => (prev === nextWidth ? prev : nextWidth));
    }
  }, []);

  useEffect(() => {
    if (!loading || reducedMotion) {
      cancelAnimation(shimmerProgress);
      shimmerProgress.set(0);
      return;
    }

    shimmerProgress.set(0);
    shimmerProgress.set(
      withRepeat(
        withTiming(1, {
          duration: 1100,
          easing: Easing.inOut(Easing.ease),
        }),
        -1,
        false,
      ),
    );

    return () => {
      cancelAnimation(shimmerProgress);
    };
  }, [loading, reducedMotion, shimmerProgress]);

  const shimmerColor =
    variant === "white"
      ? "#D8D6CE"
      : variant === "surface"
        ? isDark
          ? "#FFFFFF"
          : "#D8D6CE"
        : "#FFFFFF";
  const shimmerPeakOpacity =
    variant === "white" || (variant === "surface" && !isDark)
      ? 0.55
      : variant === "volt"
        ? 0.65
        : 0.26;

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: interpolate(
          shimmerProgress.value,
          [0, 1],
          [-buttonWidth, buttonWidth],
        ),
      },
    ],
  }));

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
        onLayout={handleLayout}
        style={[{ boxShadow: tokens.boxShadow }, animatedStyle, style]}
        className={[
          "relative h-[52px] flex-row items-center justify-center gap-2 overflow-hidden rounded-[10px] px-5",
          fullWidth ? "w-full" : "",
          tokens.borderClass,
          disabled && !loading ? "opacity-50" : "",
          className,
        ].join(" ")}
      >
        <View
          className={[
            "flex-row items-center justify-center gap-2",
            loading ? "opacity-60" : "",
          ].join(" ")}
        >
          {leftIcon}
          <AppText variant="labelLarge" className={tokens.textClass}>
            {label}
          </AppText>
          {rightIcon}
        </View>

        {loading && !reducedMotion ? (
          <Animated.View
            pointerEvents="none"
            style={[
              {
                position: "absolute",
                top: 0,
                bottom: 0,
                left: 0,
                width: buttonWidth,
              },
              shimmerStyle,
            ]}
          >
            <Svg width="100%" height="100%">
              <Defs>
                <LinearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
                  <Stop offset="0" stopColor={shimmerColor} stopOpacity="0" />
                  <Stop
                    offset="0.5"
                    stopColor={shimmerColor}
                    stopOpacity={String(shimmerPeakOpacity)}
                  />
                  <Stop offset="1" stopColor={shimmerColor} stopOpacity="0" />
                </LinearGradient>
              </Defs>
              <Rect
                x="0"
                y="0"
                width="100%"
                height="100%"
                fill={`url(#${gradientId})`}
              />
            </Svg>
          </Animated.View>
        ) : null}
      </Animated.View>
    </Pressable>
  );
}
