import { useCallback, useMemo, useState } from "react";

import { listAllRecipientQrs } from "@/db/repositories/recipientQrRepo";
import {
  listRecipients,
  setRecipientPin,
  softDeleteRecipient,
} from "@/db/repositories/recipientRepo";
import {
  enrichRecipientListItems,
  getNextPinOrder,
  groupQrsByRecipientId,
  selectPinnedRecipients,
  type RecipientListItem,
} from "@/lib/vault/vaultListHelpers";
import { copyTextToClipboard } from "@/services/clipboard";
import type { RecipientQr } from "@/types/qr";
import type { Recipient } from "@/types/recipient";

export interface UseVaultResult {
  derived: {
    items: RecipientListItem[];
    isEmpty: boolean;
  };
  actions: {
    refresh: () => void;
    togglePin: (recipientId: string) => boolean;
    deleteRecipient: (recipientId: string) => void;
    copyAccountNumber: (accountNumber: string) => Promise<boolean>;
  };
}

export function useVault(): UseVaultResult {
  const [recipients, setRecipients] = useState<Recipient[]>(() =>
    listRecipients(),
  );
  const [allQrs, setAllQrs] = useState<RecipientQr[]>(() =>
    listAllRecipientQrs(),
  );

  const refresh = useCallback(() => {
    setRecipients(listRecipients());
    setAllQrs(listAllRecipientQrs());
  }, []);

  const togglePin = useCallback(
    (recipientId: string): boolean => {
      const current = listRecipients();
      const target = current.find((r) => r.id === recipientId);
      if (!target) return false;

      const nextPinned = !target.isPinned;
      const nextOrder = nextPinned ? getNextPinOrder(current) : null;
      setRecipientPin(recipientId, nextPinned, nextOrder);
      refresh();
      return nextPinned;
    },
    [refresh],
  );

  const deleteRecipient = useCallback(
    (recipientId: string) => {
      softDeleteRecipient(recipientId);
      refresh();
    },
    [refresh],
  );

  const copyAccountNumber = useCallback(
    async (accountNumber: string): Promise<boolean> => {
      return copyTextToClipboard(accountNumber);
    },
    [],
  );

  const items = useMemo<RecipientListItem[]>(() => {
    const qrsByRecipientId = groupQrsByRecipientId(allQrs);
    const pinned = selectPinnedRecipients(recipients);
    const pinnedIds = new Set(pinned.map((r) => r.id));
    const unpinned = recipients
      .filter((r) => r.deletedAt === null && !pinnedIds.has(r.id))
      .sort((a, b) =>
        a.displayName.localeCompare(b.displayName, undefined, {
          sensitivity: "base",
        }),
      );

    return enrichRecipientListItems([...pinned, ...unpinned], qrsByRecipientId);
  }, [allQrs, recipients]);

  const actions = useMemo(
    () => ({ refresh, togglePin, deleteRecipient, copyAccountNumber }),
    [copyAccountNumber, deleteRecipient, refresh, togglePin],
  );

  return useMemo<UseVaultResult>(
    () => ({
      derived: {
        items,
        isEmpty: items.length === 0,
      },
      actions,
    }),
    [actions, items],
  );
}
