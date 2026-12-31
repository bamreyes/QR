import {
  AlertTriangle,
  CheckCircle2,
  PencilLine,
  Trash2,
} from "lucide-react-native";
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

import { getBankMetadata } from "@/lib/banks/bankRegistry";
import { maskAccountNumber } from "@/lib/qr/formatQrDisplay";
import { AppText } from "@/shared/components/AppText";
import { Button } from "@/shared/components/Button";
import { CardBanner } from "@/shared/components/CardBanner";
import { PatternIcon } from "@/shared/components/PatternIcon";
import { getCardTheme } from "@/shared/theme/cardThemes";
import { COLORS } from "@/shared/theme/tokens";
import type { PersonalQr } from "@/types/qr";

export interface OwnQrOptionsSheetProps {
  visible: boolean;
  qr: PersonalQr | null;
  isPrimary: boolean;
  onClose: () => void;
  onSetPrimary: () => void;
  onEdit: () => void;
  onConfirmDelete: () => void;
}

const SHEET_SPRING = {
  damping: 22,
  stiffness: 260,
  mass: 0.75,
};

const CLOSE_MS = 180;

/**
 * Animated bottom action sheet for managing a personal QR (Set as Default, Edit, Delete),
 * transitioning to a centered confirmation dialog when Delete is chosen.
 */
