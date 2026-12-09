import { useState, type FormEvent, type MouseEvent } from "react";
import { Link } from "react-router";
import { Eye, LockKeyhole } from "lucide-react";
import { formatPrice, type ListingView } from "@contracts/marketplace";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { unlockListingPrices, useListingPricesUnlocked } from "@/hooks/useListingPriceGate";

type Props = { listing: Pick<ListingView, "id" | "price" | "country" | "ownerId" | "title">; className?: string; suffix?: boolean };

/** Shows the listing price, or a "See price" button that opens the short info form (name + phone or email). */
export function ListingPrice({ listing, className, suffix }: Props) {
  const unlocked = useListingPricesUnlocked();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const own = Boolean(user && listing.ownerId === user.id);
  if (unlocked || own) {
    return <strong className={className}>{formatPrice(listing.price, listing.country)}{suffix && <span> {listing.country === "US" ? "USD" : "CAD"}</span>}</strong>;
  }
  const openGate = (event: MouseEvent) => {
    event.stopPropagation();
    event.preventDefault();
    setOpen(true);
  };
  return (
    <>
      <button type="button" className={`see-price-button ${className ?? ""}`} onClick={openGate} aria-label={`See price for ${listing.title}`}>
        <LockKeyhole size={15} aria-hidden="true" /> See price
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
      <span className="mono-label"><Eye size={14} aria-hidden="true" /> SEE THE PRICE</span>
      <DialogTitle>See prices on Desi Truck Trader</DialogTitle>
      <DialogDescription>
        Tell the seller who's interested in <strong>{listing.title}</strong>. After that, prices show on every listing on this device.
      </DialogDescription>
      <label>Your name<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required /></label>
      <label>Phone<input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" inputMode="tel" placeholder="Phone or email is required" /></label>
      <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button type="submit" className="primary-button" disabled={request.isPending}>{request.isPending ? "Sending..." : "Show prices"}</button>
      <p className="price-gate-note">The seller of this listing receives your name and contact details. See our <Link to="/privacy">Privacy Policy</Link>.</p>
    </form>
  );
}
