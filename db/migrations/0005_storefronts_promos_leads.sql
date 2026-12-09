CREATE TABLE `business_profiles` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`ownerId` bigint unsigned,
	`slug` varchar(80) NOT NULL,
	`name` varchar(120) NOT NULL,
	`businessType` varchar(30) NOT NULL,
	`tagline` varchar(160),
	`description` text NOT NULL,
	`services` text,
	`phone` varchar(40),
	`email` varchar(320),
	`website` varchar(255),
	`address` varchar(200),
	`city` varchar(80) NOT NULL,
	`country` varchar(2) NOT NULL DEFAULT 'CA',
	`region` varchar(2) NOT NULL,
	`sample` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `business_profiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `business_profiles_ownerId_unique` UNIQUE(`ownerId`),
	CONSTRAINT `business_profiles_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `listing_leads` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`listingId` bigint unsigned NOT NULL,
	`name` varchar(120) NOT NULL,
	`phone` varchar(40),
	`email` varchar(320),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `listing_leads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `listing_promotions` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`listingId` bigint unsigned NOT NULL,
	`ownerId` bigint unsigned NOT NULL,
	`tier` varchar(20) NOT NULL,
	`days` int NOT NULL,
	`stripeCheckoutSessionId` varchar(255) NOT NULL,
	`stripePaymentIntentId` varchar(255),
	`amount` int NOT NULL,
	`currency` varchar(3) NOT NULL,
	`status` enum('pending','paid','refunded') NOT NULL DEFAULT 'pending',
	`paidAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `listing_promotions_id` PRIMARY KEY(`id`),
	CONSTRAINT `listing_promotions_stripeCheckoutSessionId_unique` UNIQUE(`stripeCheckoutSessionId`)
);
--> statement-breakpoint
ALTER TABLE `dealer_subscriptions` ADD `billingInterval` varchar(10) DEFAULT 'month' NOT NULL;--> statement-breakpoint
ALTER TABLE `listings` ADD `bannerUntil` timestamp;--> statement-breakpoint
CREATE INDEX `business_country_region_idx` ON `business_profiles` (`country`,`region`);--> statement-breakpoint
CREATE INDEX `listing_leads_listing_idx` ON `listing_leads` (`listingId`);--> statement-breakpoint
CREATE INDEX `promotions_listing_idx` ON `listing_promotions` (`listingId`);--> statement-breakpoint
CREATE INDEX `promotions_owner_idx` ON `listing_promotions` (`ownerId`);