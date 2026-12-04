# Publish DESITRUCKTRADER.COM

Use this package for a **new Railway project**. It does not change your existing Kimi preview or Skytraden.

Do not send passwords, card numbers, Stripe secret keys, webhook secrets, GoDaddy credentials, or the owner setup code to anyone in chat. Enter them only into the relevant account's official private settings.

## 1. Put the code in a private GitHub repository

1. Extract the ZIP.
2. Create a new **private** GitHub repository, for example `desi-truck-trader`.
3. Upload the extracted files, including `Dockerfile`, `railway.json`, `.env.example`, and `db/migrations/`.
4. Do not upload any `.env` file containing real secrets.

## 2. Create the Railway services

1. In Railway, create a **New Project → Deploy from GitHub Repo** and select this repository.
2. In the same new project, choose **New → Database → MySQL**.
3. On the application service, open **Volumes** and attach a new volume with mount path **`/data`**.
4. Keep the application at **one replica** because photos use this attached volume.
5. Railway detects the included `Dockerfile` and `railway.json`. The health check is `/api/health`.

Do not use the Skytraden project or its database.

## 3. Add Railway application variables

Open the application service → **Variables** and add:

| Variable | Value |
|---|---|
| `DATABASE_URL` | `${{MySQL.MYSQL_URL}}` as a Railway reference variable to the new MySQL service |
| `SESSION_SECRET` | A unique random 64-character hexadecimal secret. Generate locally with `openssl rand -hex 32`, or use a password manager's secure generator |
| `APP_URL` | Initially the application's `https://…up.railway.app` address; change it after connecting the domain |
| `UPLOAD_DIR` | `/data/uploads` |
| `ADMIN_EMAILS` | Your own email address, lowercase |
| `ADMIN_REGISTRATION_CODE` | A private, one-time owner setup code you invent |
| `SEED_SAMPLE_LISTINGS` | `false` for an empty live launch; `true` only if you want the eight sample ads |
| `FEATURED_LISTING_PRICE_CENTS` | `499` = C$4.99 for a rotating main-page featured ad; standard ads remain C$0.99 |
| `STRIPE_SECRET_KEY` | Leave blank until Stripe setup below |
| `STRIPE_WEBHOOK_SECRET` | Leave blank until Stripe setup below |

Railway supplies `PORT`; no manual value is needed.

Deploy and confirm that the health check succeeds. Production startup automatically creates the required tables.

## 4. Create your owner account safely

1. Open the temporary Railway website address.
2. Choose **Create account**.
3. Register using the exact email in `ADMIN_EMAILS` and the private code in `ADMIN_REGISTRATION_CODE`.
4. Open the dashboard and confirm that **Owner review** is visible.
5. Return to Railway Variables, **delete `ADMIN_REGISTRATION_CODE`**, and redeploy. Existing owner and seller sessions remain valid.

A person who knows only your email cannot become an administrator. Without the correct private code, registration creates an ordinary seller account.

## 5. Connect Stripe in test mode first

1. Create or open your own Stripe account and complete its business verification.
2. In Stripe, keep **Test mode** enabled initially.
3. Copy the **test secret API key** into Railway's private `STRIPE_SECRET_KEY` variable.
4. In Stripe → **Developers → Webhooks**, add an endpoint:
   - `https://YOUR-RAILWAY-DOMAIN/api/stripe/webhook`
   - Listen for **`checkout.session.completed`**.
5. Copy that endpoint's **signing secret** into Railway's `STRIPE_WEBHOOK_SECRET` variable.
6. Redeploy. Create a seller listing, upload a photo, and continue to Stripe Checkout.
7. Use only Stripe's official test-card flow in test mode. Test both a **Standard C$0.99** ad and a **Featured** ad. After checkout, confirm that the listing changes to **Fee paid**. Sign in as the owner and choose **Activate for 7 days**. A paid featured ad should rotate in **In the spotlight** on the main page.
8. Confirm that the ad appears publicly and that buyer enquiries reach the seller dashboard.

A browser success redirect alone does not activate a paid listing. The application records payment only after a valid signed Stripe webhook.

### Switch to real payments

After the complete test succeeds, repeat the setup with Stripe **live** credentials and a live webhook endpoint. Replace both Railway secrets and redeploy. Make one authorized low-value live test only when you are ready. Stripe's processing fees and any applicable taxes are separate from the C$0.99 listing price.

## 6. Connect the GoDaddy domain

Use `www.desitrucktrader.com` as the primary public address.

1. In Railway → application service → **Settings → Networking → Custom Domain**, add `www.desitrucktrader.com`.
2. Railway displays the DNS target it requires. Copy that exact target.
3. In GoDaddy → **My Products → DNS** for `desitrucktrader.com`, add/update:
   - **Type:** `CNAME`
   - **Name:** `www`
   - **Value:** the exact target supplied by Railway
4. If a conflicting `www` record exists, replace only that conflicting record. Do not delete unrelated mail/MX records.
5. For the bare `desitrucktrader.com` address, use GoDaddy **Domain Forwarding** to forward permanently (301) to `https://www.desitrucktrader.com` with forwarding type **Permanent (301)** and **Forward with masking turned off**.
6. After the domain works with Railway HTTPS, change Railway `APP_URL` to:
   - `https://www.desitrucktrader.com`
7. Update the Stripe webhook endpoint to:
   - `https://www.desitrucktrader.com/api/stripe/webhook`
8. Redeploy and repeat a payment/listing test on the final domain.

DNS propagation can take time. Do not claim the domain is live until HTTPS and the actual public site both work.

## 7. Before inviting sellers

- Keep Railway MySQL and the `/data` volume backed up; the database and uploaded photos are separate backups.
- Add your real business contact details, privacy policy, listing rules, refund policy, and terms appropriate to your jurisdiction.
- Review paid ads before activation and remove expired or misleading ads when needed.
- Keep all secret values only in Railway/Stripe private settings.
- Do not bypass antivirus warnings. The earlier Kimi-address warning is not resolved by this package; verify the final domain and hosting independently before promotion.

## What is ready versus not done

**Ready in this package:** portable source code, Docker/Railway configuration, migrations, seller accounts, persistent photo handling, standard and featured Stripe integration, signed payment confirmation, paid-review activation, an accessible rotating featured-ad section, and launch documentation.

**Still requires your accounts and action:** GitHub upload, Railway billing/deployment, Stripe account verification and keys, one test payment, GoDaddy DNS/forwarding, backups, legal/business content, and final public launch approval.
