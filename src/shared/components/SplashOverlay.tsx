import { Image, type ImageSource } from "expo-image";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { AppText } from "@/shared/components/AppText";
import { BRAND_MARK_ASSETS } from "@/shared/theme/brandMarkAssets";

const OVERSHOOT_EASING = Easing.bezier(0.45, 1.45, 0.8, 1);
const EASE_OUT = Easing.out(Easing.ease);
const SPLASH_HOLD_MS = 1600;
const FADE_OUT_MS = 200;

const wordmarkLight = require("@/assets/images/wordmark-light.svg");

interface SplashPieceSpec {
  id: string;
  source: ImageSource;
  x: number;
  y: number;
  width: number;
  height: number;
  delayMs: number;
  opacityMs: number;
  scaleFrom?: number;
  scaleXFrom?: number;
  scaleMs?: number;
  useOvershoot?: boolean;
}

const SPLASH_PIECES: readonly SplashPieceSpec[] = [
  {
    id: "bl-wedge",
    source: BRAND_MARK_ASSETS.blWedge,
    x: 11.84,
    y: 74,
    width: 62.16,
    height: 62.16,
    delayMs: 40,
    opacityMs: 140,
    scaleFrom: 0.65,
    scaleMs: 300,
    useOvershoot: true,
  },
  {
    id: "tr-wedge",
    source: BRAND_MARK_ASSETS.trWedge,
    x: 74,
    y: 11.84,
    width: 62.16,
    height: 62.16,
    delayMs: 100,
    opacityMs: 140,
    scaleFrom: 0.65,
    scaleMs: 300,
    useOvershoot: true,
  },
  {
    id: "tl-arc-inner",
    source: BRAND_MARK_ASSETS.tlArcInner,
    x: 53.28,
    y: 53.28,
    width: 20.72,
    height: 20.72,
    delayMs: 320,
    opacityMs: 160,
  },
  {
    id: "tl-arc-mid",
    source: BRAND_MARK_ASSETS.tlArcMid,
    x: 32.56,
    y: 32.56,
    width: 41.44,
    height: 41.44,
    delayMs: 400,
    opacityMs: 160,
  },
  {
    id: "tl-arc-outer",
    source: BRAND_MARK_ASSETS.tlArcOuter,
    x: 11.84,
    y: 11.84,
    width: 62.16,
    height: 62.16,
    delayMs: 480,
    opacityMs: 160,
  },
  {
    id: "volt-bar-1",
    source: BRAND_MARK_ASSETS.voltBar1,
    x: 74,
    y: 74,
    width: 62.2,
    height: 12.4,
    delayMs: 500,
    opacityMs: 100,
    scaleXFrom: 0.05,
    scaleMs: 240,
  },
  {
    id: "volt-bar-2",
    source: BRAND_MARK_ASSETS.voltBar2,
    x: 74,
    y: 98.9,
    width: 62.2,
    height: 12.4,
    delayMs: 580,
    opacityMs: 100,
    scaleXFrom: 0.05,
    scaleMs: 240,
  },
  {
    id: "volt-bar-3",
    source: BRAND_MARK_ASSETS.voltBar3,
    x: 74,
    y: 123.7,
    width: 62.2,
    height: 12.4,
    delayMs: 660,
    opacityMs: 100,
    scaleXFrom: 0.05,
    scaleMs: 240,
  },
];

