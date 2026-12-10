import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight, MapPin, Phone, Store, Wrench } from "lucide-react";
import { MarketplaceHeader } from "@/components/MarketplaceHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { RegionSelect } from "@/components/CountrySelector";
import { trpc } from "@/providers/trpc";
import { useCountry } from "@/hooks/useCountry";
import { usePricingUnlocked } from "@/hooks/usePricingGate";
import { businessTypeLabel, businessTypes, type BusinessTypeId } from "@contracts/business";
import { formatMoney, getPricing } from "@contracts/pricing";
import { asCountry, regionName } from "@contracts/regions";
import "./parts.css";

/** Parts & Services directory: tire shops, parts stores, repair shops and other businesses with a featured storefront. */
export default function PartsDirectory() {
  const [browseCountry] = useCountry();
  const country = asCountry(browseCountry);
  const [region, setRegion] = useState("");
  const [type, setType] = useState<BusinessTypeId | "">("");
  // A region from the other country doesn't apply: reset it when the country changes (render-time, no effect).
  const [regionCountry, setRegionCountry] = useState(country);
  if (regionCountry !== country) {
    setRegionCountry(country);
    setRegion("");
  }
  const unlocked = usePricingUnlocked();
  const list = trpc.business.list.useQuery({ country, region: region || undefined, type: type || undefined });
  const price = getPricing(country);

  return (
    <div className="parts-shell">
      <MarketplaceHeader />
      <main>
        <section className="parts-hero" aria-labelledby="parts-title">
          <span className="mono-label">PARTS &amp; SERVICES / {country === "US" ? "UNITED STATES" : "CANADA"}</span>
          <h1 id="parts-title">Tires, parts and<br /><span>service shops.</span></h1>
          <p>Find tire shops, parts stores, repair shops and other businesses that keep trucks and vehicles on the road{country === "US" ? " across the US" : " across Canada"}.</p>
        </section>

        <section className="parts-body" aria-label="Business directory">
          <div className="parts-filters">
            <label>Business type
              <select value={type} onChange={(event) => setType(event.target.value as BusinessTypeId | "")}>
                <option value="">All business types</option>
                {businessTypes.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select>
            </label>
            <label>{country === "US" ? "State" : "Province / territory"}
              <RegionSelect id="parts-region" country={country} value={region} onChange={setRegion} anyLabel={country === "US" ? "All states" : "All provinces"} />
            </label>
          </div>

          {list.isLoading ? <p className="parts-empty">Loading businesses…</p> : list.isError ? <p className="parts-empty">Couldn't load the directory. <button type="button" onClick={() => list.refetch()}>Try again</button></p> : list.data?.length ? (
            <div className="business-grid">
              {list.data.map((business) => (
                <article key={business.id} className="business-card">
                  <div className="business-card-top">
                    <span className="business-type"><Wrench size={14} aria-hidden="true" />{businessTypeLabel(business.businessType)}</span>
                    {business.sample ? <span className="demo-label">Sample storefront</span> : <span className="featured-tag">Featured</span>}
                  </div>
                  <h2><Link to={`/business/${business.slug}`}>{business.name}</Link></h2>
                  {business.tagline && <p className="business-tagline">{business.tagline}</p>}
                  <p className="business-location"><MapPin size={15} aria-hidden="true" />{business.city}, {regionName(business.country === "US" ? "US" : "CA", business.region)}</p>
                  <div className="business-actions">
                    {business.phone && <a href={`tel:${business.phone}`}><Phone size={15} aria-hidden="true" />{business.phone}</a>}
                    <Link to={`/business/${business.slug}`} className="business-view">View storefront <ArrowRight size={15} aria-hidden="true" /></Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="parts-empty"><Store aria-hidden="true" /><h2>No businesses here yet</h2><p>Try another business type or {country === "US" ? "state" : "province"}, or be the first to list your business.</p></div>
          )}
        </section>

        <section className="advertise-cta" aria-labelledby="advertise-title">
          <div>
            <span className="mono-label">FOR BUSINESSES</span>
            <h2 id="advertise-title">Advertise your business.</h2>
            <p>Tire shops, parts stores, repair shops, truck washes, towing, insurance and finance: put a featured storefront in front of truck owners and buyers{unlocked ? ` for ${formatMoney(price.storefrontCents, country)}/month ${price.currencyLabel}` : ""}. Cancel any time.</p>
            {!unlocked && <p className="cta-note"><Link to="/#pricing">Request pricing</Link> to see the monthly price.</p>}
          </div>
          <Link to="/advertise" className="mint-button">Create a storefront <ArrowRight aria-hidden="true" /></Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
