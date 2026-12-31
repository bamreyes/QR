import {
  type Href,
  router,
  useFocusEffect,
  useLocalSearchParams,
} from "expo-router";
import { Plus, Trash2 } from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  View,
  useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { LinkedAccountRow } from "@/features/vault/components/LinkedAccountRow";
import {
  useRecipientForm,
  type RecipientFormLinkedAccount,
} from "@/features/vault/hooks/useRecipientForm";
import { AppText } from "@/shared/components/AppText";
import { Button } from "@/shared/components/Button";
import { CardBanner } from "@/shared/components/CardBanner";
import { ConfirmDialog } from "@/shared/components/ConfirmDialog";
import { IconButton } from "@/shared/components/IconButton";
import { PatternIcon } from "@/shared/components/PatternIcon";
import { PillSelector } from "@/shared/components/PillSelector";
import { ScreenHeader } from "@/shared/components/ScreenHeader";
import { TextField } from "@/shared/components/TextField";
import { Toast } from "@/shared/components/Toast";
import { ToggleRow } from "@/shared/components/ToggleRow";
import { getCardTheme } from "@/shared/theme/cardThemes";
import { COLORS } from "@/shared/theme/tokens";
import { RECIPIENT_CATEGORIES } from "@/types/recipient";

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default function RecipientFormScreen() {
  const params = useLocalSearchParams<{
    mode?: string | string[];
    id?: string | string[];
  }>();

  const rawMode = firstParam(params.mode);
  const mode: "add" | "edit" = rawMode === "edit" ? "edit" : "add";
  const id = firstParam(params.id);

  const { state, derived, actions } = useRecipientForm({ mode, id });
  const { syncOnFocus } = actions;

  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  const isDark = useColorScheme() === "dark";
  const iconColor = isDark ? COLORS.text.inverse : COLORS.text.primary;
  const theme = getCardTheme(derived.bannerThemeId);
  const headerTitle = derived.isEditing ? "Edit Recipient" : "Add Recipient";
  const trimmedName = state.displayName.trim();

  useFocusEffect(
    useCallback(() => {
      syncOnFocus();
    }, [syncOnFocus]),
  );

  const handleAddAccountQr = useCallback(() => {
    if (derived.isEditing && derived.existingRecipient) {
      router.push({
        pathname: "/scan",
        params: {
          target: "recipient-qr",
          recipientId: derived.existingRecipient.id,
          origin: "screen",
        },
      } as unknown as Href);
      return;
    }

    router.push({
      pathname: "/scan",
      params: {
        target: "recipient-draft",
        recipientName: trimmedName,
        origin: "screen",
      },
    } as unknown as Href);
  }, [derived.existingRecipient, derived.isEditing, trimmedName]);

  const handlePressLinkedAccount = useCallback(
    (account: RecipientFormLinkedAccount) => {
      if (account.savedQr && derived.existingRecipient) {
        router.push({
          pathname: "/vault/qr-form",
          params: {
            mode: "edit",
            id: account.savedQr.id,
            recipientId: derived.existingRecipient.id,
          },
        } as unknown as Href);
        return;
      }

      if (account.draftQr) {
        const qr = account.draftQr;
        router.push({
          pathname: "/vault/qr-form",
          params: {
            mode: "edit",
            draft: "true",
            draftId: qr.tempId,
            recipientName: trimmedName,
            rawPayload: qr.rawPayload,
            bankCode: qr.bankCode,
            accountName: qr.label,
            accountNumber: qr.accountNumber ?? "",
            themeId: qr.themeId,
            patternId: qr.patternId,
            isDefault: String(qr.isDefault),
            isVerifiedQrph: String(qr.isVerifiedQrph),
          },
        } as unknown as Href);
      }
    },
    [derived.existingRecipient, trimmedName],
  );

  const handleSave = useCallback(() => {
    const saved = actions.save();
    if (!saved) return;
    router.back();
  }, [actions]);

  const handleConfirmDelete = useCallback(() => {
    setIsConfirmingDelete(false);
    if (actions.deleteRecipient()) {
      router.back();
    }
  }, [actions]);

  if (derived.isNotFound) {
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
            Recipient Not Found
          </AppText>
          <AppText
            variant="bodyMedium"
            className="text-center text-text-secondary dark:text-neutral-400"
          >
            This recipient is no longer available in your Vault.
          </AppText>
          <View className="mt-2 w-full max-w-[220px]">
            <Button
              label="Go Back"
              variant="surface"
              fullWidth
              onPress={() => router.back()}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const accountFields = (
    <>
      <TextField
        label="RECIPIENT NAME"
        required
        value={state.displayName}
        onChangeText={actions.setDisplayName}
        placeholder="e.g. Juan Dela Cruz"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="next"
        error={state.displayNameError}
      />

      <PillSelector
        label="CATEGORY"
        options={RECIPIENT_CATEGORIES}
        selected={state.category}
        onSelect={actions.setCategory}
      />
    </>
  );

  const favoriteToggleCard = (
    <ToggleRow
      title="Favorite"
      description="Pinned to the top of your Vault"
      value={state.isPinned}
      onValueChange={actions.setIsPinned}
    />
  );

  const linkedCountLabel = String(derived.qrCount).padStart(2, "0");

  const linkedAccountsCard = (
    <View className="rounded-[20px] bg-surface-card px-4 pt-3.5 dark:bg-neutral-900">
      <View className="flex-row items-center justify-between pb-2.5">
        <AppText
          variant="monoOverline"
          className="text-text-tertiary dark:text-neutral-500"
        >
          LINKED ACCOUNTS
        </AppText>
        <AppText
          variant="monoOverline"
          className="text-text-secondary dark:text-neutral-400"
        >
          {derived.qrCount === 0 ? "OPTIONAL" : linkedCountLabel}
        </AppText>
      </View>

      {derived.qrCount === 0 ? (
        <AppText
          variant="monoSmall"
          className="pb-3.5 text-text-secondary dark:text-neutral-400"
        >
          Attach a QR now, or add it later
        </AppText>
      ) : (
        <View>
          {derived.linkedAccounts.map((account, index) => (
            <LinkedAccountRow
              key={account.id}
              label={account.label}
              subtitle={account.subtitle}
              themeId={account.themeId}
              patternId={account.patternId}
              showTopBorder={index > 0}
              accessibilityLabel={`Edit ${account.label}`}
              onPress={() => handlePressLinkedAccount(account)}
            />
          ))}
        </View>
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          derived.qrCount === 0 ? "Add Account QR" : "Add Another Account"
        }
        onPress={handleAddAccountQr}
        className="flex-row items-center justify-center gap-1.5 border-t border-surface-border/60 py-3.5 active:opacity-70 dark:border-neutral-800"
      >
        <Plus size={16} color={iconColor} strokeWidth={2.5} />
        <AppText
          variant="labelMedium"
          className="text-text-primary dark:text-text-inverse"
        >
          {derived.qrCount === 0 ? "Add Account QR" : "Add Another Account"}
        </AppText>
      </Pressable>
    </View>
  );

  const submitLabel = derived.isEditing
    ? "Save Changes"
    : trimmedName
      ? `Add ${trimmedName}`
      : "Add Recipient";

  const deletePreviewTitle = trimmedName || "Recipient";
  const deleteDescription =
    derived.qrCount === 0
      ? `This permanently removes ${deletePreviewTitle} from your Vault. You can add them again anytime.`
      : derived.qrCount === 1
        ? `This permanently removes ${deletePreviewTitle} and 1 saved QR from your Vault. You can scan it again anytime.`
        : `This permanently removes ${deletePreviewTitle} and all ${derived.qrCount} saved QRs from your Vault. You can scan it again anytime.`;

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
                accessibilityLabel="Delete recipient"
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
          <CardBanner
            themeId={derived.bannerThemeId}
            patternId={derived.bannerPatternId}
            size="banner"
          >
            <View className="gap-0.5">
              <AppText
                variant="h3"
                numberOfLines={1}
                style={{ color: theme.text }}
              >
                {trimmedName || "New Recipient"}
              </AppText>
              <AppText
                variant="monoSmall"
                numberOfLines={1}
                style={{ color: theme.subtext }}
              >
                {`${state.category} · ${derived.qrCountSubtitle}`}
              </AppText>
            </View>
          </CardBanner>

          {accountFields}
          {favoriteToggleCard}
          {linkedAccountsCard}

          <View className="pt-2">
            <Button
              label={submitLabel}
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
        description={deleteDescription}
        preview={
          <View className="flex-row items-center gap-3 rounded-[16px] bg-surface-subtle p-3 dark:bg-neutral-800">
            <PatternIcon
              themeId={derived.bannerThemeId}
              patternId={derived.bannerPatternId}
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
                {`${state.category} · ${derived.qrCountSubtitle}`}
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
