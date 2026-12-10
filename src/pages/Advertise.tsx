import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowRight, Check, ExternalLink, Store } from "lucide-react";
import { MarketplaceHeader } from "@/components/MarketplaceHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { RegionSelect } from "@/components/CountrySelector";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { useCountry } from "@/hooks/useCountry";
import { usePricingUnlocked } from "@/hooks/usePricingGate";
import { businessTypes, type BusinessTypeId, type BusinessView } from "@contracts/business";
import { formatMoney, getPricing } from "@contracts/pricing";
import { COUNTRIES, asCountry, type CountryCode } from "@contracts/regions";
import "./parts.css";

type Form = {
  name: string; businessType: BusinessTypeId; tagline: string; description: string; services: string;
  phone: string; email: string; website: string; address: string; city: string; country: CountryCode; region: string;
};

const fromProfile = (profile: BusinessView | null | undefined, country: CountryCode): Form => ({
  name: profile?.name ?? "", businessType: (profile?.businessType as BusinessTypeId) ?? "tire-shop", tagline: profile?.tagline ?? "",
  description: profile?.description ?? "", services: profile?.services ?? "", phone: profile?.phone ?? "", email: profile?.email ?? "",
  website: profile?.website ?? "", address: profile?.address ?? "", city: profile?.city ?? "",
  country: profile?.country === "US" ? "US" : profile ? "CA" : country, region: profile?.region ?? "",
});

