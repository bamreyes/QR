import { router, useFocusEffect, type Href } from "expo-router";
import { Pencil, Plus, Settings, Share, X } from "lucide-react-native";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, View, useColorScheme } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AccountHeaderCard } from "@/features/receive/components/AccountHeaderCard";
import { AccountSwitcherRail } from "@/features/receive/components/AccountSwitcherRail";
import { OwnQrOptionsSheet } from "@/features/receive/components/OwnQrOptionsSheet";
import { ReceiveEmptyState } from "@/features/receive/components/ReceiveEmptyState";
import { ReceiveSkeleton } from "@/features/receive/components/ReceiveSkeleton";
import { RecentRecipientsSection } from "@/features/receive/components/RecentRecipientsSection";
import { ShareableQrCard } from "@/features/receive/components/ShareableQrCard";
import { useQrShare } from "@/features/receive/hooks/useQrShare";
import { useReceiveContext } from "@/features/receive/hooks/useReceive";
import { formatPesoValue } from "@/lib/qr/amountKeypad";
import { AppText } from "@/shared/components/AppText";
import { Button } from "@/shared/components/Button";
import { IconButton } from "@/shared/components/IconButton";
import { QrCard } from "@/shared/components/QrCard";
import { ScreenHeader } from "@/shared/components/ScreenHeader";
import { Toast, type ToastVariant } from "@/shared/components/Toast";
import { COLORS, TACTILE_SHADOWS } from "@/shared/theme/tokens";

const TABULAR_NUMS_STYLE = { fontVariant: ["tabular-nums"] as const };

interface ToastState {
  visible: boolean;
  message: string;
  variant: ToastVariant;
}

