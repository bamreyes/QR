import { AlertTriangle } from "lucide-react-native";
import type { ReactNode } from "react";
import { Modal, Pressable, View } from "react-native";

import { AppText } from "@/shared/components/AppText";
import { Button } from "@/shared/components/Button";
import { COLORS } from "@/shared/theme/tokens";

export interface ConfirmDialogCardProps {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  preview?: ReactNode;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialogCard({
  title,
  description,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  preview,
  onCancel,
  onConfirm,
}: ConfirmDialogCardProps) {
  return (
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
          {title}
        </AppText>
        <AppText
          variant="bodyMedium"
          className="text-text-secondary dark:text-neutral-400"
        >
          {description}
        </AppText>
      </View>

      {preview}

      <View className="flex-row gap-2.5 pt-0.5">
        <View className="flex-1">
          <Button
            label={cancelLabel}
            variant="surface"
            fullWidth
            onPress={onCancel}
          />
        </View>
        <View className="flex-1">
          <Button
            label={confirmLabel}
            variant="danger"
            fullWidth
            onPress={onConfirm}
          />
        </View>
      </View>
    </View>
  );
}

export interface ConfirmDialogProps extends ConfirmDialogCardProps {
  visible: boolean;
}

export function ConfirmDialog({
  visible,
  onCancel,
  ...cardProps
}: ConfirmDialogProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <View className="flex-1 items-center justify-center px-6">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close dialog"
          onPress={onCancel}
          className="absolute inset-0 bg-[#0A0A0A]/60"
        />
        <ConfirmDialogCard onCancel={onCancel} {...cardProps} />
      </View>
    </Modal>
  );
}
