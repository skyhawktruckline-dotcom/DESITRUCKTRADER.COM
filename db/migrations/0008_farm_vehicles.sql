-- Farm vehicles. Additive only.
--
-- `vehicleGroup` gains the value "farm". Existing rows stay "commercial-trucks"
-- (the column default). Cars, motorcycles and trucks are unchanged.
--
-- `engineHp` and `driveType` are nullable. They are for Indian tractor and
-- harvester listings (horsepower, and optional 2WD or 4WD). Older rows stay null.
-- Hours used are stored in the existing odometer / odometerUnit columns ("hrs").
--
-- Do not run this by hand against production or Railway. Startup applies it.
ALTER TABLE `listings` MODIFY COLUMN `vehicleGroup` enum('commercial-trucks','cars-light','motorcycles','farm') NOT NULL DEFAULT 'commercial-trucks';--> statement-breakpoint
ALTER TABLE `listings` ADD `engineHp` int NULL;--> statement-breakpoint
ALTER TABLE `listings` ADD `driveType` varchar(8) NULL;