export function OwnQrOptionsSheet({
  visible,
  qr,
  isPrimary,
  onClose,
  onSetPrimary,
  onEdit,
  onConfirmDelete,
}: OwnQrOptionsSheetProps) {
  const isDark = useColorScheme() === "dark";
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const [mounted, setMounted] = useState(visible);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const backdropOpacity = useSharedValue(0);
  const sheetTranslateY = useSharedValue(320);

  if (visible && !mounted) {
    setMounted(true);
    setConfirmingDelete(false);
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
      withTiming(320, {
        duration: CLOSE_MS,
        easing: Easing.in(Easing.quad),
      }),
    );

    const timer = setTimeout(() => {
      setMounted(false);
      setConfirmingDelete(false);
    }, CLOSE_MS);
    return () => clearTimeout(timer);
  }, [backdropOpacity, reducedMotion, sheetTranslateY, visible]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetTranslateY.value }],
  }));

  if (!mounted || !qr) return null;

  const theme = getCardTheme(qr.themeId);
  const bank = getBankMetadata(qr.bankCode);
  const maskedAccount = maskAccountNumber(qr.accountNumber);
  const subtitle = maskedAccount
    ? `${bank.displayName} · ${maskedAccount}`
    : bank.displayName;
  const iconColor = isDark ? COLORS.text.inverse : COLORS.text.primary;

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={
        confirmingDelete ? () => setConfirmingDelete(false) : onClose
      }
    >
      <View
        className={
          confirmingDelete
            ? "flex-1 items-center justify-center px-6"
            : "flex-1 justify-end"
        }
      >
        <Animated.View
          style={backdropStyle}
          className="absolute inset-0 bg-[#0A0A0A]/60"
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close options"
            onPress={
              confirmingDelete ? () => setConfirmingDelete(false) : onClose
            }
            className="flex-1"
          />
        </Animated.View>

        {confirmingDelete ? (
          <View className="w-full max-w-[340px] gap-4 rounded-[28px] bg-surface-card p-5 dark:bg-neutral-900">
            <View className="h-12 w-12 items-center justify-center self-center rounded-[14px] bg-[#FEE2E2]">
              <AlertTriangle
                size={22}
                color={COLORS.status.danger}
                strokeWidth={2}
              />
            </View>

            <View className="gap-1.5">
              <AppText
                variant="h2"
                className="text-text-primary dark:text-text-inverse"
              >
                Delete {qr.accountName}?
              </AppText>
              <AppText
                variant="bodyMedium"
                className="text-text-secondary dark:text-neutral-400"
              >
                This permanently removes {qr.accountName} from your personal
                QRs. You can scan it again anytime.
              </AppText>
            </View>

            <View className="flex-row items-center gap-3 rounded-[16px] bg-surface-subtle p-3 dark:bg-neutral-800">
              <PatternIcon
                themeId={qr.themeId}
                patternId={qr.patternId}
                size={36}
              />
              <View className="flex-1 gap-0.5">
                <AppText
                  variant="labelLarge"
                  numberOfLines={1}
                  className="text-text-primary dark:text-text-inverse"
                >
                  {qr.accountName}
                </AppText>
                <AppText
                  variant="monoSmall"
                  numberOfLines={1}
                  className="text-text-secondary dark:text-neutral-400"
                >
                  {subtitle}
                </AppText>
              </View>
            </View>

            <View className="flex-row gap-2.5 pt-0.5">
              <View className="flex-1">
                <Button
                  label="Cancel"
                  variant="surface"
                  fullWidth
                  onPress={() => setConfirmingDelete(false)}
                />
              </View>
              <View className="flex-1">
                <Button
                  label="Delete"
                  variant="danger"
                  fullWidth
                  onPress={onConfirmDelete}
                />
              </View>
            </View>
          </View>
        ) : (
          <Animated.View
            style={[
              sheetStyle,
              { paddingBottom: Math.max(insets.bottom, 24) },
            ]}
            className="gap-3 rounded-t-[28px] bg-surface-card px-5 pt-3 dark:bg-neutral-900"
          >
            <View className="h-1 w-9 self-center rounded-full bg-surface-border dark:bg-neutral-700" />

            <CardBanner
              themeId={qr.themeId}
              patternId={qr.patternId}
              size="banner"
            >
              <View className="gap-0.5">
                <AppText
                  variant="h3"
                  numberOfLines={1}
                  style={{ color: theme.text }}
                >
                  {qr.accountName}
                </AppText>
                <AppText
                  variant="monoSmall"
                  numberOfLines={1}
                  style={{ color: theme.subtext }}
                >
                  {subtitle}
                </AppText>
              </View>
            </CardBanner>

            <View>
              <Pressable
                disabled={isPrimary}
                onPress={onSetPrimary}
                accessibilityRole="button"
                accessibilityState={{ disabled: isPrimary }}
                accessibilityLabel={
                  isPrimary ? "Already default QR" : "Set as Default"
                }
                className={[
                  "flex-row items-center justify-between border-b border-surface-border/60 px-1 py-4 dark:border-neutral-800",
                  isPrimary ? "" : "active:opacity-65",
                ].join(" ")}
              >
                <View
                  className={[
                    "flex-row items-center gap-3.5",
                    isPrimary ? "opacity-55" : "",
                  ].join(" ")}
                >
                  <CheckCircle2
                    size={20}
                    color={iconColor}
                    strokeWidth={2}
                  />
                  <AppText
                    variant="labelLarge"
                    className="text-text-primary dark:text-text-inverse"
                  >
                    Set as Default
                  </AppText>
                </View>
                {isPrimary ? (
                  <View className="rounded-full bg-volt px-2.5 py-0.5">
                    <AppText
                      variant="monoOverline"
                      className="text-text-on-volt"
                    >
                      DEFAULT
                    </AppText>
                  </View>
                ) : null}
              </Pressable>

              <Pressable
                onPress={onEdit}
                accessibilityRole="button"
                accessibilityLabel="Edit personal QR"
                className="flex-row items-center gap-3.5 border-b border-surface-border/60 px-1 py-4 active:opacity-65 dark:border-neutral-800"
              >
                <PencilLine size={20} color={iconColor} strokeWidth={2} />
                <AppText
                  variant="labelLarge"
                  className="text-text-primary dark:text-text-inverse"
                >
                  Edit
                </AppText>
              </Pressable>

              <Pressable
                onPress={() => setConfirmingDelete(true)}
                accessibilityRole="button"
                accessibilityLabel="Delete personal QR"
                className="flex-row items-center gap-3.5 px-1 py-4 active:opacity-65"
              >
                <Trash2
                  size={20}
                  color={COLORS.status.danger}
                  strokeWidth={2}
                />
                <AppText variant="labelLarge" className="text-danger">
                  Delete
                </AppText>
              </Pressable>
            </View>
          </Animated.View>
        )}
      </View>
    </Modal>
  );
}
