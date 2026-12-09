// Generated from legal/privacy-policy.md by legal/build_react.py. Edit the markdown and regenerate, or edit here.
import { Link } from "react-router";
import { LegalPage, type LegalSection } from "@/pages/LegalPage";

const sections: LegalSection[] = [
  {
    id: "1-information-we-collect",
    toc: "Information we collect",
    heading: "1. Information we collect",
    body: (
      <>
        <p>We collect information you give us when you use the site:</p>
        <ul>
        <li><strong>Account details.</strong> Your name, email address and phone number. We also store your password, but only in a scrambled (hashed) form. That means we can't read your actual password.</li>
        <li><strong>Company name.</strong> If you're a dealer or a business, we collect your company name.</li>
        <li><strong>Location.</strong> Your country (United States or Canada), your province or state, and your city.</li>
        <li><strong>Listings and photos.</strong> The details and photos you post for vehicles or parts.</li>
        <li><strong>Business profiles.</strong> If you have a business profile, like a tire shop or parts store, we collect the business name, address, phone number, hours and logo.</li>
        <li><strong>Pricing form.</strong> If you fill in the form to see our prices, we collect your name, email, phone number, company (if you give one) and whether you're a private seller or a dealer.</li>
        <li><strong>Payments.</strong> Payments go through Stripe Checkout. <strong>We never see or store your card number.</strong> We only keep Stripe's ID numbers for your customer account and subscription, plus whether the payment went through.</li>
        <li><strong>Messages and contact.</strong> Buyers and sellers often contact each other by phone or WhatsApp using the number shown on a listing. Those calls and chats happen outside our site. If you send a message through a contact form on a listing, we save your name, email and message so the seller can reply.</li>
        <li><strong>Server logs.</strong> Like most websites, our servers keep basic logs. These can include your IP address, browser type, the pages you visit and the time of your visit.</li>
        </ul>
        <p>Please don't put private details in your listings or photos that you don't want the public to see. Listings are public.</p>
      </>
    ),
  },
  {
    id: "2-how-we-use-your-information",
    toc: "How we use your information",
    heading: "2. How we use your information",
    body: (
      <>
        <p>We use your information to:</p>
        <ul>
        <li>Create your account and show your vehicle, parts and business listings.</li>
        <li>Handle payments for our fees and plans. These include private commercial truck listing fees, boosts, Dealer Unlimited, Featured Dealer, banner boosts and Featured Business storefronts.</li>
        <li>Contact people who filled in the pricing form, about our prices and listing options.</li>
        <li>Answer your questions and give you support.</li>
        <li>Keep the site safe and stop fraud, spam and misuse.</li>
        <li>Follow the law.</li>
        </ul>
        <p><strong>We do not sell your personal information.</strong></p>
      </>
    ),
  },
  {
    id: "3-how-we-store-and-protect-your-information",
    toc: "How we store and protect your information",
    heading: "3. How we store and protect your information",
    body: (
      <>
        <ul>
        <li>Your information is stored in a MySQL database. Photos are stored in an upload storage area with our hosting provider (currently Railway) <mark className="legal-confirm">[CONFIRM]</mark>.</li>
        <li>The site uses HTTPS, which encrypts information as it travels between your browser and our site.</li>
        <li>Passwords are stored in a scrambled (hashed) form.</li>
        <li>Only our admins can see the information we keep behind the scenes.</li>
        </ul>
        <p>We take reasonable steps to protect your information. No website can promise perfect security, but we work to keep your information safe.</p>
        <p><strong>How long we keep it.</strong> We keep your information while your account is active. When you close your account, we delete your information within a reasonable time. We may keep some records longer if the law requires it, such as payment records for taxes.</p>
      </>
    ),
  },
  {
    id: "4-other-companies-we-work-with",
    toc: "Other companies we work with",
    heading: "4. Other companies we work with",
    body: (
      <>
        <p>We use a few trusted companies to run the site:</p>
        <ul>
        <li><strong>Stripe</strong> handles payments. Stripe has its own privacy policy: <a href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer">stripe.com/privacy</a>.</li>
        <li><strong>Our hosting provider (currently Railway)</strong> <mark className="legal-confirm">[CONFIRM]</mark> runs the website, the database and photo storage.</li>
        <li><strong>Our domain provider</strong> <mark className="legal-confirm">[CONFIRM]</mark> manages the desitrucktrader.com web address.</li>
        </ul>
        <p>Some of these companies may store or process information in the United States. We only share what they need to do their job. We may also share information if the law requires it.</p>
      </>
    ),
  },
  {
    id: "5-cookies-and-browser-storage",
    toc: "Cookies and browser storage",
    heading: "5. Cookies and browser storage",
    body: (
      <>
        <p>Cookies are small files a website saves in your browser.</p>
        <ul>
        <li><strong>Login cookie.</strong> We use a session cookie to keep you logged in.</li>
        <li><strong>Pricing unlock.</strong> Your browser's local storage remembers that you filled in the pricing form, so you don't have to fill it in again.</li>
        </ul>
        <p><strong>We don't use outside analytics or ad tracking right now.</strong> If we add analytics later, we'll update this policy. You can clear cookies and local storage in your browser settings at any time. If you do, you'll need to log in again.</p>
      </>
    ),
  },
  {
    id: "6-your-choices-and-rights",
    toc: "Your choices and rights",
    heading: "6. Your choices and rights",
    body: (
      <>
        <p>You can ask us to:</p>
        <ul>
        <li><strong>See</strong> the personal information we have about you.</li>
        <li><strong>Correct</strong> it if it's wrong or out of date.</li>
        <li><strong>Delete</strong> it.</li>
        <li><strong>Withdraw your consent</strong>, which means asking us to stop using your information in a certain way.</li>
        </ul>
        <p>To make a request, email us at <a href="mailto:privacy@desitrucktrader.com">privacy@desitrucktrader.com</a>. We may need to confirm it's really you before we act. We'll reply within a reasonable time.</p>
        <p>If you're not happy with how we handled your request, you can complain to the <a href="https://www.priv.gc.ca/" target="_blank" rel="noopener noreferrer">Office of the Privacy Commissioner of Canada</a>.</p>
        <p><strong>California residents.</strong> California's privacy law (the CCPA, updated by the CPRA) gives you the right to know what personal information we collect, to delete it, and to correct it. We do not sell your personal information, and we do not share it for targeted advertising. We won't treat you differently for using your rights.</p>
        <p><strong>Other US states.</strong> Some other states have their own privacy laws. If you live in one of them, contact us and we'll respect the rights your state gives you.</p>
      </>
    ),
  },
  {
    id: "7-contact-us",
    toc: "Contact us",
    heading: "7. Contact us",
    body: (
      <>
        <p>Questions about privacy? Want to see, fix or delete your information? Get in touch:</p>
        <ul>
        <li><strong>Privacy Officer:</strong> Sage Dhillon</li>
        <li><strong>Email:</strong> <a href="mailto:privacy@desitrucktrader.com">privacy@desitrucktrader.com</a></li>
        <li><strong>Mailing address:</strong> 3005-13685 102 Avenue, Surrey, BC V3T 0S2</li>
        </ul>
      </>
    ),
  },
  {
    id: "8-privacy-rules-in-canada-and-the-us",
    toc: "Privacy rules in Canada and the US",
    heading: "8. Privacy rules in Canada and the US",
    body: (
      <>
        <p><strong>Canada.</strong> PIPEDA is Canada's main privacy law for businesses. It sets fair rules for handling personal information. Following those rules, we:</p>
        <ul>
        <li>Are responsible for the information we hold and have a person in charge of privacy.</li>
        <li>Explain why we collect information and ask for your consent when needed.</li>
        <li>Collect only what we need.</li>
        <li>Keep information accurate, use it only for the reasons we explained, and don't keep it longer than needed.</li>
        <li>Protect it with reasonable security.</li>
        <li>Make this policy easy to find and let you see and correct your information.</li>
        </ul>
        <p><strong>Data breaches.</strong> If a privacy breach could cause you serious harm, we'll tell you and report it to the Office of the Privacy Commissioner of Canada, as Canadian law requires. We'll also follow US breach notice laws where they apply.</p>
        <p><strong>United States.</strong> There is no single national privacy law in the US. Some states, like California, have their own privacy laws. Section 6 explains your rights.</p>
        <p><strong>Children.</strong> The site is not meant for anyone under 18. We don't knowingly collect information from children.</p>
        <p><strong>Marketing emails.</strong> If we send marketing emails, we follow Canada's anti-spam law (CASL) and the US CAN-SPAM Act. That means we only send them if you've agreed, and every marketing email has an unsubscribe link. Emails about your account, listings or payments are not marketing emails.</p>
      </>
    ),
  },
  {
    id: "9-using-the-marketplace-our-responsibilities-and-yours",
    toc: "Using the marketplace: our responsibilities and yours",
    heading: "9. Using the marketplace: our responsibilities and yours",
    body: (
      <>
        <p>In short:</p>
        <ul>
        <li>Desi Truck Trader is only a marketplace. We are not part of any deal between a buyer and a seller.</li>
        <li>We don't check or guarantee a vehicle's or part's condition, mileage, title, liens, or what a seller says. Buyers should inspect the item and check the documents themselves.</li>
        <li>Sellers are responsible for making sure their listings are accurate, honest and legal.</li>
        <li>Stripe handles our own fees, like listing fees, boosts and subscriptions. We don't handle money between buyers and sellers.</li>
        <li>By using the site, you agree to our Terms of Use.</li>
        </ul>
        <p>For the full details, please read our <Link to="/terms">Terms of Use</Link>.</p>
      </>
    ),
  },
];

export default function PrivacyPolicy() {
  return (
    <LegalPage
      eyebrow="Your privacy"
      title="Privacy Policy"
      intro={(
        <>
          <p>Desi Truck Trader is a Canadian marketplace for commercial trucks, cars and light vehicles, and truck parts and accessories. We also serve people in the United States. Many of our users are part of the Punjabi and South Asian trucking community.</p>
          <p>This page explains what information we collect, why we collect it, and the choices you have. We've tried to keep it simple. If anything is unclear, just email us at <a href="mailto:privacy@desitrucktrader.com">privacy@desitrucktrader.com</a>.</p>
        </>
      )}
      sections={sections}
      closing={(
        <>
          <p>Effective date: December 2026. If we change this policy, we'll post the new version here with a new date.</p>
        </>
      )}
    />
  );
}
