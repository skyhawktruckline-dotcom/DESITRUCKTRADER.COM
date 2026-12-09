import { useState, type FormEvent } from "react";
import { Check, Mail, MapPin, Phone, Share2, Truck } from "lucide-react";
import { categories, formatPrice, type ListingView } from "@contracts/marketplace";
import { ListingPrice } from "@/components/ListingPrice";
import { useListingPricesUnlocked } from "@/hooks/useListingPriceGate";
import { motorcycleTypeLabel } from "@/motorcycleCategories";
import { trpc } from "@/providers/trpc";

export function ListingDetails({ listing }: { listing: ListingView }) {
  const [image, setImage] = useState(0);
  const [sent, setSent] = useState(false);
  const [shared, setShared] = useState(false);
  const pricesUnlocked = useListingPricesUnlocked();
  const [form, setForm] = useState({ name: "", email: "", message: `Hi, I'm interested in the ${listing.title}. Is it still available?` });
  const inquire = trpc.listings.inquire.useMutation({ onSuccess: () => setSent(true) });
  const category = listing.vehicleGroup === "motorcycles"
    ? `Motorcycles${motorcycleTypeLabel(listing.bodyType) ? ` · ${motorcycleTypeLabel(listing.bodyType)}` : ""}`
    : categories.find((item) => item.id === listing.category)?.label;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    inquire.mutate({ listingId: listing.id, ...form });
  };

  const share = async () => {
    const url = `${window.location.origin}/#listing-${listing.id}`;
    try {
      if (navigator.share) await navigator.share({ title: listing.title, text: pricesUnlocked ? `${listing.title} — ${formatPrice(listing.price, listing.country)}` : listing.title, url });
      else await navigator.clipboard.writeText(url);
      setShared(true);
      window.setTimeout(() => setShared(false), 2000);
    } catch {
      setShared(false);
    }
  };

  return (
    <div className="details-layout">
      <div className="details-gallery">
        {listing.imageUrls.length ? (
          <>
            <img className="details-main-image" src={listing.imageUrls[image]} alt={`${listing.title}, photo ${image + 1}`} />
            {listing.imageUrls.length > 1 && (
              <div className="details-thumbnails" aria-label="Listing photos">
                {listing.imageUrls.map((url, index) => (
                  <button type="button" key={url} onClick={() => setImage(index)} className={index === image ? "active" : ""} aria-label={`Show photo ${index + 1}`}>
                    <img src={url} alt="" />
                  </button>
                ))}
              </div>
            )}
          </>
        ) : <div className="details-no-image"><Truck size={64} /><span>No photos provided</span></div>}
      </div>
      <div className="details-content">
        <div className="details-kicker"><span>{category}</span><span>DT-{String(listing.id).padStart(4, "0")}</span></div>
        <h2>{listing.title}</h2>
        <div className="details-price"><ListingPrice listing={listing} suffix /></div>
        <div className="details-meta"><span>{listing.year}</span><span>{listing.usage}</span><span>{listing.condition}</span></div>
        <p className="details-location"><MapPin size={17} />{listing.location}</p>
        <p className="details-description">{listing.description}</p>
        <div className="seller-row">
          <div><span>Seller</span><strong>{listing.sellerName}</strong></div>
          <button type="button" onClick={share}><Share2 size={17} />{shared ? "Link copied" : "Share"}</button>
        </div>
        {listing.sellerPhone && <a className="phone-link" href={`tel:${listing.sellerPhone}`}><Phone size={18} />{listing.sellerPhone}</a>}

        {sent ? (
          <div className="inquiry-success" role="status"><Check /><div><strong>Enquiry received</strong><p>Your message is now available in the seller's dashboard.</p></div></div>
        ) : (
          <form className="inquiry-form" onSubmit={submit}>
            <h3><Mail size={19} /> Contact the seller</h3>
            <div className="inquiry-two-col">
              <label>Name<input required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
              <label>Email<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
            </div>
            <label>Message<textarea required minLength={10} rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></label>
            {inquire.error && <p className="form-error" role="alert">We couldn't send your message. Please try again.</p>}
            <button type="submit" className="primary-button" disabled={inquire.isPending}>{inquire.isPending ? "Sending…" : "Send enquiry"}</button>
          </form>
        )}
      </div>
    </div>
  );
}
