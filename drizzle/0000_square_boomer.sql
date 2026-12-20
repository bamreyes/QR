CREATE TABLE `personal_qrs` (
	`id` text PRIMARY KEY NOT NULL,
	`bank_code` text NOT NULL,
	`account_name` text NOT NULL,
	`account_number` text,
	`raw_payload` text NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`user_id` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted_at` integer,
	`sync_status` text DEFAULT 'DIRTY' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `staged_assets` (
	`id` text PRIMARY KEY NOT NULL,
	`media_asset_id` text NOT NULL,
	`local_uri` text NOT NULL,
	`expires_at` integer NOT NULL,
	`status` text DEFAULT 'ACTIVE' NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_staged_assets_status_expires` ON `staged_assets` (`status`,`expires_at`);--> statement-breakpoint
CREATE TABLE `vault_accounts` (
	`id` text PRIMARY KEY NOT NULL,
	`display_name` text NOT NULL,
	`category` text NOT NULL,
	`is_pinned` integer DEFAULT false NOT NULL,
	`pin_order` integer,
	`user_id` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted_at` integer,
	`sync_status` text DEFAULT 'DIRTY' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `vault_qrs` (
	`id` text PRIMARY KEY NOT NULL,
	`vault_account_id` text NOT NULL,
	`bank_code` text NOT NULL,
	`theme_id` text DEFAULT 'lime' NOT NULL,
	`is_verified_qrph` integer DEFAULT false NOT NULL,
	`label` text,
	`account_name` text,
	`account_number` text,
	`raw_payload` text NOT NULL,
	`is_default` integer DEFAULT false NOT NULL,
	`user_id` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted_at` integer,
	`sync_status` text DEFAULT 'DIRTY' NOT NULL,
	FOREIGN KEY (`vault_account_id`) REFERENCES `vault_accounts`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_vault_qrs_account_id` ON `vault_qrs` (`vault_account_id`);