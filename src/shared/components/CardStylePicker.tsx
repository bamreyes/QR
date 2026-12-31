import { memo, useCallback, useEffect, useRef, useState } from "react";
import { Pressable, View, type LayoutChangeEvent } from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { AppText } from "@/shared/components/AppText";
import { PatternIcon } from "@/shared/components/PatternIcon";
import { getCardPattern, getCardTheme } from "@/shared/theme/cardThemes";
import { MOTION } from "@/shared/theme/motion";
import { TACTILE_SHADOWS } from "@/shared/theme/tokens";
import {
  CARD_PATTERN_IDS,
  CARD_THEME_IDS,
  type CardPatternId,
  type CardThemeId,
} from "@/types/qr";

export interface CardStylePickerProps {
  selectedThemeId: CardThemeId;
  selectedPatternId: CardPatternId;
  onSelectTheme: (themeId: CardThemeId) => void;
  onSelectPattern: (patternId: CardPatternId) => void;
  className?: string;
}

const COLUMNS = 5;
const MAX_CELL_SIZE = 48;
const MIN_CELL_SIZE = 36;
const MIN_COL_GAP = 4;
const ROW_GAP = 8;
const RING_INSET = 4;

const RING_RESTING_SCALE = 0.94;
const PRESS_IN_SCALE = 0.96;

/**
 * Computes responsive cell dimensions based on available container width.
 */
function computeCellSize(gridWidth: number): number {
  if (gridWidth <= 0) return MAX_CELL_SIZE;
  const availablePerCell = Math.floor(
    (gridWidth - MIN_COL_GAP * (COLUMNS - 1)) / COLUMNS,
  );
  return Math.max(MIN_CELL_SIZE, Math.min(MAX_CELL_SIZE, availablePerCell));
}

/**
 * Calm header label fade that avoids vertical jitter or blank flashes during rapid taps.
 */
function AnimatedHeaderValue({ label }: { label: string }) {
  const reducedMotion = useReducedMotion();
  const prevLabelRef = useRef(label);
  const progress = useSharedValue(1);

  useEffect(() => {
    if (prevLabelRef.current === label) return;
    prevLabelRef.current = label;

    if (reducedMotion) {
      progress.set(1);
      return;
    }

    progress.set(0);
    progress.set(withTiming(1, MOTION.selectionTiming));
  }, [label, progress, reducedMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 1], [0.55, 1]),
  }));

  return (
    <Animated.View style={animatedStyle}>
      <AppText
        variant="monoOverline"
        className="text-text-primary dark:text-text-inverse"
      >
        {label}
      </AppText>
    </Animated.View>
  );
}

/**
 * Unified per-cell selection ring that softly dissolves in and out in place,
 * keeping every transition calm and consistent regardless of grid distance.
 */
function SelectionRing({
  selected,
  borderRadius,
}: {
  selected: boolean;
  borderRadius: number;
}) {
  const reducedMotion = useReducedMotion();
  const prevSelectedRef = useRef(selected);
  const progress = useSharedValue(selected ? 1 : 0);

  useEffect(() => {
    if (prevSelectedRef.current === selected) return;
    prevSelectedRef.current = selected;

    if (reducedMotion) {
      progress.set(selected ? 1 : 0);
      return;
    }

    progress.set(
      withTiming(
        selected ? 1 : 0,
        selected ? MOTION.ringInTiming : MOTION.ringOutTiming,
      ),
    );
  }, [progress, reducedMotion, selected]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [
      {
        scale: interpolate(
          progress.value,
          [0, 1],
          [RING_RESTING_SCALE, 1],
        ),
      },
    ],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          borderRadius,
        },
        animatedStyle,
      ]}
      className="border-2 border-ink dark:border-white"
    />
  );
}

/**
 * Individual color swatch tile with soft tactile press feedback and an in-place selection ring.
 */
