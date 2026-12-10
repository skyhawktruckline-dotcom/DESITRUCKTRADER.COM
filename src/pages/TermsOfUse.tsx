// Headings are translated. The section body stays in English (see the note when another language is selected).
import { Link } from "react-router";
import { MARKETS } from "@contracts/markets";
import { LegalPage, type LegalSection } from "@/pages/LegalPage";
import { useI18n } from "@/i18n/i18n-context";
import type { MessageKey } from "@/i18n/en";

const sections: LegalSection[] = [
  {
    id: "1-we-are-a-marketplace-only",
    toc: "We are a marketplace only",
    heading: "1. We are a marketplace only",
    body: (
      <>
        <p>Desi Truck Trader is a platform that helps buyers and sellers find each other. We are <strong>not</strong> a party to any deal between a buyer and a seller. We don't own, inspect or sell the vehicles or parts listed on the site. Any deal is between the buyer and the seller only.</p>
      </>
    ),
  },
  {
    id: "2-no-promises-about-listings",
    toc: "No promises about listings",
    heading: "2. No promises about listings",
    body: (
      <>
        <p>Listings are written by the people who post them. We don't check or guarantee:</p>
        <ul>
        <li>The condition of any vehicle or part.</li>
        <li>The mileage or hours of use.</li>
        <li>The title, ownership, or whether there are liens (money owed) on it.</li>
        <li>Anything else a seller says in a listing.</li>
        </ul>
        <p><strong>Buyers, please check before you buy.</strong> Inspect the vehicle or part in person, or have a mechanic look at it. Check the documents yourself, including ownership, a lien search and the VIN history. Meet in a safe place, and never send a deposit to someone you haven't checked out.</p>
      </>
    ),
  },
  {
    id: "3-sellers-are-responsible-for-their-listings",
    toc: "Sellers are responsible for their listings",
    heading: "3. Sellers are responsible for their listings",
    body: (
      <>
        <p>If you post a listing, you are responsible for making sure it is:</p>
        <ul>
        <li><strong>Accurate.</strong> The details, photos and price should be correct.</li>
        <li><strong>Honest.</strong> Don't hide problems or make claims that aren't true.</li>
        <li><strong>Legal.</strong> You must have the right to sell the item, and it must be legal to sell.</li>
        </ul>
      </>
    ),
  },
  {
    id: "4-disputes-between-buyers-and-sellers",
    toc: "Disputes between buyers and sellers",
    heading: "4. Disputes between buyers and sellers",
    body: (
      <>
        <p>As far as the law allows, we are not responsible for disputes, damage or losses that come from deals between users. This includes problems with a vehicle or part, payment problems between a buyer and a seller, or a deal that falls through.</p>
      </>
    ),
  },
  {
    id: "5-our-fees-and-payments",
    toc: "Our fees and payments",
    heading: "5. Our fees and payments",
    body: (
      <>
        <p><strong>What we charge for.</strong> We charge our own fees for some services, such as:</p>
        <ul>
        <li>Listing fees for private sellers of commercial trucks.</li>
        <li>Boosts, including banner boosts and premium banner boosts.</li>
        <li>Subscriptions, such as Dealer Unlimited, Featured Dealer and Featured Business storefronts.</li>
        </ul>
        <p>Some listings are free, like private car and light vehicle listings and parts ads. Our current prices are shown on our pricing page.</p>
        <p><strong>Stripe handles our payments.</strong> All payments for our fees go through Stripe. Stripe handles your card details. We don't store your card number. Payments made through Stripe are also covered by <a href="https://stripe.com/legal" target="_blank" rel="noopener noreferrer">Stripe's terms</a>.</p>
        <p><strong>We don't handle money between buyers and sellers.</strong> Buyers and sellers arrange their own payment for a vehicle or part. We are not responsible for disputes about those payments.</p>
        <p><strong>Subscriptions and the free trial.</strong></p>
        <ul>
        <li>Subscriptions renew automatically each month until you cancel.</li>
        <li>Dealer Unlimited starts with a 7-day free trial. If you don't cancel before the trial ends, the subscription starts and you'll be charged.</li>
        <li>You can cancel anytime from your dashboard or by contacting us. If you cancel, your plan stays active until the end of the period you've already paid for.</li>
        </ul>
        <p><strong>Refunds.</strong></p>
        <ul>
        <li>Fees for listings, boosts and banner promotions are non-refundable once the listing or promotion is live.</li>
        <li>You can cancel a subscription anytime. It stops at the end of the current billing period, and we don't give partial refunds.</li>
        <li>If you cancel during the 7-day free trial, you're never charged.</li>
        <li>If you were charged by mistake or twice, contact us within 30 days and we'll fix it.</li>
        </ul>
      </>
    ),
  },
  {
    id: "6-using-the-site-means-you-agree",
    toc: "Using the site means you agree",
    heading: "6. Using the site means you agree",
    body: (
      <>
        <p>By using Desi Truck Trader, including browsing, creating an account, posting a listing or paying for a service, you agree to these terms. If you don't agree, please don't use the site.</p>
      </>
    ),
  },
  {
    id: "7-account-rules",
    toc: "Account rules",
    heading: "7. Account rules",
    body: (
      <>
        <ul>
        <li><strong>Use accurate information.</strong> Give us correct details when you sign up and keep them up to date.</li>
        <li><strong>Keep your password safe.</strong> You're responsible for what happens under your account.</li>
        <li><strong>One person per account.</strong> Don't share your account or create accounts for other people.</li>
        <li><strong>No fraud.</strong> Don't use the site for fraud, scams, or to sell stolen vehicles or parts.</li>
        </ul>
        <p><strong>Removing listings and suspending accounts.</strong> We can remove listings or suspend or close accounts that break these terms, look fraudulent, or could harm other users. When we can, we'll let you know why.</p>
      </>
    ),
  },
  {
    id: "8-your-content-and-acceptable-use",
    toc: "Your content and acceptable use",
    heading: "8. Your content and acceptable use",
    body: (
      <>
        <p><strong>Your content.</strong> You own the photos and text you post. By posting them, you give Desi Truck Trader permission to show, store, copy and share them on our site and in our promotions, so we can run and promote the marketplace. This permission ends when you delete your listing or account, except for copies we must keep by law or that are stored in backups for a short time.</p>
        <p><strong>Acceptable use.</strong> When using the site, please don't:</p>
        <ul>
        <li>Post illegal items or anything you don't have the right to sell.</li>
        <li>Send spam or post the same ad over and over.</li>
        <li>Show misleading prices or false information.</li>
        <li>Harass, threaten or abuse other users.</li>
        <li>Try to break, overload or hack the site, or collect other users' information.</li>
        </ul>
      </>
    ),
  },
  {
    id: "9-limits-on-our-responsibility",
    toc: "Limits on our responsibility",
    heading: "9. Limits on our responsibility",
    body: (
      <>
        <p><strong>The site is provided "as is."</strong> We work hard to keep Desi Truck Trader running well, but we can't promise it will always be available, error-free or free of problems. As far as the law allows, we don't make promises or guarantees about the site or the listings on it.</p>
        <p><strong>Limit on liability.</strong> As far as the law allows, Desi Truck Trader is not responsible for indirect losses, lost profits, or losses that come from:</p>
        <ul>
        <li>Deals between buyers and sellers.</li>
        <li>Listings posted by users.</li>
        <li>Problems with the site being down or not working.</li>
        <li>Payments between buyers and sellers.</li>
        </ul>
        <p>Some places don't allow certain limits on responsibility. In those places, our responsibility is limited only as far as the law allows.</p>
      </>
    ),
  },
  {
    id: "10-which-laws-apply",
    toc: "Which laws apply",
    heading: "10. Which laws apply",
    body: (
      <>
        <ul>
        <li><strong>Canadian users.</strong> These terms follow the laws of British Columbia and the federal laws of Canada.</li>
        <li><strong>US users.</strong> If the laws of your state must apply to you, they will. Otherwise, these terms follow the laws of British Columbia, Canada.</li>
        </ul>
      </>
    ),
  },
  {
    id: "11-changes-to-these-terms",
    toc: "Changes to these terms",
    heading: "11. Changes to these terms",
    body: (
      <>
        <p>We may update these terms from time to time. When we do, we'll post the new version here and change the effective date at the top. If you keep using the site after a change, you agree to the updated terms.</p>
      </>
    ),
  },
  {
    id: "12-contact-us",
    toc: "Contact us",
    heading: "12. Contact us",
    body: (
      <>
        <p>Questions about these terms? Get in touch:</p>
        <ul>
        <li><strong>Email:</strong> <a href="mailto:info@desitrucktrader.com">info@desitrucktrader.com</a>. Use this address for privacy, support and legal questions.</li>
        <li>Desi Truck Trader, operated from British Columbia, Canada. The site is hosted on Railway. The desitrucktrader.com domain is registered with GoDaddy.</li>
        <li>All rights reserved. Desi Truck Trader.</li>
        </ul>
      </>
    ),
  },
];

