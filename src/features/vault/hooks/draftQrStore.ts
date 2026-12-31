import type { DraftRecipientQr } from "@/features/vault/hooks/useRecipientQrForm";

export type PendingDraftQrAction =
  | { type: "upsert"; qr: DraftRecipientQr }
  | { type: "delete"; tempId: string };

let pendingAction: PendingDraftQrAction | null = null;

export function setPendingDraftQrAction(action: PendingDraftQrAction): void {
  pendingAction = action;
}

export function consumePendingDraftQrAction(): PendingDraftQrAction | null {
  const next = pendingAction;
  pendingAction = null;
  return next;
}
