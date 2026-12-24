# Desi Truck Trader — Railway edition

A full-stack vehicle and equipment marketplace for **DESITRUCKTRADER.COM**. This directory is the portable external-hosting version; it does not depend on Kimi login, Kimi storage, or a Kimi-managed runtime.

## Included

- Public listings, category/search/price filters, sorting, listing galleries and buyer enquiries
- Seller email/password registration and sign-in with hashed passwords and HTTP-only sessions
- Three-step listing creation with up to eight owned, validated image uploads
- Seller dashboard, saved listings, buyer messages and sold status
- **Listing fees:** Cars & Light Vehicles are free (30 days). Commercial Trucks private sellers pay a one-time C$29.90 per 30-day listing (Stripe Checkout, `metadata.kind = "truck-listing-fee"`); the server decides this from the stored vehicle group and the seller's Dealer Unlimited status, and the owner can only activate the listing after the signed webhook confirms payment. Dealer Unlimited members pay no per-listing fee.
- Paid, optional **featured boosts** (one-time Stripe Checkout): C$53 / 15 days, C$83 / 30 days, C$113 / 60 days
- **Dealer Unlimited**: Stripe subscription, 7-day free trial then C$99/month CAD, 10 featured boosts per month, basic dealer page. **Featured Dealer** add-on: separate C$99/month subscription (needs an active Dealer Unlimited)
- Pricing lead gate: plan prices stay hidden until a visitor submits the lead form (`POST /api/leads`, stored in the `leads` table, visible to the owner in the dashboard)
- Rotating main-page featured advertising with touch controls, pause/play and reduced-motion support
- Verified Stripe webhook confirmation for boosts and subscriptions; every listing still needs owner review
- Private owner setup code for the first administrator account
- MySQL/Drizzle migrations executed automatically at production startup
- Railway Dockerfile, health check, persistent-volume photo storage and installable PWA

## Requirements

- Node.js 22
- A MySQL 8+ compatible database
- Railway with one application service, one MySQL service and one mounted volume
- Stripe account for online payments

## Local development

```bash
npm ci
cp .env.example .env
# Edit .env with a local DATABASE_URL and your own private values.
npm run db:migrate
npm run dev
```

The development server runs on port 3000. Never commit `.env` or place secret keys in `VITE_` variables.

## Production

```bash
npm run check
npm run build
npm start
```

`npm start` runs pending database migrations before listening. Set `SEED_SAMPLE_LISTINGS=true` only when sample inventory is wanted; the recommended live-launch value is `false`. Plan prices live in `contracts/pricing.ts`; the 30-day listing duration and the truck listing fee are in the same file.

For the nontechnical Railway, Stripe and GoDaddy sequence, open **PUBLISH-START-HERE.md**.

## Verification status

This copy was changed for the free-listings / boosts / Dealer Unlimited / Featured Dealer pricing and the pricing lead gate.
`npx tsc -b` and `npm run build` pass. It was run locally with a dummy `.env` and no database or real Stripe keys, so
nothing below has been exercised end to end: boost and subscription Checkout, the Stripe webhook, the database migration
`0001_dealer_plans_boosts_leads`, and storing a lead. **Run a full test-mode pass (see PUBLISH-START-HERE.md section 5)
before going live.** No real Stripe charge, Railway deployment, public domain connection, or GoDaddy DNS change has been performed.


## Countries, currency, distance and languages

Listings can be posted in Canada, the United States, the United Kingdom, EU member countries, India and the UAE (including Dubai). Existing rows stay Canada / CAD / kilometres / left-hand drive unless a row was already marked `country = US`, in which case its price currency is USD. See the notes at the top of `db/migrations/0007_multi_country.sql`. That migration is applied by the normal startup migrator. Do not run it by hand against production.

Buyers can filter by country (including All, on every vehicle tab), switch kilometres and miles, and see an approximate price in CAD, USD, GBP, EUR, INR or AED. The word on the converted figure is "approx." Platform fees and Stripe checkout are unchanged and still use the Canada and United States price tables.

The language menu follows the selected country. In India it also follows the selected state (`contracts/languages.ts`). Listing descriptions are not machine-translated.

