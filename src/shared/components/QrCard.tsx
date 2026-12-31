import { memo, useCallback, useMemo, useState } from "react";
import {
  Pressable,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { Circle, G, Path, Rect, Svg } from "react-native-svg";

import { buildBauhausQrGeometry } from "@/lib/qr/bauhausQrGeometry";
import { AppText } from "@/shared/components/AppText";
import { getQrThemeInk } from "@/shared/theme/cardThemes";
import { MOTION } from "@/shared/theme/motion";
import { COLORS } from "@/shared/theme/tokens";
import type { ResolvedCardThemeId } from "@/types/qr";

export interface QrCardProps {
  payload: string;
  themeId?: ResolvedCardThemeId;
  indexLabel?: string;
  onPressExpand?: () => void;
  qrSize?: number;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Pure-white quiet-zone QR code container with optional index label and expand action.
 * Renders a liquid-connected QR matrix in ink with theme-tinted Bauhaus finder eyes
 * on white to preserve scanner contrast across themes.
 */
export const QrCard = memo(function QrCard({
  payload,
  themeId = "obsidian",
  onPressExpand,
  qrSize = 212,
  className = "",
  style,
}: QrCardProps) {
  const reducedMotion = useReducedMotion();
  const pressProgress = useSharedValue(0);
  const [measuredWidth, setMeasuredWidth] = useState<number | null>(null);

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const nextWidth = Math.floor(event.nativeEvent.layout.width);
    if (nextWidth > 0) {
      setMeasuredWidth((prev) => (prev === nextWidth ? prev : nextWidth));
    }
  }, []);

  // Keep uniform padding on all four sides once the square card width is known
  const cardPadding = 16;
  const resolvedQrSize =
    measuredWidth !== null
      ? Math.max(120, measuredWidth - cardPadding * 2)
      : qrSize;

  const handlePressIn = useCallback(() => {
    pressProgress.set(withTiming(1, MOTION.pressInTiming));
  }, [pressProgress]);

  const handlePressOut = useCallback(() => {
    pressProgress.set(
      reducedMotion
        ? withTiming(0, MOTION.pressInTiming)
        : withSpring(0, MOTION.pressOutSpring),
    );
  }, [pressProgress, reducedMotion]);

  const pressAnimatedStyle = useAnimatedStyle(() => {
    if (reducedMotion) {
      return {
        opacity: interpolate(pressProgress.value, [0, 1], [1, 0.92]),
      };
    }

    return {
      transform: [
        { scale: interpolate(pressProgress.value, [0, 1], [1, 0.975]) },
        { translateY: interpolate(pressProgress.value, [0, 1], [0, 1.5]) },
      ],
    };
  });

  const { dataInk, eyeOuter, eyeInner } = useMemo(
    () => getQrThemeInk(themeId),
    [themeId],
  );

  const geometry = useMemo(
    () => buildBauhausQrGeometry(payload, "M"),
    [payload],
  );

  const content = (
    <>
      <View className="items-center justify-center">
        <Svg
          width={resolvedQrSize}
          height={resolvedQrSize}
          viewBox={`0 0 ${geometry.viewSize} ${geometry.viewSize}`}
        >
          {/* Pure-white quiet zone */}
          <Rect
            x={0}
            y={0}
            width={geometry.viewSize}
            height={geometry.viewSize}
            fill={COLORS.base.white}
          />

          {/* Liquid-connected QR data modules (single combined path for 60fps RN SVG) */}
          <Path d={geometry.liquidDataPath} fill={dataInk} />

          {/* Bauhaus quarter-circle Color Eyes */}
          <G>
            {geometry.finderEyes.map((eye, idx) => (
              <G key={idx}>
                <Path d={eye.outerPath} fill={eyeOuter} />
                <Rect
                  x={eye.innerRect.x}
                  y={eye.innerRect.y}
                  width={eye.innerRect.size}
                  height={eye.innerRect.size}
                  rx={eye.innerRect.rx}
                  fill={COLORS.base.white}
                />
                <Circle
                  cx={eye.coreCircle.cx}
                  cy={eye.coreCircle.cy}
                  r={eye.coreCircle.r}
                  fill={eyeInner}
                />
              </G>
            ))}
          </G>
        </Svg>
      </View>

      {onPressExpand ? (
        <View className="mt-1.5 flex-row items-center justify-center gap-1.5">
          <AppText variant="monoOverline" className="text-text-tertiary">
            TAP TO EXPAND
          </AppText>
        </View>
      ) : null}
    </>
  );

  const containerClassName = [
    "w-full items-center justify-center rounded-[12px] bg-white p-4",
    className,
  ].join(" ");

  if (onPressExpand) {
    return (
      <Pressable
        onPress={onPressExpand}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
        accessibilityLabel="Expand QR code to fullscreen"
        className="w-full"
      >
        <Animated.View
          onLayout={handleLayout}
          style={[pressAnimatedStyle, style]}
          className={containerClassName}
        >
          {content}
        </Animated.View>
      </Pressable>
    );
  }

  return (
    <View onLayout={handleLayout} style={style} className={containerClassName}>
      {content}
    </View>
  );
});
