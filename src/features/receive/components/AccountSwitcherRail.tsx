import { memo, useCallback, useEffect, useState } from "react";
import { Pressable, View, useColorScheme } from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { Defs, LinearGradient, Rect, Stop, Svg } from "react-native-svg";

import { getBankMetadata } from "@/lib/banks/bankRegistry";
import { formatSlotNumber } from "@/lib/qr/formatQrDisplay";
import { AppText } from "@/shared/components/AppText";
import { CardBanner } from "@/shared/components/CardBanner";
import { PatternIcon } from "@/shared/components/PatternIcon";
import { getCardTheme } from "@/shared/theme/cardThemes";
import { MOTION } from "@/shared/theme/motion";
import { COLORS, FONT_FAMILIES } from "@/shared/theme/tokens";
import type { PersonalQr } from "@/types/qr";

export interface AccountSwitcherRailProps {
  qrs: PersonalQr[];
  selectedQrId: string | null;
  onSelectQr: (id: string) => void;
  onLongPressQr?: (id: string) => void;
}

const AccountSwitcherItem = memo(function AccountSwitcherItem({
  qr,
  index,
  isSelected,
  onSelect,
  onLongPress,
}: {
  qr: PersonalQr;
  index: number;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onLongPress?: (id: string) => void;
}) {
  const reducedMotion = useReducedMotion();
  const pressProgress = useSharedValue(0);
  const selectProgress = useSharedValue(isSelected ? 1 : 0);
  const [mountActiveBanner, setMountActiveBanner] = useState(isSelected);

  const bank = getBankMetadata(qr.bankCode);
  const theme = getCardTheme(qr.themeId);
  const slotLabel = formatSlotNumber(index);

  if (isSelected && !mountActiveBanner) {
    setMountActiveBanner(true);
  }

  useEffect(() => {
    selectProgress.set(
      withTiming(
        isSelected ? 1 : 0,
        reducedMotion ? MOTION.pressInTiming : MOTION.snappySelectTiming,
      ),
    );

    if (!isSelected && mountActiveBanner) {
      const unmountDelay = reducedMotion
        ? MOTION.pressInTiming.duration
        : MOTION.snappySelectTiming.duration;
      const timer = setTimeout(() => setMountActiveBanner(false), unmountDelay);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isSelected, mountActiveBanner, reducedMotion, selectProgress]);

  const handlePress = useCallback(() => {
    onSelect(qr.id);
  }, [onSelect, qr.id]);

  const handleLongPress = useCallback(() => {
    onLongPress?.(qr.id);
  }, [onLongPress, qr.id]);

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

  const containerAnimatedStyle = useAnimatedStyle(() => {
    if (reducedMotion) return {};
    const pressScale = interpolate(pressProgress.value, [0, 1], [1, 0.95]);
    const pressY = interpolate(pressProgress.value, [0, 1], [0, 1.5]);
    return {
      transform: [{ scale: pressScale }, { translateY: pressY }],
    };
  });

  const activeLayerStyle = useAnimatedStyle(() => ({
    opacity: selectProgress.value,
    transform: reducedMotion
      ? []
      : [{ scale: interpolate(selectProgress.value, [0, 1], [0.94, 1]) }],
  }));

  const inactiveLayerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(selectProgress.value, [0, 1], [1, 0]),
    transform: reducedMotion
      ? []
      : [{ scale: interpolate(selectProgress.value, [0, 1], [1, 0.96]) }],
  }));

  return (
    <Pressable
      onPress={handlePress}
      onLongPress={onLongPress ? handleLongPress : undefined}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      accessibilityLabel={
        isSelected
          ? `Selected ${qr.accountName}, slot ${slotLabel}`
          : `Switch to ${qr.accountName}, slot ${slotLabel}`
      }
    >
      <Animated.View
        style={containerAnimatedStyle}
        className="relative h-[58px] w-full overflow-hidden rounded-[10px]"
      >
        {/* Inactive horizontal pill */}
        <Animated.View
          style={inactiveLayerStyle}
          pointerEvents="none"
          className="absolute inset-0 flex-row items-center gap-1.5 rounded-[10px] bg-surface-card px-2 py-2 dark:bg-neutral-900"
        >
          <PatternIcon
            themeId={qr.themeId}
            patternId={qr.patternId}
            size={30}
          />
          <View className="min-w-0 flex-1 gap-0.5">
            <AppText
              variant="monoOverline"
              className="text-text-tertiary dark:text-neutral-500"
            >
              {slotLabel}
            </AppText>
            <AppText
              variant="labelSmall"
              numberOfLines={1}
              ellipsizeMode="tail"
              adjustsFontSizeToFit
              minimumFontScale={0.78}
              className="text-text-primary dark:text-text-inverse"
            >
              {bank.displayName}
            </AppText>
          </View>
        </Animated.View>

        {/* Active themed CardBanner mounted only while selected or fading out */}
        {mountActiveBanner ? (
          <Animated.View
            style={activeLayerStyle}
            pointerEvents="none"
            className="absolute inset-0"
          >
            <CardBanner
              themeId={qr.themeId}
              patternId={qr.patternId}
              size="banner"
              style={{ minHeight: 58, height: 58, borderRadius: 10 }}
              className="px-3 py-2"
            >
              <View className="min-w-0 gap-0.5">
                <AppText
                  variant="monoOverline"
                  style={{ color: theme.subtext }}
                >
                  {slotLabel}
                </AppText>
                <AppText
                  variant="labelMedium"
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  adjustsFontSizeToFit
                  minimumFontScale={0.8}
                  style={{
                    color: theme.text,
                    fontFamily: FONT_FAMILIES.sansBold,
                  }}
                >
                  {bank.displayName}
                </AppText>
              </View>
            </CardBanner>
          </Animated.View>
        ) : null}
      </Animated.View>
    </Pressable>
  );
});

