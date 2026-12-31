import { randomUUID } from "expo-crypto";
import { useCallback, useMemo, useState } from "react";

import {
  listRecipientQrsByRecipient,
  setDefaultRecipientQr,
  upsertRecipientQr,
} from "@/db/repositories/recipientQrRepo";
import {
  getRecipientById,
  listRecipients,
  softDeleteRecipient,
  upsertRecipient,
} from "@/db/repositories/recipientRepo";
import { consumePendingDraftQrAction } from "@/features/vault/hooks/draftQrStore";
import type { DraftRecipientQr } from "@/features/vault/hooks/useRecipientQrForm";
import { getBankMetadata } from "@/lib/banks/bankRegistry";
import { normalizeDisplayName } from "@/lib/normalize/normalizeDisplayName";
import { maskAccountNumber } from "@/lib/qr/formatQrDisplay";
import { getNextPinOrder } from "@/lib/vault/vaultListHelpers";
import type {
  RecipientQr,
  ResolvedCardPatternId,
  ResolvedCardThemeId,
} from "@/types/qr";
import type { Recipient, RecipientCategory } from "@/types/recipient";

export interface UseRecipientFormInput {
  mode: "add" | "edit";
  id?: string;
}

export interface RecipientFormLinkedAccount {
  id: string;
  label: string;
  subtitle: string;
  themeId: ResolvedCardThemeId;
  patternId: ResolvedCardPatternId;
  draftQr?: DraftRecipientQr;
  savedQr?: RecipientQr;
}

export interface RecipientFormState {
  displayName: string;
  displayNameError: string | null;
  category: RecipientCategory;
  isPinned: boolean;
  formError: string | null;
}

export interface RecipientFormDerived {
  isEditing: boolean;
  isNotFound: boolean;
  existingRecipient: Recipient | null;
  linkedAccounts: RecipientFormLinkedAccount[];
  qrCount: number;
  qrCountSubtitle: string;
  bannerThemeId: ResolvedCardThemeId;
  bannerPatternId: ResolvedCardPatternId;
}

export interface RecipientFormActions {
  setDisplayName: (value: string) => void;
  setCategory: (value: RecipientCategory) => void;
  setIsPinned: (value: boolean) => void;
  clearFormError: () => void;
  syncOnFocus: () => void;
  save: () => Recipient | null;
  deleteRecipient: () => boolean;
}

export interface UseRecipientFormResult {
  state: RecipientFormState;
  derived: RecipientFormDerived;
  actions: RecipientFormActions;
}