const headingKey: Record<string, MessageKey> = {
  "1-we-are-a-marketplace-only": "terms.h1",
  "2-no-promises-about-listings": "terms.h2",
  "3-sellers-are-responsible-for-their-listings": "terms.h3",
  "4-disputes-between-buyers-and-sellers": "terms.h4",
  "5-our-fees-and-payments": "terms.h5",
  "6-using-the-site-means-you-agree": "terms.h6",
  "7-account-rules": "terms.h7",
  "8-your-content-and-acceptable-use": "terms.h8",
  "9-limits-on-our-responsibility": "terms.h9",
  "10-which-laws-apply": "terms.h10",
  "11-changes-to-these-terms": "terms.h11",
  "12-contact-us": "terms.h12",
};

export default function TermsOfUse() {
  const { t, lang } = useI18n();
  const translated: LegalSection[] = sections.map((section, index) => {
    const key = headingKey[section.id];
    const label = key ? `${index + 1}. ${t(key)}` : section.heading;
    return { ...section, toc: key ? t(key) : section.toc, heading: label };
  });
  const countries: LegalSection = {
    id: "13-countries-we-serve",
    toc: t("terms.h13"),
    heading: `13. ${t("terms.h13")}`,
    body: (
      <>
        <p>{t("terms.countriesIntro")}</p>
        <ul>
          {MARKETS.map((market) => <li key={market.code}>{market.name}</li>)}
        </ul>
      </>
    ),
  };
  const prices: LegalSection = {
    id: "14-prices-and-currency-conversions",
    toc: t("terms.h14"),
    heading: `14. ${t("terms.h14")}`,
    body: <p>{t("terms.pricesBody")}</p>,
  };
  return (
    <LegalPage
      eyebrow={t("terms.eyebrow")}
      title={t("terms.title")}
      intro={(
        <>
          <p>Welcome to Desi Truck Trader. We're a marketplace for commercial trucks, cars and light vehicles, farm vehicles, and truck parts and accessories. We serve buyers and sellers in 34 countries: Canada, the United States, the United Kingdom, the European Union (including Ireland), India, the United Arab Emirates, Australia, and New Zealand. Many of our users are part of the Punjabi and South Asian trucking community.</p>
          <p>These terms explain the rules for using our site. We've tried to keep them simple. By using the site, you agree to them. To learn how we handle your personal information, see our <Link to="/privacy">Privacy Policy</Link>.</p>
          <p>{t("footer.priceNote")}</p>
          {lang !== "en" && <p>{t("terms.englishNote")}</p>}
        </>
      )}
      sections={[...translated, countries, prices]}
      closing={(
        <>
          <p>Last updated: December 10, 2026.</p>
        </>
      )}
    />
  );
}
