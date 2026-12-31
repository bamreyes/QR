import { router, useLocalSearchParams } from "expo-router";
import { Trash2 } from "lucide-react-native";
import { useCallback, useState } from "react";
import { KeyboardAvoidingView, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { usePersonalQrForm } from "@/features/receive/hooks/usePersonalQrForm";
import { useReceiveContext } from "@/features/receive/hooks/useReceive";
import { maskAccountNumber } from "@/lib/qr/formatQrDisplay";
import { AppText } from "@/shared/components/AppText";
import { Button } from "@/shared/components/Button";
import { CardBanner } from "@/shared/components/CardBanner";
import { CardStylePicker } from "@/shared/components/CardStylePicker";
import { ConfirmDialog } from "@/shared/components/ConfirmDialog";
import { IconButton } from "@/shared/components/IconButton";
import { PatternIcon } from "@/shared/components/PatternIcon";
import { ScreenHeader } from "@/shared/components/ScreenHeader";
import { TextField } from "@/shared/components/TextField";
import { Toast } from "@/shared/components/Toast";
import { ToggleRow } from "@/shared/components/ToggleRow";
import { getCardTheme } from "@/shared/theme/cardThemes";
import { COLORS } from "@/shared/theme/tokens";

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default function PersonalQrFormScreen() {
  const params = useLocalSearchParams<{
    mode?: string | string[];
    id?: string | string[];
    rawPayload?: string | string[];
    bankCode?: string | string[];
    accountName?: string | string[];
    accountNumber?: string | string[];
  }>();

  const { actions: receiveActions } = useReceiveContext();

  const rawMode = firstParam(params.mode);
  const mode: "add" | "edit" = rawMode === "edit" ? "edit" : "add";

  const { state, derived, actions } = usePersonalQrForm({
    mode,
    id: firstParam(params.id),
    initialRawPayload: firstParam(params.rawPayload),
    initialBankCode: firstParam(params.bankCode),
    initialAccountName: firstParam(params.accountName),
    initialAccountNumber: firstParam(params.accountNumber),
  });

  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  const theme = getCardTheme(state.themeId);
  const maskedAccount = maskAccountNumber(state.accountNumber);
  const deletePreviewTitle =
    state.accountName.trim() || derived.bank.displayName;
  const deletePreviewSubtitle = maskedAccount
    ? `${derived.bank.displayName} · ${maskedAccount}`
    : derived.bank.displayName;

  const handleSave = useCallback(() => {
    const saved = actions.save();
    if (!saved) return;
    receiveActions.refresh();
    receiveActions.selectQr(saved.id);
    router.back();
  }, [actions, receiveActions]);

  const handleConfirmDelete = useCallback(() => {
    setIsConfirmingDelete(false);
    if (actions.deleteQr()) {
      receiveActions.refresh();
      router.back();
    }
  }, [actions, receiveActions]);

  const headerTitle = derived.isEditing
    ? "Edit Personal QR"
    : "Add Personal QR";

  if (derived.isNotFound || derived.isMissingPayload) {
    return (
      <SafeAreaView
        edges={["top", "bottom"]}
        className="flex-1 bg-canvas px-4 dark:bg-neutral-950"
      >
        <ScreenHeader
          title={headerTitle}
          onBack={() => router.back()}
          className="pt-1"
        />

        <View className="flex-1 items-center justify-center gap-3 px-6">
          <AppText
            variant="h2"
            className="text-center text-text-primary dark:text-text-inverse"
          >
            {derived.isNotFound ? "QR record not found" : "No QR payload found"}
          </AppText>
          <AppText
            variant="bodyMedium"
            className="text-center text-text-secondary dark:text-neutral-400"
          >
            {derived.isNotFound
              ? "This personal QR may have already been removed."
              : "Scan or import a Philippine QRPh code first to add it to My QRs."}
          </AppText>
          <View className="mt-2 w-full">
            <Button
              label="Go Back"
              variant="volt"
              fullWidth
              onPress={() => router.back()}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const primaryToggleCard = (
    <ToggleRow
      title="Set as Default QR"
      description="Shown first when opening My QRs"
      value={state.isPrimary}
      onValueChange={actions.setIsPrimary}
    />
  );

  const accountFields = (
    <>
      <TextField
        label="ACCOUNT LABEL"
        required
        value={state.accountName}
        onChangeText={actions.setAccountName}
        placeholder="e.g. Juan Dela Cruz"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="next"
        error={state.accountNameError}
      />

      <TextField
        label="ACCOUNT NUMBER"
        value={state.accountNumber}
        onChangeText={actions.setAccountNumber}
        placeholder="Optional"
        keyboardType="number-pad"
        returnKeyType="done"
      />
    </>
  );

  const stylePicker = (
    <CardStylePicker
      selectedThemeId={state.themeId}
      selectedPatternId={state.patternId}
      onSelectTheme={actions.setThemeId}
      onSelectPattern={actions.setPatternId}
    />
  );

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      className="flex-1 bg-canvas dark:bg-neutral-950"
    >
      <View className="px-4 pb-1.5 pt-1">
        <ScreenHeader
          title={headerTitle}
          onBack={() => router.back()}
          rightAction={
            derived.isEditing ? (
              <IconButton
                accessibilityLabel="Delete from My QRs"
                icon={
                  <Trash2
                    size={18}
                    color={COLORS.status.danger}
                    strokeWidth={2}
                  />
                }
                onPress={() => setIsConfirmingDelete(true)}
              />
            ) : undefined
          }
        />
      </View>

      <KeyboardAvoidingView className="flex-1" behavior="padding">
        <ScrollView
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
          showsVerticalScrollIndicator={false}
          contentContainerClassName="gap-2.5 px-4 pb-16 pt-1"
        >
          {/* Live CardBanner preview */}
          <CardBanner
            themeId={state.themeId}
            patternId={state.patternId}
            size="banner"
          >
            {derived.isEditing ? (
              <View className="gap-0.5">
                <AppText
                  variant="h3"
                  numberOfLines={1}
                  style={{ color: theme.text }}
                >
                  {state.accountName.trim() || derived.bank.displayName}
                </AppText>
                <AppText
                  variant="monoSmall"
                  numberOfLines={1}
                  style={{ color: theme.subtext }}
                >
                  {maskedAccount
                    ? `Acct. no.: ${maskedAccount}`
                    : derived.bank.displayName}
                </AppText>
              </View>
            ) : (
              <View className="gap-0.5">
                <AppText
                  variant="monoOverline"
                  style={{ color: theme.subtext }}
                >
                  DETECTED PROVIDER
                </AppText>
                <AppText
                  variant="h2"
                  numberOfLines={1}
                  style={{ color: theme.text }}
                >
                  {derived.bank.displayName}
                </AppText>
              </View>
            )}
          </CardBanner>

          {derived.isEditing ? (
            <>
              {stylePicker}

              {/* Read-only Bank / E-Wallet card */}
              <View className="gap-1 rounded-[18px] bg-surface-card px-4 py-3 dark:bg-neutral-900">
                <AppText
                  variant="monoOverline"
                  className="text-text-tertiary dark:text-neutral-500"
                >
                  BANK / E-WALLET
                </AppText>
                <AppText
                  variant="labelMedium"
                  className="text-text-secondary dark:text-neutral-300"
                >
                  {derived.bank.displayName}
                </AppText>
              </View>

              {accountFields}
              {primaryToggleCard}
            </>
          ) : (
            <>
              {accountFields}
              {primaryToggleCard}
              {stylePicker}
            </>
          )}

          <View className="pt-2">
            <Button
              label={derived.isEditing ? "Save Changes" : "Save to My QRs"}
              variant="volt"
              fullWidth
              onPress={handleSave}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <ConfirmDialog
        visible={isConfirmingDelete}
        title={`Delete ${deletePreviewTitle}?`}
        description={`This permanently removes ${deletePreviewTitle} from your personal QRs. You can scan it again anytime.`}
        preview={
          <View className="flex-row items-center gap-3 rounded-[16px] bg-surface-subtle p-3 dark:bg-neutral-800">
            <PatternIcon
              themeId={state.themeId}
              patternId={state.patternId}
              size={36}
            />
            <View className="flex-1 gap-0.5">
              <AppText
                variant="labelLarge"
                numberOfLines={1}
                className="text-text-primary dark:text-text-inverse"
              >
                {deletePreviewTitle}
              </AppText>
              <AppText
                variant="monoSmall"
                numberOfLines={1}
                className="text-text-secondary dark:text-neutral-400"
              >
                {deletePreviewSubtitle}
              </AppText>
            </View>
          </View>
        }
        onCancel={() => setIsConfirmingDelete(false)}
        onConfirm={handleConfirmDelete}
      />

      <Toast
        visible={Boolean(state.formError)}
        message={state.formError ?? ""}
        variant="error"
        onHide={actions.clearFormError}
      />
    </SafeAreaView>
  );
}
