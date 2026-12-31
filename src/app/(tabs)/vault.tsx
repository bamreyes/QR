import { type Href, router, useFocusEffect } from "expo-router";
import { Plus, Search, SlidersHorizontal } from "lucide-react-native";
import { useCallback, useMemo, useState } from "react";
import { FlatList, View, useColorScheme } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { RecipientOptionsSheet } from "@/features/vault/components/RecipientOptionsSheet";
import { VaultRecipientTile } from "@/features/vault/components/VaultRecipientTile";
import { useVault } from "@/features/vault/hooks/useVault";
import type { RecipientListItem } from "@/lib/vault/vaultListHelpers";
import { AppText } from "@/shared/components/AppText";
import { IconButton } from "@/shared/components/IconButton";
import { ScreenHeader } from "@/shared/components/ScreenHeader";
import { Toast } from "@/shared/components/Toast";
import { COLORS } from "@/shared/theme/tokens";

type VaultGridItem =
  | { kind: "recipient"; data: RecipientListItem }
  | { kind: "spacer"; id: string };

export default function VaultScreen() {
  const isDark = useColorScheme() === "dark";
  const iconColor = isDark ? COLORS.text.inverse : COLORS.text.primary;

  const { derived, actions } = useVault();
  const { refresh, togglePin, deleteRecipient, copyAccountNumber } = actions;

  const [optionsItem, setOptionsItem] = useState<RecipientListItem | null>(
    null,
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const gridData = useMemo<VaultGridItem[]>(() => {
    const mapped: VaultGridItem[] = derived.items.map((item) => ({
      kind: "recipient",
      data: item,
    }));
    if (mapped.length % 2 === 1) {
      mapped.push({ kind: "spacer", id: "__vault-grid-spacer__" });
    }
    return mapped;
  }, [derived.items]);

  const handleOpenAddRecipient = useCallback(() => {
    router.push({
      pathname: "/vault/recipient-form",
    } as Href);
  }, []);

  const handleCloseOptions = useCallback(() => {
    setOptionsItem(null);
  }, []);

  const handleCopyAccountNumber = useCallback(async () => {
    const accountNumber = optionsItem?.defaultQr?.accountNumber;
    if (!accountNumber) return;
    setOptionsItem(null);
    const copied = await copyAccountNumber(accountNumber);
    if (copied) {
      setToastMessage("Copied account number");
    }
  }, [copyAccountNumber, optionsItem]);

  const handleAddQrForRecipient = useCallback(() => {
    if (!optionsItem) return;
    const recipientId = optionsItem.recipient.id;
    setOptionsItem(null);
    router.push({
      pathname: "/scan",
      params: { target: "recipient-qr", recipientId, origin: "screen" },
    } as unknown as Href);
  }, [optionsItem]);

  const handleToggleFavorite = useCallback(() => {
    if (!optionsItem) return;
    const nextPinned = togglePin(optionsItem.recipient.id);
    const name = optionsItem.recipient.displayName;
    setOptionsItem(null);
    setToastMessage(
      nextPinned
        ? `Added ${name} to Favorites`
        : `Removed ${name} from Favorites`,
    );
  }, [optionsItem, togglePin]);

  const handleEditRecipient = useCallback(() => {
    if (!optionsItem) return;
    const recipientId = optionsItem.recipient.id;
    setOptionsItem(null);
    router.push({
      pathname: "/vault/recipient-form",
      params: { mode: "edit", id: recipientId },
    } as unknown as Href);
  }, [optionsItem]);

  const handleConfirmDelete = useCallback(() => {
    if (!optionsItem) return;
    const name = optionsItem.recipient.displayName;
    deleteRecipient(optionsItem.recipient.id);
    setOptionsItem(null);
    setToastMessage(`Deleted ${name}`);
  }, [deleteRecipient, optionsItem]);

  return (
    <SafeAreaView
      edges={["top"]}
      className="flex-1 bg-canvas dark:bg-neutral-950"
    >
      <View className="px-4 pb-1.5 pt-2">
        <ScreenHeader
          variant="tab"
          title="QR Vault"
          rightAction={
            <>
              <IconButton
                variant="surface"
                accessibilityLabel="Search"
                icon={<Search size={18} color={iconColor} strokeWidth={2} />}
                onPress={() => {}}
              />
              <IconButton
                variant="surface"
                accessibilityLabel="Filter"
                icon={
                  <SlidersHorizontal
                    size={18}
                    color={iconColor}
                    strokeWidth={2}
                  />
                }
                onPress={() => {}}
              />
              <IconButton
                variant="surface"
                accessibilityLabel="Add recipient"
                icon={<Plus size={18} color={iconColor} strokeWidth={2.25} />}
                onPress={handleOpenAddRecipient}
              />
            </>
          }
        />
      </View>

      <FlatList
        data={gridData}
        keyExtractor={(item) =>
          item.kind === "spacer" ? item.id : item.data.recipient.id
        }
        numColumns={2}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          gap: 10,
          paddingHorizontal: 16,
          paddingTop: 4,
          paddingBottom: 128,
        }}
        columnWrapperStyle={{ gap: 10 }}
        ListHeaderComponent={
          !derived.isEmpty ? (
            <AppText
              variant="monoOverline"
              className="text-text-secondary dark:text-neutral-400"
            >
              RECIPIENTS
            </AppText>
          ) : undefined
        }
        renderItem={({ item }) => {
          if (item.kind === "spacer") {
            return <View style={{ flex: 1, minWidth: 0 }} />;
          }

          const { recipient, defaultQr } = item.data;
          return (
            <VaultRecipientTile
              displayName={recipient.displayName}
              category={recipient.category}
              isPinned={recipient.isPinned}
              themeId={defaultQr?.themeId ?? "neutral"}
              patternId={defaultQr?.patternId ?? "origami"}
              onLongPress={() => setOptionsItem(item.data)}
              onPressOptions={() => setOptionsItem(item.data)}
            />
          );
        }}
      />

      <RecipientOptionsSheet
        visible={optionsItem !== null}
        item={optionsItem}
        onClose={handleCloseOptions}
        onCopyAccountNumber={() => void handleCopyAccountNumber()}
        onAddQr={handleAddQrForRecipient}
        onToggleFavorite={handleToggleFavorite}
        onEdit={handleEditRecipient}
        onConfirmDelete={handleConfirmDelete}
      />

      <Toast
        visible={Boolean(toastMessage)}
        message={toastMessage ?? ""}
        onHide={() => setToastMessage(null)}
      />
    </SafeAreaView>
  );
}
