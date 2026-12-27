import { router, type Href } from "expo-router";
import {
  ChevronLeft,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  SlidersHorizontal,
  X,
  Zap,
} from "lucide-react-native";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
  useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { getBankMetadata } from "@/lib/banks/bankRegistry";
import { AmountBanner } from "@/shared/components/AmountBanner";
import { AmountInputBar } from "@/shared/components/AmountInputBar";
import { AppText } from "@/shared/components/AppText";
import { BankPill } from "@/shared/components/BankPill";
import { Button } from "@/shared/components/Button";
import { CardBanner } from "@/shared/components/CardBanner";
import { CardStylePicker } from "@/shared/components/CardStylePicker";
import { IconButton } from "@/shared/components/IconButton";
import { QrCard } from "@/shared/components/QrCard";
import { QrSourceSheet } from "@/shared/components/QrSourceSheet";
import { StatusPill } from "@/shared/components/StatusPill";
import { TextField } from "@/shared/components/TextField";
import { Toast, type ToastVariant } from "@/shared/components/Toast";
import { getCardTheme } from "@/shared/theme/cardThemes";
import { COLORS } from "@/shared/theme/tokens";
import type { BankCode } from "@/types/bank";
import {
  DEFAULT_CARD_PATTERN_ID,
  DEFAULT_CARD_THEME_ID,
  type CardPatternId,
  type CardThemeId,
  type ResolvedCardPatternId,
  type ResolvedCardThemeId,
} from "@/types/qr";

const DEMO_QR_PAYLOAD =
  "00020101021127760012com.p2pqrpay0111GOTYPHM2XXX02089996440304120184992019210514+6391712345675204601653036085802PH5918JOHN ABRAHAM REYES6006MANILA6304A1B2";

const SAMPLE_BANKS: readonly BankCode[] = [
  "GCASH",
  "MAYA",
  "GOTYME",
  "BPI",
  "BDO",
  "MARIBANK",
];

function SectionHeader({ title }: { title: string }) {
  return (
    <AppText
      variant="monoOverline"
      className="text-text-secondary dark:text-neutral-400"
    >
      {title}
    </AppText>
  );
}

