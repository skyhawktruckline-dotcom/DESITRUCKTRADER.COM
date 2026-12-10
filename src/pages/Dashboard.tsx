import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowRight, Check, Clock3, LogOut, Mail, PackageCheck, Plus, Truck } from "lucide-react";
import { MarketplaceHeader } from "@/components/MarketplaceHeader";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { useCountry } from "@/hooks/useCountry";
import { asCountry } from "@contracts/regions";
import { formatPrice } from "@contracts/marketplace";
import { usePricingUnlocked } from "@/hooks/usePricingGate";
import { BOOST_PLANS, DEALER_PLAN, FEATURED_DEALER_PLAN, PROMO_DAYS, PROMO_PLANS, TRUCK_LISTING_FEE, formatMoney, getPricing, promoTiers, type BoostPlanId } from "@contracts/pricing";

export default function Dashboard() {
  const { user, isLoading, logout } = useAuth({ redirectOnUnauthenticated: true });
  const [tab, setTab] = useState<"mine" | "review" | "messages" | "leads">("mine");
  const [dealerInterval, setDealerInterval] = useState<"month" | "year">("month");
  const unlocked = usePricingUnlocked();
  const [searchParams] = useSearchParams();
  const utils = trpc.useUtils();
  const mine = trpc.listings.mine.useQuery(undefined, { enabled: Boolean(user) });
  const review = trpc.listings.reviewQueue.useQuery(undefined, { enabled: user?.role === "admin", retry: false });
  const messages = trpc.listings.sellerInquiries.useQuery(undefined, { enabled: Boolean(user) });
  const leads = trpc.listings.leads.useQuery(undefined, { enabled: user?.role === "admin", retry: false });
  const dealer = trpc.payments.dealerStatus.useQuery(undefined, { enabled: Boolean(user) });
  const activate = trpc.listings.activate.useMutation({
    onSuccess: () => Promise.all([utils.listings.reviewQueue.invalidate(), utils.listings.mine.invalidate(), utils.listings.list.invalidate()]),
  });
  const goToStripe = { onSuccess: (result: { url: string }) => window.location.assign(result.url) };
  const boost = trpc.payments.createBoostCheckout.useMutation(goToStripe);
  const promo = trpc.payments.createPromoCheckout.useMutation(goToStripe);
  const priceLeads = trpc.listings.priceLeads.useQuery(undefined, { enabled: Boolean(user) });
  const dealerCheckout = trpc.payments.createDealerCheckout.useMutation(goToStripe);
  const featuredDealerCheckout = trpc.payments.createFeaturedDealerCheckout.useMutation(goToStripe);
  const portal = trpc.payments.createBillingPortal.useMutation(goToStripe);
  const feeCheckout = trpc.payments.createTruckListingCheckout.useMutation({
    onSuccess: (result) => { if (result.url) window.location.assign(result.url); else utils.listings.mine.invalidate(); },
  });
  // Amounts come from the per-country price table (contracts/pricing.ts); the server charges the same amount in the listing's currency.
  const feeLabelFor = (country: string) => formatMoney(getPricing(country).truckListingFeeCents, country, true);
  const [browseCountry] = useCountry();
  // Dealer checkout still uses the existing Canada / US fee tables. Other browse countries bill in CAD.
  const country = asCountry(browseCountry);
  const dealerPrices = getPricing(country);
  const markSold = trpc.listings.markSold.useMutation({
    onSuccess: () => Promise.all([utils.listings.mine.invalidate(), utils.listings.list.invalidate()]),
  });

  if (isLoading) return <div className="page-loading"><Truck /><p>Loading your dashboard…</p></div>;
  if (!user) return null;

  const rows = mine.data ?? [];
  const active = rows.filter((item) => item.status === "active").length;
  const pending = rows.filter((item) => item.status === "pending").length;
  // Plan prices appear only after the visitor has submitted the pricing lead form.
  const priceText = (cents: number, listingCountry: string) => (unlocked ? ` · ${formatMoney(cents, listingCountry)} ${getPricing(listingCountry).currencyLabel}` : "");
  const busy = feeCheckout.isPending || boost.isPending || promo.isPending || dealerCheckout.isPending || featuredDealerCheckout.isPending || portal.isPending;
  const dealerLive = dealer.data?.dealer?.active ?? false;
  const featuredLive = dealer.data?.featuredDealer?.active ?? false;

  return (
    <div className="dashboard-page">
      <MarketplaceHeader />
      <main className="dashboard-main">
        {searchParams.get("payment") === "success" && <div className="launch-disclosure" role="status"><strong>Checkout complete</strong><p>Stripe returned you to the dashboard. Your payment will show on the listing after Stripe confirms the payment securely.</p></div>}
        {searchParams.get("payment") === "cancelled" && <div className="form-error" role="alert">Checkout was cancelled. You were not charged and your listing is unchanged.</div>}
        {searchParams.get("fee") === "1" && searchParams.get("payment") === "success" && <div className="launch-disclosure" role="status"><strong>Listing fee received</strong><p>Once Stripe confirms it, your ad goes to the site owner for review. Want more views? Add an optional boost to it below.</p></div>}
        {feeCheckout.error && <div className="form-error" role="alert">{feeCheckout.error.message}</div>}
        {(boost.error || promo.error || dealerCheckout.error || featuredDealerCheckout.error || portal.error) && <div className="form-error" role="alert">{(boost.error || promo.error || dealerCheckout.error || featuredDealerCheckout.error || portal.error)?.message}</div>}
        {searchParams.get("dealer") === "success" && <div className="launch-disclosure" role="status"><strong>Subscription started</strong><p>Stripe returned you to the dashboard. Your dealer plan will show as active once Stripe confirms it securely.</p></div>}
        {searchParams.get("dealer") === "cancelled" && <div className="form-error" role="alert">Checkout was cancelled. You were not charged.</div>}
        {activate.error && <div className="form-error" role="alert">{activate.error.message}</div>}
        <div className="dashboard-heading"><div><span className="mono-label">SELLER DASHBOARD</span><h1>Welcome back{user.name ? `, ${user.name}` : ""}.</h1><p>Manage your ads, review buyer messages and keep your inventory current.</p></div><div><button type="button" className="logout-button" onClick={logout}><LogOut /> Sign out</button><Link to="/post" className="mint-button"><Plus /> New listing</Link></div></div>

        <div className="dashboard-stats"><div><span>Active listings</span><strong>{String(active).padStart(2, "0")}</strong></div><div><span>Awaiting review</span><strong>{String(pending).padStart(2, "0")}</strong></div><div><span>Buyer messages</span><strong>{String(messages.data?.length ?? 0).padStart(2, "0")}</strong></div></div>

        <section className="dashboard-section dealer-panel" id="dealer" aria-label="Dealer plan">
          <div className="dashboard-section-heading"><h2>Dealer Unlimited</h2>{dealer.data?.dealer && <span>Status: {dealer.data.dealer.status}{dealer.data.dealer.cancelAtPeriodEnd ? " (cancels at period end)" : ""}</span>}</div>
          <p>Unlimited listings, a basic dealer page (logo, inventory showcase, contact info) and {DEALER_PLAN.featuredBoostsPerMonth} featured boosts per month. {DEALER_PLAN.trialDays}-day free trial{unlocked ? `, then ${formatMoney(dealerPrices.dealerUnlimitedCents, country)}/month or ${formatMoney(dealerPrices.dealerUnlimitedYearlyCents, country)}/year ${dealerPrices.currencyLabel}` : ""}. Cancel anytime.</p>
          {!unlocked && <p><Link to="/#pricing">See pricing</Link></p>}
          <div className="dashboard-listing-action">
            {!dealerLive && <><div className="interval-toggle" role="radiogroup" aria-label="Billing"><button type="button" role="radio" aria-checked={dealerInterval === "month"} className={dealerInterval === "month" ? "is-active" : ""} onClick={() => setDealerInterval("month")}>Monthly</button><button type="button" role="radio" aria-checked={dealerInterval === "year"} className={dealerInterval === "year" ? "is-active" : ""} onClick={() => setDealerInterval("year")}>Yearly{unlocked ? ` · ${formatMoney(dealerPrices.dealerUnlimitedYearlyCents, country)}` : ""}</button></div><button type="button" onClick={() => dealerCheckout.mutate({ country, interval: dealerInterval })} disabled={busy}>Start {DEALER_PLAN.trialDays}-day free trial ({dealerInterval === "year" ? "yearly" : "monthly"})</button></>}
            {dealerLive && !featuredLive && <button type="button" onClick={() => featuredDealerCheckout.mutate()} disabled={busy}>Add {FEATURED_DEALER_PLAN.name}{unlocked ? ` · ${formatMoney(getPricing(dealer.data?.dealer?.country).featuredDealerCents, dealer.data?.dealer?.country)}/month ${getPricing(dealer.data?.dealer?.country).currencyLabel}` : ""}</button>}
            {(dealer.data?.dealer || dealer.data?.featuredDealer) && <button type="button" onClick={() => portal.mutate()} disabled={busy}>Manage or cancel billing</button>}
          </div>
        </section>

        <section className="dashboard-section dealer-panel" aria-label="Business storefront">
          <div className="dashboard-section-heading"><h2>Business storefront</h2>{dealer.data?.storefront && <span>Status: {dealer.data.storefront.status}</span>}</div>
          <p>Tire shops, parts stores and service businesses: get a featured storefront in the Parts &amp; Services directory{unlocked ? ` for ${formatMoney(dealerPrices.storefrontCents, country)}/month ${dealerPrices.currencyLabel}` : ""}.</p>
          <div className="dashboard-listing-action"><Link to="/advertise" className="mint-button">{dealer.data?.storefront?.active ? "Edit my storefront" : "Set up a storefront"} <ArrowRight /></Link></div>
        </section>

        <div className="dashboard-tabs" role="tablist" aria-label="Dashboard sections">
          <button type="button" role="tab" aria-selected={tab === "mine"} className={tab === "mine" ? "active" : ""} onClick={() => setTab("mine")}>My listings <span>{rows.length}</span></button>
          <button type="button" role="tab" aria-selected={tab === "messages"} className={tab === "messages" ? "active" : ""} onClick={() => setTab("messages")}>Buyer messages <span>{(messages.data?.length ?? 0) + (priceLeads.data?.length ?? 0)}</span></button>
          {user.role === "admin" && <button type="button" role="tab" aria-selected={tab === "leads"} className={tab === "leads" ? "active" : ""} onClick={() => setTab("leads")}>Pricing leads <span>{leads.data?.length ?? 0}</span></button>}
          {user.role === "admin" && <button type="button" role="tab" aria-selected={tab === "review"} className={tab === "review" ? "active" : ""} onClick={() => setTab("review")}>Owner review <span>{review.data?.length ?? 0}</span></button>}
        </div>

        {tab === "mine" && <section className="dashboard-section" aria-label="My listings">
          <div className="dashboard-section-heading"><h2>My listings</h2><Link to="/post">Create another <ArrowRight /></Link></div>
          {mine.isLoading ? <p className="dashboard-empty">Loading your listings…</p> : mine.isError ? <div className="dashboard-empty"><p>Could not load your listings.</p><button type="button" onClick={() => mine.refetch()}>Try again</button></div> : rows.length ? <div className="dashboard-list">{rows.map((listing) => <article key={listing.id} className="dashboard-listing"><div className="dashboard-thumb">{listing.imageUrls[0] ? <img src={listing.imageUrls[0]} alt="" /> : <Truck />}</div><div className="dashboard-listing-info"><span className={`status-badge ${listing.status}`}>{listing.status === "active" ? <Check /> : listing.status === "pending" ? <Clock3 /> : <PackageCheck />}{listing.status}</span><h3>{listing.title}</h3><p>{formatPrice(listing.price, listing.currency || listing.country)} · {listing.location}</p><small>DT-{String(listing.id).padStart(4, "0")} · Posted {listing.createdAt.toLocaleDateString("en-CA")}</small></div><div className="dashboard-listing-action"><Link to={"/post/" + listing.id}>Edit</Link>{listing.status !== "sold" && <>{listing.featured ? <p>Featured{listing.featuredUntil ? ` until ${listing.featuredUntil.toLocaleDateString("en-CA")}` : ""}</p> : <p>Optional: boost this listing to the top of search results.</p>}<div className="boost-buttons">{(Object.keys(BOOST_PLANS) as BoostPlanId[]).map((plan) => <button key={plan} type="button" onClick={() => boost.mutate({ listingId: listing.id, plan })} disabled={busy}>Boost {BOOST_PLANS[plan].days} days{priceText(getPricing(listing.country).boostCents[plan], listing.country)}</button>)}</div>{listing.inBanner && listing.bannerUntil && <p>In the front-page banner until {listing.bannerUntil.toLocaleDateString("en-CA")}</p>}<div className="boost-buttons promo-buttons" aria-label={`${PROMO_DAYS}-day promotions`}>{promoTiers.map((tier) => <button key={tier} type="button" onClick={() => promo.mutate({ listingId: listing.id, tier })} disabled={busy}>{PROMO_PLANS[tier].label} · {PROMO_DAYS} days{priceText(getPricing(listing.country).promoCents[tier], listing.country)}</button>)}</div></>}{listing.status === "pending" && listing.feeStatus === "due" && <><p>Commercial truck listing: {feeLabelFor(listing.country)} for {TRUCK_LISTING_FEE.days} days. Pay to send it for review.</p><button type="button" className="approve-button" onClick={() => feeCheckout.mutate({ listingId: listing.id })} disabled={busy}>Pay {feeLabelFor(listing.country)}</button></>}{listing.status === "pending" && listing.feeStatus !== "due" && <p>{listing.feeStatus === "paid" ? "Listing fee paid. " : ""}Awaiting owner review.</p>}{listing.status === "active" && <button type="button" onClick={() => { if (window.confirm("Mark this item as sold?")) markSold.mutate({ id: listing.id }); }} disabled={markSold.isPending}>Mark as sold</button>}{listing.status === "sold" && <p>Marked sold</p>}</div></article>)}</div> : <div className="dashboard-empty"><Truck /><h3>Your first listing starts here</h3><p>Listing a truck, vehicle, machine or commercial item is free.</p><Link to="/post" className="primary-button">Create a listing <ArrowRight /></Link></div>}
        </section>}

        {tab === "messages" && (priceLeads.data?.length ?? 0) > 0 && <section className="dashboard-section" aria-label="Price requests"><div className="dashboard-section-heading"><h2>Price requests</h2><span>Buyers who unlocked prices on your listings</span></div><div className="message-list">{priceLeads.data!.map((lead) => <article key={lead.id}><div><Mail /><span>{lead.createdAt.toLocaleDateString("en-CA")}</span></div><h3>{lead.listingTitle}</h3><p><strong>{lead.name}</strong>{lead.phone ? ` · ${lead.phone}` : ""}</p><footer>{lead.email ? <a href={`mailto:${lead.email}?subject=${encodeURIComponent(`Re: ${lead.listingTitle}`)}`}>{lead.email} <ArrowRight /></a> : lead.phone ? <a href={`tel:${lead.phone}`}>Call {lead.phone} <ArrowRight /></a> : null}</footer></article>)}</div></section>}
        {tab === "messages" && <section className="dashboard-section" aria-label="Buyer messages"><div className="dashboard-section-heading"><h2>Buyer messages</h2><span>Reply directly by email</span></div>{messages.isLoading ? <p className="dashboard-empty">Loading messages…</p> : messages.data?.length ? <div className="message-list">{messages.data.map((message) => <article key={message.id}><div><Mail /><span>{message.createdAt.toLocaleDateString("en-CA")}</span></div><h3>{message.listingTitle}</h3><p>{message.message}</p><footer><span>From <strong>{message.name}</strong></span><a href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.listingTitle}`)}`}>Reply to {message.email} <ArrowRight /></a></footer></article>)}</div> : <div className="dashboard-empty"><Mail /><h3>No buyer messages yet</h3><p>Messages submitted on your active listings will appear here.</p></div>}</section>}

        {tab === "leads" && user.role === "admin" && <section className="dashboard-section" aria-label="Pricing leads"><div className="dashboard-section-heading"><h2>Pricing leads</h2><span>People who unlocked pricing</span></div>{leads.isLoading ? <p className="dashboard-empty">Loading leads…</p> : leads.data?.length ? <div className="message-list">{leads.data.map((lead) => <article key={lead.id}><div><Mail /><span>{lead.createdAt.toLocaleDateString("en-CA")} · {lead.type}</span></div><h3>{lead.name}{lead.company ? `, ${lead.company}` : ""}</h3><p>{lead.phone}</p><footer><a href={`mailto:${lead.email}`}>{lead.email} <ArrowRight /></a></footer></article>)}</div> : <div className="dashboard-empty"><Mail /><h3>No leads yet</h3><p>Submissions from the pricing form appear here.</p></div>}</section>}

        {tab === "review" && user.role === "admin" && <section className="dashboard-section" aria-label="Owner review queue"><div className="dashboard-section-heading"><h2>Owner review queue</h2><span>Commercial truck listings need the fee paid first; check each ad is in the right group</span></div>{review.isLoading ? <p className="dashboard-empty">Loading review queue…</p> : review.data?.length ? <div className="dashboard-list">{review.data.map((listing) => <article key={listing.id} className="dashboard-listing review-listing"><div className="dashboard-thumb">{listing.imageUrls[0] ? <img src={listing.imageUrls[0]} alt="" /> : <Truck />}</div><div className="dashboard-listing-info"><span className="status-badge pending"><Clock3 />pending</span><h3>{listing.title}</h3><p>{formatPrice(listing.price, listing.currency || listing.country)} · {listing.location}</p><small>{listing.sellerName} · {listing.sellerEmail}{listing.sellerPhone ? ` · ${listing.sellerPhone}` : ""}</small><p><strong>{listing.vehicleGroup === "cars-light" ? "Cars & Light Vehicles" : "Commercial Trucks"}</strong>{listing.feeStatus === "paid" ? " · fee paid" : listing.feeStatus === "due" ? " · fee due" : ""}</p><p className="review-description">{listing.description}</p></div><div className="dashboard-listing-action"><button type="button" className="approve-button" onClick={() => activate.mutate({ id: listing.id })} disabled={activate.isPending || listing.feeStatus === "due"}><Check />{listing.feeStatus === "due" ? "Awaiting listing fee" : activate.isPending ? "Activating…" : "Activate listing"}</button></div></article>)}</div> : <div className="dashboard-empty"><Check /><h3>Review queue is clear</h3><p>New seller submissions will appear here for review and activation.</p></div>}</section>}
      </main>
    </div>
  );
}
