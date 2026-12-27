import { memo } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";

import { formatPesoValue } from "@/lib/qr/amountKeypad";
import { AppText } from "@/shared/components/AppText";

export interface AmountBannerProps {
  amount: number;
  label?: string | null;
  footnote?: string | null;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

const TABULAR_NUMS_STYLE = { fontVariant: ["tabular-nums"] as const };

/**
 * High-contrast dark capsule displaying an overline label, a formatted peso amount in Volt,
 * and an optional footnote.
 *
 * @param props - Numeric peso amount, optional overline label (defaults to `"AMOUNT TO PAY"`), optional footnote, and container styling.
 */
export const AmountBanner = memo(function AmountBanner({
  amount,
  label = "AMOUNT TO PAY",
  footnote = "Transfer fees may apply",
  className = "",
  style,
}: AmountBannerProps) {
  return (
    <View
      style={style}
      className={[
        "w-full items-center gap-1 rounded-[20px] bg-ink px-5 py-4",
        className,
      ].join(" ")}
    >
      {label ? (
        <AppText variant="monoOverline" className="text-white/60">
          {label}
        </AppText>
      ) : null}
      <AppText
        variant="displaySmall"
        style={TABULAR_NUMS_STYLE}
        className="text-volt"
      >
        ₱ {formatPesoValue(amount)}
      </AppText>
      {footnote ? (
        <AppText variant="monoSmall" className="text-white/60">
          {footnote}
        </AppText>
      ) : null}
    </View>
  );
});
