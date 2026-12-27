import { Camera, ChevronRight, ImagePlus } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Modal, Pressable, View, useColorScheme } from "react-native";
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

export interface QrSourceSheetProps {
  visible: boolean;
  onClose: () => void;
  onOpenScanner: () => void;
  onPickImage: () => void;
  title?: string;
  subtitle?: string;
}

const SHEET_SPRING = {
  damping: 22,
  stiffness: 260,
  mass: 0.75,
};

const CLOSE_MS = 180;

/**
 * Bottom action sheet for selecting how to import a QR PH code (live camera scanner or saved gallery image).
 * Unmounts modal content once dismissed to keep idle layout overhead at zero.
 *
 * @param props - Visibility state, close handler, scanner/gallery action callbacks, and optional copy overrides.
 */
export function QrSourceSheet({
  visible,
  onClose,
  onOpenScanner,
  onPickImage,
  title = "Add QR Code",
  subtitle = "Choose how to import a QR PH code",
}: QrSourceSheetProps) {
  const isDark = useColorScheme() === "dark";
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(visible);

  const backdropOpacity = useSharedValue(0);
  const sheetTranslateY = useSharedValue(260);

  if (visible && !mounted) {
    setMounted(true);
  }

  useEffect(() => {
    if (visible) {
      backdropOpacity.set(
        withTiming(1, { duration: reducedMotion ? 100 : 180 }),
      );
      sheetTranslateY.set(
        reducedMotion
          ? withTiming(0, { duration: 100 })
          : withSpring(0, SHEET_SPRING),
      );
      return;
    }

    if (!mounted) {
      return;
    }

    backdropOpacity.set(
      withTiming(0, { duration: CLOSE_MS, easing: Easing.out(Easing.quad) }),
    );
    sheetTranslateY.set(
      withTiming(260, { duration: CLOSE_MS, easing: Easing.out(Easing.quad) }),
    );

    const timer = setTimeout(() => {
      setMounted(false);
    }, CLOSE_MS);

    return () => {
      clearTimeout(timer);
      cancelAnimation(backdropOpacity);
      cancelAnimation(sheetTranslateY);
    };
  }, [backdropOpacity, mounted, reducedMotion, sheetTranslateY, visible]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetTranslateY.value }],
  }));

  if (!mounted) {
    return null;
  }

  const iconColor = isDark ? COLORS.text.inverse : COLORS.text.primary;
  const chevronColor = isDark ? COLORS.neutral[500] : COLORS.text.tertiary;

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end">
        <Animated.View
          style={backdropStyle}
          className="absolute inset-0 bg-ink/45"
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close sheet"
            onPress={onClose}
            className="flex-1"
          />
        </Animated.View>

        <Animated.View
          style={[
            sheetStyle,
            {
              paddingBottom: Math.max(insets.bottom, 20),
            },
          ]}
          className="rounded-t-[28px] bg-surface-card px-5 pt-3 dark:bg-neutral-900"
        >
          {/* Handle bar */}
          <View className="mb-4 h-1 w-9 self-center rounded-full bg-surface-border dark:bg-neutral-700" />

          {/* Header */}
          <View className="mb-3 gap-0.5 px-1">
            <AppText
              variant="h3"
              className="text-text-primary dark:text-text-inverse"
            >
              {title}
            </AppText>
            <AppText
              variant="bodyMedium"
              className="text-text-secondary dark:text-neutral-400"
            >
              {subtitle}
            </AppText>
          </View>

          {/* Option 1: Scan with Camera */}
          <Pressable
            onPress={onOpenScanner}
            accessibilityRole="button"
            accessibilityLabel="Scan with Camera"
            className="flex-row items-center gap-3.5 rounded-2xl px-1 py-3.5 active:opacity-70"
          >
            <View className="h-11 w-11 items-center justify-center rounded-2xl bg-volt">
              <Camera size={20} color={COLORS.text.onVolt} strokeWidth={2.2} />
            </View>
            <View className="flex-1 gap-0.5">
              <AppText
                variant="bodyLargeEmphasis"
                className="text-text-primary dark:text-text-inverse"
              >
                Scan with Camera
              </AppText>
              <AppText
                variant="bodySmall"
                className="text-text-secondary dark:text-neutral-400"
              >
                Point your camera at a QR PH code
              </AppText>
            </View>
            <ChevronRight size={18} color={chevronColor} strokeWidth={2} />
          </Pressable>

          <View className="h-px w-full bg-surface-muted dark:bg-neutral-800" />

          {/* Option 2: Import Screenshot */}
          <Pressable
            onPress={onPickImage}
            accessibilityRole="button"
            accessibilityLabel="Import Screenshot"
            className="flex-row items-center gap-3.5 rounded-2xl px-1 py-3.5 active:opacity-70"
          >
            <View className="h-11 w-11 items-center justify-center rounded-2xl bg-surface-subtle dark:bg-neutral-800">
              <ImagePlus size={20} color={iconColor} strokeWidth={2} />
            </View>
            <View className="flex-1 gap-0.5">
              <AppText
                variant="bodyLargeEmphasis"
                className="text-text-primary dark:text-text-inverse"
              >
                Import Screenshot
              </AppText>
              <AppText
                variant="bodySmall"
                className="text-text-secondary dark:text-neutral-400"
              >
                Pick a saved QR image from your gallery
              </AppText>
            </View>
            <ChevronRight size={18} color={chevronColor} strokeWidth={2} />
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}