export default function TempScreen() {
  const isDark = useColorScheme() === "dark";
  const iconColor = isDark ? COLORS.text.inverse : COLORS.text.primary;

  const [accountName, setAccountName] = useState("John Abraham Reyes");
  const [errorFieldValue, setErrorFieldValue] = useState("");
  const [selectedBank, setSelectedBank] = useState<BankCode>("GCASH");
  const [selectedTheme, setSelectedTheme] = useState<ResolvedCardThemeId>(
    DEFAULT_CARD_THEME_ID,
  );
  const [selectedPattern, setSelectedPattern] = useState<ResolvedCardPatternId>(
    DEFAULT_CARD_PATTERN_ID,
  );
  const [amountInput, setAmountInput] = useState("1500");
  const [isSourceSheetOpen, setIsSourceSheetOpen] = useState(false);
  const [toastState, setToastState] = useState<{
    visible: boolean;
    message: string;
    variant: ToastVariant;
  }>({
    visible: false,
    message: "",
    variant: "success",
  });

  const showToast = (message: string, variant: ToastVariant = "success") => {
    setToastState({ visible: true, message, variant });
  };

  const activePalette = getCardTheme(selectedTheme);
  const activeBankLabel = getBankMetadata(selectedBank).displayName;
  const selectableTheme: CardThemeId =
    selectedTheme === "neutral" ? DEFAULT_CARD_THEME_ID : selectedTheme;
  const selectablePattern: CardPatternId =
    selectedPattern === "origami" ? DEFAULT_CARD_PATTERN_ID : selectedPattern;
  const parsedAmount = Number.parseFloat(amountInput);
  const previewAmount =
    Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : null;

  return (
    <SafeAreaView
      edges={["top"]}
      className="flex-1 bg-canvas dark:bg-neutral-950"
    >
      <Toast
        visible={toastState.visible}
        message={toastState.message}
        variant={toastState.variant}
        onHide={() => setToastState((prev) => ({ ...prev, visible: false }))}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <ScrollView
          contentContainerClassName="gap-7 px-5 pb-36 pt-4"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Title */}
          <View className="gap-1">
            <AppText
              variant="h1"
              className="text-text-primary dark:text-text-inverse"
            >
              UI Kit Playground
            </AppText>
            <AppText
              variant="bodyMedium"
              className="text-text-secondary dark:text-neutral-400"
            >
              Interactive test bench for Slice 0 shared components.
            </AppText>
          </View>

          {/* Toast triggers */}
          <View className="gap-3">
            <SectionHeader title="TOAST · TOP CAPSULE" />
            <View className="flex-row gap-2">
              <View className="flex-1">
                <Button
                  label="Success"
                  variant="volt"
                  onPress={() => showToast("Saved to Aling Nena", "success")}
                />
              </View>
              <View className="flex-1">
                <Button
                  label="Info"
                  variant="dark"
                  onPress={() => showToast("Copied QR payload", "info")}
                />
              </View>
              <View className="flex-1">
                <Button
                  label="Error"
                  variant="danger"
                  onPress={() => showToast("Invalid QR PH code", "error")}
                />
              </View>
            </View>
          </View>

          {/* TextField */}
          <View className="gap-3">
            <SectionHeader title="TEXT FIELD · STATES" />
            <TextField
              label="ACCOUNT NAME"
              required
              value={accountName}
              onChangeText={setAccountName}
              placeholder="Enter account name"
            />
            <TextField
              label="ACCOUNT NAME"
              required
              value={errorFieldValue}
              onChangeText={setErrorFieldValue}
              placeholder="Enter account name"
              error={
                errorFieldValue.trim().length === 0
                  ? "Account name is required"
                  : null
              }
            />
          </View>

          {/* IconButton */}
          <View className="gap-3">
            <SectionHeader title="ICON BUTTON · 38×38" />
            <View className="flex-row flex-wrap gap-2.5">
              <IconButton
                accessibilityLabel="Settings"
                icon={<Settings size={18} color={iconColor} strokeWidth={2} />}
                onPress={() => showToast("Tapped Settings", "info")}
              />
              <IconButton
                accessibilityLabel="Search"
                icon={<Search size={18} color={iconColor} strokeWidth={2} />}
                onPress={() => showToast("Tapped Search", "info")}
              />
              <IconButton
                accessibilityLabel="Filter"
                icon={
                  <SlidersHorizontal
                    size={18}
                    color={iconColor}
                    strokeWidth={2}
                  />
                }
                onPress={() => showToast("Tapped Filter", "info")}
              />
              <IconButton
                accessibilityLabel="Add"
                icon={<Plus size={18} color={iconColor} strokeWidth={2} />}
                onPress={() => showToast("Tapped Add", "info")}
              />
              <IconButton
                accessibilityLabel="Back"
                icon={
                  <ChevronLeft size={18} color={iconColor} strokeWidth={2} />
                }
                onPress={() => showToast("Tapped Back", "info")}
              />
              <IconButton
                accessibilityLabel="Close"
                icon={<X size={18} color={iconColor} strokeWidth={2} />}
                onPress={() => showToast("Tapped Close", "info")}
              />
              <IconButton
                accessibilityLabel="More"
                icon={
                  <MoreHorizontal size={18} color={iconColor} strokeWidth={2} />
                }
                onPress={() => showToast("Tapped More", "info")}
              />
              <IconButton
                variant="dark"
                accessibilityLabel="Quick Pay"
                icon={
                  <Zap
                    size={18}
                    color={COLORS.primary[500]}
                    strokeWidth={2.25}
                  />
                }
                onPress={() => showToast("Quick Pay action", "success")}
              />
            </View>
          </View>

          {/* BankPill */}
          <View className="gap-3">
            <SectionHeader title="BANK PILL · SELECTABLE" />
            <View className="flex-row flex-wrap gap-2">
              {SAMPLE_BANKS.map((bankCode) => (
                <BankPill
                  key={bankCode}
                  bankCode={bankCode}
                  selected={selectedBank === bankCode}
                  tone={bankCode === "BDO" ? "card" : "subtle"}
                  onPress={() => setSelectedBank(bankCode)}
                />
              ))}
            </View>
          </View>

          {/* StatusPill */}
          <View className="gap-3">
            <SectionHeader title="STATUS PILL" />
            <View className="flex-row flex-wrap gap-2">
              <StatusPill variant="guest" />
              <StatusPill variant="synced" />
              <StatusPill variant="warning" label="0:45 LEFT" />
            </View>
          </View>

          {/* CardStylePicker + QrCard live preview */}
          <View className="gap-3">
            <SectionHeader title="CARD STYLE PICKER & QR CARD" />
            <CardStylePicker
              selectedThemeId={selectableTheme}
              selectedPatternId={selectablePattern}
              onSelectTheme={(themeId) => {
                setSelectedTheme(themeId);
                if (selectedPattern === "origami") {
                  setSelectedPattern(DEFAULT_CARD_PATTERN_ID);
                }
              }}
              onSelectPattern={(patternId) => {
                setSelectedPattern(patternId);
                if (selectedTheme === "neutral") {
                  setSelectedTheme(DEFAULT_CARD_THEME_ID);
                }
              }}
            />
            <View className="w-full gap-3 rounded-[24px] bg-surface-muted p-4 dark:bg-neutral-900">
              <CardBanner
                themeId={selectedTheme}
                patternId={selectedPattern}
                size="banner"
              >
                <View className="w-full max-w-[74%] gap-0.5">
                  <AppText
                    variant="h4"
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    adjustsFontSizeToFit
                    minimumFontScale={0.78}
                    style={{ color: activePalette.text }}
                  >
                    {accountName.trim() || "John Abraham Reyes"}
                  </AppText>
                  <AppText
                    variant="monoSmall"
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    adjustsFontSizeToFit
                    minimumFontScale={0.82}
                    style={{ color: activePalette.subtext }}
                  >
                    {`${activeBankLabel} · 0184 ••• •921`}
                  </AppText>
                </View>
              </CardBanner>

              <QrCard
                payload={DEMO_QR_PAYLOAD}
                indexLabel="{01/05}"
                onPressExpand={() => showToast("Expand fullscreen QR", "info")}
              />

              {previewAmount !== null ? (
                <AmountBanner amount={previewAmount} />
              ) : null}
            </View>
          </View>

          {/* AmountInputBar */}
          <View className="gap-3">
            <SectionHeader title="AMOUNT INPUT BAR · NATIVE KEYPAD" />
            <AmountInputBar
              value={amountInput}
              onChangeText={setAmountInput}
              onClear={() => setAmountInput("")}
            />
          </View>

          {/* QrSourceSheet trigger & Buttons */}
          <View className="gap-3">
            <SectionHeader title="QR SOURCE SHEET & ROUTES" />
            <Button
              label="Open QR Source Sheet"
              variant="volt"
              onPress={() => setIsSourceSheetOpen(true)}
            />
            <Button
              label="Preview +not-found Screen"
              variant="surface"
              onPress={() => router.push("/not-found-preview" as Href)}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <QrSourceSheet
        visible={isSourceSheetOpen}
        onClose={() => setIsSourceSheetOpen(false)}
        onOpenScanner={() => {
          setIsSourceSheetOpen(false);
          showToast("Opening camera scanner", "info");
        }}
        onPickImage={() => {
          setIsSourceSheetOpen(false);
          showToast("Opening gallery picker", "info");
        }}
      />
    </SafeAreaView>
  );
}
