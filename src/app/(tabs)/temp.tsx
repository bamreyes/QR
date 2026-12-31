import { Button, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useReceiveContext } from "@/features/receive/hooks/useReceive";
import { getBankMetadata } from "@/lib/banks/bankRegistry";
import { formatQrIndex, maskAccountNumber } from "@/lib/qr/formatQrDisplay";
import { AmountInputBar } from "@/shared/components/AmountInputBar";
import { AppText } from "@/shared/components/AppText";
import { QrCard } from "@/shared/components/QrCard";

export default function TempScreen() {
  const { state, derived, actions } = useReceiveContext();

  return (
    <SafeAreaView
      edges={["top"]}
      className="flex-1 bg-canvas dark:bg-neutral-950"
    >
      <ScrollView
        contentContainerClassName="gap-4 px-5 pb-32 pt-4"
        showsVerticalScrollIndicator={false}
      >
        <View className="gap-1">
          <AppText
            variant="h1"
            className="text-text-primary dark:text-text-inverse"
          >
            Temp Test Bench
          </AppText>
          <AppText
            variant="bodyMedium"
            className="text-text-secondary dark:text-neutral-400"
          >
            {`${state.qrs.length} PersonalQr records loaded from SQLite.`}
          </AppText>
        </View>

        <AmountInputBar
          value={state.amountInput}
          onChangeText={actions.setAmountInput}
          onClear={actions.clearAmount}
          error={derived.amountError}
        />

        {derived.activePayload ? (
          <QrCard
            payload={derived.activePayload}
            themeId={derived.selectedQr?.themeId ?? "obsidian"}
            indexLabel={formatQrIndex(derived.selectedIndex, state.qrs.length)}
          />
        ) : null}

        {state.qrs.map((qr, index) => {
          const bank = getBankMetadata(qr.bankCode);
          const masked = maskAccountNumber(qr.accountNumber);

          return (
            <View
              key={qr.id}
              className="gap-1.5 rounded-2xl border border-neutral-200 bg-surface p-4 dark:border-neutral-800 dark:bg-neutral-900"
            >
              <View className="flex-row items-center justify-between">
                <Button
                  title="Select"
                  onPress={() => actions.selectQr(qr.id)}
                />
                <AppText
                  variant="h4"
                  className="text-text-primary dark:text-text-inverse"
                >
                  {bank.displayName}
                </AppText>
                <AppText
                  variant="monoSmall"
                  className="text-text-secondary dark:text-neutral-400"
                >
                  {formatQrIndex(index, state.qrs.length)}
                </AppText>
              </View>

              <AppText
                variant="bodySmall"
                className="text-text-secondary dark:text-neutral-300"
              >
                {`${qr.accountName}${masked ? ` · ${masked}` : ""}`}
              </AppText>

              <AppText
                variant="monoSmall"
                className="text-text-secondary dark:text-neutral-500"
              >
                {`theme: ${qr.themeId} · pattern: ${qr.patternId}`}
              </AppText>
            </View>
          );
        })}

        <View className="gap-1 rounded-2xl border border-neutral-200 bg-surface p-4 dark:border-neutral-800 dark:bg-neutral-900">
          <AppText
            variant="monoSmall"
            className="text-text-primary dark:text-text-inverse"
          >
            {`selectedQrId: ${state.selectedQrId ?? "null"}`}
          </AppText>
          <AppText
            variant="monoSmall"
            className="text-text-secondary dark:text-neutral-400"
          >
            {`selectedIndex: ${derived.selectedIndex} (qrs.length: ${state.qrs.length})`}
          </AppText>
          <AppText
            variant="monoSmall"
            className="text-text-primary dark:text-text-inverse"
          >
            {`selectedQr: ${derived.selectedQr ? `${derived.selectedQr.id} (${derived.selectedQr.accountName})` : "null"}`}
          </AppText>
          <AppText
            variant="monoSmall"
            className="text-text-primary dark:text-text-inverse"
          >
            {`selectedBank: ${derived.selectedBank ? `${derived.selectedBank.displayName} (${derived.selectedBank.code})` : "null"}`}
          </AppText>
          <AppText
            variant="monoSmall"
            className="text-text-secondary dark:text-neutral-400"
          >
            {`parsedAmount: ${derived.parsedAmount ?? "null"} (raw: "${state.amountInput}")`}
          </AppText>
          <AppText
            variant="monoSmall"
            className="text-text-secondary dark:text-neutral-400"
          >
            {`amountError: ${derived.amountError ?? "null"}`}
          </AppText>
          <AppText
            variant="monoSmall"
            className="text-text-secondary dark:text-neutral-400"
          >
            {`isDynamicAmount: ${String(derived.isDynamicAmount)} · isEmpty: ${String(derived.isEmpty)}`}
          </AppText>
          <AppText
            variant="monoSmall"
            className="text-text-secondary dark:text-neutral-500"
            numberOfLines={2}
          >
            {`activePayload: ${derived.activePayload ?? "null"}`}
          </AppText>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