## US / Canada support

- **Country selector** (header, default Canada). Stored in `localStorage["dtt_country"]` and the `?country=CA|US` URL parameter (`src/hooks/useCountry.ts`). It filters listings (server side, `listings.list({ country })`), drives which prices are shown and which currency checkout uses.
- **States and provinces** (`contracts/regions.ts`): US = 50 states + DC (51), Canada = 13 provinces and territories. The 2-letter code is stored in `listings.region` next to `listings.country` (default `CA`). Dropdowns are in the search filters (`FilterPanel`) and the seller form (`PostListing`); the region resets when the country changes. The API rejects a region that does not belong to the country.
- **Migration** `db/migrations/0003_country_region.sql` adds `listings.country`, `listings.region`, `dealer_subscriptions.country` and backfills `region` from the trailing province code of old locations. There is no dealer profile table yet, so no `country` column exists there.
- **Pricing per country**: `COUNTRY_PRICING` in `contracts/pricing.ts`. Canada = the current CAD amounts. **US amounts are PLACEHOLDERS** (CAD numbers mirrored in USD, flagged `placeholder: true`, with a visible notice in the pricing section) and must be confirmed. The server picks the currency and amount from the listing's country (truck fee, boosts) or the validated country input (dealer plans); the client never sends a price. The Featured Dealer add-on always uses the same currency as the member's Dealer Unlimited plan (Stripe customers cannot mix currencies). Optional per-country Stripe Price ids: `STRIPE_PRICE_*_US`.


## Launch features (storefronts, promotions, price gate, banner, legal)

- **Dealer Unlimited yearly**: C$1,188/year with the same 7-day trial, next to the C$99/month plan (`dealerUnlimitedYearlyCents`). Dashboard has a Monthly / Yearly toggle; `payments.createDealerCheckout({ country, interval })`. `dealer_subscriptions.billingInterval` records month/year from the webhook. Featured Dealer stays C$99/month, a separate price.
- **7-day listing promotions** (one-time Checkout, inline `price_data`): Standard C$29 (featured badge + top of search, `listings.featuredUntil`), Banner C$29 (front-page scrolling banner, `listings.bannerUntil`), Premium C$49 (both). `payments.createPromoCheckout({ listingId, tier })` stores a pending `listing_promotions` row; the signed webhook (`metadata.kind = "promo"`) checks amount and currency and extends the period (stacks on a running one). These are separate from the existing 15/30/60-day boosts (C$53/83/113), which are unchanged. The brief said "per week unless the existing code says otherwise": the existing code had no weekly promos, so they are per week (`PROMO_DAYS = 7`).
- **Parts & Services** (`/parts`, `/business/:slug`, `/advertise`): storefront profiles for tire shops, parts stores and other businesses (`business_profiles`, `api/business-router.ts`). A profile shows in the directory only while its owner's `business-storefront` subscription is live (C$49/month, `payments.createStorefrontCheckout`, no trial), or when it is a seeded sample (`sample = true`, labelled "Sample storefront").
- **Listing price gate**: listing prices show a "See price" button until the visitor leaves a name and a phone number or email (`listings.requestPrice`, stored in `listing_leads`, shown to the seller as "Price requests" in Dashboard > Messages). Then prices show on this device (`localStorage["dtt_listing_prices_unlocked"]`). Sellers always see their own prices. Soft gate: prices are still in the public API response.
- **Featured trucks banner**: scrolling row at the top of the front page (`FeaturedBanner`), paid Banner/Premium promotions first, then featured commercial trucks. Pauses on hover/focus; static with reduced motion.
- **Legal**: `/privacy` and `/terms` routes, linked from the shared footer (`SiteFooter`). Public account and data deletion pages are at `/delete-account` (alias `/account-deletion`) and `/delete-data` (alias `/data-deletion`). These legal URLs return the full HTML to every client, including link checkers and app-store bots that do not send `Accept: text/html`.
- **Migration** `db/migrations/0005_storefronts_promos_leads.sql`: `listing_promotions`, `business_profiles`, `listing_leads`, `listings.bannerUntil`, `dealer_subscriptions.billingInterval`.
