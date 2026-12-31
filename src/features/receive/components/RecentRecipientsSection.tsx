import { ChevronRight, ScanFace } from "lucide-react-native";
import { memo } from "react";
import { Pressable, View, useColorScheme } from "react-native";

import type { RecentRecipientPreview } from "@/features/receive/hooks/useReceive";
import { getBankMetadata } from "@/lib/banks/bankRegistry";
import { maskAccountNumber } from "@/lib/qr/formatQrDisplay";
import { AppText } from "@/shared/components/AppText";
import { PatternIcon } from "@/shared/components/PatternIcon";
import { COLORS } from "@/shared/theme/tokens";

export interface RecentRecipientsSectionProps {
  recipients: readonly RecentRecipientPreview[];
  onPressSeeAll: () => void;
  onPressRecipient: (id: string) => void;
  onPressScan: () => void;
}

/**
 * Recent recipients section shown below the primary QR area on My QRs, switching
 * between the saved-recipients list and the compact empty-state prompt.
 *
 * @param props - Recent recipient previews and navigation/scan handlers.
 */
export const RecentRecipientsSection = memo(function RecentRecipientsSection({
  recipients,
  onPressSeeAll,
  onPressRecipient,
  onPressScan,
}: RecentRecipientsSectionProps) {
  const isDark = useColorScheme() === "dark";
  const hasRecents = recipients.length > 0;

  return (
    <View className="gap-2 pt-1">
      <View className="flex-row items-center justify-between px-0.5">
        <AppText
          variant="bodySmallEmphasis"
          className="text-text-secondary dark:text-neutral-400"
        >
          Recent
        </AppText>

        {hasRecents ? (
          <Pressable
            onPress={onPressSeeAll}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="See all recipients"
            className="flex-row items-center gap-0.5 active:opacity-70"
          >
            <AppText
              variant="bodySmall"
              className="text-text-secondary dark:text-neutral-400"
            >
              See all
            </AppText>
            <ChevronRight
              size={14}
              color={isDark ? COLORS.neutral[400] : COLORS.text.secondary}
              strokeWidth={2}
            />
          </Pressable>
        ) : null}
      </View>

      {!hasRecents ? (
        <View className="flex-row items-center gap-3 rounded-[22px] bg-surface-card p-3.5 dark:bg-neutral-900">
          <View className="h-11 w-11 items-center justify-center rounded-[14px] bg-surface-subtle dark:bg-neutral-800">
            <ScanFace
              size={22}
              color={isDark ? COLORS.text.inverse : COLORS.text.primary}
              strokeWidth={1.9}
            />
          </View>

          <View className="min-w-0 flex-1 gap-0.5">
            <AppText
              variant="bodyMediumEmphasis"
              numberOfLines={1}
              className="text-text-primary dark:text-text-inverse"
            >
              No recents yet
            </AppText>
            <AppText
              variant="monoSmall"
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
              className="text-text-secondary dark:text-neutral-400"
            >
              Save recipients to pay fast
            </AppText>
          </View>

          <Pressable
            onPress={onPressScan}
            accessibilityRole="button"
            accessibilityLabel="Scan recipient QR"
            className="rounded-xl bg-surface-subtle px-4 py-2 active:opacity-75 dark:bg-neutral-800"
          >
            <AppText
              variant="labelSmall"
              className="text-text-primary dark:text-text-inverse"
            >
              Scan
            </AppText>
          </Pressable>
        </View>
      ) : (
        <View className="rounded-[22px] bg-surface-card px-4 py-1 dark:bg-neutral-900">
          {recipients.map((recipient, index) => {
            const bank = getBankMetadata(recipient.bankCode);
            const maskedAccount = maskAccountNumber(recipient.accountNumber);
            const isLast = index === recipients.length - 1;

            return (
              <Pressable
                key={recipient.id}
                onPress={() => onPressRecipient(recipient.id)}
                accessibilityRole="button"
                accessibilityLabel={`Open ${recipient.displayName}`}
                className={[
                  "flex-row items-center gap-3 py-3 active:opacity-75",
                  isLast
                    ? ""
                    : "border-b border-surface-border/60 dark:border-neutral-800",
                ].join(" ")}
              >
                <PatternIcon
                  themeId={recipient.themeId}
                  patternId={recipient.patternId}
                  size={38}
                />

                <View className="flex-1 gap-0.5">
                  <AppText
                    variant="bodyMediumEmphasis"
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
                    {maskedAccount
                      ? `${bank.displayName} · ${maskedAccount}`
                      : bank.displayName}
                  </AppText>
                </View>

                <ChevronRight
                  size={16}
                  color={isDark ? COLORS.neutral[500] : COLORS.text.tertiary}
                  strokeWidth={2}
                />
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
});
