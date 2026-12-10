import { useState, type FormEvent, type MouseEvent } from "react";
import { Link } from "react-router";
import { Eye, LockKeyhole } from "lucide-react";
import { convertCurrency, formatMoneyAmount, resolveCurrency } from "@contracts/money";
import { formatPrice, type ListingView } from "@contracts/marketplace";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { useDisplayCurrency } from "@/hooks/usePrefs";
import { useRates } from "@/hooks/useRates";
import { unlockListingPrices, useListingPricesUnlocked } from "@/hooks/useListingPriceGate";
import { useI18n } from "@/i18n/i18n-context";

type Props = { listing: Pick<ListingView, "id" | "price" | "country" | "currency" | "ownerId" | "title">; className?: string; suffix?: boolean };

/** Seller's currency, plus an approximate conversion when the buyer picks another currency. */
export function ListingPrice({ listing, className, suffix }: Props) {
  const { t } = useI18n();
  const unlocked = useListingPricesUnlocked();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [display] = useDisplayCurrency();
  const rates = useRates();
  const own = Boolean(user && listing.ownerId === user.id);
  if (unlocked || own) {
    const currency = resolveCurrency(listing);
    const approx = display === currency ? null : formatMoneyAmount(convertCurrency(listing.price, currency, display, rates), display);
    return (
      <span className="price-stack">
        <strong className={className}>{formatPrice(listing.price, currency)}{suffix && <span> {currency}</span>}</strong>
        {approx && <small className="price-approx" title={t("listing.currencyNote")}>{t("listing.approx")} {approx}</small>}
      </span>
    );
  }
  const openGate = (event: MouseEvent) => {
    event.stopPropagation();
    event.preventDefault();
    setOpen(true);
  };
  return (
    <>
      <button type="button" className={`see-price-button ${className ?? ""}`} onClick={openGate} aria-label={t("listing.seePriceFor", { title: listing.title })}>
        <LockKeyhole size={15} aria-hidden="true" /> {t("listing.seePrice")}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="price-gate-dialog" onClick={(event) => event.stopPropagation()}>
          <PriceGateForm listing={listing} onDone={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}

function PriceGateForm({ listing, onDone }: { listing: Props["listing"]; onDone: () => void }) {
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const request = trpc.listings.requestPrice.useMutation({
    onSuccess: () => {
      unlockListingPrices();
      onDone();
    },
    onError: (err) => setError(err.message.includes("phone number or an email") ? "Enter a phone number or an email address." : "Couldn't send that. Check your details and try again."),
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (name.trim().length < 2) return setError("Enter your name.");
    const validPhone = phone.replace(/\D/g, "").length >= 7;
    const validEmail = /^\S+@\S+\.\S+$/.test(email.trim());
    if (!validPhone && !validEmail) return setError("Enter a phone number or an email address.");
    request.mutate({ listingId: listing.id, name: name.trim(), phone: validPhone ? phone.trim() : undefined, email: validEmail ? email.trim() : undefined });
  };
  return (
    <form className="price-gate-form" onSubmit={submit} noValidate>
      <span className="mono-label"><Eye size={14} aria-hidden="true" /> {t("listing.seePrice")}</span>
      <DialogTitle>{t("price.seeTitle")}</DialogTitle>
      <DialogDescription>
        Tell the seller who's interested in <strong>{listing.title}</strong>. After that, prices show on every listing on this device.
      </DialogDescription>
      <label>{t("price.yourName")}<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required /></label>
      <label>{t("price.phone")}<input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" inputMode="tel" /></label>
      <label>{t("price.email")}<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button type="submit" className="primary-button" disabled={request.isPending}>{request.isPending ? t("price.sending") : t("price.show")}</button>
      <p className="price-gate-note">The seller of this listing receives your name and contact details. See our <Link to="/privacy">Privacy Policy</Link>.</p>
    </form>
  );
}
