import { QrCode, Search, Settings } from "lucide-react-native";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CRC_TAG_PREFIX, computeCrc16Ccitt } from "@/lib/emvco/crc16";
import { AmountBanner } from "@/shared/components/AmountBanner";
import { AmountInputBar } from "@/shared/components/AmountInputBar";
import { AppText } from "@/shared/components/AppText";
import { BankPill } from "@/shared/components/BankPill";
import { Button } from "@/shared/components/Button";
import { CardBanner } from "@/shared/components/CardBanner";
import { CardStylePicker } from "@/shared/components/CardStylePicker";
import { IconButton } from "@/shared/components/IconButton";
import { NotFoundMark } from "@/shared/components/NotFoundMark";
import { QrCard } from "@/shared/components/QrCard";
import { StatusPill } from "@/shared/components/StatusPill";
import { TextField } from "@/shared/components/TextField";
import { Toast, type ToastVariant } from "@/shared/components/Toast";
import { COLORS } from "@/shared/theme/tokens";
import type { BankCode } from "@/types/bank";
import type {
  CardPatternId,
  CardThemeId,
  ResolvedCardPatternId,
  ResolvedCardThemeId,
} from "@/types/qr";

const BANK_SAMPLES: BankCode[] = ["GCASH", "GOTYME", "MAYA", "BPI", "UNIONBANK"];

function tlv(tag: string, value: string): string {
  return `${tag}${value.length.toString().padStart(2, "0")}${value}`;
}

function buildSampleQrPayload(): string {
  const merchantAccountInfo =
    tlv("00", "com.p2pqrpay") +
    tlv("01", "GXCHPHM2XXX") +
    tlv("04", "09171234567");
  const body =
    tlv("00", "01") +
    tlv("01", "11") +
    tlv("27", merchantAccountInfo) +
    tlv("52", "6016") +
    tlv("53", "608") +
    tlv("58", "PH") +
    tlv("59", "JUAN DELA CRUZ") +
    tlv("60", "MANILA") +
    CRC_TAG_PREFIX;
  return `${body}${computeCrc16Ccitt(body)}`;
}

const SAMPLE_QR_PAYLOAD = buildSampleQrPayload();

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View className="gap-2.5">
      <AppText
        variant="monoOverline"
        className="text-text-secondary dark:text-neutral-400"
      >
        {title}
      </AppText>
      {children}
    </View>
  );
}

