import { randomUUID } from "expo-crypto";
import { useCallback, useMemo, useState } from "react";

import {
  listAllRecipientQrs,
  listRecipientQrsByRecipient,
  setDefaultRecipientQr,
  softDeleteRecipientQr,
  upsertRecipientQr,
} from "@/db/repositories/recipientQrRepo";
import { getRecipientById } from "@/db/repositories/recipientRepo";
import { getBankMetadata, isBankCode } from "@/lib/banks/bankRegistry";
import { normalizeDisplayName } from "@/lib/normalize/normalizeDisplayName";
import { formatAccountNumber } from "@/lib/qr/formatQrDisplay";
import type { BankCode, BankMetadata } from "@/types/bank";
import {
  DEFAULT_CARD_PATTERN_ID,
  DEFAULT_CARD_THEME_ID,
  type CardPatternId,
  type CardThemeId,
  type RecipientQr,
} from "@/types/qr";
import type { Recipient } from "@/types/recipient";

export interface DraftRecipientQr {
  tempId: string;
  bankCode: BankCode;
  themeId: CardThemeId;
  patternId: CardPatternId;
  isVerifiedQrph: boolean;
  label: string;
  accountName: string;
  accountNumber: string | null;
  rawPayload: string;
  isDefault: boolean;
}

export interface UseRecipientQrFormInput {
  mode: "add" | "edit";
  isDraft?: boolean;
  draftId?: string;
  recipientId?: string;
  id?: string;
  initialRawPayload?: string;
  initialBankCode?: string;
  initialAccountName?: string;
  initialAccountNumber?: string;
  initialThemeId?: CardThemeId;
  initialPatternId?: CardPatternId;
  initialIsDefault?: boolean;
  initialIsVerifiedQrph?: boolean;
}

export interface RecipientQrFormState {
  accountName: string;
  accountNumber: string;
  themeId: CardThemeId;
  patternId: CardPatternId;
  isDefault: boolean;
  accountNameError: string | null;
  formError: string | null;
}

export interface RecipientQrFormDerived {
  isEditing: boolean;
  isNotFound: boolean;
  isMissingPayload: boolean;
  recipient: Recipient | null;
  bankCode: BankCode;
  bank: BankMetadata;
}

export interface RecipientQrFormActions {
  setAccountName: (value: string) => void;
  setAccountNumber: (value: string) => void;
  setThemeId: (themeId: CardThemeId) => void;
  setPatternId: (patternId: CardPatternId) => void;
  setIsDefault: (value: boolean) => void;
  clearFormError: () => void;
  buildDraft: () => DraftRecipientQr | null;
  save: () => RecipientQr | null;
  deleteQr: () => boolean;
}

export interface UseRecipientQrFormResult {
  state: RecipientQrFormState;
  derived: RecipientQrFormDerived;
  actions: RecipientQrFormActions;
}