const ColorSwatch = memo(function ColorSwatch({
  themeId,
  cellSize,
  tileSize,
  tileRadius,
  ringRadius,
  selected,
  onSelect,
}: {
  themeId: CardThemeId;
  cellSize: number;
  tileSize: number;
  tileRadius: number;
  ringRadius: number;
  selected: boolean;
  onSelect: (themeId: CardThemeId) => void;
}) {
  const palette = getCardTheme(themeId);
  const reducedMotion = useReducedMotion();
  const pressScale = useSharedValue(1);

  const handlePress = useCallback(() => {
    onSelect(themeId);
  }, [onSelect, themeId]);

  const handlePressIn = useCallback(() => {
    if (reducedMotion) return;
    pressScale.set(withTiming(PRESS_IN_SCALE, MOTION.softPressInTiming));
  }, [pressScale, reducedMotion]);

  const handlePressOut = useCallback(() => {
    if (reducedMotion) return;
    pressScale.set(withTiming(1, MOTION.softPressOutTiming));
  }, [pressScale, reducedMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.value }],
  }));

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      hitSlop={4}
      accessibilityRole="radio"
      accessibilityLabel={`${palette.label} color`}
      accessibilityState={{ selected }}
      style={{ width: cellSize, height: cellSize }}
      className="items-center justify-center"
    >
      <SelectionRing selected={selected} borderRadius={ringRadius} />
      <Animated.View
        style={[
          animatedStyle,
          {
            width: tileSize,
            height: tileSize,
            borderRadius: tileRadius,
            backgroundColor: palette.background,
            boxShadow: TACTILE_SHADOWS.iconMatte3d,
          },
        ]}
      />
    </Pressable>
  );
});

/**
 * Individual Bauhaus pattern option tile with soft tactile press feedback and an in-place selection ring.
 */
const PatternOption = memo(function PatternOption({
  themeId,
  patternId,
  cellSize,
  tileSize,
  ringRadius,
  selected,
  onSelect,
}: {
  themeId: CardThemeId;
  patternId: CardPatternId;
  cellSize: number;
  tileSize: number;
  ringRadius: number;
  selected: boolean;
  onSelect: (patternId: CardPatternId) => void;
}) {
  const pattern = getCardPattern(patternId);
  const reducedMotion = useReducedMotion();
  const pressScale = useSharedValue(1);

  const handlePress = useCallback(() => {
    onSelect(patternId);
  }, [onSelect, patternId]);

  const handlePressIn = useCallback(() => {
    if (reducedMotion) return;
    pressScale.set(withTiming(PRESS_IN_SCALE, MOTION.softPressInTiming));
  }, [pressScale, reducedMotion]);

  const handlePressOut = useCallback(() => {
    if (reducedMotion) return;
    pressScale.set(withTiming(1, MOTION.softPressOutTiming));
  }, [pressScale, reducedMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.value }],
  }));

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      hitSlop={4}
      accessibilityRole="radio"
      accessibilityLabel={`${pattern.label} pattern`}
      accessibilityState={{ selected }}
      style={{ width: cellSize, height: cellSize }}
      className="items-center justify-center"
    >
      <SelectionRing selected={selected} borderRadius={ringRadius} />
      <Animated.View style={animatedStyle}>
        <PatternIcon themeId={themeId} patternId={patternId} size={tileSize} />
      </Animated.View>
    </Pressable>
  );
});

/**
 * Computes responsive swatch and ring dimensions from the grid container width.
 */
function useGridMetrics() {
  const [gridWidth, setGridWidth] = useState(0);

  const handleGridLayout = useCallback((event: LayoutChangeEvent) => {
    const nextWidth = event.nativeEvent.layout.width;
    setGridWidth((prev) =>
      Math.abs(prev - nextWidth) < 0.5 ? prev : nextWidth,
    );
  }, []);

  const cellSize = computeCellSize(gridWidth);
  const tileSize = cellSize - RING_INSET * 2;
  const tileRadius = Math.round(tileSize * (10 / 36));
  const ringRadius = tileRadius + RING_INSET;

  return {
    cellSize,
    tileSize,
    tileRadius,
    ringRadius,
    handleGridLayout,
  };
}

