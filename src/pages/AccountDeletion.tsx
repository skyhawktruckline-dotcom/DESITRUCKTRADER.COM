import { Link } from "react-router";
import { LegalPage, type LegalSection } from "@/pages/LegalPage";

const sections: LegalSection[] = [
  {
    id: "how-to-request-account-deletion",
    toc: "How to request account deletion",
    heading: "How to request account deletion",
    body: (
      <>
        <p>You can ask for your Desi Truck Trader account to be deleted in either of these ways:</p>
        <ol>
          <li><strong>By email.</strong> Send an email to <a href="mailto:info@desitrucktrader.com?subject=Delete%20my%20Desi%20Truck%20Trader%20account">info@desitrucktrader.com</a> from the email address registered to your account, with the subject "Delete my account".</li>
          <li><strong>In the app or on the website.</strong> Contact us from your account, or email <a href="mailto:info@desitrucktrader.com">info@desitrucktrader.com</a> while signed in, and ask us to delete your account.</li>
        </ol>
        <p>We may ask you to confirm that the request comes from the account holder before we delete anything.</p>
      </>
    ),
  },
  {
    id: "what-is-deleted",
    toc: "What is deleted",
    heading: "What is deleted",
    body: (
      <>
        <p>When your account is deleted, we delete:</p>
        <ul>
          <li>Your account profile, including your name, email address, phone number and password record.</li>
          <li>Your listings, including vehicle, equipment, parts and business listings, and the photos uploaded with them.</li>
          <li>Your saved listings.</li>
          <li>Messages and contact or price requests you sent through Desi Truck Trader, and your business storefront profile if you have one.</li>
        </ul>
      </>
    ),
  },
  {
    id: "what-we-may-keep",
    toc: "What we may keep, and for how long",
    heading: "What we may keep, and for how long",
    body: (
      <p>We may keep some records for longer only where the law requires it, for example payment and billing records kept for tax and accounting purposes. Information kept this way is used only for that legal purpose. A copy may also remain in routine backups until that backup's normal cycle removes it.</p>
    ),
  },
  {
    id: "how-long-it-takes",
    toc: "How long it takes",
    heading: "How long it takes",
    body: (
      <p>We complete account deletion requests within <strong>30 days</strong> of receiving the request, and we email you when it is done.</p>
    ),
  },
  {
    id: "delete-only-some-data",
    toc: "Delete only some data",
    heading: "Delete only some data",
    body: (
      <p>If you want to delete specific data, such as a listing, photos or contact details, without deleting your account, see <Link to="/delete-data">Data Deletion</Link>.</p>
    ),
  },
  {
    id: "contact",
    toc: "Contact",
    heading: "Contact",
    body: (
      <p>Questions about deleting your account: <a href="mailto:info@desitrucktrader.com">info@desitrucktrader.com</a>.</p>
    ),
  },
];

export default function AccountDeletion() {
  return (
    <LegalPage
      eyebrow="Your account"
      title="Account Deletion"
      updated="December 24, 2026"
      intro={(
        <p>This page explains how to delete your <strong>Desi Truck Trader</strong> account and the data connected to it. You can use it whether you signed up on the Desi Truck Trader website or in the Desi Truck Trader app. You do not need to be signed in to read this page.</p>
      )}
      sections={sections}
    />
  );
}
