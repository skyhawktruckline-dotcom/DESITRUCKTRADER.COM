CREATE TABLE `dealer_subscriptions` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`userId` bigint unsigned NOT NULL,
	`kind` varchar(30) NOT NULL,
	`stripeCustomerId` varchar(255),
	`stripeSubscriptionId` varchar(255),
	`stripeCheckoutSessionId` varchar(255),
	`status` varchar(30) NOT NULL DEFAULT 'pending',
	`trialEnd` timestamp,
	`currentPeriodEnd` timestamp,
	`cancelAtPeriodEnd` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `dealer_subscriptions_id` PRIMARY KEY(`id`),
	CONSTRAINT `dealer_subscriptions_stripeSubscriptionId_unique` UNIQUE(`stripeSubscriptionId`),
	CONSTRAINT `dealer_subs_user_kind` UNIQUE(`userId`,`kind`)
);
--> statement-breakpoint
CREATE TABLE `leads` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`type` enum('private','dealer') NOT NULL,
	`name` varchar(120) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(40) NOT NULL,
	`company` varchar(160),
	`source` varchar(60),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `leads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `listing_boosts` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`listingId` bigint unsigned NOT NULL,
	`ownerId` bigint unsigned NOT NULL,
	`plan` varchar(20) NOT NULL,
	`days` int NOT NULL,
	`stripeCheckoutSessionId` varchar(255) NOT NULL,
	`stripePaymentIntentId` varchar(255),
	`amount` int NOT NULL,
	`currency` varchar(3) NOT NULL,
	`status` enum('pending','paid','refunded') NOT NULL DEFAULT 'pending',
	`paidAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `listing_boosts_id` PRIMARY KEY(`id`),
	CONSTRAINT `listing_boosts_stripeCheckoutSessionId_unique` UNIQUE(`stripeCheckoutSessionId`)
);
--> statement-breakpoint
ALTER TABLE `listings` ADD `featuredUntil` timestamp;--> statement-breakpoint
CREATE INDEX `leads_email_idx` ON `leads` (`email`);--> statement-breakpoint
CREATE INDEX `boosts_listing_idx` ON `listing_boosts` (`listingId`);--> statement-breakpoint
CREATE INDEX `boosts_owner_idx` ON `listing_boosts` (`ownerId`);