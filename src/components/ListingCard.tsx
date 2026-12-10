import { Heart, MapPin, Truck } from "lucide-react";
import { categories, type ListingView } from "@contracts/marketplace";
import { ListingPrice } from "@/components/ListingPrice";
import { ListingDrive, ListingMileage, ListingPlace } from "@/components/ListingFacts";
import { carTypeLabel } from "@/carCategories";
import { motorcycleTypeLabel } from "@/motorcycleCategories";
import { farmTypeLabel } from "@contracts/farm";
import { useI18n } from "@/i18n/i18n-context";

type Props = {
  listing: ListingView;
  saved: boolean;
  onSave: (listing: ListingView) => void;
  onOpen: (listing: ListingView) => void;
};

export function ListingCard({ listing, saved, onSave, onOpen }: Props) {
  const { t } = useI18n();
  const category = listing.vehicleGroup === "farm"
    ? farmTypeLabel(listing.bodyType) ?? t("nav.farm")
    : listing.vehicleGroup === "motorcycles"
    ? motorcycleTypeLabel(listing.bodyType) ?? "Motorcycles"
    : carTypeLabel(listing.bodyType) ?? categories.find((item) => item.id === listing.category)?.shortLabel;
  return (
    <article className="listing-card" id={`listing-${listing.id}`}>
      <div className="listing-image-wrap">
        <button type="button" className="listing-image-button" onClick={() => onOpen(listing)} aria-label={t("listing.view", { title: listing.title })}>
          {listing.imageUrls[0] ? (
            <img src={listing.imageUrls[0]} alt={listing.title} className="listing-image" loading="lazy" />
          ) : (
            <span className="image-fallback"><Truck size={52} /><span>{t("listing.photoSoon")}</span></span>
          )}
        </button>
        <span className="listing-category">{category}</span>
        {(listing.isSample || listing.sampleImage) && <span className="demo-label">{t("listing.sample")}</span>}
        <button
          type="button"
          className={`save-button ${saved ? "is-saved" : ""}`}
          onClick={() => onSave(listing)}
          aria-label={saved ? t("listing.unsave", { title: listing.title }) : t("listing.save", { title: listing.title })}
          aria-pressed={saved}
        >
          <Heart fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="listing-card-body">
        <div className="listing-price-row">
          <ListingPrice listing={listing} className="listing-price" />
          <span className="lot-number">DT-{String(listing.id).padStart(4, "0")}</span>
        </div>
        <button type="button" className="listing-title" onClick={() => onOpen(listing)}>{listing.title}</button>
        <div className="listing-specs"><span>{listing.year}</span><ListingMileage listing={listing} />{listing.engineHp ? <span>{listing.engineHp} HP</span> : null}{listing.driveType ? <span>{listing.driveType}</span> : null}<span>{t(listing.condition === "new" ? "filter.new" : listing.condition === "certified" ? "filter.certified" : "filter.used")}</span><ListingDrive listing={listing} /></div>
        <div className="listing-location"><MapPin size={15} aria-hidden="true" /><ListingPlace listing={listing} /></div>
      </div>
    </article>
  );
}
