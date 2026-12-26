ALTER TABLE `personal_qrs` ADD COLUMN `theme_id` text DEFAULT 'volt' NOT NULL;
--> statement-breakpoint
ALTER TABLE `personal_qrs` ADD COLUMN `pattern_id` text DEFAULT 'wave' NOT NULL;
--> statement-breakpoint
ALTER TABLE `vault_accounts` RENAME TO `recipients`;
--> statement-breakpoint
CREATE TABLE `__new_recipient_qrs` (
	`id` text PRIMARY KEY NOT NULL,
	`recipient_id` text NOT NULL,
	`bank_code` text NOT NULL,
	`theme_id` text DEFAULT 'volt' NOT NULL,
	`pattern_id` text DEFAULT 'wave' NOT NULL,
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
	`sync_status` text DEFAULT 'dirty' NOT NULL,
	FOREIGN KEY (`recipient_id`) REFERENCES `recipients`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_recipient_qrs` (`id`, `recipient_id`, `bank_code`, `theme_id`, `pattern_id`, `is_verified_qrph`, `label`, `account_name`, `account_number`, `raw_payload`, `is_default`, `user_id`, `created_at`, `updated_at`, `deleted_at`, `sync_status`) SELECT `id`, `vault_account_id`, `bank_code`, CASE `theme_id` WHEN 'lime' THEN 'volt' WHEN 'white' THEN 'volt' WHEN 'coral' THEN 'crimson' WHEN 'orange' THEN 'tangerine' WHEN 'yellow' THEN 'marigold' WHEN 'green' THEN 'emerald' WHEN 'mint' THEN 'sky' WHEN 'blue' THEN 'cobalt' WHEN 'lavender' THEN 'iris' WHEN 'pink' THEN 'rose' ELSE `theme_id` END, 'wave', `is_verified_qrph`, `label`, `account_name`, `account_number`, `raw_payload`, `is_default`, `user_id`, `created_at`, `updated_at`, `deleted_at`, `sync_status` FROM `vault_qrs`;
--> statement-breakpoint
DROP TABLE `vault_qrs`;
--> statement-breakpoint
ALTER TABLE `__new_recipient_qrs` RENAME TO `recipient_qrs`;
--> statement-breakpoint
CREATE INDEX `idx_recipient_qrs_recipient_id` ON `recipient_qrs` (`recipient_id`);
