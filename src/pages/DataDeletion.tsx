import { Link } from "react-router";
import { LegalPage, type LegalSection } from "@/pages/LegalPage";

const sections: LegalSection[] = [
  {
    id: "how-to-request-data-deletion",
    toc: "How to request deletion of specific data",
    heading: "How to request deletion of specific data",
    body: (
      <p>Email <a href="mailto:info@desitrucktrader.com?subject=Delete%20my%20data">info@desitrucktrader.com</a> from the email address registered to your account, with the subject "Delete my data". Tell us which data you want deleted. If you no longer have access to that email address, tell us in your request and we will help confirm your identity another way.</p>
    ),
  },
  {
    id: "what-you-can-ask-us-to-delete",
    toc: "What you can ask us to delete",
    heading: "What you can ask us to delete",
    body: (
      <>
        <ul>
          <li><strong>Listings:</strong> one or more of your vehicle, equipment, parts or business listings.</li>
          <li><strong>Photos:</strong> photos you uploaded to a listing or business profile.</li>
          <li><strong>Contact information:</strong> your phone number, email address or other contact details shown on listings or stored with your account, where they are not needed to keep the account working.</li>
          <li><strong>Messages and requests:</strong> messages or contact or price requests you sent through Desi Truck Trader.</li>
        </ul>
        <p>Your account stays open unless you ask us to delete it. To delete your whole account, see <Link to="/delete-account">Account Deletion</Link>.</p>
      </>
    ),
  },
  {
    id: "what-we-may-keep",
    toc: "What we may keep",
    heading: "What we may keep",
    body: (
      <p>We may keep some records where the law requires it, for example payment records kept for tax purposes. A copy may remain in routine backups until that backup's normal cycle removes it.</p>
    ),
  },
  {
    id: "how-long-it-takes",
    toc: "How long it takes",
    heading: "How long it takes",
    body: (
      <p>We complete data deletion requests within <strong>30 days</strong> of receiving the request, and we email you when it is done.</p>
    ),
  },
  {
    id: "contact",
    toc: "Contact",
    heading: "Contact",
    body: (
      <p>Questions about deleting your data: <a href="mailto:info@desitrucktrader.com">info@desitrucktrader.com</a>.</p>
    ),
  },
];

export default function DataDeletion() {
  return (
    <LegalPage
      eyebrow="Your data"
      title="Data Deletion"
      updated="December 24, 2026"
      intro={(
        <p>This page explains how to ask <strong>Desi Truck Trader</strong> to delete specific data without deleting your account. You do not need to be signed in to read this page.</p>
      )}
      sections={sections}
    />
  );
}
