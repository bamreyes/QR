import { randomUUID } from "expo-crypto";
import { useCallback, useMemo, useState } from "react";

import {
  getPersonalQrById,
  listPersonalQrs,
  reorderPersonalQrs,
  softDeletePersonalQr,
  upsertPersonalQr,
} from "@/db/repositories/personalQrRepo";
import { getBankMetadata, isBankCode } from "@/lib/banks/bankRegistry";
import { normalizeDisplayName } from "@/lib/normalize/normalizeDisplayName";
import {
  formatAccountNumber,
  moveIdToFront,
} from "@/lib/qr/formatQrDisplay";
import type { BankCode, BankMetadata } from "@/types/bank";
import {
  DEFAULT_CARD_PATTERN_ID,
  DEFAULT_CARD_THEME_ID,
  type CardPatternId,
  type CardThemeId,
  type PersonalQr,
} from "@/types/qr";

export interface UsePersonalQrFormInput {
  mode: "add" | "edit";
  id?: string;
  initialRawPayload?: string;
  initialBankCode?: string;
  initialAccountName?: string;
  initialAccountNumber?: string;
}

export interface PersonalQrFormState {
  accountName: string;
  accountNumber: string;
  themeId: CardThemeId;
  patternId: CardPatternId;
  isPrimary: boolean;
  accountNameError: string | null;
  formError: string | null;
}

export interface PersonalQrFormDerived {
  isEditing: boolean;
  isNotFound: boolean;
  isMissingPayload: boolean;
  bankCode: BankCode;
  bank: BankMetadata;
}

export interface PersonalQrFormActions {
  setAccountName: (value: string) => void;
  setAccountNumber: (value: string) => void;
  setThemeId: (themeId: CardThemeId) => void;
  setPatternId: (patternId: CardPatternId) => void;
  setIsPrimary: (value: boolean) => void;
  clearFormError: () => void;
  save: () => PersonalQr | null;
  deleteQr: () => boolean;
}

export interface UsePersonalQrFormResult {
  state: PersonalQrFormState;
  derived: PersonalQrFormDerived;
  actions: PersonalQrFormActions;
}

/**
 * Feature hook backing the Add / Edit Personal QR form (`src/app/receive/form.tsx`).
 * Handles validation, duplicate payload detection, SQLite persistence, and primary QR ordering.
 *
 * @param input - Mode (`"add"` or `"edit"`) and initial scanned/existing record values.
 * @returns `{ state, derived, actions }` for the personal QR form screen.
 */
export function usePersonalQrForm(
  input: UsePersonalQrFormInput,
): UsePersonalQrFormResult {
  const {
    mode,
    id,
    initialRawPayload,
    initialBankCode,
    initialAccountName,
    initialAccountNumber,
  } = input;

  const isEditing = mode === "edit";

  const [existingRecord] = useState<PersonalQr | null>(() =>
    isEditing && id ? getPersonalQrById(id) : null,
  );

  const [accountName, setAccountNameState] = useState<string>(
    () => existingRecord?.accountName ?? initialAccountName ?? "",
  );
  const [accountNumber, setAccountNumberState] = useState<string>(() =>
    formatAccountNumber(
      existingRecord?.accountNumber ?? initialAccountNumber ?? "",
    ),
  );
  const [themeId, setThemeIdState] = useState<CardThemeId>(
    () => existingRecord?.themeId ?? DEFAULT_CARD_THEME_ID,
  );
  const [patternId, setPatternIdState] = useState<CardPatternId>(
    () => existingRecord?.patternId ?? DEFAULT_CARD_PATTERN_ID,
  );
  const [isPrimary, setIsPrimaryState] = useState<boolean>(() =>
    isEditing
      ? existingRecord?.sortOrder === 0
      : listPersonalQrs().length === 0,
  );
  const [accountNameError, setAccountNameError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const isNotFound = isEditing && existingRecord === null;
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

  const setIsPrimary = useCallback((value: boolean) => {
    setIsPrimaryState(value);
  }, []);

  const clearFormError = useCallback(() => {
    setFormError(null);
  }, []);

  const save = useCallback((): PersonalQr | null => {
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

    const existingList = listPersonalQrs();
    const duplicate = existingList.find(
      (q) => q.rawPayload === rawPayload && q.id !== existingRecord?.id,
    );
    if (duplicate) {
      setFormError("This QR code is already saved in My QRs.");
      return null;
    }

    const cleanedAccountNumber = accountNumber.replace(/\D/g, "") || null;
    const now = Date.now();

    const record: PersonalQr = existingRecord
      ? {
          ...existingRecord,
          accountName: cleanedName,
          accountNumber: cleanedAccountNumber,
          themeId,
          patternId,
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
          bankCode,
          themeId,
          patternId,
          accountName: cleanedName,
          accountNumber: cleanedAccountNumber,
          rawPayload,
          sortOrder: existingList.length,
        };

    const saved = upsertPersonalQr(record, now);

    if (isPrimary) {
      const updatedIds = listPersonalQrs().map((q) => q.id);
      reorderPersonalQrs(moveIdToFront(updatedIds, saved.id), now);
    }

    return saved;
  }, [
    accountName,
    accountNumber,
    bankCode,
    existingRecord,
    initialRawPayload,
    isPrimary,
    patternId,
    themeId,
  ]);

  const deleteQr = useCallback((): boolean => {
    if (!isEditing || !existingRecord) return false;
    softDeletePersonalQr(existingRecord.id);
    return true;
  }, [existingRecord, isEditing]);

  return useMemo<UsePersonalQrFormResult>(
    () => ({
      state: {
        accountName,
        accountNumber,
        themeId,
        patternId,
        isPrimary,
        accountNameError,
        formError,
      },
      derived: {
        isEditing,
        isNotFound,
        isMissingPayload,
        bankCode,
        bank,
      },
      actions: {
        setAccountName,
        setAccountNumber,
        setThemeId,
        setPatternId,
        setIsPrimary,
        clearFormError,
        save,
        deleteQr,
      },
    }),
    [
      accountName,
      accountNumber,
      themeId,
      patternId,
      isPrimary,
      accountNameError,
      formError,
      isEditing,
      isNotFound,
      isMissingPayload,
      bankCode,
      bank,
      setAccountName,
      setAccountNumber,
      setThemeId,
      setPatternId,
      setIsPrimary,
      clearFormError,
      save,
      deleteQr,
    ],
  );
}
