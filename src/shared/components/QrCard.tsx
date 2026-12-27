import { Maximize2 } from "lucide-react-native";
import { memo } from "react";
import { Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import QRCode from "react-native-qrcode-svg";

import { AppText } from "@/shared/components/AppText";
import { COLORS } from "@/shared/theme/tokens";

export interface QrCardProps {
  payload: string;
  indexLabel?: string;
  onPressExpand?: () => void;
  qrSize?: number;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Pure-white quiet-zone QR code container with optional index label and expand button.
 * Always renders `#000000` modules on `#FFFFFF` to preserve scanner contrast across themes.
 *
 * @param props - Encoded EMVCo payload, optional index label, expand handler, QR pixel size, and container styling.
 */
export const QrCard = memo(function QrCard({
  payload,
  indexLabel,
  onPressExpand,
  qrSize = 212,
  className = "",
  style,
}: QrCardProps) {
  const showTopRow = Boolean(indexLabel || onPressExpand);

  return (
    <View
      style={style}
      className={[
        "w-full items-center justify-center rounded-[24px] bg-white p-6",
        className,
      ].join(" ")}
    >
      {showTopRow ? (
        <View className="mb-3 w-full flex-row items-center justify-between">
          {indexLabel ? (
            <AppText variant="monoSmall" className="text-text-tertiary">
              {indexLabel}
            </AppText>
          ) : (
            <View />
          )}
          {onPressExpand ? (
            <Pressable
              onPress={onPressExpand}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Expand QR code"
              className="h-8 w-8 items-center justify-center rounded-xl bg-surface-subtle active:opacity-75"
            >
              <Maximize2
                size={16}
                color={COLORS.text.primary}
                strokeWidth={2}
              />
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <View className="items-center justify-center p-2">
        <QRCode
          value={payload}
          size={qrSize}
          color={COLORS.base.black}
          backgroundColor={COLORS.base.white}
          ecl="M"
        />
      </View>
    </View>
  );
});
