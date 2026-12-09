import { Heart, MapPin, Truck } from "lucide-react";
import { categories, type ListingView } from "@contracts/marketplace";
import { ListingPrice } from "@/components/ListingPrice";
import { carTypeLabel } from "@/carCategories";
import { motorcycleTypeLabel } from "@/motorcycleCategories";

type Props = {
  listing: ListingView;
  saved: boolean;
  onSave: (listing: ListingView) => void;
  onOpen: (listing: ListingView) => void;
};

export function ListingCard({ listing, saved, onSave, onOpen }: Props) {
  const category = listing.vehicleGroup === "motorcycles"
    ? motorcycleTypeLabel(listing.bodyType) ?? "Motorcycles"
    : carTypeLabel(listing.bodyType) ?? categories.find((item) => item.id === listing.category)?.shortLabel;
  return (
    <article className="listing-card" id={`listing-${listing.id}`}>
      <div className="listing-image-wrap">
        <button type="button" className="listing-image-button" onClick={() => onOpen(listing)} aria-label={`View ${listing.title}`}>
          {listing.imageUrls[0] ? (
            <img src={listing.imageUrls[0]} alt={listing.title} className="listing-image" loading="lazy" />
          ) : (
            <span className="image-fallback"><Truck size={52} /><span>Photo coming soon</span></span>
          )}
        </button>
        <span className="listing-category">{category}</span>
        {listing.sampleImage && <span className="demo-label">Sample listing</span>}
        <button
          type="button"
          className={`save-button ${saved ? "is-saved" : ""}`}
          onClick={() => onSave(listing)}
          aria-label={saved ? `Remove ${listing.title} from saved listings` : `Save ${listing.title}`}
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
        <div className="listing-specs"><span>{listing.year}</span><span>{listing.usage}</span><span>{listing.condition}</span></div>
        <div className="listing-location"><MapPin size={15} aria-hidden="true" />{listing.location}</div>
      </div>
    </article>
  );
}
