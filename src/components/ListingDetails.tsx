import { useState, type FormEvent } from "react";
import { Check, Mail, MapPin, Phone, Share2, Truck } from "lucide-react";
import { categories, formatPrice, type ListingView } from "@contracts/marketplace";
import { resolveCurrency } from "@contracts/money";
import { BuyerNote } from "@/components/BuyerNote";
import { ListingDrive, ListingMileage, ListingPlace, OriginalLanguageNote } from "@/components/ListingFacts";
import { ListingPrice } from "@/components/ListingPrice";
import { useI18n } from "@/i18n/i18n-context";
import { useListingPricesUnlocked } from "@/hooks/useListingPriceGate";
import { motorcycleTypeLabel } from "@/motorcycleCategories";
import { farmTypeLabel } from "@contracts/farm";
import { trpc } from "@/providers/trpc";

export function ListingDetails({ listing }: { listing: ListingView }) {
  const [image, setImage] = useState(0);
  const [sent, setSent] = useState(false);
  const [shared, setShared] = useState(false);
  const { t } = useI18n();
  const pricesUnlocked = useListingPricesUnlocked();
  const [form, setForm] = useState({ name: "", email: "", message: `Hi, I'm interested in the ${listing.title}. Is it still available?` });
  const inquire = trpc.listings.inquire.useMutation({ onSuccess: () => setSent(true) });
  const category = listing.vehicleGroup === "farm"
    ? `${t("nav.farm")}${farmTypeLabel(listing.bodyType) ? ` · ${farmTypeLabel(listing.bodyType)}` : ""}`
    : listing.vehicleGroup === "motorcycles"
    ? `Motorcycles${motorcycleTypeLabel(listing.bodyType) ? ` · ${motorcycleTypeLabel(listing.bodyType)}` : ""}`
    : categories.find((item) => item.id === listing.category)?.label;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    inquire.mutate({ listingId: listing.id, ...form });
  };

  const share = async () => {
    const url = `${window.location.origin}/#listing-${listing.id}`;
    try {
      if (navigator.share) await navigator.share({ title: listing.title, text: pricesUnlocked ? `${listing.title} — ${formatPrice(listing.price, resolveCurrency(listing))}` : listing.title, url });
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
        {(listing.isSample || listing.sampleImage) && <p className="demo-label details-sample">{t("listing.sample")}</p>}
        <h2>{listing.title}</h2>
        <div className="details-price"><ListingPrice listing={listing} suffix /></div>
        <div className="details-meta"><span>{listing.year}</span><ListingMileage listing={listing} />{listing.engineHp ? <span>{listing.engineHp} HP</span> : null}{listing.driveType ? <span>{listing.driveType}</span> : null}<span>{t(listing.condition === "new" ? "filter.new" : listing.condition === "certified" ? "filter.certified" : "filter.used")}</span><ListingDrive listing={listing} /></div>
        <p className="details-location"><MapPin size={17} /><ListingPlace listing={listing} /></p>
        <OriginalLanguageNote listing={listing} />
        <BuyerNote country={listing.country} />
        <p className="details-description">{listing.description}</p>
        <div className="seller-row">
          <div><span>{t("listing.seller")}</span><strong>{listing.sellerName}</strong></div>
          <button type="button" onClick={share}><Share2 size={17} />{shared ? t("listing.copied") : t("listing.share")}</button>
        </div>
        {listing.sellerPhone && <a className="phone-link" href={`tel:${listing.sellerPhone}`}><Phone size={18} />{listing.sellerPhone}</a>}

        {sent ? (
          <div className="inquiry-success" role="status"><Check /><div><strong>{t("listing.received")}</strong><p>{t("listing.receivedBody")}</p></div></div>
        ) : (
          <form className="inquiry-form" onSubmit={submit}>
            <h3><Mail size={19} /> {t("listing.contact")}</h3>
            <div className="inquiry-two-col">
              <label>{t("listing.name")}<input required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
              <label>{t("listing.email")}<input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
            </div>
            <label>{t("listing.message")}<textarea required minLength={10} rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></label>
            {inquire.error && <p className="form-error" role="alert">{t("listing.sendFail")}</p>}
            <button type="submit" className="primary-button" disabled={inquire.isPending}>{inquire.isPending ? t("listing.sending") : t("listing.send")}</button>
          </form>
        )}
      </div>
    </div>
  );
}
