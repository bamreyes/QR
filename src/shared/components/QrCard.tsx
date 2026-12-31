import { Maximize2 } from "lucide-react-native";
import { memo, useMemo } from "react";
import { Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import { Circle, G, Path, Rect, Svg } from "react-native-svg";

import { buildBauhausQrGeometry } from "@/lib/qr/bauhausQrGeometry";
import { AppText } from "@/shared/components/AppText";
import { getQrThemeInk } from "@/shared/theme/cardThemes";
import { COLORS } from "@/shared/theme/tokens";
import type { ResolvedCardThemeId } from "@/types/qr";

export interface QrCardProps {
  payload: string;
  themeId?: ResolvedCardThemeId;
  indexLabel?: string;
  onPressExpand?: () => void;
  qrSize?: number;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Pure-white quiet-zone QR code container with optional index label and expand button.
 * Renders a Swiss Bauhaus liquid-connected QR matrix in `#0A0A0A` with theme-tinted
 * Bauhaus quarter-circle finder eyes (Color Eyes) and corner registration crop marks
 * on `#FFFFFF` to preserve universal scanner contrast across themes.
 *
 * @param props - Encoded EMVCo payload, optional card theme ID, index label, expand handler, QR pixel size, and container styling.
 */
export const QrCard = memo(function QrCard({
  payload,
  themeId = "obsidian",
  indexLabel,
  onPressExpand,
  qrSize = 212,
  className = "",
  style,
}: QrCardProps) {
  const showTopRow = Boolean(indexLabel || onPressExpand);

  const { dataInk, eyeOuter, eyeInner, cropMark } = useMemo(
    () => getQrThemeInk(themeId),
    [themeId],
  );

  const geometry = useMemo(
    () => buildBauhausQrGeometry(payload, "M"),
    [payload],
  );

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

      <View className="items-center justify-center p-1">
        <Svg
          width={qrSize}
          height={qrSize}
          viewBox={`0 0 ${geometry.viewSize} ${geometry.viewSize}`}
        >
          {/* Pure-white quiet zone */}
          <Rect
            x={0}
            y={0}
            width={geometry.viewSize}
            height={geometry.viewSize}
            fill={COLORS.base.white}
          />

          {/* Swiss registration corner crop marks */}
          <Path
            d={geometry.cropMarksPath}
            fill="none"
            stroke={cropMark}
            strokeOpacity={0.55}
            strokeWidth={1.3}
            strokeLinecap="round"
          />

          {/* Liquid-connected QR data modules (single combined path for 60fps RN SVG) */}
          <Path d={geometry.liquidDataPath} fill={dataInk} />

          {/* Bauhaus quarter-circle Color Eyes */}
          <G>
            {geometry.finderEyes.map((eye, idx) => (
              <G key={idx}>
                <Path d={eye.outerPath} fill={eyeOuter} />
                <Rect
                  x={eye.innerRect.x}
                  y={eye.innerRect.y}
                  width={eye.innerRect.size}
                  height={eye.innerRect.size}
                  rx={eye.innerRect.rx}
                  fill={COLORS.base.white}
                />
                <Circle
                  cx={eye.coreCircle.cx}
                  cy={eye.coreCircle.cy}
                  r={eye.coreCircle.r}
                  fill={eyeInner}
                />
              </G>
            ))}
          </G>
        </Svg>
      </View>
    </View>
  );
});
