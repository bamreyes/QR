import { useEffect } from "react";
import { Pressable, useColorScheme } from "react-native";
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
import { COLORS } from "@/shared/theme/tokens";

export interface ToggleSwitchProps {
  value: boolean;
  onValueChange: (next: boolean) => void;
  accessibilityLabel: string;
  disabled?: boolean;
}

const TRACK_WIDTH = 42;
const TRACK_HEIGHT = 24;
const THUMB_SIZE = 18;
const TRACK_PADDING = 3;
const TRAVEL_X = TRACK_WIDTH - THUMB_SIZE - TRACK_PADDING * 2;

const THUMB_SPRING = {
  damping: 18,
  stiffness: 320,
  mass: 0.65,
};

/**
 * Tactile 42×24 Bauhaus toggle switch with Ink track and Volt thumb when active.
 *
 * @param props - Boolean value, change handler, accessibility label, and optional disabled state.
 */
export function ToggleSwitch({
  value,
  onValueChange,
  accessibilityLabel,
  disabled = false,
}: ToggleSwitchProps) {
  const isDark = useColorScheme() === "dark";
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(value ? 1 : 0);

  const offTrackColor = isDark ? COLORS.neutral[700] : COLORS.surface.border;
  const onTrackColor = isDark ? COLORS.neutral[800] : COLORS.surface.ink;

  useEffect(() => {
    if (reducedMotion) {
      progress.set(withTiming(value ? 1 : 0, MOTION.pressInTiming));
      return;
    }
    progress.set(withSpring(value ? 1 : 0, THUMB_SPRING));
  }, [progress, reducedMotion, value]);

  const trackAnimatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [offTrackColor, onTrackColor],
    ),
  }));

  const thumbAnimatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [COLORS.base.white, COLORS.primary[500]],
    ),
    transform: [
      { translateX: interpolate(progress.value, [0, 1], [0, TRAVEL_X]) },
    ],
  }));

  return (
    <Pressable
      disabled={disabled}
      hitSlop={8}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      onPress={() => onValueChange(!value)}
      className={disabled ? "opacity-50" : ""}
    >
      <Animated.View
        style={[
          {
            width: TRACK_WIDTH,
            height: TRACK_HEIGHT,
            borderRadius: TRACK_HEIGHT / 2,
            padding: TRACK_PADDING,
            justifyContent: "center",
          },
          trackAnimatedStyle,
        ]}
      >
        <Animated.View
          style={[
            {
              width: THUMB_SIZE,
              height: THUMB_SIZE,
              borderRadius: THUMB_SIZE / 2,
            },
            thumbAnimatedStyle,
          ]}
        />
      </Animated.View>
    </Pressable>
  );
}
