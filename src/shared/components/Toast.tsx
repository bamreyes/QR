import { Check, Info, X } from "lucide-react-native";
import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppText } from "@/shared/components/AppText";
import { COLORS } from "@/shared/theme/tokens";

export type ToastVariant = "success" | "info" | "error";

export interface ToastProps {
  visible: boolean;
  message: string;
  variant?: ToastVariant;
  durationMs?: number;
  onHide?: () => void;
}

const SHOW_SPRING = {
  damping: 18,
  stiffness: 260,
  mass: 0.7,
};

const HIDE_TIMING = {
  duration: 180,
  easing: Easing.out(Easing.quad),
};

function ToastIconBadge({ variant }: { variant: ToastVariant }) {
  if (variant === "success") {
    return (
      <View className="h-6 w-6 items-center justify-center rounded-full bg-volt">
        <Check size={14} color={COLORS.text.onVolt} strokeWidth={2.75} />
      </View>
    );
  }

  if (variant === "error") {
    return (
      <View className="h-6 w-6 items-center justify-center rounded-full bg-danger">
        <X size={14} color={COLORS.text.inverse} strokeWidth={2.75} />
      </View>
    );
  }

  return (
    <View className="h-6 w-6 items-center justify-center rounded-full bg-surface-subtle">
      <Info size={14} color={COLORS.text.primary} strokeWidth={2.5} />
    </View>
  );
}

/**
 * Top-floating Ink capsule toast that drops below the status bar and auto-dismisses.
 *
 * @param props - Visibility flag, message text, semantic variant, auto-dismiss duration, and hide callback.
 */
export function Toast({
  visible,
  message,
  variant = "success",
  durationMs = 2600,
  onHide,
}: ToastProps) {
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(-20);

  useEffect(() => {
    if (visible) {
      opacity.set(withTiming(1, { duration: 150 }));
      translateY.set(
        reducedMotion
          ? withTiming(0, { duration: 150 })
          : withSpring(0, SHOW_SPRING),
      );

      if (durationMs > 0 && onHide) {
        const timer = setTimeout(onHide, durationMs);
        return () => clearTimeout(timer);
      }
      return;
    }

    opacity.set(withTiming(0, HIDE_TIMING));
    translateY.set(withTiming(-20, HIDE_TIMING));

    return () => {
      cancelAnimation(opacity);
      cancelAnimation(translateY);
    };
  }, [durationMs, onHide, opacity, reducedMotion, translateY, visible]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <View
      pointerEvents="none"
      style={{ top: insets.top + 12 }}
      className="absolute left-5 right-5 z-[200] items-center"
    >
      <Animated.View
        accessibilityLiveRegion="polite"
        style={[
          animatedStyle,
          {
            boxShadow:
              "0px 6px 18px rgba(10, 10, 10, 0.22), 0px 2px 6px rgba(10, 10, 10, 0.12)",
          },
        ]}
        className="flex-row items-center gap-2.5 rounded-full bg-ink py-2.5 pl-2.5 pr-4"
      >
        <ToastIconBadge variant={variant} />
        <AppText variant="bodyMediumEmphasis" className="text-text-inverse">
          {message}
        </AppText>
      </Animated.View>
    </View>
  );
}