export function useRecipientQrForm(
  input: UseRecipientQrFormInput,
): UseRecipientQrFormResult {
  const {
    mode,
    isDraft = false,
    draftId,
    recipientId,
    id,
    initialRawPayload,
    initialBankCode,
    initialAccountName,
    initialAccountNumber,
    initialThemeId,
    initialPatternId,
    initialIsDefault,
    initialIsVerifiedQrph,
  } = input;

  const isEditing = mode === "edit";

  const [existingRecord] = useState<RecipientQr | null>(() =>
    isEditing && id
      ? (listAllRecipientQrs().find((q) => q.id === id) ?? null)
      : null,
  );

  const resolvedRecipientId =
    existingRecord?.recipientId ?? recipientId ?? null;

  const [recipient] = useState<Recipient | null>(() =>
    resolvedRecipientId ? getRecipientById(resolvedRecipientId) : null,
  );

  const [accountName, setAccountNameState] = useState<string>(
    () =>
      existingRecord?.label ??
      existingRecord?.accountName ??
      initialAccountName ??
      "",
  );
  const [accountNumber, setAccountNumberState] = useState<string>(() =>
    formatAccountNumber(
      existingRecord?.accountNumber ?? initialAccountNumber ?? "",
    ),
  );
  const [themeId, setThemeIdState] = useState<CardThemeId>(
    () => existingRecord?.themeId ?? initialThemeId ?? DEFAULT_CARD_THEME_ID,
  );
  const [patternId, setPatternIdState] = useState<CardPatternId>(
    () =>
      existingRecord?.patternId ?? initialPatternId ?? DEFAULT_CARD_PATTERN_ID,
  );
  const [isDefault, setIsDefaultState] = useState<boolean>(() => {
    if (isDraft && initialIsDefault !== undefined) {
      return initialIsDefault;
    }
    return isEditing
      ? (existingRecord?.isDefault ?? false)
      : resolvedRecipientId
        ? listRecipientQrsByRecipient(resolvedRecipientId).length === 0
        : true;
  });
  const [accountNameError, setAccountNameError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const isNotFound = isDraft
    ? false
    : (isEditing && existingRecord === null) || recipient === null;
  const isMissingPayload = !isEditing && !initialRawPayload?.trim();

  const bankCode: BankCode = existingRecord
    ? existingRecord.bankCode
    : initialBankCode && isBankCode(initialBankCode)
      ? initialBankCode
      : "UNKNOWN";

  const bank = getBankMetadata(bankCode);

  const setAccountName = useCallback((value: string) => {
    setAccountNameState(value);
    setAccountNameError(null);
  }, []);

  const setAccountNumber = useCallback((value: string) => {
    setAccountNumberState(formatAccountNumber(value));
  }, []);

  const setThemeId = useCallback((next: CardThemeId) => {
    setThemeIdState(next);
  }, []);

  const setPatternId = useCallback((next: CardPatternId) => {
    setPatternIdState(next);
  }, []);

  const setIsDefault = useCallback((value: boolean) => {
    setIsDefaultState(value);
  }, []);

  const clearFormError = useCallback(() => {
    setFormError(null);
  }, []);

  const buildDraft = useCallback((): DraftRecipientQr | null => {
    const cleanedName = normalizeDisplayName(accountName);
    if (!cleanedName) {
      setAccountNameError("Account label is required");
      return null;
    }

    const rawPayload = (initialRawPayload ?? "").trim();
    if (!rawPayload) {
      setFormError("Missing QR payload.");
      return null;
    }

    const cleanedAccountNumber = accountNumber.replace(/\D/g, "") || null;

    return {
      tempId: draftId ?? randomUUID(),
      bankCode,
      themeId,
      patternId,
      isVerifiedQrph: initialIsVerifiedQrph ?? true,
      label: cleanedName,
      accountName: initialAccountName?.trim() || cleanedName,
      accountNumber: cleanedAccountNumber,
      rawPayload,
      isDefault,
    };
  }, [
    accountName,
    accountNumber,
    bankCode,
    draftId,
    initialAccountName,
    initialIsVerifiedQrph,
    initialRawPayload,
    isDefault,
    patternId,
    themeId,
  ]);

  const save = useCallback((): RecipientQr | null => {
    if (!recipient) {
      setFormError("Recipient not found.");
      return null;
    }

    const cleanedName = normalizeDisplayName(accountName);
    if (!cleanedName) {
      setAccountNameError("Account label is required");
      return null;
    }

    const rawPayload = (
      existingRecord?.rawPayload ??
      initialRawPayload ??
      ""
    ).trim();
    if (!rawPayload) {
      setFormError("Missing QR payload.");
      return null;
    }

    const duplicate = listRecipientQrsByRecipient(recipient.id).find(
      (q) => q.rawPayload === rawPayload && q.id !== existingRecord?.id,
    );
    if (duplicate) {
      setFormError("This QR code is already saved for this recipient.");
      return null;
    }

    const cleanedAccountNumber = accountNumber.replace(/\D/g, "") || null;
    const now = Date.now();

    const record: RecipientQr = existingRecord
      ? {
          ...existingRecord,
          label: cleanedName,
          accountName: existingRecord.accountName ?? cleanedName,
          accountNumber: cleanedAccountNumber,
          themeId,
          patternId,
          isDefault,
          updatedAt: now,
          syncStatus: "dirty",
        }
      : {
          id: randomUUID(),
          recipientId: recipient.id,
          userId: null,
          createdAt: now,
          updatedAt: now,
          deletedAt: null,
          syncStatus: "dirty",
          bankCode,
          themeId,
          patternId,
          isVerifiedQrph: initialIsVerifiedQrph ?? true,
          label: cleanedName,
          accountName: initialAccountName?.trim() || cleanedName,
          accountNumber: cleanedAccountNumber,
          rawPayload,
          isDefault,
        };

    const saved = upsertRecipientQr(record, now);

    if (isDefault) {
      setDefaultRecipientQr(recipient.id, saved.id, now);
    }

    return saved;
  }, [
    accountName,
    accountNumber,
    bankCode,
    existingRecord,
    initialAccountName,
    initialIsVerifiedQrph,
    initialRawPayload,
    isDefault,
    patternId,
    recipient,
    themeId,
  ]);

  const deleteQr = useCallback((): boolean => {
    if (!isEditing || !existingRecord) return false;
    softDeleteRecipientQr(existingRecord.id);
    return true;
  }, [existingRecord, isEditing]);

  return useMemo<UseRecipientQrFormResult>(
    () => ({
      state: {
        accountName,
        accountNumber,
        themeId,
        patternId,
        isDefault,
        accountNameError,
        formError,
      },
      derived: {
        isEditing,
        isNotFound,
        isMissingPayload,
        recipient,
        bankCode,
        bank,
      },
      actions: {
        setAccountName,
        setAccountNumber,
        setThemeId,
        setPatternId,
        setIsDefault,
        clearFormError,
        buildDraft,
        save,
        deleteQr,
      },
    }),
    [
      accountName,
      accountNumber,
      themeId,
      patternId,
      isDefault,
      accountNameError,
      formError,
      isEditing,
      isNotFound,
      isMissingPayload,
      recipient,
      bankCode,
      bank,
      setAccountName,
      setAccountNumber,
      setThemeId,
      setPatternId,
      setIsDefault,
      clearFormError,
      buildDraft,
      save,
      deleteQr,
    ],
  );
}
