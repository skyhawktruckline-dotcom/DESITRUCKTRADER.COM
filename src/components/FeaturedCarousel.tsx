import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, MapPin, Pause, Play } from "lucide-react";
import { formatPrice, type ListingView } from "@contracts/marketplace";
import { resolveCurrency } from "@contracts/money";
import { formatListingPlace } from "@contracts/markets";
import { ListingPrice } from "@/components/ListingPrice";
import { useListingPricesUnlocked } from "@/hooks/useListingPriceGate";

type Props = { listings: ListingView[]; onOpen: (listing: ListingView) => void };

export function FeaturedCarousel({ listings, onOpen }: Props) {
  const featured = useMemo(() => listings.filter((listing) => listing.featured), [listings]);
  const [index, setIndex] = useState(0);
  const pricesUnlocked = useListingPricesUnlocked();
  const [manualPause, setManualPause] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [visible, setVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const touchStart = useRef<number | null>(null);
  const swiped = useRef(false);
  const reducedMotion = useMemo(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const paused = manualPause || interacting || reducedMotion;

  useEffect(() => {
    if (index < featured.length) return;
    setIndex(0);
  }, [featured.length, index]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.25 });
    observer.observe(section);
    return () => observer.disconnect();
  }, [featured.length]);

  useEffect(() => {
    if (paused || !visible || featured.length < 2 || document.hidden) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % featured.length), 5500);
    return () => window.clearInterval(timer);
  }, [paused, visible, featured.length]);

  if (!featured.length) return null;
  const current = featured[index] ?? featured[0];
  const move = (direction: number) => setIndex((index + direction + featured.length) % featured.length);

  return (
    <section
      ref={sectionRef}
      className="featured-showcase"
      aria-labelledby="featured-showcase-title"
      aria-roledescription="carousel"
      data-playback={paused ? "paused" : visible ? "playing" : "offscreen"}
      onMouseEnter={() => setInteracting(true)}
      onMouseLeave={() => setInteracting(false)}
      onFocusCapture={() => setInteracting(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false);
      }}
    >
      <div className="featured-showcase-heading">
        <div><span className="mono-label">PROMOTED INVENTORY / {String(featured.length).padStart(2, "0")}</span><h2 id="featured-showcase-title">In the spotlight.</h2></div>
        <p>Featured sellers get premium placement.<br />New trucks, vehicles and machinery rotate here.</p>
      </div>

      <div className="featured-stage" role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${featured.length}`}>
        <button
          type="button"
          className="featured-main-image"
          onClick={() => {
            if (swiped.current) { swiped.current = false; return; }
            onOpen(current);
          }}
          onPointerDown={(event) => { if (event.pointerType === "touch") touchStart.current = event.clientX; }}
          onPointerUp={(event) => {
            if (touchStart.current === null) return;
            const distance = event.clientX - touchStart.current;
            touchStart.current = null;
            if (Math.abs(distance) > 45) {
              swiped.current = true;
              move(distance < 0 ? 1 : -1);
            }
          }}
          aria-label={`View ${current.title}`}
        >
          {current.imageUrls[0] && <img key={current.id} src={current.imageUrls[0]} alt={current.title} />}
          <span>{current.sampleImage ? "SAMPLE FEATURED LISTING" : "PAID FEATURED LISTING"}</span>
        </button>

        <div className="featured-copy" aria-live={paused ? "polite" : "off"}>
          <div className="featured-counter"><span>{String(index + 1).padStart(2, "0")}</span><i /><span>{String(featured.length).padStart(2, "0")}</span></div>
          <div key={current.id} className="featured-copy-enter">
            <p className="featured-category">{current.category.replace("-", " / ")}</p>
            <h3>{current.title}</h3>
            <ListingPrice listing={current} className="featured-price" />
            <p className="featured-meta">{current.usage} <span>·</span> <MapPin size={15} /> {formatListingPlace(current)}</p>
            <p className="featured-seller">Advertised by <strong>{current.sellerName}</strong></p>
            <button type="button" className="mint-button" onClick={() => onOpen(current)}>View this listing <ArrowRight /></button>
          </div>

          <div className="featured-controls">
            <button type="button" onClick={() => move(-1)} aria-label="Previous featured listing"><ArrowLeft /></button>
            <button type="button" onClick={() => setManualPause((value) => !value)} aria-label={manualPause ? "Resume automatic rotation" : "Pause automatic rotation"}>{manualPause ? <Play /> : <Pause />}</button>
            <button type="button" onClick={() => move(1)} aria-label="Next featured listing"><ArrowRight /></button>
            <div className={`featured-progress ${paused ? "paused" : ""}`} aria-hidden="true"><span key={current.id} /></div>
          </div>
        </div>
      </div>

      {featured.length > 1 && <div className="featured-queue" aria-label="Choose a featured listing">{featured.map((listing, itemIndex) => <button type="button" key={listing.id} className={itemIndex === index ? "active" : ""} onClick={() => setIndex(itemIndex)} aria-current={itemIndex === index ? "true" : undefined}><span>{String(itemIndex + 1).padStart(2, "0")}</span><strong>{listing.make} {listing.model}</strong><small>{pricesUnlocked ? formatPrice(listing.price, resolveCurrency(listing)) : `${listing.year} · ${formatListingPlace(listing)}`}</small></button>)}</div>}
    </section>
  );
}
