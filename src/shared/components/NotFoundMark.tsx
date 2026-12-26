import { Image, type ImageSource } from "expo-image";
import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { BRAND_MARK_ASSETS } from "@/shared/theme/brandMarkAssets";

const OVERSHOOT_EASING = Easing.bezier(0.45, 1.45, 0.8, 1);

interface MarkPieceSpec {
  id: string;
  source: ImageSource;
  x: number;
  y: number;
  width: number;
  height: number;
  delayMs: number;
  moveMs: number;
  tx: number;
  ty: number;
  rotDeg: number;
}

const MARK_PIECES: readonly MarkPieceSpec[] = [
  {
    id: "volt-bar-1",
    source: BRAND_MARK_ASSETS.voltBar1,
    x: 76,
    y: 78.5,
    width: 62.2,
    height: 12.4,
    delayMs: 420,
    moveMs: 480,
    tx: 9.244,
    ty: 6.028,
    rotDeg: 8,
  },
  {
    id: "volt-bar-2",
    source: BRAND_MARK_ASSETS.voltBar2,
    x: 76,
    y: 103.38,
    width: 62.2,
    height: 12.4,
    delayMs: 500,
    moveMs: 480,
    tx: 13.242,
    ty: 4.146,
    rotDeg: -5,
  },
  {
    id: "volt-bar-3",
    source: BRAND_MARK_ASSETS.voltBar3,
    x: 76,
    y: 128.26,
    width: 62.2,
    height: 12.4,
    delayMs: 580,
    moveMs: 480,
    tx: 5.236,
    ty: 9.82,
    rotDeg: 11,
  },
  {
    id: "bl-wedge",
    source: BRAND_MARK_ASSETS.blWedge,
    x: 13.84,
    y: 78.5,
    width: 62.16,
    height: 62.16,
    delayMs: 480,
    moveMs: 480,
    tx: -6.686,
    ty: 4.251,
    rotDeg: -4,
  },
  {
    id: "tl-arc-inner",
    source: BRAND_MARK_ASSETS.tlArcInner,
    x: 55.28,
    y: 57.78,
    width: 20.72,
    height: 20.72,
    delayMs: 580,
    moveMs: 460,
    tx: -2.782,
    ty: -3.744,
    rotDeg: 4,
  },
  {
    id: "tl-arc-mid",
    source: BRAND_MARK_ASSETS.tlArcMid,
    x: 34.56,
    y: 37.06,
    width: 41.44,
    height: 41.44,
    delayMs: 520,
    moveMs: 460,
    tx: -5.728,
    ty: -7.745,
    rotDeg: -3,
  },
  {
    id: "tl-arc-outer",
    source: BRAND_MARK_ASSETS.tlArcOuter,
    x: 13.84,
    y: 16.34,
    width: 62.16,
    height: 62.16,
    delayMs: 460,
    moveMs: 460,
    tx: -8.655,
    ty: -11.75,
    rotDeg: -6,
  },
];

function AnimatedMarkPiece({
  piece,
  reducedMotion,
}: {
  piece: MarkPieceSpec;
  reducedMotion: boolean;
}) {
  const tx = useSharedValue(reducedMotion ? piece.tx : 0);
  const ty = useSharedValue(reducedMotion ? piece.ty : 0);
  const rot = useSharedValue(reducedMotion ? piece.rotDeg : 0);

  useEffect(() => {
    if (reducedMotion) {
      tx.set(piece.tx);
      ty.set(piece.ty);
      rot.set(piece.rotDeg);
      return;
    }

    const animateOnce = (target: number) =>
      withDelay(
        piece.delayMs,
        withTiming(target, {
          duration: piece.moveMs,
          easing: OVERSHOOT_EASING,
        }),
      );

    tx.set(animateOnce(piece.tx));
    ty.set(animateOnce(piece.ty));
    rot.set(animateOnce(piece.rotDeg));

    return () => {
      cancelAnimation(tx);
      cancelAnimation(ty);
      cancelAnimation(rot);
    };
  }, [piece, reducedMotion, rot, tx, ty]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: tx.value },
      { translateY: ty.value },
      { rotate: `${rot.value}deg` },
    ],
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

function AnimatedTopRightWedge({ reducedMotion }: { reducedMotion: boolean }) {
  const tx = useSharedValue(reducedMotion ? 9.003 : 0);
  const ty = useSharedValue(reducedMotion ? -9.804 : 0);
  const rot = useSharedValue(reducedMotion ? 14 : 0);

  useEffect(() => {
    if (reducedMotion) {
      tx.set(9.003);
      ty.set(-9.804);
      rot.set(14);
      return;
    }

    const animateTranslate = (target: number) =>
      withDelay(
        340,
        withTiming(target, { duration: 500, easing: OVERSHOOT_EASING }),
      );

    tx.set(animateTranslate(9.003));
    ty.set(animateTranslate(-9.804));
    rot.set(
      withSequence(
        withDelay(
          200,
          withTiming(-2.5, {
            duration: 80,
            easing: Easing.inOut(Easing.ease),
          }),
        ),
        withTiming(2, { duration: 60, easing: Easing.in(Easing.ease) }),
        withTiming(17, { duration: 340, easing: Easing.out(Easing.ease) }),
        withTiming(14, { duration: 160, easing: Easing.inOut(Easing.ease) }),
      ),
    );

    return () => {
      cancelAnimation(tx);
      cancelAnimation(ty);
      cancelAnimation(rot);
    };
  }, [reducedMotion, rot, tx, ty]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: tx.value },
      { translateY: ty.value },
      { rotate: `${rot.value}deg` },
    ],
  }));

  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          left: 76,
          top: 16.34,
          width: 62.16,
          height: 62.16,
        },
        animatedStyle,
      ]}
    >
      <Image
        source={BRAND_MARK_ASSETS.trWedge}
        contentFit="contain"
        style={{ width: 62.16, height: 62.16 }}
      />
    </Animated.View>
  );
}

/**
 * Animated 8-piece Q!? mark that plays once on mount, wobbling and bursting into its exploded 404 pose.
 * Respects the OS reduced-motion setting by rendering the static exploded pose immediately.
 */
export function NotFoundMark() {
  const reducedMotion = useReducedMotion();

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Page not found mark"
      style={{ width: 152, height: 157, overflow: "visible" }}
    >
      {MARK_PIECES.map((piece) => (
        <AnimatedMarkPiece
          key={piece.id}
          piece={piece}
          reducedMotion={reducedMotion}
        />
      ))}
      <AnimatedTopRightWedge reducedMotion={reducedMotion} />
    </View>
  );
}
