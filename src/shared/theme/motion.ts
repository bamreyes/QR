import { Easing, withSequence, withTiming } from "react-native-reanimated";

const GENTLE_EASE = Easing.bezier(0.25, 0.1, 0.25, 1);
const SOFT_DECEL_EASE = Easing.bezier(0.33, 0, 0.2, 1);
const IRIS_ENTER_EASE = Easing.bezier(0.4, 0, 0.2, 1);
const IRIS_EXIT_EASE = Easing.bezier(0.4, 0, 0.2, 1);

/**
 * Shared Reanimated timing and spring presets so interactive controls share a unified tactile feel.
 */
export const MOTION = {
  pressInTiming: {
    duration: 80,
    easing: Easing.out(Easing.quad),
  },
  pressOutSpring: {
    damping: 16,
    stiffness: 340,
    mass: 0.65,
  },
  softPressInTiming: {
    duration: 110,
    easing: GENTLE_EASE,
  },
  softPressOutTiming: {
    duration: 240,
    easing: SOFT_DECEL_EASE,
  },
  selectionTiming: {
    duration: 220,
    easing: GENTLE_EASE,
  },
  snappySelectTiming: {
    duration: 140,
    easing: Easing.out(Easing.cubic),
  },
  ringInTiming: {
    duration: 260,
    easing: GENTLE_EASE,
  },
  ringOutTiming: {
    duration: 200,
    easing: GENTLE_EASE,
  },
  ringSpring: {
    damping: 18,
    stiffness: 300,
    mass: 0.7,
  },
  surfaceTransition: {
    duration: 280,
    easing: SOFT_DECEL_EASE,
  },
  artworkSettleTiming: {
    duration: 240,
    easing: GENTLE_EASE,
  },
  shakeStepTiming: {
    duration: 48,
    easing: Easing.out(Easing.quad),
  },
  scannerIrisEnter: {
    duration: 460,
    easing: IRIS_ENTER_EASE,
  },
  scannerIrisExit: {
    duration: 380,
    easing: IRIS_EXIT_EASE,
  },
  scannerChromeIn: {
    duration: 300,
    easing: SOFT_DECEL_EASE,
  },
  scannerChromeOut: {
    duration: 150,
    easing: Easing.in(Easing.quad),
  },
  scannerFadeIn: {
    duration: 180,
    easing: SOFT_DECEL_EASE,
  },
  scannerFadeOut: {
    duration: 150,
    easing: Easing.in(Easing.quad),
  },
  cameraShutterOpen: {
    duration: 180,
    easing: SOFT_DECEL_EASE,
  },
  cameraShutterClose: {
    duration: 60,
    easing: Easing.out(Easing.quad),
  },
} as const;

/**
 * Builds a damped horizontal shake animation sequence for validation and error feedback.
 *
 * @param amplitude - Peak horizontal offset in pixels (defaults to `4`).
 * @returns Reanimated `withSequence` animation value.
 */
export function createShakeSequence(amplitude = 4) {
  return withSequence(
    withTiming(-amplitude, MOTION.shakeStepTiming),
    withTiming(amplitude, MOTION.shakeStepTiming),
    withTiming(-amplitude * 0.75, MOTION.shakeStepTiming),
    withTiming(amplitude * 0.625, MOTION.shakeStepTiming),
    withTiming(-amplitude * 0.25, MOTION.shakeStepTiming),
    withTiming(0, MOTION.shakeStepTiming),
  );
}
