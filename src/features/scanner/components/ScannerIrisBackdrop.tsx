import { Image } from "expo-image";
import { StyleSheet, View, type ViewStyle } from "react-native";
import Animated, { type AnimatedStyle } from "react-native-reanimated";

import { SCAN_ORB_METRICS } from "@/shared/components/BottomNavBar";
import { COLORS } from "@/shared/theme/tokens";

const logoMarkDark = require("@/assets/images/logo_mark_dark.webp");

const ORB_MARK_SIZE = 42;

export interface ScannerIrisBackdropProps {
  useOrbIris: boolean;
  width: number;
  orbCenterBottom: number;
  irisAnchorPosition: {
    position: "absolute";
    left: number;
    bottom: number;
    width: number;
    height: number;
    borderRadius: number;
  };
  irisDiscStyle: AnimatedStyle<ViewStyle>;
  voltApertureRingStyle: AnimatedStyle<ViewStyle>;
  orbMarkStyle: AnimatedStyle<ViewStyle>;
  fallbackBackdropStyle: AnimatedStyle<ViewStyle>;
}

export function ScannerIrisBackdrop({
  useOrbIris,
  width,
  orbCenterBottom,
  irisAnchorPosition,
  irisDiscStyle,
  voltApertureRingStyle,
  orbMarkStyle,
  fallbackBackdropStyle,
}: ScannerIrisBackdropProps) {
  if (!useOrbIris) {
    return (
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: COLORS.surface.ink },
          fallbackBackdropStyle,
        ]}
      />
    );
  }

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Animated.View
        style={[
          irisAnchorPosition,
          { backgroundColor: COLORS.surface.ink },
          irisDiscStyle,
        ]}
      />
      <Animated.View
        style={[
          irisAnchorPosition,
          {
            borderWidth: 1.5,
            borderColor: COLORS.primary[500],
          },
          voltApertureRingStyle,
        ]}
      />
      <Animated.View
        style={[
          {
            position: "absolute",
            left: (width - SCAN_ORB_METRICS.size) / 2,
            bottom: orbCenterBottom - SCAN_ORB_METRICS.size / 2,
            width: SCAN_ORB_METRICS.size,
            height: SCAN_ORB_METRICS.size,
            alignItems: "center",
            justifyContent: "center",
          },
          orbMarkStyle,
        ]}
      >
        <Image
          source={logoMarkDark}
          contentFit="contain"
          style={{ width: ORB_MARK_SIZE, height: ORB_MARK_SIZE }}
        />
      </Animated.View>
    </View>
  );
}
