import { Link } from "react-router";
import { ArrowRight, BadgeCheck, GalleryHorizontalEnd, Rocket, Store, CalendarRange } from "lucide-react";
import { useCountry } from "@/hooks/useCountry";
import { usePricingUnlocked } from "@/hooks/usePricingGate";
import { DEALER_PLAN, PROMO_DAYS, formatMoney, getPricing } from "@contracts/pricing";

/** Front page: promotion tiers for sellers and businesses. Amounts follow the selected country and stay hidden until the pricing form is sent. */
export function PromoTiers() {
  const [country] = useCountry();
  const unlocked = usePricingUnlocked();
  const p = getPricing(country);
  const price = (cents: number, unit: string) => (unlocked ? <><strong>{formatMoney(cents, country)}</strong><span>{unit}</span></> : <a href="#pricing" className="promo-unlock">See price</a>);
  const tiers = [
    { id: "standard", icon: BadgeCheck, name: "Standard", cents: p.promoCents.standard, unit: `/ ${PROMO_DAYS} days`, copy: "Featured badge and top placement in search results." },
    { id: "banner", icon: GalleryHorizontalEnd, name: "Banner", cents: p.promoCents.banner, unit: `/ ${PROMO_DAYS} days`, copy: "Your listing scrolls in the front-page banner." },
    { id: "premium", icon: Rocket, name: "Premium", cents: p.promoCents.premium, unit: `/ ${PROMO_DAYS} days`, copy: "Both: featured in search and in the front-page banner.", highlight: true },
  ];
  return (
    <section className="promo-tiers" id="promote" aria-labelledby="promo-title">
      <div className="promo-intro">
        <span className="mono-label">PROMOTE / {p.currencyLabel}</span>
        <h2 id="promo-title">Get seen first.</h2>
        <p>Add a weekly promotion to any active listing from your dashboard. Businesses and dealers can go further with a storefront or a dealer plan.</p>
      </div>
      <div className="promo-grid">
        {tiers.map(({ id, icon: Icon, name, cents, unit, copy, highlight }) => (
          <article key={id} className={`promo-card${highlight ? " is-highlight" : ""}`}>
            <Icon aria-hidden="true" />
            <h3>{name}</h3>
            <p className="promo-price">{price(cents, unit)}</p>
            <p>{copy}</p>
          </article>
        ))}
        <article className="promo-card is-dark">
          <Store aria-hidden="true" />
          <h3>Business storefront</h3>
          <p className="promo-price">{price(p.storefrontCents, "/ month")}</p>
          <p>Tire shops, parts stores and service businesses in Parts &amp; Services.</p>
          <Link to="/advertise" className="promo-link">Advertise <ArrowRight size={15} aria-hidden="true" /></Link>
        </article>
        <article className="promo-card is-dark">
          <CalendarRange aria-hidden="true" />
          <h3>Dealer Unlimited</h3>
          <p className="promo-price">{unlocked ? <><strong>{formatMoney(p.dealerUnlimitedCents, country)}</strong><span>/ month</span></> : <a href="#pricing" className="promo-unlock">See price</a>}</p>
          <p>Unlimited listings and {DEALER_PLAN.featuredBoostsPerMonth} boosts a month. {DEALER_PLAN.trialDays}-day free trial{unlocked ? `, or ${formatMoney(p.dealerUnlimitedYearlyCents, country)} / year` : ", monthly or yearly"}.</p>
          <Link to="/dashboard" className="promo-link">Start free trial <ArrowRight size={15} aria-hidden="true" /></Link>
        </article>
      </div>
      {unlocked && p.placeholder && <p className="promo-gate-note">US prices shown are placeholders until confirmed.</p>}
      {!unlocked && <p className="promo-gate-note">Prices show after you <a href="#pricing">request pricing</a> below.</p>}
    </section>
  );
}
