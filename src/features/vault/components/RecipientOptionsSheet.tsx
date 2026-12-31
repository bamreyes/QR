import {
  Copy,
  PencilLine,
  ScanQrCode,
  Star,
  StarOff,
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

import { maskAccountNumber } from "@/lib/qr/formatQrDisplay";
import type { RecipientListItem } from "@/lib/vault/vaultListHelpers";
import { AppText } from "@/shared/components/AppText";
import { CardBanner } from "@/shared/components/CardBanner";
import { ConfirmDialogCard } from "@/shared/components/ConfirmDialog";
import { PatternIcon } from "@/shared/components/PatternIcon";
import { getCardTheme } from "@/shared/theme/cardThemes";
import { COLORS } from "@/shared/theme/tokens";

export interface RecipientOptionsSheetProps {
  visible: boolean;
  item: RecipientListItem | null;
  onClose: () => void;
  onCopyAccountNumber: () => void;
  onAddQr: () => void;
  onToggleFavorite: () => void;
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
 * Animated bottom action sheet for managing a Vault recipient (Open & Stage, Add QR,
 * Favorite toggle, Edit, Delete), transitioning to a centered confirmation dialog when Delete is chosen.
 */
export function RecipientOptionsSheet({
  visible,
  item,
  onClose,
  onCopyAccountNumber,
  onAddQr,
  onToggleFavorite,
  onEdit,
  onConfirmDelete,
}: RecipientOptionsSheetProps) {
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

  if (!mounted || !item) return null;

  const { recipient, defaultQr, qrCount } = item;
  const themeId = defaultQr?.themeId ?? "neutral";
  const patternId = defaultQr?.patternId ?? "origami";
  const theme = getCardTheme(themeId);
  const qrCountText =
    qrCount === 0
      ? "No saved QR"
      : `${qrCount} Saved ${qrCount === 1 ? "QR" : "QRs"}`;
  const subtitle = `${recipient.category} · ${qrCountText}`;
  const maskedAccount = maskAccountNumber(defaultQr?.accountNumber ?? null);
  const iconColor = isDark ? COLORS.text.inverse : COLORS.text.primary;

  const deleteDescription =
    qrCount === 0
      ? `This permanently removes ${recipient.displayName} from your Vault. You can add them again anytime.`
      : qrCount === 1
        ? `This permanently removes ${recipient.displayName} and 1 saved QR from your Vault. You can scan it again anytime.`
        : `This permanently removes ${recipient.displayName} and all ${qrCount} saved QRs from your Vault. You can scan it again anytime.`;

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
          <ConfirmDialogCard
            title={`Delete ${recipient.displayName}?`}
            description={deleteDescription}
            preview={
              <View className="flex-row items-center gap-3 rounded-[16px] bg-surface-subtle p-3 dark:bg-neutral-800">
                <PatternIcon
                  themeId={themeId}
                  patternId={patternId}
                  size={36}
                />
                <View className="flex-1 gap-0.5">
                  <AppText
                    variant="labelLarge"
                    numberOfLines={1}
                    className="text-text-primary dark:text-text-inverse"
                  >
                    {recipient.displayName}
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
            }
            onCancel={() => setConfirmingDelete(false)}
            onConfirm={onConfirmDelete}
          />
        ) : (
          <Animated.View
            style={[
              sheetStyle,
              { paddingBottom: Math.max(insets.bottom, 24) },
            ]}
            className="gap-3 rounded-t-[28px] bg-surface-card px-5 pt-3 dark:bg-neutral-900"
          >
            <View className="h-1 w-9 self-center rounded-full bg-surface-border dark:bg-neutral-700" />

            <CardBanner themeId={themeId} patternId={patternId} size="banner">
              <View className="gap-0.5">
                <AppText
                  variant="h3"
                  numberOfLines={1}
                  style={{ color: theme.text }}
                >
                  {recipient.displayName}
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
              {defaultQr?.accountNumber ? (
                <Pressable
                  onPress={onCopyAccountNumber}
                  accessibilityRole="button"
                  accessibilityLabel="Copy account number"
                  className="flex-row items-center justify-between border-b border-surface-border/60 px-1 py-4 active:opacity-65 dark:border-neutral-800"
                >
                  <View className="flex-row items-center gap-3.5">
                    <Copy size={20} color={iconColor} strokeWidth={2} />
                    <AppText
                      variant="labelLarge"
                      className="text-text-primary dark:text-text-inverse"
                    >
                      Copy Account No.
                    </AppText>
                  </View>
                  {maskedAccount ? (
                    <AppText
                      variant="monoSmall"
                      className="text-text-secondary dark:text-neutral-400"
                    >
                      {maskedAccount}
                    </AppText>
                  ) : null}
                </Pressable>
              ) : null}

              <Pressable
                onPress={onAddQr}
                accessibilityRole="button"
                accessibilityLabel="Add QR"
                className="flex-row items-center gap-3.5 border-b border-surface-border/60 px-1 py-4 active:opacity-65 dark:border-neutral-800"
              >
                <ScanQrCode size={20} color={iconColor} strokeWidth={2} />
                <AppText
                  variant="labelLarge"
                  className="text-text-primary dark:text-text-inverse"
                >
                  Add QR
                </AppText>
              </Pressable>

              <Pressable
                onPress={onToggleFavorite}
                accessibilityRole="button"
                accessibilityLabel={
                  recipient.isPinned ? "Remove Favorite" : "Add to Favorites"
                }
                className="flex-row items-center gap-3.5 border-b border-surface-border/60 px-1 py-4 active:opacity-65 dark:border-neutral-800"
              >
                {recipient.isPinned ? (
                  <StarOff size={20} color={iconColor} strokeWidth={2} />
                ) : (
                  <Star size={20} color={iconColor} strokeWidth={2} />
                )}
                <AppText
                  variant="labelLarge"
                  className="text-text-primary dark:text-text-inverse"
                >
                  {recipient.isPinned ? "Remove Favorite" : "Add to Favorites"}
                </AppText>
              </Pressable>

              <Pressable
                onPress={onEdit}
                accessibilityRole="button"
                accessibilityLabel="Edit recipient"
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
                accessibilityLabel="Delete recipient"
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