export default function MyQrsScreen() {
  const isDark = useColorScheme() === "dark";
  const { state, derived, actions } = useReceiveContext();
  const { shareCardRef, isCaptureMounted, isSharing, shareQrCard } =
    useQrShare();
  const {
    refresh,
    selectQr,
    clearAmount,
    pickAndParseQrFromGallery,
    setPrimaryQr,
    deleteQr,
    copyAccountNumber,
    clearError,
  } = actions;

  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const [toast, setToast] = useState<ToastState>({
    visible: false,
    message: "",
    variant: "info",
  });

  const showToast = useCallback(
    (message: string, variant: ToastVariant = "info") => {
      setToast({ visible: true, message, variant });
    },
    [],
  );

  const hideToast = useCallback(() => {
    setToast((prev) => (prev.visible ? { ...prev, visible: false } : prev));
    clearError();
  }, [clearError]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const toastVisible = Boolean(state.error) || toast.visible;
  const toastMessage = state.error ?? toast.message;
  const toastVariant: ToastVariant = state.error ? "error" : toast.variant;

  const handleOpenReceiveScan = useCallback(() => {
    router.push({
      pathname: "/scan",
      params: { target: "receive", origin: "screen" },
    } as unknown as Href);
  }, []);

  const handleOpenRecipientScan = useCallback(() => {
    router.push({
      pathname: "/scan",
      params: { origin: "screen" },
    } as unknown as Href);
  }, []);

  const handleUploadFromGallery = useCallback(async () => {
    const parsed = await pickAndParseQrFromGallery();
    if (!parsed) return;

    router.push({
      pathname: "/receive/form",
      params: {
        mode: "add",
        rawPayload: parsed.rawPayload,
        bankCode: parsed.bankCode,
        accountName: parsed.recipientName ?? "",
        accountNumber: parsed.accountNumber ?? "",
      },
    } as unknown as Href);
  }, [pickAndParseQrFromGallery]);

  const handleOpenAmount = useCallback(() => {
    router.push("/receive/amount" as Href);
  }, []);

  const handleOpenFullscreen = useCallback(() => {
    router.push("/receive/fullscreen" as Href);
  }, []);

  const handleSetPrimary = useCallback(() => {
    if (!derived.selectedQr) return;
    setPrimaryQr(derived.selectedQr.id);
    setIsOptionsOpen(false);
    showToast("Set as primary QR", "success");
  }, [derived.selectedQr, setPrimaryQr, showToast]);

  const handleEditSelected = useCallback(() => {
    if (!derived.selectedQr) return;
    const id = derived.selectedQr.id;
    setIsOptionsOpen(false);
    router.push({
      pathname: "/receive/form",
      params: { mode: "edit", id },
    } as unknown as Href);
  }, [derived.selectedQr]);

  const handleConfirmDelete = useCallback(() => {
    if (!derived.selectedQr) return;
    deleteQr(derived.selectedQr.id);
    setIsOptionsOpen(false);
    showToast("Removed from My QRs", "info");
  }, [deleteQr, derived.selectedQr, showToast]);

  const handleSeeAllRecents = useCallback(() => {
    router.navigate("/(tabs)/vault" as Href);
  }, []);

  const handleOpenRecentRecipient = useCallback(() => {
    router.navigate("/(tabs)/vault" as Href);
  }, []);

  const handleCopyAccount = useCallback(async () => {
    const accountNumber = derived.selectedQr?.accountNumber;
    if (!accountNumber) return;

    const copied = await copyAccountNumber(accountNumber);
    showToast(
      copied ? "Account number copied" : "Could not copy account number",
      copied ? "success" : "error",
    );
  }, [copyAccountNumber, derived.selectedQr, showToast]);

  const handleShareSelected = useCallback(async () => {
    if (!derived.selectedQr) return;
    const result = await shareQrCard(`Share ${derived.selectedQr.accountName} QR`);
    if (!result.ok && result.message) {
      showToast(result.message, "error");
    }
  }, [derived.selectedQr, shareQrCard, showToast]);

  const handleOpenSettings = useCallback(() => {
    showToast("Settings coming soon", "info");
  }, [showToast]);

  const handleOpenOptions = useCallback(() => {
    setIsOptionsOpen(true);
  }, []);

  const handleLongPressRailQr = useCallback(
    (id: string) => {
      selectQr(id);
      setIsOptionsOpen(true);
    },
    [selectQr],
  );

  const handleCloseOptions = useCallback(() => {
    setIsOptionsOpen(false);
  }, []);

  const handleUploadPress = useCallback(() => {
    void handleUploadFromGallery();
  }, [handleUploadFromGallery]);

  const handleCopyAccountPress = useCallback(() => {
    void handleCopyAccount();
  }, [handleCopyAccount]);

  const handleSharePress = useCallback(() => {
    void handleShareSelected();
  }, [handleShareSelected]);

  const iconColor = isDark ? COLORS.text.inverse : COLORS.text.primary;

  return (
    <SafeAreaView
      edges={["top"]}
      className="flex-1 bg-canvas dark:bg-neutral-950"
    >
      <View className="px-4 pb-1.5 pt-2">
        <ScreenHeader
          variant="tab"
          title="My QRs"
          rightAction={
            <>
              <IconButton
                variant="surface"
                accessibilityLabel="Add personal QR"
                icon={<Plus size={18} color={iconColor} strokeWidth={2.25} />}
                onPress={handleOpenReceiveScan}
              />
              <IconButton
                variant="surface"
                accessibilityLabel="Settings"
                icon={<Settings size={18} color={iconColor} strokeWidth={2} />}
                onPress={handleOpenSettings}
              />
            </>
          }
        />
      </View>

      <ScrollView
        contentContainerClassName="gap-2.5 px-4 pb-32 pt-1"
        showsVerticalScrollIndicator={false}
      >
        {state.isLoading ? (
          <ReceiveSkeleton />
        ) : derived.isEmpty || !derived.selectedQr || !derived.activePayload ? (
          <ReceiveEmptyState
            onPressScan={handleOpenReceiveScan}
            onPressUpload={handleUploadPress}
            isUploading={state.isImporting}
          />
        ) : (
          <>
            <AccountHeaderCard
              qr={derived.selectedQr}
              onPressOptions={handleOpenOptions}
              onPressCopyAccount={handleCopyAccountPress}
            />

            <View className="flex-row items-stretch gap-2.5">
              <View className="flex-1">
                <QrCard
                  payload={derived.activePayload}
                  themeId={derived.selectedQr.themeId}
                  onPressExpand={handleOpenFullscreen}
                />
              </View>

              <View className="relative w-[116px]">
                <View className="absolute inset-0">
                  <AccountSwitcherRail
                    qrs={state.qrs}
                    selectedQrId={derived.selectedQr.id}
                    onSelectQr={selectQr}
                    onLongPressQr={handleLongPressRailQr}
                  />
                </View>
              </View>
            </View>

            <View className="flex-row items-center gap-2.5">
              {derived.parsedAmount === null ? (
                <View className="flex-1">
                  <Button
                    label="Add Amount"
                    variant="volt"
                    fullWidth
                    leftIcon={
                      <Plus
                        size={18}
                        color={COLORS.text.onVolt}
                        strokeWidth={2.4}
                      />
                    }
                    onPress={handleOpenAmount}
                  />
                </View>
              ) : (
                <View
                  style={{ boxShadow: TACTILE_SHADOWS.buttonDark }}
                  className="h-[52px] flex-1 flex-row items-center rounded-2xl bg-ink pl-4 pr-2.5 dark:bg-neutral-800"
                >
                  <Pressable
                    onPress={handleOpenAmount}
                    accessibilityRole="button"
                    accessibilityLabel={`Update amount, currently ${formatPesoValue(derived.parsedAmount)} pesos`}
                    className="flex-1 flex-row items-center gap-2.5 py-2 active:opacity-75"
                  >
                    <Pencil
                      size={16}
                      color={COLORS.primary[500]}
                      strokeWidth={2.2}
                    />
                    <AppText
                      variant="h1"
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      minimumFontScale={0.65}
                      style={TABULAR_NUMS_STYLE}
                      className="flex-1 text-volt"
                    >
                      ₱ {formatPesoValue(derived.parsedAmount)}
                    </AppText>
                  </Pressable>
                  <Pressable
                    onPress={clearAmount}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Clear amount"
                    className="h-8 w-8 items-center justify-center active:opacity-60"
                  >
                    <X
                      size={16}
                      color={COLORS.neutral[400]}
                      strokeWidth={2.25}
                    />
                  </Pressable>
                </View>
              )}

              <View className="w-[116px]">
                <Button
                  label="Share"
                  variant="white"
                  fullWidth
                  loading={isSharing}
                  className="px-3"
                  leftIcon={
                    <Share
                      size={16}
                      color={COLORS.text.primary}
                      strokeWidth={2.1}
                    />
                  }
                  onPress={handleSharePress}
                />
              </View>
            </View>
          </>
        )}

        {!state.isLoading ? (
          <RecentRecipientsSection
            recipients={derived.recentRecipients}
            onPressSeeAll={handleSeeAllRecents}
            onPressRecipient={handleOpenRecentRecipient}
            onPressScan={handleOpenRecipientScan}
          />
        ) : null}
      </ScrollView>

      {isCaptureMounted && derived.selectedQr && derived.activePayload ? (
        <ShareableQrCard
          captureRef={shareCardRef}
          qr={derived.selectedQr}
          payload={derived.activePayload}
          amount={derived.parsedAmount}
        />
      ) : null}

      <OwnQrOptionsSheet
        visible={isOptionsOpen}
        qr={derived.selectedQr}
        isPrimary={derived.selectedIndex === 0}
        onClose={handleCloseOptions}
        onSetPrimary={handleSetPrimary}
        onEdit={handleEditSelected}
        onConfirmDelete={handleConfirmDelete}
      />

      <Toast
        visible={toastVisible}
        message={toastMessage}
        variant={toastVariant}
        onHide={hideToast}
      />
    </SafeAreaView>
  );
}
