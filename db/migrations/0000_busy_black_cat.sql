CREATE TABLE `favorites` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`userId` bigint unsigned NOT NULL,
	`listingId` bigint unsigned NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `favorites_id` PRIMARY KEY(`id`),
	CONSTRAINT `favorite_user_listing` UNIQUE(`userId`,`listingId`)
);
--> statement-breakpoint
CREATE TABLE `inquiries` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`listingId` bigint unsigned NOT NULL,
	`name` varchar(120) NOT NULL,
	`email` varchar(320) NOT NULL,
	`message` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `inquiries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `listing_payments` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`listingId` bigint unsigned NOT NULL,
	`ownerId` bigint unsigned NOT NULL,
	`stripeCheckoutSessionId` varchar(255) NOT NULL,
	`stripePaymentIntentId` varchar(255),
	`amount` int NOT NULL,
	`currency` varchar(3) NOT NULL,
	`status` enum('pending','paid','refunded') NOT NULL DEFAULT 'pending',
	`paidAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `listing_payments_id` PRIMARY KEY(`id`),
	CONSTRAINT `listing_payments_listingId_unique` UNIQUE(`listingId`),
	CONSTRAINT `listing_payments_stripeCheckoutSessionId_unique` UNIQUE(`stripeCheckoutSessionId`)
);
--> statement-breakpoint
CREATE TABLE `listing_photos` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`key` varchar(512) NOT NULL,
	`ownerId` bigint unsigned NOT NULL,
	`listingId` bigint unsigned,
	`fileName` varchar(255) NOT NULL,
	`size` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `listing_photos_id` PRIMARY KEY(`id`),
	CONSTRAINT `listing_photos_key_unique` UNIQUE(`key`)
);
--> statement-breakpoint
CREATE TABLE `listings` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`ownerId` bigint unsigned,
	`title` varchar(180) NOT NULL,
	`category` enum('trucks','cars-suvs','vans-buses','machinery','commercial','other') NOT NULL,
	`year` int NOT NULL,
	`make` varchar(80) NOT NULL,
	`model` varchar(120) NOT NULL,
	`price` int NOT NULL,
	`usage` varchar(60) NOT NULL,
	`location` varchar(120) NOT NULL,
	`condition` enum('used','new','certified') NOT NULL DEFAULT 'used',
	`description` text NOT NULL,
	`sellerName` varchar(120) NOT NULL,
	`sellerEmail` varchar(320) NOT NULL,
	`sellerPhone` varchar(40),
	`status` enum('pending','active','sold') NOT NULL DEFAULT 'pending',
	`featured` boolean NOT NULL DEFAULT false,
	`sampleImage` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`expiresAt` timestamp,
	CONSTRAINT `listings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`passwordHash` varchar(255) NOT NULL,
	`role` enum('user','admin') NOT NULL DEFAULT 'user',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	`lastSignInAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE INDEX `payments_owner_idx` ON `listing_payments` (`ownerId`);--> statement-breakpoint
CREATE INDEX `photos_listing_idx` ON `listing_photos` (`listingId`);--> statement-breakpoint
CREATE INDEX `photos_owner_idx` ON `listing_photos` (`ownerId`);--> statement-breakpoint
CREATE INDEX `listings_status_idx` ON `listings` (`status`);--> statement-breakpoint
CREATE INDEX `listings_owner_idx` ON `listings` (`ownerId`);