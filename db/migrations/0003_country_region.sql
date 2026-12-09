ALTER TABLE `dealer_subscriptions` ADD `country` varchar(2) DEFAULT 'CA' NOT NULL;--> statement-breakpoint
ALTER TABLE `listings` ADD `country` varchar(2) DEFAULT 'CA' NOT NULL;--> statement-breakpoint
ALTER TABLE `listings` ADD `region` varchar(2);--> statement-breakpoint
CREATE INDEX `listings_country_region_idx` ON `listings` (`country`,`region`);--> statement-breakpoint
-- Backfill: every pre-existing listing is a Canadian one ("City, AB" style location text), so set region from the trailing province code when it is a valid one.
UPDATE `listings` SET `region` = UPPER(TRIM(SUBSTRING_INDEX(`location`, ',', -1))) WHERE `region` IS NULL AND UPPER(TRIM(SUBSTRING_INDEX(`location`, ',', -1))) IN ('AB','BC','MB','NB','NL','NS','NT','NU','ON','PE','QC','SK','YT');
