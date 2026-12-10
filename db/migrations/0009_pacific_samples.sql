-- Sample-listing identity. Additive only.
--
-- Do not run this by hand against production or Railway. Startup applies it.
-- Existing listing rows are kept. Nothing is deleted or rewritten.
--
-- isSample defaults to false, so every current row stays a normal listing.
-- sampleKey is nullable. A unique index lets startup insert the New Zealand,
-- Australia and Ireland samples once and skip them after that. MySQL allows
-- many NULL keys, so older rows are unaffected.
ALTER TABLE `listings` ADD `isSample` boolean NOT NULL DEFAULT false;--> statement-breakpoint
ALTER TABLE `listings` ADD `sampleKey` varchar(64) NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `listings_sample_key_idx` ON `listings` (`sampleKey`);
