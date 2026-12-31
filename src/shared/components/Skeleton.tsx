import { useEffect } from "react";
import type { DimensionValue, StyleProp, ViewStyle } from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

export interface SkeletonProps {
  width?: DimensionValue;
  height: number;
  radius?: number;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

const PULSE_TIMING = {
  duration: 750,
  easing: Easing.inOut(Easing.ease),
};

/**
 * Animated loading placeholder block with a gentle pulse that respects reduced motion.
 */
export function Skeleton({
  width = "100%",
  height,
  radius = 12,
  className = "",
  style,
}: SkeletonProps) {
  const reducedMotion = useReducedMotion();
  const opacity = useSharedValue(reducedMotion ? 0.65 : 0.45);

  useEffect(() => {
    if (reducedMotion) {
      cancelAnimation(opacity);
      opacity.set(0.65);
      return;
    }

    opacity.set(
      withRepeat(
        withSequence(
          withTiming(0.95, PULSE_TIMING),
          withTiming(0.45, PULSE_TIMING),
        ),
        -1,
        false,
      ),
    );

    return () => {
      cancelAnimation(opacity);
    };
  }, [opacity, reducedMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        { width, height, borderRadius: radius },
        animatedStyle,
        style,
      ]}
      className={["bg-surface-muted dark:bg-neutral-800", className].join(" ")}
    />
  );
}
