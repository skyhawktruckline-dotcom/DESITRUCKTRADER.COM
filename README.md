# Desi Truck Trader — Railway edition

A full-stack vehicle and equipment marketplace for **DESITRUCKTRADER.COM**. This directory is the portable external-hosting version; it does not depend on Kimi login, Kimi storage, or a Kimi-managed runtime.

## Included

- Public listings, category/search/price filters, sorting, listing galleries and buyer enquiries
- Seller email/password registration and sign-in with hashed passwords and HTTP-only sessions
- Three-step listing creation with up to eight owned, validated image uploads
- Seller dashboard, saved listings, buyer messages and sold status
- Stripe Checkout for a **one-time C$0.99 standard listing or C$4.99 featured listing** (not a recurring subscription)
- Rotating main-page featured advertising with touch controls, pause/play and reduced-motion support
- Verified Stripe webhook payment confirmation; paid listings still require owner review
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

`npm start` runs pending database migrations before listening. Set `SEED_SAMPLE_LISTINGS=true` only when sample inventory is wanted; the recommended live-launch value is `false`. Set `FEATURED_LISTING_PRICE_CENTS` to change the featured price; `499` means C$4.99.

For the nontechnical Railway, Stripe and GoDaddy sequence, open **PUBLISH-START-HERE.md**.

## Verification status

The production TypeScript check and build pass. An isolated database test covered registration, owner permissions, upload/storage, listing creation, a locally signed Stripe webhook, paid-review state, seven-day activation, public images, enquiries, saved listings, sold status and logout. Production dependencies report zero known npm audit vulnerabilities at packaging time.

**No real Stripe charge, Railway deployment, public domain connection, or GoDaddy DNS change has been performed.** Those require the owner's accounts, authorization and private credentials.
