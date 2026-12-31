import { Image } from "expo-image";
import { Folder, QrCode } from "lucide-react-native";
import { type ReactNode, useEffect } from "react";
import { Pressable, View, useColorScheme } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { Path, Svg } from "react-native-svg";

import { AppText } from "@/shared/components/AppText";
import { MOTION } from "@/shared/theme/motion";
import { COLORS, TACTILE_SHADOWS } from "@/shared/theme/tokens";

const logoMarkDark = require("@/assets/images/logo_mark_dark.webp");

export type BottomNavTab = "myQrs" | "vault";

export const SCAN_ORB_METRICS = {
  size: 66,
  barHeight: 92,
  offsetFromBarBottom: 26, // 92px bar height - 66px orb height
  minBottomInset: 12,
} as const;

export interface BottomNavBarProps {
  activeTab: BottomNavTab;
  onSelectTab: (tab: BottomNavTab) => void;
  onPressScan: () => void;
  myQrsLabel?: string;
  vaultLabel?: string;
}

const CRADLE_PATH =
  "M 31 0 L 86 0 C 96.5 0 100.5 7 104.5 16 C 111 31 123.5 42 139.5 42 C 155.5 42 168 31 174.5 16 C 178.5 7 182.5 0 193 0 L 248 0 C 265.121 0 279 13.879 279 31 C 279 48.121 265.121 62 248 62 L 31 62 C 13.879 62 0 48.121 0 31 C 0 13.879 13.879 0 31 0 Z";

const INDICATOR_IN_SPRING = {
  damping: 16,
  stiffness: 280,
  mass: 0.6,
};

const INDICATOR_OUT_CONFIG = {
  duration: 150,
  easing: Easing.out(Easing.quad),
};

function NavTabButton({
  label,
  icon,
  isActive,
  onPress,
}: {
  label: string;
  icon: ReactNode;
  isActive: boolean;
  onPress: () => void;
}) {
  const reducedMotion = useReducedMotion();
  const pressProgress = useSharedValue(0);
  const activeProgress = useSharedValue(isActive ? 1 : 0);

  useEffect(() => {
    if (reducedMotion) {
      activeProgress.set(isActive ? 1 : 0);
      return;
    }

    activeProgress.set(
      isActive
        ? withSpring(1, INDICATOR_IN_SPRING)
        : withTiming(0, INDICATOR_OUT_CONFIG),
    );
  }, [activeProgress, isActive, reducedMotion]);

  const animatedStyle = useAnimatedStyle(() => {
    if (reducedMotion) return {};
    return {
      transform: [
        { scale: interpolate(pressProgress.value, [0, 1], [1, 0.94]) },
      ],
    };
  });

  const indicatorAnimatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(activeProgress.value, [0, 0.25, 1], [0, 1, 1]),
    transform: [{ scaleX: activeProgress.value }],
  }));

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        pressProgress.set(withTiming(1, MOTION.pressInTiming));
      }}
      onPressOut={() => {
        pressProgress.set(
          reducedMotion
            ? withTiming(0, MOTION.pressInTiming)
            : withSpring(0, MOTION.pressOutSpring),
        );
      }}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: isActive }}
      className="h-[62px] w-[76px] items-center justify-center"
    >
      <Animated.View
        style={animatedStyle}
        className="items-center justify-center gap-0.5 py-1"
      >
        {icon}
        <AppText
          variant="labelSmall"
          className={
            isActive
              ? "text-text-primary dark:text-text-inverse"
              : "text-text-tertiary dark:text-neutral-500"
          }
        >
          {label}
        </AppText>
        <Animated.View
          style={indicatorAnimatedStyle}
          className="h-[3px] w-5 rounded-full bg-volt"
        />
      </Animated.View>
    </Pressable>
  );
}

/**
 * Floating cradle bottom navigation bar with two tabs (`My QRs` and `Vault`)
 * and a centered tactile scan orb trigger.
 *
 * @param props - Active tab state, tab selection handler, scan trigger handler, and optional labels.
 */
export function BottomNavBar({
  activeTab,
  onSelectTab,
  onPressScan,
  myQrsLabel = "My QRs",
  vaultLabel = "Vault",
}: BottomNavBarProps) {
  const isDark = useColorScheme() === "dark";
  const reducedMotion = useReducedMotion();
  const orbPress = useSharedValue(0);

  const activeColor = isDark ? COLORS.text.inverse : COLORS.text.primary;
  const inactiveColor = isDark ? COLORS.neutral[500] : COLORS.text.tertiary;
  const cradleFill = isDark ? COLORS.neutral[900] : COLORS.surface.card;

  const orbAnimatedStyle = useAnimatedStyle(() => {
    if (reducedMotion) return {};
    return {
      transform: [
        { scale: interpolate(orbPress.value, [0, 1], [1, 0.93]) },
        { translateY: interpolate(orbPress.value, [0, 1], [0, 1.5]) },
      ],
    };
  });

  return (
    <View className="items-center">
      <View style={{ width: 279, height: 92 }}>
        {/* Floating cradle surface with native contour drop shadow */}
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: 0,
            top: 30,
            width: 279,
            height: 62,
            filter: isDark
              ? "drop-shadow(0px 6px 16px rgba(0, 0, 0, 0.45))"
              : "drop-shadow(0px 2px 6px rgba(10, 10, 10, 0.04)) drop-shadow(0px 8px 22px rgba(10, 10, 10, 0.08))",
          }}
        >
          <Svg width={279} height={62} viewBox="0 0 279 62">
            <Path d={CRADLE_PATH} fill={cradleFill} />
          </Svg>
        </View>

        {/* Tab buttons */}
        <View
          style={{
            position: "absolute",
            left: 0,
            top: 30,
            width: 279,
            height: 62,
          }}
          className="flex-row items-center justify-between px-4"
        >
          <NavTabButton
            label={myQrsLabel}
            isActive={activeTab === "myQrs"}
            onPress={() => onSelectTab("myQrs")}
            icon={
              <QrCode
                size={18}
                color={activeTab === "myQrs" ? activeColor : inactiveColor}
                strokeWidth={2}
              />
            }
          />
          <NavTabButton
            label={vaultLabel}
            isActive={activeTab === "vault"}
            onPress={() => onSelectTab("vault")}
            icon={
              <Folder
                size={18}
                color={activeTab === "vault" ? activeColor : inactiveColor}
                strokeWidth={2}
              />
            }
          />
        </View>

        {/* Center tactile scan orb */}
        <Pressable
          onPress={onPressScan}
          onPressIn={() => {
            orbPress.set(withTiming(1, MOTION.pressInTiming));
          }}
          onPressOut={() => {
            orbPress.set(
              reducedMotion
                ? withTiming(0, MOTION.pressInTiming)
                : withSpring(0, MOTION.pressOutSpring),
            );
          }}
          accessibilityRole="button"
          accessibilityLabel="Scan QR code"
          style={{
            position: "absolute",
            left: 106.5,
            top: 0,
            width: 66,
            height: 66,
          }}
        >
          <Animated.View
            style={[
              {
                width: 66,
                height: 66,
                borderRadius: 33,
                backgroundColor: COLORS.surface.ink,
                boxShadow: `${TACTILE_SHADOWS.buttonDark}, 0px 4px 12px rgba(10, 10, 10, 0.22)`,
              },
              orbAnimatedStyle,
            ]}
            className="items-center justify-center"
          >
            <Image
              source={logoMarkDark}
              contentFit="contain"
              style={{ width: 42, height: 42 }}
            />
          </Animated.View>
        </Pressable>
      </View>
    </View>
  );
}
