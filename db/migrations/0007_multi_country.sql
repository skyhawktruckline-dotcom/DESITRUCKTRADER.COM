-- Multi-country listing fields. Additive and backward compatible.
--
-- Do not run this by hand against production or Railway. The app applies pending
-- migrations from this folder when it starts (`npm start`). Existing listing rows
-- are kept. Nothing is deleted.
--
-- New columns are nullable. Defaults:
--   currency      CAD  (rows already stored as country = 'US' are set to USD below,
--                  so those existing US prices stay in US dollars)
--   odometerUnit  km
--   driveSide     LHD
--   country       already defaults to CA and is not rewritten
--
-- `region` is widened from varchar(2) to varchar(8) so codes such as ENG and IDF fit.
-- Existing 2-letter codes are unchanged. The column stays nullable.
--
-- `city` is filled from the text before the first comma in `location`
-- ("Edmonton, AB" -> "Edmonton"). `location` itself is left as it was.
ALTER TABLE `listings` MODIFY `region` varchar(8) NULL;--> statement-breakpoint
ALTER TABLE `listings` ADD `city` varchar(120) NULL;--> statement-breakpoint
ALTER TABLE `listings` ADD `currency` varchar(3) NULL DEFAULT 'CAD';--> statement-breakpoint
ALTER TABLE `listings` ADD `odometer` int NULL;--> statement-breakpoint
ALTER TABLE `listings` ADD `odometerUnit` varchar(8) NULL DEFAULT 'km';--> statement-breakpoint
ALTER TABLE `listings` ADD `driveSide` varchar(3) NULL DEFAULT 'LHD';--> statement-breakpoint
ALTER TABLE `listings` ADD `descriptionLang` varchar(12) NULL;--> statement-breakpoint
UPDATE `listings` SET `city` = TRIM(SUBSTRING_INDEX(`location`, ',', 1)) WHERE `city` IS NULL AND `location` IS NOT NULL AND TRIM(`location`) <> '';--> statement-breakpoint
UPDATE `listings` SET `currency` = 'CAD' WHERE `currency` IS NULL;--> statement-breakpoint
UPDATE `listings` SET `currency` = 'USD' WHERE `country` = 'US';--> statement-breakpoint
UPDATE `listings` SET `odometerUnit` = 'km' WHERE `odometerUnit` IS NULL;--> statement-breakpoint
UPDATE `listings` SET `driveSide` = 'LHD' WHERE `driveSide` IS NULL;
