import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowRight, Check, Clock3, LogOut, Mail, PackageCheck, Plus, Truck } from "lucide-react";
import { MarketplaceHeader } from "@/components/MarketplaceHeader";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { formatPrice } from "@contracts/marketplace";

export default function Dashboard() {
  const { user, isLoading, logout } = useAuth({ redirectOnUnauthenticated: true });
  const [tab, setTab] = useState<"mine" | "review" | "messages">("mine");
  const [searchParams] = useSearchParams();
  const utils = trpc.useUtils();
  const mine = trpc.listings.mine.useQuery(undefined, { enabled: Boolean(user) });
  const review = trpc.listings.reviewQueue.useQuery(undefined, { enabled: user?.role === "admin", retry: false });
  const messages = trpc.listings.sellerInquiries.useQuery(undefined, { enabled: Boolean(user) });
  const pricing = trpc.payments.pricing.useQuery();
  const activate = trpc.listings.activate.useMutation({
    onSuccess: () => Promise.all([utils.listings.reviewQueue.invalidate(), utils.listings.mine.invalidate(), utils.listings.list.invalidate()]),
  });
  const checkout = trpc.payments.createCheckout.useMutation({
    onSuccess: (result) => {
      if (result.url) window.location.assign(result.url);
      else utils.listings.mine.invalidate();
    },
  });
  const markSold = trpc.listings.markSold.useMutation({
    onSuccess: () => Promise.all([utils.listings.mine.invalidate(), utils.listings.list.invalidate()]),
  });

  if (isLoading) return <div className="page-loading"><Truck /><p>Loading your dashboard…</p></div>;
  if (!user) return null;

  const rows = mine.data ?? [];
  const active = rows.filter((item) => item.status === "active").length;
  const pending = rows.filter((item) => item.status === "pending").length;
  const feeLabel = (featured: boolean) => `C$${(((featured ? pricing.data?.featuredCents : pricing.data?.basicCents) ?? (featured ? 499 : 99)) / 100).toFixed(2)}`;

  return (
    <div className="dashboard-page">
      <MarketplaceHeader />
      <main className="dashboard-main">
        {searchParams.get("payment") === "success" && <div className="launch-disclosure" role="status"><strong>Checkout complete</strong><p>Stripe returned you to the dashboard. Your listing will show as paid after Stripe confirms the transaction securely.</p></div>}
        {searchParams.get("payment") === "cancelled" && <div className="form-error" role="alert">Checkout was cancelled. Your listing is saved and you can pay from My listings when ready.</div>}
        {checkout.error && <div className="form-error" role="alert">{checkout.error.message}</div>}
        {activate.error && <div className="form-error" role="alert">{activate.error.message}</div>}
        <div className="dashboard-heading"><div><span className="mono-label">SELLER DASHBOARD</span><h1>Welcome back{user.name ? `, ${user.name}` : ""}.</h1><p>Manage your ads, review buyer messages and keep your inventory current.</p></div><div><button type="button" className="logout-button" onClick={logout}><LogOut /> Sign out</button><Link to="/post" className="mint-button"><Plus /> New listing</Link></div></div>

        <div className="dashboard-stats"><div><span>Active listings</span><strong>{String(active).padStart(2, "0")}</strong></div><div><span>Awaiting review</span><strong>{String(pending).padStart(2, "0")}</strong></div><div><span>Buyer messages</span><strong>{String(messages.data?.length ?? 0).padStart(2, "0")}</strong></div></div>

        <div className="dashboard-tabs" role="tablist" aria-label="Dashboard sections">
          <button type="button" role="tab" aria-selected={tab === "mine"} className={tab === "mine" ? "active" : ""} onClick={() => setTab("mine")}>My listings <span>{rows.length}</span></button>
          <button type="button" role="tab" aria-selected={tab === "messages"} className={tab === "messages" ? "active" : ""} onClick={() => setTab("messages")}>Buyer messages <span>{messages.data?.length ?? 0}</span></button>
          {user.role === "admin" && <button type="button" role="tab" aria-selected={tab === "review"} className={tab === "review" ? "active" : ""} onClick={() => setTab("review")}>Owner review <span>{review.data?.length ?? 0}</span></button>}
        </div>

        {tab === "mine" && <section className="dashboard-section" aria-label="My listings">
          <div className="dashboard-section-heading"><h2>My listings</h2><Link to="/post">Create another <ArrowRight /></Link></div>
          {mine.isLoading ? <p className="dashboard-empty">Loading your listings…</p> : mine.isError ? <div className="dashboard-empty"><p>Could not load your listings.</p><button type="button" onClick={() => mine.refetch()}>Try again</button></div> : rows.length ? <div className="dashboard-list">{rows.map((listing) => <article key={listing.id} className="dashboard-listing"><div className="dashboard-thumb">{listing.imageUrls[0] ? <img src={listing.imageUrls[0]} alt="" /> : <Truck />}</div><div className="dashboard-listing-info"><span className={`status-badge ${listing.status}`}>{listing.status === "active" ? <Check /> : listing.status === "pending" ? <Clock3 /> : <PackageCheck />}{listing.status}</span><h3>{listing.title}</h3><p>{formatPrice(listing.price)} · {listing.location}</p><small>DT-{String(listing.id).padStart(4, "0")} · Posted {listing.createdAt.toLocaleDateString("en-CA")}</small></div><div className="dashboard-listing-action">{listing.status === "pending" ? listing.paid ? <p>{listing.featured ? "Featured fee" : "Fee"} paid.<br />Awaiting owner review.</p> : <><p>{listing.featured ? "Featured placement selected." : "Standard listing saved."}<br />Pay {feeLabel(listing.featured)} to continue.</p><button type="button" onClick={() => checkout.mutate({ listingId: listing.id })} disabled={checkout.isPending}>Pay {feeLabel(listing.featured)}</button>{!listing.featured && <button type="button" onClick={() => checkout.mutate({ listingId: listing.id, featured: true })} disabled={checkout.isPending}>Feature it for {feeLabel(true)}</button>}</> : listing.status === "active" ? <button type="button" onClick={() => { if (window.confirm("Mark this item as sold?")) markSold.mutate({ id: listing.id }); }} disabled={markSold.isPending}>Mark as sold</button> : <p>Marked sold</p>}</div></article>)}</div> : <div className="dashboard-empty"><Truck /><h3>Your first listing starts here</h3><p>Add a truck, vehicle, machine or commercial item for just C$0.99 per week.</p><Link to="/post" className="primary-button">Create a listing <ArrowRight /></Link></div>}
        </section>}

        {tab === "messages" && <section className="dashboard-section" aria-label="Buyer messages"><div className="dashboard-section-heading"><h2>Buyer messages</h2><span>Reply directly by email</span></div>{messages.isLoading ? <p className="dashboard-empty">Loading messages…</p> : messages.data?.length ? <div className="message-list">{messages.data.map((message) => <article key={message.id}><div><Mail /><span>{message.createdAt.toLocaleDateString("en-CA")}</span></div><h3>{message.listingTitle}</h3><p>{message.message}</p><footer><span>From <strong>{message.name}</strong></span><a href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.listingTitle}`)}`}>Reply to {message.email} <ArrowRight /></a></footer></article>)}</div> : <div className="dashboard-empty"><Mail /><h3>No buyer messages yet</h3><p>Messages submitted on your active listings will appear here.</p></div>}</section>}

        {tab === "review" && user.role === "admin" && <section className="dashboard-section" aria-label="Owner review queue"><div className="dashboard-section-heading"><h2>Owner review queue</h2><span>Only paid listings can be activated</span></div>{review.isLoading ? <p className="dashboard-empty">Loading review queue…</p> : review.data?.length ? <div className="dashboard-list">{review.data.map((listing) => <article key={listing.id} className="dashboard-listing review-listing"><div className="dashboard-thumb">{listing.imageUrls[0] ? <img src={listing.imageUrls[0]} alt="" /> : <Truck />}</div><div className="dashboard-listing-info"><span className="status-badge pending"><Clock3 />{listing.featured ? "featured · pending" : "pending"}</span><h3>{listing.title}</h3><p>{formatPrice(listing.price)} · {listing.location}</p><small>{listing.sellerName} · {listing.sellerEmail}{listing.sellerPhone ? ` · ${listing.sellerPhone}` : ""}</small><p className="review-description">{listing.description}</p></div><div className="dashboard-listing-action"><button type="button" className="approve-button" onClick={() => activate.mutate({ id: listing.id })} disabled={activate.isPending || !listing.paid}><Check />{!listing.paid ? "Awaiting payment" : activate.isPending ? "Activating…" : "Activate for 7 days"}</button></div></article>)}</div> : <div className="dashboard-empty"><Check /><h3>Review queue is clear</h3><p>New seller submissions will appear here for review and activation.</p></div>}</section>}
      </main>
    </div>
  );
}
