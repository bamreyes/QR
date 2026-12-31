import { launchImageLibraryAsync } from "expo-image-picker";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  listPersonalQrs,
  reorderPersonalQrs,
  softDeletePersonalQr,
} from "@/db/repositories/personalQrRepo";
import { listAllRecipientQrs } from "@/db/repositories/recipientQrRepo";
import { listRecipients } from "@/db/repositories/recipientRepo";
import { useBrightnessBoost } from "@/features/receive/hooks/useBrightnessBoost";
import { getBankMetadata } from "@/lib/banks/bankRegistry";
import { injectAmount } from "@/lib/emvco/injectAmount";
import { parseQrPh } from "@/lib/emvco/parseQrPh";
import { normalizeAmount } from "@/lib/normalize/normalizeAmount";
import { sanitizeAmountInput } from "@/lib/qr/amountKeypad";
import { moveIdToFront } from "@/lib/qr/formatQrDisplay";
import {
  arePersonalQrsEqual,
  areRecentRecipientsEqual,
  selectRecentRecipientPreviews,
  type RecentRecipientPreview,
} from "@/lib/qr/receiveSelectors";
import { copyTextToClipboard } from "@/services/clipboard";
import { decodeQrFromUri } from "@/services/qrDecoder";
import type { BankMetadata } from "@/types/bank";
import type { PersonalQr, QrParseResult } from "@/types/qr";

export type { RecentRecipientPreview };

const MAX_RECENT_RECIPIENTS = 3;

function loadRecentRecipients(): RecentRecipientPreview[] {
  return selectRecentRecipientPreviews(
    listRecipients(),
    listAllRecipientQrs(),
    MAX_RECENT_RECIPIENTS,
  );
}

export interface ReceiveState {
  qrs: PersonalQr[];
  selectedQrId: string | null;
  amountInput: string;
  isLoading: boolean;
  isImporting: boolean;
  isBrightnessBoosted: boolean;
  error: string | null;
}

export interface ReceiveDerived {
  selectedIndex: number;
  selectedQr: PersonalQr | null;
  selectedBank: BankMetadata | null;
  parsedAmount: number | null;
  amountError: string | null;
  activePayload: string | null;
  isDynamicAmount: boolean;
  isEmpty: boolean;
  recentRecipients: RecentRecipientPreview[];
}

export interface ReceiveActions {
  refresh: () => void;
  selectQr: (id: string) => void;
  setAmountInput: (raw: string) => void;
  clearAmount: () => void;
  pickAndParseQrFromGallery: () => Promise<QrParseResult | null>;
  setPrimaryQr: (id: string) => void;
  deleteQr: (id: string) => void;
  enableBrightnessBoost: () => Promise<void>;
  disableBrightnessBoost: () => Promise<void>;
  copyAccountNumber: (accountNumber: string) => Promise<boolean>;
  clearError: () => void;
}

export interface ReceiveContextType {
  state: ReceiveState;
  derived: ReceiveDerived;
  actions: ReceiveActions;
}

const ReceiveContext = createContext<ReceiveContextType | undefined>(undefined);