function AnimatedSplashPiece({
  piece,
  reducedMotion,
}: {
  piece: SplashPieceSpec;
  reducedMotion: boolean;
}) {
  const opacity = useSharedValue(reducedMotion ? 1 : 0);
  const scale = useSharedValue(reducedMotion ? 1 : (piece.scaleFrom ?? 1));
  const scaleX = useSharedValue(reducedMotion ? 1 : (piece.scaleXFrom ?? 1));

  useEffect(() => {
    if (reducedMotion) {
      opacity.set(1);
      scale.set(1);
      scaleX.set(1);
      return;
    }

    opacity.set(
      withDelay(
        piece.delayMs,
        withTiming(1, { duration: piece.opacityMs, easing: EASE_OUT }),
      ),
    );

    if (piece.scaleFrom !== undefined && piece.scaleMs !== undefined) {
      scale.set(
        withDelay(
          piece.delayMs,
          withTiming(1, {
            duration: piece.scaleMs,
            easing: piece.useOvershoot ? OVERSHOOT_EASING : EASE_OUT,
          }),
        ),
      );
    }

    if (piece.scaleXFrom !== undefined && piece.scaleMs !== undefined) {
      scaleX.set(
        withDelay(
          piece.delayMs,
          withTiming(1, { duration: piece.scaleMs, easing: EASE_OUT }),
        ),
      );
    }

    return () => {
      cancelAnimation(opacity);
      cancelAnimation(scale);
      cancelAnimation(scaleX);
    };
  }, [opacity, piece, reducedMotion, scale, scaleX]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }, { scaleX: scaleX.value }],
  }));

  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          left: piece.x,
          top: piece.y,
          width: piece.width,
          height: piece.height,
        },
        animatedStyle,
      ]}
    >
      <Image
        source={piece.source}
        contentFit="contain"
        style={{ width: piece.width, height: piece.height }}
      />
    </Animated.View>
  );
}

export interface SplashOverlayProps {
  isAppReady: boolean;
  onLayoutReady?: () => void;
}

/**
 * Full-screen animated launch splash overlay that assembles the 8-piece Q!? mark,
 * reveals the wordmark and tagline, and fades out once app bootstrap completes.
 *
 * @param props - Readiness flag indicating fonts and local migrations are complete.
 */
export function SplashOverlay({
  isAppReady,
  onLayoutReady,
}: SplashOverlayProps) {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);
  const [sequenceDone, setSequenceDone] = useState(false);

  const overlayOpacity = useSharedValue(1);
  const footerOpacity = useSharedValue(reducedMotion ? 1 : 0);
  const footerTranslateY = useSharedValue(reducedMotion ? 0 : 14);

  useEffect(() => {
    if (reducedMotion) {
      footerOpacity.set(1);
      footerTranslateY.set(0);
      const timer = setTimeout(() => setSequenceDone(true), 250);
      return () => clearTimeout(timer);
    }

    footerOpacity.set(
      withDelay(600, withTiming(1, { duration: 280, easing: EASE_OUT })),
    );
    footerTranslateY.set(
      withDelay(600, withTiming(0, { duration: 320, easing: EASE_OUT })),
    );

    const timer = setTimeout(() => setSequenceDone(true), SPLASH_HOLD_MS);

    return () => {
      clearTimeout(timer);
      cancelAnimation(footerOpacity);
      cancelAnimation(footerTranslateY);
    };
  }, [footerOpacity, footerTranslateY, reducedMotion]);

  useEffect(() => {
    if (!isAppReady || !sequenceDone) return;

    overlayOpacity.set(
      withTiming(0, { duration: FADE_OUT_MS, easing: EASE_OUT }, (finished) => {
        if (finished) {
          scheduleOnRN(setVisible, false);
        }
      }),
    );

    return () => {
      cancelAnimation(overlayOpacity);
    };
  }, [isAppReady, overlayOpacity, sequenceDone]);

  const overlayAnimatedStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  const footerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: footerOpacity.value,
    transform: [{ translateY: footerTranslateY.value }],
  }));

  if (!visible) return null;

  return (
    <Animated.View
      onLayout={onLayoutReady}
      style={[StyleSheet.absoluteFill, overlayAnimatedStyle, { zIndex: 100 }]}
      className="bg-canvas"
    >
      <SafeAreaView className="flex-1">
        <View className="flex-1 items-center justify-center">
          <View style={{ width: 148, height: 148 }}>
            {SPLASH_PIECES.map((piece) => (
              <AnimatedSplashPiece
                key={piece.id}
                piece={piece}
                reducedMotion={reducedMotion}
              />
            ))}
          </View>
        </View>

        <Animated.View
          style={footerAnimatedStyle}
          className="items-center gap-2 pb-10"
        >
          <Image
            source={wordmarkLight}
            contentFit="contain"
            style={{ width: 52, height: 28 }}
            accessibilityLabel="Q!? wordmark"
          />
          <AppText variant="monoOverline" className="text-text-secondary">
            SCAN · STORE · STAGE
          </AppText>
        </Animated.View>
      </SafeAreaView>
    </Animated.View>
  );
}
