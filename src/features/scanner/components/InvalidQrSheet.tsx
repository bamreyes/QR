import { X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Modal, Pressable, View } from "react-native";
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
import { Button } from "@/shared/components/Button";
import { COLORS } from "@/shared/theme/tokens";

export interface InvalidQrSheetProps {
  visible: boolean;
  onScanAgain: () => void;
  onUploadFromGallery: () => void;
}

const SHEET_SPRING = {
  damping: 22,
  stiffness: 260,
  mass: 0.75,
};

const CLOSE_MS = 180;

/**
 * Animated bottom modal sheet shown when a scanned or imported QR is not a valid Philippine QRPh code.
 * Matches Figma `3.0.1 Scan QR (Invalid QR Error)`.
 *
 * @param props - Visibility state and recovery action handlers.
 */
export function InvalidQrSheet({
  visible,
  onScanAgain,
  onUploadFromGallery,
}: InvalidQrSheetProps) {
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(visible);

  const backdropOpacity = useSharedValue(0);
  const sheetTranslateY = useSharedValue(280);

  if (visible && !mounted) {
    setMounted(true);
  }

  useEffect(() => {
    if (visible) {
      cancelAnimation(backdropOpacity);
      cancelAnimation(sheetTranslateY);

      backdropOpacity.set(
        withTiming(1, {
          duration: reducedMotion ? 120 : 200,
          easing: Easing.out(Easing.quad),
        }),
      );
      sheetTranslateY.set(
        reducedMotion
          ? withTiming(0, { duration: 120 })
          : withSpring(0, SHEET_SPRING),
      );
      return;
    }

    backdropOpacity.set(
      withTiming(0, {
        duration: CLOSE_MS,
        easing: Easing.in(Easing.quad),
      }),
    );
    sheetTranslateY.set(
      withTiming(280, {
        duration: CLOSE_MS,
        easing: Easing.in(Easing.quad),
      }),
    );

    const timer = setTimeout(() => setMounted(false), CLOSE_MS);
    return () => clearTimeout(timer);
  }, [backdropOpacity, reducedMotion, sheetTranslateY, visible]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetTranslateY.value }],
  }));

  if (!mounted) return null;

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onScanAgain}
    >
      <View className="flex-1 justify-end">
        <Animated.View
          style={backdropStyle}
          className="absolute inset-0 bg-[#0A0A0A]/60"
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Dismiss invalid QR dialog"
            onPress={onScanAgain}
            className="flex-1"
          />
        </Animated.View>

        <Animated.View
          style={[
            sheetStyle,
            { paddingBottom: Math.max(insets.bottom, 32) },
          ]}
          className="items-center gap-4 rounded-t-[28px] bg-white px-5 pt-3"
        >
          <View className="h-1 w-9 rounded-full bg-surface-border" />

          <View className="h-12 w-12 items-center justify-center rounded-[16px] bg-[#FEE2E2]">
            <X size={22} color={COLORS.status.danger} strokeWidth={2.5} />
          </View>

          <View className="w-full items-center gap-1.5">
            <AppText
              variant="h2"
              className="text-center text-text-primary"
            >
              Not a payment QR code
            </AppText>
            <AppText
              variant="bodyMedium"
              className="text-center text-text-secondary"
            >
              Q!? only supports Philippine QRPh bank and InstaPay QR codes.
            </AppText>
          </View>

          <View className="w-full gap-2 pt-1">
            <Button
              label="Scan Again"
              variant="volt"
              fullWidth
              onPress={onScanAgain}
            />
            <Button
              label="Upload from Gallery"
              variant="white"
              fullWidth
              onPress={onUploadFromGallery}
              style={{
                backgroundColor: COLORS.surface.subtle,
                boxShadow: "none",
              }}
            />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}
