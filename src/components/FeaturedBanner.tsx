import { useMemo } from "react";
import { MapPin, Truck } from "lucide-react";
import { formatPrice, type ListingView } from "@contracts/marketplace";
import { resolveCurrency } from "@contracts/money";
import { formatListingPlace } from "@contracts/markets";
import { useListingPricesUnlocked } from "@/hooks/useListingPriceGate";
import { groupOfListing } from "@/carCategories";
import { ListingPrice } from "@/components/ListingPrice";

type Props = { listings: ListingView[]; onOpen: (listing: ListingView) => void };

/**
 * Scrolling banner of featured trucks at the top of the front page.
 * Paid "Banner" / "Premium" promotions (listings.bannerUntil) come first; featured commercial trucks fill the rest.
 * Pauses on hover and keyboard focus; with reduced motion it becomes a horizontally scrollable row.
 */
export function FeaturedBanner({ listings, onOpen }: Props) {
  const pricesUnlocked = useListingPricesUnlocked();
  const items = useMemo(() => {
    const banner = listings.filter((listing) => listing.inBanner);
    const trucks = listings.filter((listing) => !listing.inBanner && listing.featured && groupOfListing(listing) === "commercial-trucks");
    return [...banner, ...trucks].slice(0, 12);
  }, [listings]);
  if (!items.length) return null;
  // Two copies of the row make a seamless loop; the second copy is hidden from assistive tech and the tab order.
  const row = (copy: boolean) => items.map((listing) => (
    <article key={`${copy ? "b" : "a"}-${listing.id}`} className="banner-item" aria-hidden={copy || undefined}>
      <button type="button" className="banner-open" onClick={() => onOpen(listing)} tabIndex={copy ? -1 : undefined} aria-label={`View ${listing.title}`}>
        {listing.imageUrls[0] ? <img src={listing.imageUrls[0]} alt="" loading="lazy" /> : <span className="banner-fallback"><Truck aria-hidden="true" /></span>}
        <span className="banner-text">
          <strong>{listing.year} {listing.make} {listing.model}</strong>
          <small><MapPin size={12} aria-hidden="true" />{formatListingPlace(listing)}</small>
        </span>
      </button>
      {copy ? <span className="banner-price">{pricesUnlocked ? formatPrice(listing.price, resolveCurrency(listing)) : "See price"}</span> : <ListingPrice listing={listing} className="banner-price" />}
      {listing.inBanner && <span className="banner-tag">Promoted</span>}
    </article>
  ));
  return (
    <section className="featured-banner" aria-label="Featured trucks">
      <span className="featured-banner-label">FEATURED<span className="banner-label-extra">&nbsp;TRUCKS</span></span>
      <div className="featured-banner-viewport">
        <div className={`featured-banner-track${items.length < 3 ? " is-static" : ""}`} style={{ animationDuration: `${Math.max(24, items.length * 7)}s` }}>
          {row(false)}
          {items.length >= 3 && row(true)}
        </div>
      </div>
    </section>
  );
}