export function useRecipientForm(
  input: UseRecipientFormInput,
): UseRecipientFormResult {
  const { mode, id } = input;
  const isEditing = mode === "edit";

  const [existingRecipient] = useState<Recipient | null>(() =>
    isEditing && id ? getRecipientById(id) : null,
  );

  const [displayName, setDisplayNameState] = useState<string>(
    () => existingRecipient?.displayName ?? "",
  );
  const [displayNameError, setDisplayNameError] = useState<string | null>(null);
  const [category, setCategoryState] = useState<RecipientCategory>(
    () => existingRecipient?.category ?? "Friends",
  );
  const [isPinned, setIsPinnedState] = useState<boolean>(
    () => existingRecipient?.isPinned ?? false,
  );
  const [draftQrs, setDraftQrs] = useState<DraftRecipientQr[]>([]);
  const [savedQrs, setSavedQrs] = useState<RecipientQr[]>(() =>
    isEditing && existingRecipient
      ? listRecipientQrsByRecipient(existingRecipient.id)
      : [],
  );
  const [formError, setFormError] = useState<string | null>(null);

  const isNotFound = isEditing && existingRecipient === null;

  const setDisplayName = useCallback((value: string) => {
    setDisplayNameState(value);
    setDisplayNameError(null);
  }, []);

  const setCategory = useCallback((value: RecipientCategory) => {
    setCategoryState(value);
  }, []);

  const setIsPinned = useCallback((value: boolean) => {
    setIsPinnedState(value);
  }, []);

  const clearFormError = useCallback(() => {
    setFormError(null);
  }, []);

  const syncOnFocus = useCallback(() => {
    if (isEditing && existingRecipient) {
      setSavedQrs(listRecipientQrsByRecipient(existingRecipient.id));
      return;
    }

    const pending = consumePendingDraftQrAction();
    if (!pending) return;

    if (pending.type === "delete") {
      setDraftQrs((prev) => {
        const remaining = prev.filter((q) => q.tempId !== pending.tempId);
        if (remaining.length > 0 && !remaining.some((q) => q.isDefault)) {
          return remaining.map((q, idx) =>
            idx === 0 ? { ...q, isDefault: true } : q,
          );
        }
        return remaining;
      });
      return;
    }

    const incoming = pending.qr;
    const existingIdx = draftQrs.findIndex((q) => q.tempId === incoming.tempId);

    if (
      existingIdx === -1 &&
      draftQrs.some((q) => q.rawPayload === incoming.rawPayload)
    ) {
      setFormError("This QR code is already added to this recipient.");
      return;
    }

    setDraftQrs((prev) => {
      const idx = prev.findIndex((q) => q.tempId === incoming.tempId);
      if (idx !== -1) {
        return prev.map((q, i) => {
          if (i === idx) return incoming;
          return incoming.isDefault ? { ...q, isDefault: false } : q;
        });
      }

      const normalizedPrev = incoming.isDefault
        ? prev.map((q) => ({ ...q, isDefault: false }))
        : prev;
      return [...normalizedPrev, incoming];
    });
  }, [draftQrs, existingRecipient, isEditing]);

  const linkedAccounts = useMemo<RecipientFormLinkedAccount[]>(() => {
    if (isEditing) {
      return savedQrs.map((qr) => {
        const bankName = getBankMetadata(qr.bankCode).displayName;
        const masked = maskAccountNumber(qr.accountNumber);
        return {
          id: qr.id,
          label: qr.label ?? qr.accountName ?? bankName,
          subtitle: masked ? `${bankName} · ${masked}` : bankName,
          themeId: qr.themeId,
          patternId: qr.patternId,
          savedQr: qr,
        };
      });
    }

    const orderedDrafts = [...draftQrs].sort((a, b) => {
      if (a.isDefault !== b.isDefault) return a.isDefault ? -1 : 1;
      return 0;
    });

    return orderedDrafts.map((qr) => {
      const bankName = getBankMetadata(qr.bankCode).displayName;
      const masked = maskAccountNumber(qr.accountNumber);
      return {
        id: qr.tempId,
        label: qr.label,
        subtitle: masked ? `${bankName} · ${masked}` : bankName,
        themeId: qr.themeId,
        patternId: qr.patternId,
        draftQr: qr,
      };
    });
  }, [draftQrs, isEditing, savedQrs]);

  const primaryQr = useMemo(() => {
    if (isEditing) {
      return savedQrs.find((q) => q.isDefault) ?? savedQrs[0] ?? null;
    }
    return draftQrs.find((q) => q.isDefault) ?? draftQrs[0] ?? null;
  }, [draftQrs, isEditing, savedQrs]);

  const bannerThemeId: ResolvedCardThemeId = primaryQr?.themeId ?? "neutral";
  const bannerPatternId: ResolvedCardPatternId =
    primaryQr?.patternId ?? "origami";

  const qrCount = linkedAccounts.length;
  const qrCountSubtitle =
    qrCount === 0
      ? "No saved QR"
      : `${qrCount} Saved ${qrCount === 1 ? "QR" : "QRs"}`;

  const save = useCallback((): Recipient | null => {
    const cleanedName = normalizeDisplayName(displayName);
    if (!cleanedName) {
      setDisplayNameError("Recipient name is required");
      return null;
    }

    const now = Date.now();
    const resolvedPinOrder = isPinned
      ? existingRecipient?.isPinned && existingRecipient.pinOrder !== null
        ? existingRecipient.pinOrder
        : getNextPinOrder(listRecipients())
      : null;

    const record: Recipient = existingRecipient
      ? {
          ...existingRecipient,
          displayName: cleanedName,
          category,
          isPinned,
          pinOrder: resolvedPinOrder,
          updatedAt: now,
          syncStatus: "dirty",
        }
      : {
          id: randomUUID(),
          userId: null,
          createdAt: now,
          updatedAt: now,
          deletedAt: null,
          syncStatus: "dirty",
          displayName: cleanedName,
          category,
          isPinned,
          pinOrder: resolvedPinOrder,
        };

    const saved = upsertRecipient(record, now);

    if (!isEditing && draftQrs.length > 0) {
      const explicitDefault = draftQrs.find((q) => q.isDefault);
      let defaultQrId: string | null = null;

      for (let i = 0; i < draftQrs.length; i++) {
        const draft = draftQrs[i];
        const qrId = randomUUID();
        const isDefaultQr = explicitDefault
          ? draft.tempId === explicitDefault.tempId
          : i === 0;

        if (isDefaultQr) {
          defaultQrId = qrId;
        }

        upsertRecipientQr(
          {
            id: qrId,
            recipientId: saved.id,
            userId: null,
            createdAt: now + i,
            updatedAt: now,
            deletedAt: null,
            syncStatus: "dirty",
            bankCode: draft.bankCode,
            themeId: draft.themeId,
            patternId: draft.patternId,
            isVerifiedQrph: draft.isVerifiedQrph,
            label: draft.label,
            accountName: draft.accountName,
            accountNumber: draft.accountNumber,
            rawPayload: draft.rawPayload,
            isDefault: isDefaultQr,
          },
          now,
        );
      }

      if (defaultQrId) {
        setDefaultRecipientQr(saved.id, defaultQrId, now);
      }
    }

    return saved;
  }, [category, displayName, draftQrs, existingRecipient, isEditing, isPinned]);

  const deleteRecipient = useCallback((): boolean => {
    if (!isEditing || !existingRecipient) return false;
    softDeleteRecipient(existingRecipient.id);
    return true;
  }, [existingRecipient, isEditing]);

  return useMemo<UseRecipientFormResult>(
    () => ({
      state: {
        displayName,
        displayNameError,
        category,
        isPinned,
        formError,
      },
      derived: {
        isEditing,
        isNotFound,
        existingRecipient,
        linkedAccounts,
        qrCount,
        qrCountSubtitle,
        bannerThemeId,
        bannerPatternId,
      },
      actions: {
        setDisplayName,
        setCategory,
        setIsPinned,
        clearFormError,
        syncOnFocus,
        save,
        deleteRecipient,
      },
    }),
    [
      displayName,
      displayNameError,
      category,
      isPinned,
      formError,
      isEditing,
      isNotFound,
      existingRecipient,
      linkedAccounts,
      qrCount,
      qrCountSubtitle,
      bannerThemeId,
      bannerPatternId,
      setDisplayName,
      setCategory,
      setIsPinned,
      clearFormError,
      syncOnFocus,
      save,
      deleteRecipient,
    ],
  );
}