export function ReceiveProvider({ children }: { children: ReactNode }) {
  const [qrs, setQrs] = useState<PersonalQr[]>(() => listPersonalQrs());
  const [recentRecipients, setRecentRecipients] = useState<
    RecentRecipientPreview[]
  >(() => loadRecentRecipients());
  const [selectedQrId, setSelectedQrId] = useState<string | null>(
    qrs[0]?.id ?? null,
  );
  const [amountInput, setAmountInputState] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isImporting, setIsImporting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const isImportingRef = useRef(false);

  const {
    isBrightnessBoosted,
    enableBrightnessBoost,
    disableBrightnessBoost,
  } = useBrightnessBoost();

  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      setIsLoading(false);
    });
    return () => cancelAnimationFrame(frameId);
  }, []);

  const foundIndex = selectedQrId
    ? qrs.findIndex((qr) => qr.id === selectedQrId)
    : -1;
  const selectedIndex = foundIndex !== -1 ? foundIndex : 0;
  const selectedQr = qrs[selectedIndex] ?? null;
  const selectedBank = selectedQr ? getBankMetadata(selectedQr.bankCode) : null;
  const parsedAmount = amountInput ? normalizeAmount(amountInput) : null;
  const amountError =
    amountInput.trim().length > 0 && parsedAmount === null
      ? "Enter a valid positive amount"
      : null;
  const selectedRawPayload = selectedQr?.rawPayload ?? null;
  const activePayload = useMemo(() => {
    if (!selectedRawPayload) return null;
    return parsedAmount !== null
      ? injectAmount(selectedRawPayload, parsedAmount)
      : selectedRawPayload;
  }, [parsedAmount, selectedRawPayload]);
  const isDynamicAmount =
    parsedAmount !== null && activePayload !== selectedRawPayload;
  const isEmpty = qrs.length === 0;

  const refresh = useCallback(() => {
    const nextQrs = listPersonalQrs();
    setQrs((prev) => (arePersonalQrsEqual(prev, nextQrs) ? prev : nextQrs));

    const nextRecents = loadRecentRecipients();
    setRecentRecipients((prev) =>
      areRecentRecipientsEqual(prev, nextRecents) ? prev : nextRecents,
    );

    setSelectedQrId((prev) =>
      prev && nextQrs.some((qr) => qr.id === prev)
        ? prev
        : (nextQrs[0]?.id ?? null),
    );
    if (nextQrs.length === 0) {
      setAmountInputState("");
    }
  }, []);

  const selectQr = useCallback((id: string) => {
    setSelectedQrId(id);
  }, []);

  const setAmountInput = useCallback((raw: string) => {
    setAmountInputState(sanitizeAmountInput(raw));
    setError(null);
  }, []);

  const clearAmount = useCallback(() => {
    setAmountInputState("");
    setError(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const pickAndParseQrFromGallery =
    useCallback(async (): Promise<QrParseResult | null> => {
      if (isImportingRef.current) return null;
      isImportingRef.current = true;
      setIsImporting(true);
      setError(null);

      try {
        const result = await launchImageLibraryAsync({
          mediaTypes: ["images"],
          quality: 1,
        });

        if (result.canceled || !result.assets?.[0]) {
          return null;
        }

        const raw = await decodeQrFromUri(result.assets[0].uri);
        if (!raw) {
          setError("No QR code found in that image.");
          return null;
        }

        const parsed = parseQrPh(raw);
        if (!parsed || !parsed.hasValidCrc) {
          setError("That doesn't look like a valid QR PH code.");
          return null;
        }

        const existing = listPersonalQrs().find(
          (q) => q.rawPayload === parsed.rawPayload,
        );
        if (existing) {
          setError("This QR code is already saved in My QRs.");
          setSelectedQrId(existing.id);
          return null;
        }

        return parsed;
      } finally {
        isImportingRef.current = false;
        setIsImporting(false);
      }
    }, []);

  const setPrimaryQr = useCallback(
    (id: string) => {
      const ordered = moveIdToFront(
        listPersonalQrs().map((qr) => qr.id),
        id,
      );
      reorderPersonalQrs(ordered);
      refresh();
      setSelectedQrId(id);
    },
    [refresh],
  );

  const deleteQr = useCallback((id: string) => {
    const current = listPersonalQrs();
    const deletedIndex = current.findIndex((qr) => qr.id === id);

    softDeletePersonalQr(id);
    const nextQrs = listPersonalQrs();
    setQrs(nextQrs);

    if (nextQrs.length === 0) {
      setSelectedQrId(null);
      setAmountInputState("");
      return;
    }

    const fallbackIndex = Math.min(
      Math.max(0, deletedIndex),
      nextQrs.length - 1,
    );
    setSelectedQrId(nextQrs[fallbackIndex]?.id ?? null);
  }, []);

  const copyAccountNumber = useCallback(
    async (accountNumber: string): Promise<boolean> => {
      return copyTextToClipboard(accountNumber);
    },
    [],
  );

  const actions = useMemo<ReceiveActions>(
    () => ({
      refresh,
      selectQr,
      setAmountInput,
      clearAmount,
      pickAndParseQrFromGallery,
      setPrimaryQr,
      deleteQr,
      enableBrightnessBoost,
      disableBrightnessBoost,
      copyAccountNumber,
      clearError,
    }),
    [
      refresh,
      selectQr,
      setAmountInput,
      clearAmount,
      pickAndParseQrFromGallery,
      setPrimaryQr,
      deleteQr,
      enableBrightnessBoost,
      disableBrightnessBoost,
      copyAccountNumber,
      clearError,
    ],
  );

  const value = useMemo<ReceiveContextType>(
    () => ({
      state: {
        qrs,
        selectedQrId,
        amountInput,
        isLoading,
        isImporting,
        isBrightnessBoosted,
        error,
      },
      derived: {
        selectedIndex,
        selectedQr,
        selectedBank,
        parsedAmount,
        amountError,
        activePayload,
        isDynamicAmount,
        isEmpty,
        recentRecipients,
      },
      actions,
    }),
    [
      qrs,
      selectedQrId,
      amountInput,
      isLoading,
      isImporting,
      isBrightnessBoosted,
      error,
      selectedIndex,
      selectedQr,
      selectedBank,
      parsedAmount,
      amountError,
      activePayload,
      isDynamicAmount,
      isEmpty,
      recentRecipients,
      actions,
    ],
  );

  return (
    <ReceiveContext.Provider value={value}>{children}</ReceiveContext.Provider>
  );
}

export function useReceiveContext(): ReceiveContextType {
  const ctx = useContext(ReceiveContext);
  if (!ctx) {
    throw new Error("useReceiveContext must be used inside ReceiveProvider");
  }
  return ctx;
}
