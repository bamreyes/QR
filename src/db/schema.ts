import type { BankCode } from "@/types/bank";
import type { CardPatternId, CardThemeId } from "@/types/qr";
import type { StagedAssetStatus } from "@/types/staging";
import type { SyncStatus } from "@/types/sync";
import type { RecipientCategory } from "@/types/recipient";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

const syncColumns = {
  userId: text("user_id"),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
  deletedAt: integer("deleted_at"),
  syncStatus: text("sync_status")
    .$type<SyncStatus>()
    .notNull()
    .default("dirty"),
};

export const personalQrs = sqliteTable("personal_qrs", {
  id: text("id").primaryKey(),
  bankCode: text("bank_code").$type<BankCode>().notNull(),
  themeId: text("theme_id").$type<CardThemeId>().notNull().default("volt"),
  patternId: text("pattern_id")
    .$type<CardPatternId>()
    .notNull()
    .default("ring"),
  accountName: text("account_name").notNull(),
  accountNumber: text("account_number"),
  rawPayload: text("raw_payload").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  ...syncColumns,
});

export const recipients = sqliteTable("recipients", {
  id: text("id").primaryKey(),
  displayName: text("display_name").notNull(),
  category: text("category").$type<RecipientCategory>().notNull(),
  isPinned: integer("is_pinned", { mode: "boolean" }).notNull().default(false),
  pinOrder: integer("pin_order"),
  ...syncColumns,
});

export const recipientQrs = sqliteTable(
  "recipient_qrs",
  {
    id: text("id").primaryKey(),
    recipientId: text("recipient_id")
      .notNull()
      .references(() => recipients.id, { onDelete: "cascade" }),
    bankCode: text("bank_code").$type<BankCode>().notNull(),
    themeId: text("theme_id").$type<CardThemeId>().notNull().default("volt"),
    patternId: text("pattern_id")
      .$type<CardPatternId>()
      .notNull()
      .default("ring"),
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
  (table) => [index("idx_recipient_qrs_recipient_id").on(table.recipientId)],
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
      .default("active"),
  },
  (table) => [
    index("idx_staged_assets_status_expires").on(table.status, table.expiresAt),
  ],
);
