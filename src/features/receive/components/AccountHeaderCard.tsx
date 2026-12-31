import { Copy, MoreHorizontal } from "lucide-react-native";
import { memo } from "react";
import { Pressable, View, useColorScheme } from "react-native";

import { getBankMetadata } from "@/lib/banks/bankRegistry";
import { maskAccountNumber } from "@/lib/qr/formatQrDisplay";
import { AppText } from "@/shared/components/AppText";
import { PatternIcon } from "@/shared/components/PatternIcon";
import { COLORS } from "@/shared/theme/tokens";
import type { PersonalQr } from "@/types/qr";

export interface AccountHeaderCardProps {
  qr: PersonalQr;
  onPressOptions: () => void;
  onPressCopyAccount?: () => void;
}

/**
 * Active personal QR summary card showing its pattern icon, account label, masked
 * account number (with optional copy icon), and an options overflow trigger.
 *
 * @param props - Active personal QR record, options sheet trigger, and optional copy handler.
 */
export const AccountHeaderCard = memo(function AccountHeaderCard({
  qr,
  onPressOptions,
  onPressCopyAccount,
}: AccountHeaderCardProps) {
  const isDark = useColorScheme() === "dark";
  const bank = getBankMetadata(qr.bankCode);
  const maskedAccount = maskAccountNumber(qr.accountNumber);

  return (
    <View className="flex-row items-center gap-3 rounded-[20px] bg-surface-card p-3.5 dark:bg-neutral-900">
      <PatternIcon themeId={qr.themeId} patternId={qr.patternId} size={42} />

      <View className="flex-1 gap-0.5">
        <AppText
          variant="h4"
          numberOfLines={1}
          className="text-text-primary dark:text-text-inverse"
        >
          {qr.accountName}
        </AppText>
        <View className="flex-row items-center gap-1.5">
          <AppText
            variant="monoSmall"
            numberOfLines={1}
            className="shrink text-text-secondary dark:text-neutral-400"
          >
            {maskedAccount ? `Acct. no.: ${maskedAccount}` : bank.displayName}
          </AppText>
          {maskedAccount && onPressCopyAccount ? (
            <Pressable
              onPress={onPressCopyAccount}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Copy account number"
              className="active:opacity-60"
            >
              <Copy
                size={12}
                color={isDark ? COLORS.neutral[400] : COLORS.text.secondary}
                strokeWidth={2}
              />
            </Pressable>
          ) : null}
        </View>
      </View>

      <Pressable
        onPress={onPressOptions}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Account options"
        className="h-8 w-8 items-center justify-center active:opacity-60"
      >
        <MoreHorizontal
          size={18}
          color={isDark ? COLORS.text.inverse : COLORS.text.primary}
          strokeWidth={2}
        />
      </Pressable>
    </View>
  );
});
