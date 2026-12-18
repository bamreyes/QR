import type { BankCode } from "@/domain/contracts/bank";
import type { CardThemeId } from "@/domain/contracts/qr";
import type { StagedAssetStatus } from "@/domain/contracts/staging";
import type { SyncStatus } from "@/domain/contracts/sync";
import type { VaultAccountCategory } from "@/domain/contracts/vault";
import {
  index,
  integer,
  real,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

const syncColumns = {
  userId: text("user_id"),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
  deletedAt: integer("deleted_at"),
  syncStatus: text("sync_status")
    .$type<SyncStatus>()
    .notNull()
    .default("DIRTY"),
};

export const personalQrs = sqliteTable("personal_qrs", {
  id: text("id").primaryKey(),
  bankCode: text("bank_code").$type<BankCode>().notNull(),
  accountName: text("account_name").notNull(),
  accountNumber: text("account_number"),
  rawPayload: text("raw_payload").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  ...syncColumns,
});

export const vaultAccounts = sqliteTable("vault_accounts", {
  id: text("id").primaryKey(),
  displayName: text("display_name").notNull(),
  category: text("category").$type<VaultAccountCategory>().notNull(),
  isPinned: integer("is_pinned", { mode: "boolean" }).notNull().default(false),
  pinOrder: integer("pin_order"),
  lastPaidAmount: real("last_paid_amount"),
  lastPaidAt: integer("last_paid_at"),
  ...syncColumns,
});

export const vaultQrs = sqliteTable(
  "vault_qrs",
  {
    id: text("id").primaryKey(),
    vaultAccountId: text("vault_account_id")
      .notNull()
      .references(() => vaultAccounts.id, { onDelete: "cascade" }),
    bankCode: text("bank_code").$type<BankCode>().notNull(),
    themeId: text("theme_id").$type<CardThemeId>().notNull().default("lime"),
    isVerifiedQrph: integer("is_verified_qrph", { mode: "boolean" })
      .notNull()
      .default(false),
    label: text("label"),
    accountName: text("account_name"),
    accountNumber: text("account_number"),
    rawPayload: text("raw_payload").notNull(),
    isDefault: integer("is_default", { mode: "boolean" })
      .notNull()
      .default(false),
    ...syncColumns,
  },
  (table) => [index("idx_vault_qrs_account_id").on(table.vaultAccountId)],
);

/** Device-only staging assets table */
export const stagedAssets = sqliteTable(
  "staged_assets",
  {
    id: text("id").primaryKey(),
    mediaAssetId: text("media_asset_id").notNull(),
    localUri: text("local_uri").notNull(),
    expiresAt: integer("expires_at").notNull(),
    status: text("status")
      .$type<StagedAssetStatus>()
      .notNull()
      .default("ACTIVE"),
  },
  (table) => [
    index("idx_staged_assets_status_expires").on(table.status, table.expiresAt),
  ],
);
