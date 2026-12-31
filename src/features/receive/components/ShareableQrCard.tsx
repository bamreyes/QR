import { Image } from "expo-image";
import type { ComponentRef, RefObject } from "react";
import { View } from "react-native";

import { getBankMetadata } from "@/lib/banks/bankRegistry";
import { maskAccountNumber } from "@/lib/qr/formatQrDisplay";
import { AmountBanner } from "@/shared/components/AmountBanner";
import { AppText } from "@/shared/components/AppText";
import { CardBanner } from "@/shared/components/CardBanner";
import { QrCard } from "@/shared/components/QrCard";
import { getCardTheme } from "@/shared/theme/cardThemes";
import type { PersonalQr } from "@/types/qr";

const LOGO_MARK_DARK = require("@/assets/images/logo_mark_dark.webp");

export interface ShareableQrCardProps {
  captureRef: RefObject<ComponentRef<typeof View> | null>;
  qr: PersonalQr;
  payload: string;
  amount: number | null;
}

/**
 * Offscreen export layout rendered for crisp PNG capture when saving or sharing a personal QR.
 */
export function ShareableQrCard({
  captureRef,
  qr,
  payload,
  amount,
}: ShareableQrCardProps) {
  const theme = getCardTheme(qr.themeId);
  const bank = getBankMetadata(qr.bankCode);
  const maskedAccount = maskAccountNumber(qr.accountNumber);

  return (
    <View
      pointerEvents="none"
      style={{ position: "absolute", left: -9999, top: 0, opacity: 1 }}
    >
      <View
        ref={captureRef}
        collapsable={false}
        style={{ width: 371 }}
        className="gap-2 bg-canvas p-4"
      >
        <CardBanner
          themeId={qr.themeId}
          patternId={qr.patternId}
          size="banner"
        >
          <View className="gap-0.5">
            <AppText
              variant="h4"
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
              {maskedAccount
                ? `${bank.displayName} · ${maskedAccount}`
                : bank.displayName}
            </AppText>
          </View>
        </CardBanner>

        <QrCard payload={payload} themeId={qr.themeId} qrSize={240} />

        {amount !== null ? (
          <AmountBanner
            amount={amount}
            label={null}
            footnote="Transfer fees may apply"
          />
        ) : null}

        <View className="flex-row items-center justify-between pt-1">
          <Image
            source={LOGO_MARK_DARK}
            style={{ width: 20, height: 20 }}
            contentFit="contain"
          />
          <AppText variant="monoSmall" className="text-text-secondary">
            Scan with any bank app
          </AppText>
        </View>
      </View>
    </View>
  );
}