/**
 * Vertical compact account rail positioned beside the QR card with smooth
 * selection transitions, on-demand active banner mounting, and top/bottom fade edges.
 */
export const AccountSwitcherRail = memo(function AccountSwitcherRail({
  qrs,
  selectedQrId,
  onSelectQr,
  onLongPressQr,
}: AccountSwitcherRailProps) {
  const isDark = useColorScheme() === "dark";
  const scrollY = useSharedValue(0);

  const canvasColor = isDark ? COLORS.neutral[950] : COLORS.surface.canvas;

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.set(event.contentOffset.y);
    },
  });

  const topFadeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [0, 14], [0, 1], Extrapolation.CLAMP),
  }));

  return (
    <View className="relative flex-1">
      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
        className="flex-1"
        contentContainerClassName="gap-2 pb-5"
      >
        {qrs.map((qr, index) => (
          <AccountSwitcherItem
            key={qr.id}
            qr={qr}
            index={index}
            isSelected={qr.id === selectedQrId}
            onSelect={onSelectQr}
            onLongPress={onLongPressQr}
          />
        ))}
      </Animated.ScrollView>

      {/* Brief top fade so cards scrolling under the top edge never clip harshly */}
      <Animated.View
        pointerEvents="none"
        style={topFadeStyle}
        className="absolute left-0 right-0 top-0 h-4"
      >
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id="railTopFade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={canvasColor} stopOpacity="1" />
              <Stop offset="1" stopColor={canvasColor} stopOpacity="0" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#railTopFade)" />
        </Svg>
      </Animated.View>

      {/* Soft bottom fade to soften scroll overflow */}
      <View
        pointerEvents="none"
        className="absolute bottom-0 left-0 right-0 h-5"
      >
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id="railBottomFade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={canvasColor} stopOpacity="0" />
              <Stop offset="1" stopColor={canvasColor} stopOpacity="1" />
            </LinearGradient>
          </Defs>
          <Rect
            x="0"
            y="0"
            width="100%"
            height="100%"
            fill="url(#railBottomFade)"
          />
        </Svg>
      </View>
    </View>
  );
});