/**
 * Two-section card customization panel with 10 selectable colors and 10 geometric patterns
 * featuring calm, unified cross-dissolving selection rings and soft press feedback.
 *
 * @param props - Active theme and pattern IDs plus selection callbacks.
 */
export const CardStylePicker = memo(function CardStylePicker({
  selectedThemeId,
  selectedPatternId,
  onSelectTheme,
  onSelectPattern,
  className = "",
}: CardStylePickerProps) {
  const colorGrid = useGridMetrics();
  const patternGrid = useGridMetrics();

  const activeThemeLabel = getCardTheme(selectedThemeId).label;
  const activePatternLabel = getCardPattern(selectedPatternId).label;

  return (
    <View
      className={[
        "w-full gap-4 rounded-[14px] bg-surface-card p-4 dark:bg-neutral-900",
        className,
      ].join(" ")}
    >
      {/* Color selector */}
      <View className="gap-3">
        <View className="flex-row items-center justify-between px-0.5">
          <AppText
            variant="monoOverline"
            className="text-text-secondary dark:text-neutral-400"
          >
            COLOR
          </AppText>
          <AnimatedHeaderValue label={activeThemeLabel} />
        </View>

        <View
          onLayout={colorGrid.handleGridLayout}
          style={{ gap: ROW_GAP }}
          className="w-full"
        >
          <View className="flex-row items-center justify-between">
            {CARD_THEME_IDS.slice(0, 5).map((themeId) => (
              <ColorSwatch
                key={themeId}
                themeId={themeId}
                cellSize={colorGrid.cellSize}
                tileSize={colorGrid.tileSize}
                tileRadius={colorGrid.tileRadius}
                ringRadius={colorGrid.ringRadius}
                selected={selectedThemeId === themeId}
                onSelect={onSelectTheme}
              />
            ))}
          </View>
          <View className="flex-row items-center justify-between">
            {CARD_THEME_IDS.slice(5, 10).map((themeId) => (
              <ColorSwatch
                key={themeId}
                themeId={themeId}
                cellSize={colorGrid.cellSize}
                tileSize={colorGrid.tileSize}
                tileRadius={colorGrid.tileRadius}
                ringRadius={colorGrid.ringRadius}
                selected={selectedThemeId === themeId}
                onSelect={onSelectTheme}
              />
            ))}
          </View>
        </View>
      </View>

      <View className="h-px w-full bg-surface-muted dark:bg-neutral-800" />

      {/* Pattern selector */}
      <View className="gap-3">
        <View className="flex-row items-center justify-between px-0.5">
          <AppText
            variant="monoOverline"
            className="text-text-secondary dark:text-neutral-400"
          >
            BAUHAUS PATTERN
          </AppText>
          <AnimatedHeaderValue label={activePatternLabel} />
        </View>

        <View
          onLayout={patternGrid.handleGridLayout}
          style={{ gap: ROW_GAP }}
          className="w-full"
        >
          <View className="flex-row items-center justify-between">
            {CARD_PATTERN_IDS.slice(0, 5).map((patternId) => (
              <PatternOption
                key={patternId}
                themeId={selectedThemeId}
                patternId={patternId}
                cellSize={patternGrid.cellSize}
                tileSize={patternGrid.tileSize}
                ringRadius={patternGrid.ringRadius}
                selected={selectedPatternId === patternId}
                onSelect={onSelectPattern}
              />
            ))}
          </View>
          <View className="flex-row items-center justify-between">
            {CARD_PATTERN_IDS.slice(5, 10).map((patternId) => (
              <PatternOption
                key={patternId}
                themeId={selectedThemeId}
                patternId={patternId}
                cellSize={patternGrid.cellSize}
                tileSize={patternGrid.tileSize}
                ringRadius={patternGrid.ringRadius}
                selected={selectedPatternId === patternId}
                onSelect={onSelectPattern}
              />
            ))}
          </View>
        </View>
      </View>
    </View>
  );
});
