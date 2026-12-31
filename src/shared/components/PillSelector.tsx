import { useEffect } from "react";
import { Pressable, View, useColorScheme } from "react-native";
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
import { COLORS } from "@/shared/theme/tokens";

export interface PillSelectorProps<T extends string> {
  label?: string;
  options: readonly T[];
  selected: T;
  onSelect: (value: T) => void;
  getLabel?: (value: T) => string;
  className?: string;
}

interface PillOptionProps {
  label: string;
  isSelected: boolean;
  isDark: boolean;
  onPress: () => void;
}

function PillOption({ label, isSelected, isDark, onPress }: PillOptionProps) {
  const reducedMotion = useReducedMotion();
  const selectionProgress = useSharedValue(isSelected ? 1 : 0);
  const pressProgress = useSharedValue(0);

  useEffect(() => {
    selectionProgress.set(
      reducedMotion
        ? isSelected
          ? 1
          : 0
        : withTiming(isSelected ? 1 : 0, MOTION.snappySelectTiming),
    );
  }, [isSelected, reducedMotion, selectionProgress]);

  const inactiveBg = isDark ? COLORS.neutral[800] : COLORS.surface.subtle;
  const activeBg = isDark ? COLORS.primary[500] : COLORS.surface.ink;

  const pillAnimatedStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      selectionProgress.value,
      [0, 1],
      [inactiveBg, activeBg],
    );

    if (reducedMotion) {
      return { backgroundColor };
    }

    return {
      backgroundColor,
      transform: [
        { scale: interpolate(pressProgress.value, [0, 1], [1, 0.95]) },
      ],
    };
  });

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

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      accessibilityLabel={label}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View
        style={pillAnimatedStyle}
        className="rounded-full px-4 py-2"
      >
        <AppText
          variant="labelMedium"
          className={
            isSelected
              ? "text-text-inverse dark:text-text-on-volt"
              : "text-text-secondary dark:text-neutral-300"
          }
        >
          {label}
        </AppText>
      </Animated.View>
    </Pressable>
  );
}

export function PillSelector<T extends string>({
  label,
  options,
  selected,
  onSelect,
  getLabel,
  className,
}: PillSelectorProps<T>) {
  const isDark = useColorScheme() === "dark";

  return (
    <View
      className={[
        "gap-3 rounded-[12px] bg-surface-card px-4 py-3.5 dark:bg-neutral-900",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {label ? (
        <AppText
          variant="monoOverline"
          className="text-text-tertiary dark:text-neutral-500"
        >
          {label}
        </AppText>
      ) : null}

      <View className="flex-row flex-wrap gap-2">
        {options.map((option) => (
          <PillOption
            key={option}
            label={getLabel ? getLabel(option) : option}
            isSelected={option === selected}
            isDark={isDark}
            onPress={() => onSelect(option)}
          />
        ))}
      </View>
    </View>
  );
}