export default function VaultComponentsLabScreen() {
  const [selectedBank, setSelectedBank] = useState<BankCode>("GCASH");
  const [selectedThemeId, setSelectedThemeId] = useState<CardThemeId>("cobalt");
  const [selectedPatternId, setSelectedPatternId] =
    useState<CardPatternId>("wave");
  const [amountInput, setAmountInput] = useState("1250.50");
  const [nameInput, setNameInput] = useState("Juan Dela Cruz");
  const [errorInput, setErrorInput] = useState("");
  const [toastState, setToastState] = useState<{
    visible: boolean;
    message: string;
    variant: ToastVariant;
  }>({ visible: false, message: "", variant: "info" });

  const resolvedThemeId: ResolvedCardThemeId = selectedThemeId;
  const resolvedPatternId: ResolvedCardPatternId = selectedPatternId;

  const parsedAmount = Number.parseFloat(amountInput.replace(/,/g, "")) || 0;

  const showToast = (variant: ToastVariant, message: string) => {
    setToastState({ visible: true, message, variant });
  };

  return (
    <SafeAreaView
      edges={["top"]}
      className="flex-1 bg-canvas dark:bg-neutral-950"
    >
      <ScrollView
        contentContainerClassName="gap-7 px-5 pb-36 pt-4"
        showsVerticalScrollIndicator={false}
      >
        <View className="gap-1">
          <AppText
            variant="h1"
            className="text-text-primary dark:text-text-inverse"
          >
            Components Lab
          </AppText>
          <AppText
            variant="bodyMedium"
            className="text-text-secondary dark:text-neutral-400"
          >
            All shared UI components mounted on the Vault tab for testing.
          </AppText>
        </View>

        <Section title="QR CARD">
          <QrCard
            payload={SAMPLE_QR_PAYLOAD}
            themeId={resolvedThemeId}
            indexLabel="01 / 04"
            onPressExpand={() => showToast("info", "Expand QR pressed")}
          />
        </Section>

        <Section title="CARD STYLE PICKER">
          <CardStylePicker
            selectedThemeId={selectedThemeId}
            selectedPatternId={selectedPatternId}
            onSelectTheme={setSelectedThemeId}
            onSelectPattern={setSelectedPatternId}
          />
        </Section>

        <Section title="CARD BANNER (BANNER / FEATURE / TILE)">
          <View className="gap-3">
            <CardBanner
              themeId={resolvedThemeId}
              patternId={resolvedPatternId}
              size="banner"
            >
              <AppText variant="h4" className="text-white">
                GCash · Banner
              </AppText>
              <AppText variant="monoSmall" className="text-white/75">
                Juan Dela Cruz •••• 4567
              </AppText>
            </CardBanner>

            <CardBanner
              themeId={resolvedThemeId}
              patternId={resolvedPatternId}
              size="feature"
            >
              <AppText variant="h3" className="text-white">
                Feature Card
              </AppText>
              <AppText variant="bodySmall" className="text-white/80">
                Uses selected theme & pattern
              </AppText>
            </CardBanner>

            <View className="flex-row gap-3">
              <View className="flex-1">
                <CardBanner
                  themeId={resolvedThemeId}
                  patternId={resolvedPatternId}
                  size="tile"
                >
                  <AppText variant="labelLarge" className="text-white">
                    Tile Card
                  </AppText>
                </CardBanner>
              </View>
            </View>
          </View>
        </Section>

        <Section title="AMOUNT BANNER & INPUT BAR">
          <View className="gap-3">
            <AmountBanner amount={parsedAmount} />
            <AmountInputBar
              value={amountInput}
              onChangeText={setAmountInput}
              onClear={() => setAmountInput("")}
              onSubmit={() => showToast("success", `Amount: ₱${parsedAmount}`)}
            />
          </View>
        </Section>

        <Section title="STATUS PILLS">
          <View className="flex-row flex-wrap gap-2">
            <StatusPill variant="guest" />
            <StatusPill variant="synced" />
            <StatusPill variant="warning" />
          </View>
        </Section>

        <Section title="BANK PILLS">
          <View className="flex-row flex-wrap gap-2">
            {BANK_SAMPLES.map((code) => (
              <BankPill
                key={code}
                bankCode={code}
                selected={selectedBank === code}
                onPress={() => setSelectedBank(code)}
              />
            ))}
          </View>
        </Section>

        <Section title="BUTTONS">
          <View className="gap-2.5">
            <Button
              label="Volt Primary"
              variant="volt"
              fullWidth
              onPress={() => showToast("success", "Volt button pressed")}
            />
            <Button
              label="Dark Secondary"
              variant="dark"
              fullWidth
              onPress={() => showToast("info", "Dark button pressed")}
            />
            <Button
              label="Surface Action"
              variant="surface"
              fullWidth
              onPress={() => showToast("info", "Surface button pressed")}
            />
            <Button
              label="Danger Action"
              variant="danger"
              fullWidth
              onPress={() => showToast("error", "Danger button pressed")}
            />
          </View>
        </Section>

        <Section title="ICON BUTTONS">
          <View className="flex-row gap-3">
            <IconButton
              accessibilityLabel="Search"
              variant="surface"
              icon={<Search size={18} color={COLORS.text.primary} />}
              onPress={() => showToast("info", "Search pressed")}
            />
            <IconButton
              accessibilityLabel="Settings"
              variant="surface"
              icon={<Settings size={18} color={COLORS.text.primary} />}
              onPress={() => showToast("info", "Settings pressed")}
            />
            <IconButton
              accessibilityLabel="QR Code"
              variant="dark"
              icon={<QrCode size={18} color={COLORS.text.inverse} />}
              onPress={() => showToast("info", "QR icon pressed")}
            />
          </View>
        </Section>

        <Section title="TEXT FIELDS">
          <View className="gap-3">
            <TextField
              label="Account Name"
              required
              value={nameInput}
              onChangeText={setNameInput}
              placeholder="Enter account name"
            />
            <TextField
              label="Nickname (Error State)"
              value={errorInput}
              onChangeText={setErrorInput}
              placeholder="Type something..."
              error="This field is required"
            />
          </View>
        </Section>

        <Section title="NOT FOUND MARK">
          <View className="items-center rounded-2xl bg-surface p-6 dark:bg-neutral-900">
            <NotFoundMark />
          </View>
        </Section>
      </ScrollView>

      <Toast
        visible={toastState.visible}
        message={toastState.message}
        variant={toastState.variant}
        onHide={() =>
          setToastState((prev) => ({ ...prev, visible: false }))
        }
      />
    </SafeAreaView>
  );
}
