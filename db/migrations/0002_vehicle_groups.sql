ALTER TABLE `listings` ADD `vehicleGroup` enum('commercial-trucks','cars-light') DEFAULT 'commercial-trucks' NOT NULL;--> statement-breakpoint
ALTER TABLE `listings` ADD `bodyType` varchar(30);--> statement-breakpoint
UPDATE `listings` SET `vehicleGroup` = 'cars-light' WHERE `category` = 'cars-suvs';