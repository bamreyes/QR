import { router } from "expo-router";
import { useCallback, useState } from "react";
import { KeyboardAvoidingView, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useReceiveContext } from "@/features/receive/hooks/useReceive";
import { normalizeAmount } from "@/lib/normalize/normalizeAmount";
import { formatPesoValue } from "@/lib/qr/amountKeypad";
import { maskAccountNumber } from "@/lib/qr/formatQrDisplay";
import { AmountInputBar } from "@/shared/components/AmountInputBar";
import { AppText } from "@/shared/components/AppText";
import { Button } from "@/shared/components/Button";
import { PatternIcon } from "@/shared/components/PatternIcon";
import { ScreenHeader } from "@/shared/components/ScreenHeader";

export default function ReceiveAmountScreen() {
  const { state, derived, actions } = useReceiveContext();
  const [draftAmount, setDraftAmount] = useState(state.amountInput);

  const parsedDraft = normalizeAmount(draftAmount);
  const isDraftEmpty = draftAmount.trim().length === 0;
  const draftError =
    !isDraftEmpty && parsedDraft === null
      ? "Enter a valid positive amount"
      : null;

  const handleApply = useCallback(() => {
    if (isDraftEmpty) {
      actions.clearAmount();
      router.back();
      return;
    }

    if (parsedDraft === null) return;
    actions.setAmountInput(draftAmount);
    router.back();
  }, [actions, draftAmount, isDraftEmpty, parsedDraft]);

  const headerTitle = state.amountInput ? "Update Amount" : "Add Amount";
  const maskedAccount = derived.selectedQr
    ? maskAccountNumber(derived.selectedQr.accountNumber)
    : null;

  const ctaLabel =
    parsedDraft !== null
      ? `Apply ₱${formatPesoValue(parsedDraft)}`
      : isDraftEmpty
        ? state.amountInput
          ? "Clear Amount"
          : "Done"
        : "Apply Amount";

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      className="flex-1 bg-canvas dark:bg-neutral-950"
    >
      <View className="px-4 pb-1.5 pt-1">
        <ScreenHeader title={headerTitle} onBack={() => router.back()} />
      </View>

      <KeyboardAvoidingView className="flex-1" behavior="padding">
        <ScrollView
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
          showsVerticalScrollIndicator={false}
          contentContainerClassName="flex-grow justify-between gap-5 px-4 pb-12 pt-1"
        >
          <View className="gap-3">

            {derived.selectedQr ? (
              <View className="flex-row items-center gap-3 rounded-[20px] bg-surface-card p-3.5 dark:bg-neutral-900">
                <PatternIcon
                  themeId={derived.selectedQr.themeId}
                  patternId={derived.selectedQr.patternId}
                  size={38}
                />
                <View className="flex-1 gap-0.5">
                  <AppText
                    variant="labelLarge"
                    numberOfLines={1}
                    className="text-text-primary dark:text-text-inverse"
                  >
                    {derived.selectedQr.accountName}
                  </AppText>
                  <AppText
                    variant="monoSmall"
                    numberOfLines={1}
                    className="text-text-secondary dark:text-neutral-400"
                  >
                    {maskedAccount
                      ? `Acct. no. · ${maskedAccount}`
                      : (derived.selectedBank?.displayName ?? "QRPh Account")}
                  </AppText>
                </View>
              </View>
            ) : null}

            <AmountInputBar
              value={draftAmount}
              onChangeText={setDraftAmount}
              onClear={() => setDraftAmount("")}
              onSubmit={handleApply}
              error={draftError}
              autoFocus
            />
          </View>

          <Button
            label={ctaLabel}
            variant="volt"
            fullWidth
            disabled={!isDraftEmpty && parsedDraft === null}
            onPress={handleApply}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