/** Business owners: create or edit the storefront profile, then subscribe to the featured storefront (Stripe Checkout). */
export default function Advertise() {
  const { user, isLoading } = useAuth({ redirectOnUnauthenticated: true });
  const [params] = useSearchParams();
  const mine = trpc.business.mine.useQuery(undefined, { enabled: Boolean(user) });
  if (isLoading || !user || mine.isLoading) {
    return <div className="parts-shell"><MarketplaceHeader /><main className="storefront-main"><p className="parts-empty">Loading…</p></main></div>;
  }
  return (
    <div className="parts-shell">
      <MarketplaceHeader />
      <main className="storefront-main advertise-main">
        <span className="mono-label">ADVERTISE YOUR BUSINESS</span>
        <h1>Your featured storefront</h1>
        {params.get("storefront") === "success" && <p className="notice success" role="status"><Check size={17} /> Payment received. Your storefront goes live in the directory as soon as Stripe confirms the subscription.</p>}
        {params.get("storefront") === "cancelled" && <p className="notice" role="status">Checkout was cancelled. Your profile is saved; subscribe whenever you're ready.</p>}
        <AdvertiseForm key={mine.data?.id ?? "new"} profile={mine.data} />
      </main>
      <SiteFooter />
    </div>
  );
}

function AdvertiseForm({ profile }: { profile: BusinessView | null | undefined }) {
  const [browseCountry] = useCountry();
  const country: CountryCode = asCountry(browseCountry);
  const [form, setForm] = useState<Form>(() => fromProfile(profile, country));
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const unlocked = usePricingUnlocked();
  const utils = trpc.useUtils();
  const status = trpc.payments.dealerStatus.useQuery();
  const save = trpc.business.save.useMutation({
    onSuccess: async () => { setSaved(true); await utils.business.mine.invalidate(); },
    onError: (err) => setError(err.message),
  });
  const goToStripe = { onSuccess: (result: { url: string }) => window.location.assign(result.url), onError: (err: { message: string }) => setError(err.message) };
  const checkout = trpc.payments.createStorefrontCheckout.useMutation(goToStripe);
  const portal = trpc.payments.createBillingPortal.useMutation(goToStripe);
  const storefront = status.data?.storefront;
  const live = Boolean(storefront?.active);
  const priceCountry = profile?.country === "US" ? "US" : profile ? "CA" : form.country;
  const price = getPricing(priceCountry);
  const set = <K extends keyof Form>(key: K, value: Form[K]) => { setSaved(false); setForm((current) => ({ ...current, [key]: value })); };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (!form.region) return setError(form.country === "US" ? "Choose a state." : "Choose a province or territory.");
    save.mutate({ ...form, tagline: form.tagline || undefined, services: form.services || undefined, phone: form.phone || undefined, address: form.address || undefined });
  };

  return (
    <div className="advertise-layout">
      <form className="advertise-form" onSubmit={submit}>
        <h2>Business profile</h2>
        <div className="form-two-col">
          <label>Business name<input required minLength={2} maxLength={120} value={form.name} onChange={(e) => set("name", e.target.value)} /></label>
          <label>Business type<select value={form.businessType} onChange={(e) => set("businessType", e.target.value as BusinessTypeId)}>{businessTypes.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
        </div>
        <label>Tagline <small>(optional)</small><input maxLength={160} value={form.tagline} onChange={(e) => set("tagline", e.target.value)} placeholder="e.g. Commercial tires and 24/7 roadside service" /></label>
        <label>About the business<textarea required minLength={30} maxLength={3000} rows={5} value={form.description} onChange={(e) => set("description", e.target.value)} /></label>
        <label>Services <small>(one per line, optional)</small><textarea maxLength={1500} rows={4} value={form.services} onChange={(e) => set("services", e.target.value)} /></label>
        <div className="form-two-col">
          <label>Phone<input type="tel" inputMode="tel" maxLength={40} value={form.phone} onChange={(e) => set("phone", e.target.value)} /></label>
          <label>Email<input type="email" inputMode="email" maxLength={320} value={form.email} onChange={(e) => set("email", e.target.value)} /></label>
        </div>
        <label>Website <small>(https://…)</small><input type="url" inputMode="url" maxLength={255} value={form.website} onChange={(e) => set("website", e.target.value)} /></label>
        <label>Street address <small>(optional)</small><input maxLength={200} value={form.address} onChange={(e) => set("address", e.target.value)} /></label>
        <div className="form-three-col">
          <label>Country<select value={form.country} onChange={(e) => { set("country", e.target.value as CountryCode); set("region", ""); }}>{COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select></label>
          <label>{form.country === "US" ? "State" : "Province / territory"}<RegionSelect id="business-region" country={form.country} value={form.region} onChange={(code) => set("region", code)} required /></label>
          <label>City<input required minLength={2} maxLength={80} value={form.city} onChange={(e) => set("city", e.target.value)} /></label>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" className="primary-button" disabled={save.isPending}>{save.isPending ? "Saving…" : saved ? <><Check size={17} /> Saved</> : profile ? "Save changes" : "Save profile"}</button>
      </form>

      <aside className="advertise-plan" aria-label="Featured storefront plan">
        <Store aria-hidden="true" />
        <h2>Featured storefront</h2>
        <p className="plan-price">{unlocked ? <>{formatMoney(price.storefrontCents, priceCountry)}<span>/month {price.currencyLabel}</span></> : <Link to="/#pricing">Request pricing to see the price</Link>}</p>
        <ul>
          <li><Check size={16} /> Listed in Parts &amp; Services, filterable by {priceCountry === "US" ? "state" : "province"} and type</li>
          <li><Check size={16} /> Your own storefront page with services and contact links</li>
          <li><Check size={16} /> Billed monthly through Stripe; cancel any time</li>
        </ul>
        {live ? (
          <>
            <p className="notice success"><Check size={17} /> Storefront is live ({storefront?.status}).</p>
            {profile && <Link to={`/business/${profile.slug}`} className="secondary-link">View my storefront <ExternalLink size={15} /></Link>}
            <button type="button" className="primary-button" onClick={() => portal.mutate()} disabled={portal.isPending}>Manage billing</button>
          </>
        ) : (
          <>
            <p className="plan-note">{profile ? "Your profile is saved. It shows in the directory once the subscription is active." : "Save your business profile first, then subscribe."}</p>
            <button type="button" className="mint-button" onClick={() => checkout.mutate()} disabled={!profile || checkout.isPending}>{checkout.isPending ? "Opening Stripe…" : "Subscribe with Stripe"} <ArrowRight aria-hidden="true" /></button>
          </>
        )}
      </aside>
    </div>
  );
}
