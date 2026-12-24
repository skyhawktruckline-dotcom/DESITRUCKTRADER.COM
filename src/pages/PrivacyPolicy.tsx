import { Link } from "react-router";
import { LegalPage, type LegalSection } from "@/pages/LegalPage";

const sections: LegalSection[] = [
  {
    id: "1-information-we-collect",
    toc: "Information we collect",
    heading: "1. Information we collect",
    body: (
      <>
        <p>We collect information you give us when you use the site, and a small amount our servers record so the site can run.</p>
        <ul>
        <li><strong>Account details.</strong> Your name and email address. We store your password only in a scrambled (hashed) form, so we cannot read the password itself. We also store when the account was created, when you last signed in, and when the password last changed.</li>
        <li><strong>Listings.</strong> The vehicle, equipment or parts details you enter, such as year, make, model, price, mileage or hours, condition and description. We also store the country, region and city, and the seller name, email and phone number you choose to show. Listings are public.</li>
        <li><strong>Photos.</strong> Up to 8 photos per listing (JPG, PNG or WebP, up to 8 MB each). The image files are stored with our host. Our database keeps a record of each photo, including the file name, size and which listing it belongs to.</li>
        <li><strong>Saved listings.</strong> If you are signed in and save a listing, we store that it is one of your favourites.</li>
        <li><strong>Business profiles.</strong> A Parts &amp; Services storefront can include the business name, type of business, tagline, description, services, phone, email, website, the address you choose to publish, city, country and region. The profile is public while the storefront is active.</li>
        <li><strong>Pricing form.</strong> If you fill in the form to see our prices, we collect your name, email, phone number, whether you are a private seller or a dealer, and your company name when you are a dealer.</li>
        <li><strong>Listing price requests.</strong> To see a listing's price you give your name and a phone number or email. We save that so the seller of that listing can see it.</li>
        <li><strong>Messages.</strong> If you send a message through the contact form on a listing, we save your name, email and message so the seller can reply. A phone number on a listing can be used to call the seller. Those calls happen outside our site, and we do not see or store what is said.</li>
        <li><strong>Payments.</strong> Payments for our fees go through Stripe Checkout. <strong>We never see or store your card number.</strong> We keep Stripe's identifiers for the customer, checkout and subscription, plus the amount, currency and whether the payment went through.</li>
        <li><strong>Password resets.</strong> If you ask to reset your password, we email you a one-time link that works for 30 minutes. We store a scrambled (hashed) copy of that link's token, not the token itself, plus when it expires, whether it was used, and the IP address of the request.</li>
        <li><strong>Server logs.</strong> Our servers log API requests: the time, the path, the response status, how long it took, and a request id. An IP address may be recorded with a password-reset request, and we use IP addresses for a short time to limit repeated requests. Railway, our host, also collects service logs.</li>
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
        <li>Create your account and keep you signed in.</li>
        <li>Show your vehicle, equipment, parts and business listings, including the photos you upload.</li>
        <li>Send password-reset emails you asked for.</li>
        <li>Pass listing messages and price requests to the seller of that listing.</li>
        <li>Handle payments for our fees and plans. These include private commercial truck listing fees, boosts, Dealer Unlimited, Featured Dealer, banner boosts and Featured Business storefronts.</li>
        <li>Contact people who filled in the pricing form, about our prices and listing options.</li>
        <li>Answer your questions and give you support.</li>
        <li>Keep the site safe and stop fraud, spam and misuse.</li>
        <li>Follow the law.</li>
        </ul>
        <p>We collect only what we need for these purposes. Where the law requires consent, we rely on the consent you give by creating an account, posting a listing, sending a message, filling in a form, paying for a service, or choosing optional cookies. You can withdraw consent as described in section 6. We do not start using your information for a new purpose without asking you, unless the law allows it.</p>
        <p><strong>We do not sell your personal information.</strong> We do not share it for targeted advertising.</p>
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
        <li>Accounts, listings, messages, leads and payment records are stored in a MySQL database. The database runs with the website on Railway, our hosting provider.</li>
        <li>Photos are stored as files on a storage volume attached to that same Railway service. They are not kept in a separate photo host.</li>
        <li>The site uses HTTPS, which encrypts information as it travels between your browser and our site.</li>
        <li>Passwords and password-reset tokens are stored in a scrambled (hashed) form. The sign-in cookie is marked so scripts on the page cannot read it.</li>
        <li>Messages and price requests are shown to the seller of that listing. Admins can see the account and listing information they need to review ads and run the site. Other users cannot open your account.</li>
        </ul>
        <p>We take reasonable steps to protect your information. We do not claim a security certification. No website can promise perfect security, but we work to keep your information safe.</p>
        <p><strong>How long we keep it.</strong> We keep account and listing information while the account or listing is in use. Password-reset links expire after 30 minutes and can be used once. If you ask us to delete your information, we delete it within a reasonable time. We may keep some records longer when the law requires it, such as payment records for taxes. A copy can remain in a backup until that backup's normal cycle removes it.</p>
      </>
    ),
  },
  {
    id: "4-other-companies-we-work-with",
    toc: "Other companies we work with",
    heading: "4. Other companies we work with",
    body: (
      <>
        <p>We use a few companies to run the site. We share only what each one needs to do its job.</p>
        <ul>
        <li><strong>Stripe</strong> handles payments, including your card details. We do not receive or store the card number. Stripe has its own privacy policy: <a href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer">stripe.com/privacy</a>.</li>
        <li><strong>Railway</strong> hosts the website, the MySQL database and the photo files.</li>
        <li><strong>GoDaddy</strong> is our domain registrar. It manages the desitrucktrader.com domain name and DNS. It does not host the website, the database or the photos.</li>
        <li><strong>Email delivery.</strong> Password-reset emails are sent by the email service configured for the site, either Resend or an SMTP mail server. That service receives the recipient's email address and the message. It does not receive your password.</li>
        </ul>
        <p>Railway, Stripe and the email service may store or process information outside Canada, including in the United States. When they do, that information can be subject to the laws of the country where it is processed. Desi Truck Trader stays responsible for personal information handled this way. We may also share information if the law requires it.</p>
      </>
    ),
  },
  {
    id: "5-cookies-and-browser-storage",
    toc: "Cookies and browser storage",
    heading: "5. Cookies and browser storage",
    body: (
      <>
        <p>Cookies are small files a website saves in your browser. We also use your browser's local storage, which stays on your device.</p>
        <ul>
        <li><strong>Sign-in cookie.</strong> A necessary cookie keeps you logged in for about 30 days. It is always on if you have an account. If you clear it, you will need to sign in again.</li>
        <li><strong>Your cookie choice.</strong> A banner lets you accept, reject, or pick settings. Your choice is saved on this device. You can change it any time from <strong>Cookie settings</strong> in the footer.</li>
        <li><strong>Analytics.</strong> Analytics stays off until you accept it. Nothing from an outside analytics company is loaded before that choice. Today, accepting analytics does not send your visit to a third-party analytics or advertising service, because none is connected. If we connect one later, it will load only after you opt in, and we will update this policy first.</li>
        <li><strong>Preferences.</strong> If you allow preference cookies, the site may remember whether a dashboard sidebar is open. Your language, country, region, display currency and distance unit are saved in local storage on this device when you set them. The same is true of a flag that you already filled in the pricing form or a listing-price form, so you are not asked again on that device. Submitting those forms also saves the details on our server, as section 1 describes.</li>
        </ul>
        <p>We do not use advertising cookies. You can clear cookies and local storage in your browser settings at any time.</p>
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
        <li><strong>Withdraw your consent</strong>, which means asking us to stop using your information in a certain way. Withdrawal does not undo use that already happened, and we may keep what the law requires us to keep.</li>
        </ul>
        <p>To make a request, email <a href="mailto:info@desitrucktrader.com">info@desitrucktrader.com</a>. Tell us what you want and the country you are writing from. We may need to confirm it's really you before we act. We aim to reply within 30 days. If the law allows more time, we will tell you. We may limit a request where the law allows it, for example if answering would reveal someone else's information.</p>
        <p>You can also change optional cookies from <strong>Cookie settings</strong> in the footer, without sending an email.</p>
        <p>If you're not happy with how we handled your request, you can complain to the <a href="https://www.priv.gc.ca/" target="_blank" rel="noopener noreferrer">Office of the Privacy Commissioner of Canada</a> or, in British Columbia, the <a href="https://www.oipc.bc.ca/" target="_blank" rel="noopener noreferrer">Office of the Information and Privacy Commissioner for British Columbia</a>. If you are outside Canada, you can also complain to your local privacy regulator. Section 8 lists the main ones.</p>
      </>
    ),
  },
  {
    id: "7-contact-us",
    toc: "Contact us",
    heading: "7. Contact us",
    body: (
      <>
        <p>Questions about privacy, your account, or these pages? Want to see, fix or delete your information? One address covers privacy, support and legal questions:</p>
        <ul>
        <li><strong>Email:</strong> <a href="mailto:info@desitrucktrader.com">info@desitrucktrader.com</a></li>
        <li>Desi Truck Trader, operated from British Columbia, Canada.</li>
        <li>All rights reserved. Desi Truck Trader.</li>
        </ul>
      </>
    ),
  },
  {
    id: "8-privacy-laws",
    toc: "Privacy laws",
    heading: "8. Privacy laws",
    body: (
      <>
        <p>Desi Truck Trader operates from British Columbia, Canada, and people use the site from the 34 markets named above. This section is a plain-language summary, not a claim that a regulator has certified us.</p>
        <p><strong>Canada: PIPEDA and BC PIPA.</strong> Two laws shape how we handle personal information in Canada.</p>
        <ul>
        <li><strong>PIPEDA</strong> (the Personal Information Protection and Electronic Documents Act) is the federal law for commercial activity. It applies to personal information that moves between provinces or countries, and to other commercial activity it covers.</li>
        <li><strong>BC PIPA</strong> (British Columbia's Personal Information Protection Act) is the provincial law for private-sector organizations in British Columbia.</li>
        </ul>
        <p>In everyday terms, those laws mean we:</p>
        <ul>
        <li><strong>Are accountable.</strong> Desi Truck Trader is responsible for the personal information it holds, including information processed by the companies in section 4. Privacy questions go to <a href="mailto:info@desitrucktrader.com">info@desitrucktrader.com</a>.</li>
        <li><strong>Explain purposes and get consent.</strong> We tell you why we collect information, in this policy and when we ask for it. We rely on your consent except where the law allows or requires us to proceed without it. You can withdraw consent (section 6).</li>
        <li><strong>Limit collection, use and retention.</strong> We collect what section 1 describes, use it for the purposes in section 2, and keep it only as long as section 3 says.</li>
        <li><strong>Let you see and correct it.</strong> You can ask for access and for corrections (section 6). We try to keep information accurate and up to date.</li>
        <li><strong>Protect it.</strong> We use the safeguards in section 3. We do not claim a security certification.</li>
        <li><strong>Be open about cross-border processing.</strong> Hosting, payments and password-reset email may be processed outside Canada, including in the United States. We use those companies only for the jobs in section 4, and we remain responsible under Canadian privacy law.</li>
        </ul>
        <p><strong>Breach notification.</strong> If a breach of our security safeguards creates a real risk of significant harm, we will tell the people affected. Where PIPEDA requires it, we will also report the breach to the Office of the Privacy Commissioner of Canada and keep a record of the breach. BC PIPA requires reasonable security. It does not, at this time, force every private-sector breach to be filed with the BC commissioner. We will still notify affected people when that can reduce the harm, and we will report to the <a href="https://www.oipc.bc.ca/" target="_blank" rel="noopener noreferrer">Office of the Information and Privacy Commissioner for British Columbia</a> when a report is the right step. We will follow breach-notice laws in other places where they apply to us.</p>
        <p><strong>Children.</strong> The site is not meant for anyone under 18. We don't knowingly collect information from children.</p>
        <p><strong>Marketing emails.</strong> If we send marketing emails, we follow Canada's anti-spam law (CASL): we send them only with consent, and every marketing email has an unsubscribe link. Where another marketing law applies, including the US CAN-SPAM Act, we follow the consent and unsubscribe rules that law requires. Emails about your account, a password reset, listings or payments are not marketing emails.</p>
        <p><strong>If you are outside Canada.</strong> Your local privacy law may also apply. Email <a href="mailto:info@desitrucktrader.com">info@desitrucktrader.com</a> to use the rights below. Say which country you are in and what you want us to do. We may need to confirm it is you. You do not need to open a new account just to ask.</p>
        <ul>
        <li><strong>United States.</strong> There is no single national privacy law. California's law (the CCPA, updated by the CPRA) gives residents the right to know, delete and correct personal information. We do not sell personal information, and we do not share it for cross-context behavioural advertising. We will not treat you differently for using these rights. If another US state law applies to you, contact us and we will respect the rights that law gives you.</li>
        <li><strong>United Kingdom and the European Union.</strong> The UK GDPR and the EU GDPR may give you the right to access, correct, delete, restrict or object to certain use of your information, and to ask for a copy in a portable form. You can also complain to your local supervisory authority. In the UK, that is the Information Commissioner's Office.</li>
        <li><strong>Australia.</strong> The Privacy Act 1988 and the Australian Privacy Principles may give you access and correction rights, and the right to complain to the Office of the Australian Information Commissioner.</li>
        <li><strong>New Zealand.</strong> The Privacy Act 2020 may give you access and correction rights, and the right to complain to the Office of the Privacy Commissioner.</li>
        <li><strong>India.</strong> The Digital Personal Data Protection Act, 2023 may give you rights to access, correct and erase personal data, and to withdraw consent, where that Act applies.</li>
        <li><strong>United Arab Emirates.</strong> The UAE Personal Data Protection Law may give you rights to access, correct and request deletion, depending on your circumstances.</li>
        </ul>
        <p>We have not appointed a representative in those countries, and this policy does not change which of their rules apply to you. It tells you how to reach us so you can use the rights you have.</p>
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
  {
    id: "10-account-deletion",
    toc: "Account deletion",
    heading: "10. Account deletion",
    body: (
      <>
        <p>You can ask Desi Truck Trader to delete your account and the data connected to it at any time. A separate page with the same instructions is at <Link to="/delete-account">desitrucktrader.com/delete-account</Link>.</p>
        <p><strong>How to request it.</strong> Email <a href="mailto:info@desitrucktrader.com">info@desitrucktrader.com</a> from the email address registered to your account, with the subject "Delete my account". You can also contact us from your account in the Desi Truck Trader app or on the website. We may ask you to confirm that the request comes from the account holder.</p>
        <p><strong>What is deleted.</strong> Your account profile (name, email address, phone number and password record), your listings and the photos uploaded with them, your saved listings, messages and contact or price requests you sent through Desi Truck Trader, and your business storefront profile if you have one.</p>
        <p><strong>What we may keep.</strong> We may keep some records for longer only where the law requires it, for example payment and billing records kept for tax and accounting purposes. A copy may remain in routine backups until that backup's normal cycle removes it.</p>
        <p><strong>How long it takes.</strong> We complete account deletion requests within 30 days of receiving the request.</p>
      </>
    ),
  },
  {
    id: "11-data-deletion",
    toc: "Data deletion",
    heading: "11. Data deletion",
    body: (
      <>
        <p>You can ask Desi Truck Trader to delete specific data without deleting your account. A separate page with the same instructions is at <Link to="/delete-data">desitrucktrader.com/delete-data</Link>.</p>
        <p><strong>How to request it.</strong> Email <a href="mailto:info@desitrucktrader.com">info@desitrucktrader.com</a> from the email address registered to your account, with the subject "Delete my data", and tell us which data you want deleted. This can include one or more listings, photos you uploaded, contact information such as your phone number or email address, and messages or requests you sent through Desi Truck Trader.</p>
        <p><strong>How long it takes.</strong> We complete data deletion requests within 30 days of receiving the request. Your account stays open unless you ask us to delete it (section 10).</p>
      </>
    ),
  },
];

export default function PrivacyPolicy() {
  return (
    <LegalPage
      eyebrow="Your privacy"
      title="Privacy Policy"
      updated="December 24, 2026"
      intro={(
        <>
          <p>Desi Truck Trader is a marketplace for commercial trucks, cars and light vehicles, farm vehicles, and truck parts and accessories. We operate from British Columbia, Canada. We serve buyers and sellers in 34 markets: Canada, the United States, the United Kingdom, the European Union (including Ireland), India, the United Arab Emirates, Australia, and New Zealand.</p>
          <p>This page explains what information we collect, why we collect it, and the choices you have. We've tried to keep it simple. If anything is unclear, email us at <a href="mailto:info@desitrucktrader.com">info@desitrucktrader.com</a>.</p>
        </>
      )}
      sections={sections}
      closing={(
        <>
          <p>Last updated: December 24, 2026. If we change this policy, we'll post the new version here with a new date.</p>
        </>
      )}
    />
  );
}
