import { Link, useParams } from "react-router";
import { ArrowLeft, Globe, Mail, MapPin, Phone, Wrench } from "lucide-react";
import { MarketplaceHeader } from "@/components/MarketplaceHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { trpc } from "@/providers/trpc";
import { businessTypeLabel } from "@contracts/business";
import { regionName } from "@contracts/regions";
import "./parts.css";

/** Public storefront page for one business in the Parts & Services directory. */
export default function BusinessStorefront() {
  const { slug = "" } = useParams();
  const query = trpc.business.bySlug.useQuery({ slug }, { retry: false });
  const business = query.data;

  return (
    <div className="parts-shell">
      <MarketplaceHeader />
      <main className="storefront-main">
        <Link to="/parts" className="back-link"><ArrowLeft size={16} aria-hidden="true" /> Parts &amp; Services</Link>
        {query.isLoading ? <p className="parts-empty">Loading storefront…</p> : !business ? (
          <div className="parts-empty"><h1>Storefront not found</h1><p>This business may no longer be listed.</p><Link to="/parts" className="primary-button">Browse Parts &amp; Services</Link></div>
        ) : (
          <article className="storefront">
            <header className="storefront-header">
              <span className="business-type"><Wrench size={14} aria-hidden="true" />{businessTypeLabel(business.businessType)}</span>
              {business.sample && <span className="demo-label">Sample storefront</span>}
              <h1>{business.name}</h1>
              {business.tagline && <p className="business-tagline">{business.tagline}</p>}
              <p className="business-location"><MapPin size={16} aria-hidden="true" />{business.address ? `${business.address} · ` : ""}{business.city}, {regionName(business.country === "US" ? "US" : "CA", business.region)}, {business.country === "US" ? "United States" : "Canada"}</p>
            </header>
            <div className="storefront-layout">
              <div className="storefront-content">
                <h2>About</h2>
                <p className="storefront-description">{business.description}</p>
                {business.services && (
                  <>
                    <h2>Services</h2>
                    <ul className="storefront-services">{business.services.split(/\n+/).map((line) => line.trim()).filter(Boolean).map((line) => <li key={line}>{line}</li>)}</ul>
                  </>
                )}
              </div>
              <aside className="storefront-contact" aria-label="Contact">
                <h2>Contact</h2>
                {business.phone && <a href={`tel:${business.phone}`}><Phone size={17} aria-hidden="true" />{business.phone}</a>}
                {business.email && <a href={`mailto:${business.email}`}><Mail size={17} aria-hidden="true" />{business.email}</a>}
                {business.website && <a href={business.website} target="_blank" rel="noopener noreferrer nofollow"><Globe size={17} aria-hidden="true" />Website</a>}
                {!business.phone && !business.email && !business.website && <p>No contact details listed.</p>}
              </aside>
            </div>
          </article>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
