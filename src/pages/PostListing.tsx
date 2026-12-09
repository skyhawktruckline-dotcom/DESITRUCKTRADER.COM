import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, ArrowRight, Camera, Check, Trash2, Truck, Upload } from "lucide-react";
import { MarketplaceHeader } from "@/components/MarketplaceHeader";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { usePricingUnlocked } from "@/hooks/usePricingGate";
import { useCountry } from "@/hooks/useCountry";
import { RegionSelect } from "@/components/CountrySelector";
import { COUNTRIES, isValidRegion, regionLabelFor, type CountryCode } from "@contracts/regions";
import { BOOST_PLANS, LISTING_DURATION_DAYS, TRUCK_LISTING_FEE, formatMoney, getPricing, type BoostPlanId } from "@contracts/pricing";
import { categories, formatPrice, type CategoryId } from "@contracts/marketplace";
type ListingBodyType =
  | "suv" | "sedan" | "pickup" | "hatchback" | "coupe" | "convertible" | "wagon" | "minivan" | "van" | "ev-hybrid"
  | "sport" | "sport-touring" | "cruiser" | "touring" | "standard-naked" | "adventure-dual-sport" | "off-road-dirt" | "motocross" | "scooter" | "trike-three-wheel" | "moped" | "electric";
import { CUSTOM_OPTION, getVehicleMakes, getVehicleModels, usageUnits, type UsageUnit } from "@/vehicleCatalog";
import { carTypes, getCarMakes, getCarModels, CARS_LIGHT_CATEGORY, type VehicleGroupId } from "@/carCategories";
import { motorcycleTypes, motorcycleTypeLabel, getMotorcycleMakes, getMotorcycleModels } from "@/motorcycleCategories";
import { VehicleGroupTabs } from "@/components/VehicleGroupSelector";

type UploadedPhoto = { key: string; preview: string; name: string };

const fileToBase64 = (file: File) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result).split(",")[1]);
  reader.onerror = () => reject(new Error("Could not read that image."));
  reader.readAsDataURL(file);
});

export default function PostListing() {
  const { user, isLoading } = useAuth({ redirectOnUnauthenticated: true });
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState<{ id: number; feeDue: boolean } | null>(null);
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const [defaultCountry] = useCountry();
  const [form, setForm] = useState({
    // Listing country (defaults to the visitor's chosen country) and 2-letter state/province; `location` below is the city only.
    country: defaultCountry as CountryCode,
    region: "",
    vehicleGroup: "commercial-trucks" as VehicleGroupId,
    bodyType: "",
    category: "trucks" as CategoryId,
    year: "2020",
    make: "",
    model: "",
    customMake: "",
    customModel: "",
    price: "",
    usage: "",
    usageUnit: "km" as UsageUnit,
    location: "",
    condition: "used" as "used" | "new" | "certified",
    description: "",
    sellerName: "",
    sellerEmail: "",
    sellerPhone: "",
  });
  const navigate = useNavigate();
  const upload = trpc.storage.upload.useMutation();
  const remove = trpc.storage.remove.useMutation();
  const create = trpc.listings.create.useMutation();
  const feeCheckout = trpc.payments.createTruckListingCheckout.useMutation();
  const boost = trpc.payments.createBoostCheckout.useMutation({ onSuccess: (result) => window.location.assign(result.url) });
  const dealer = trpc.payments.dealerStatus.useQuery();
  const unlocked = usePricingUnlocked();

  const update = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  // Changing the country resets the state/province, since the old code does not exist in the new country.
  const changeCountry = (country: CountryCode) => setForm((current) => ({ ...current, country, region: "" }));
  const prices = getPricing(form.country);
  const isLight = form.vehicleGroup === "cars-light";
  const isMoto = form.vehicleGroup === "motorcycles";
  // Display only. Private sellers list Cars & Light Vehicles and Motorcycles for free; only Commercial Trucks are charged (server rule in api/lib/fees.ts).
  const isFreeGroup = isLight || isMoto;
  // Display only. The server decides the fee from the stored vehicleGroup and the seller's subscription.
  const feeApplies = !isFreeGroup && !dealer.data?.dealer?.active;
  const feeLabel = formatMoney(prices.truckListingFeeCents, form.country, true);
  const makes = isMoto ? getMotorcycleMakes(form.bodyType) : isLight ? getCarMakes(form.bodyType) : getVehicleMakes(form.category);
  const needsCustomMake = makes.length === 0 || form.make === CUSTOM_OPTION;
  const needsCustomModel = needsCustomMake || form.model === CUSTOM_OPTION;
  const resolvedMake = needsCustomMake ? form.customMake.trim() : form.make;
  const resolvedModel = needsCustomModel ? form.customModel.trim() : form.model;
  const models = needsCustomMake ? [] : isMoto ? getMotorcycleModels(form.bodyType, form.make) : isLight ? getCarModels(form.bodyType, form.make) : getVehicleModels(form.category, form.make);
  const selectedUsageUnit = usageUnits.find((unit) => unit.id === form.usageUnit) ?? usageUnits[0];
  const formattedUsage = form.usage.trim() ? `${form.usage.trim()} ${selectedUsageUnit.shortLabel}` : "";
  const title = `${form.year || "Year"} ${resolvedMake || "Make"} ${resolvedModel || "Model"}`.trim();

  const changeCategory = (category: CategoryId) => {
    setForm((current) => ({
      ...current,
      category,
      make: "",
      model: "",
      customMake: "",
      customModel: "",
      usageUnit: category === "machinery" ? "hours" : "km",
    }));
  };

  const changeGroup = (group: VehicleGroupId) => {
    if (group === form.vehicleGroup) return;
    setForm((current) => ({
      ...current,
      vehicleGroup: group,
      category: group === "cars-light" ? CARS_LIGHT_CATEGORY : group === "motorcycles" ? "other" : "trucks",
      bodyType: group === "cars-light" ? "suv" : group === "motorcycles" ? "sport" : "",
      make: "",
      model: "",
      customMake: "",
      customModel: "",
      usageUnit: "km",
    }));
  };

  const changeBodyType = (bodyType: string) => {
    setForm((current) => ({ ...current, bodyType, make: "", model: "", customMake: "", customModel: "" }));
  };

  const changeMake = (make: string) => {
    setForm((current) => ({ ...current, make, model: "", customModel: "" }));
  };

  const next = () => {
    setError("");
    if (step === 1) {
      if (!resolvedMake || !resolvedModel || !form.price || !form.usage.trim() || !form.location.trim() || !form.region) {
        setError("Please complete the year, make, model, price, mileage/hours and location (city and state/province).");
        return;
      }
      if (Number(form.year) < 1900 || Number(form.year) > 2028 || Number(form.price) < 1 || !Number.isFinite(Number(form.usage)) || Number(form.usage) < 0) {
        setError("Enter a valid year, asking price and mileage or hours.");
        return;
      }
    }
    if (step === 2) {
      if (form.description.trim().length < 30) {
        setError("Add a description of at least 30 characters so buyers know what you're selling.");
        return;
      }
      if (form.sellerName.trim().length < 2 || !/^\S+@\S+\.\S+$/.test(form.sellerEmail)) {
        setError("Enter your name and a valid contact email.");
        return;
      }
      if (!photos.length) {
        setError("Upload at least one clear photo of your vehicle or equipment.");
        return;
      }
    }
    setStep((current) => Math.min(3, current + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const uploadPhotos = async (event: ChangeEvent<HTMLInputElement>) => {
    setError("");
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (photos.length + files.length > 8) {
      setError("You can upload up to 8 photos per listing.");
      return;
    }
    for (const file of files) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 8 * 1024 * 1024) {
        setError(`${file.name} must be a JPG, PNG or WebP image under 8 MB.`);
        continue;
      }
      try {
        const contentBase64 = await fileToBase64(file);
        const saved = await upload.mutateAsync({ name: file.name, contentBase64, contentType: file.type as "image/jpeg" | "image/png" | "image/webp" });
        setPhotos((current) => [...current, { key: saved.key, preview: URL.createObjectURL(file), name: file.name }]);
      } catch {
        setError(`Could not upload ${file.name}. Please try again.`);
      }
    }
  };

  const removePhoto = async (photo: UploadedPhoto) => {
    setError("");
    try {
      await remove.mutateAsync({ key: photo.key });
      URL.revokeObjectURL(photo.preview);
      setPhotos((current) => current.filter((item) => item.key !== photo.key));
    } catch {
      setError("Could not remove that photo. Please try again.");
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    let created: { id: number; feeDue: boolean };
    try {
      if (!isValidRegion(form.country, form.region)) { setError("Choose a state or province for the selected country."); return; }
      created = await create.mutateAsync({
        title,
        category: form.category,
        vehicleGroup: form.vehicleGroup,
        bodyType: isLight || isMoto ? (form.bodyType as ListingBodyType) : undefined,
        year: Number(form.year),
        make: resolvedMake,
        model: resolvedModel,
        price: Number(form.price),
        usage: formattedUsage,
        location: `${form.location.trim()}, ${form.region}`,
        country: form.country,
        region: form.region,
        condition: form.condition,
        description: form.description,
        sellerName: form.sellerName,
        sellerEmail: form.sellerEmail,
        sellerPhone: form.sellerPhone || undefined,
        photoKeys: photos.map((photo) => photo.key),
      });
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Could not submit your listing. Please try again.");
      return;
    }
    if (created.feeDue) {
      try {
        const payment = await feeCheckout.mutateAsync({ listingId: created.id });
        if (payment.url) {
          window.location.assign(payment.url);
          return;
        }
      } catch {
        // Never duplicate a saved listing just because Stripe could not be opened: it can be paid from the dashboard.
      }
    }
    setSubmitted({ id: created.id, feeDue: created.feeDue });
  };

  if (isLoading) return <div className="page-loading"><Truck /><p>Loading your seller account…</p></div>;
  if (!user) return null;

  if (submitted) {
    return (
      <div className="post-page"><MarketplaceHeader /><main className="submission-success"><span className="success-check"><Check /></span><p className="mono-label">LISTING DT-{String(submitted.id).padStart(4, "0")}</p><h1>Your ad has been saved.</h1>
        {submitted.feeDue
          ? <p>The {feeLabel} commercial truck listing fee is still due. Pay it from your dashboard and your ad goes to the site owner for review.</p>
          : <>
              <p>{isFreeGroup ? "Free to list." : "No per-listing fee on your plan."} The site owner will review your ad and activate it shortly; it then runs for {LISTING_DURATION_DAYS} days.</p>
              <div className="upsell"><h2>Optional: boost your listing</h2><p>Boosts put your ad at the top of search results with a Featured badge.</p>
                <div className="boost-buttons">{(Object.keys(BOOST_PLANS) as BoostPlanId[]).map((plan) => <button key={plan} type="button" className="primary-button" onClick={() => boost.mutate({ listingId: submitted.id, plan })} disabled={boost.isPending}>{BOOST_PLANS[plan].days} days{unlocked ? ` · ${formatMoney(prices.boostCents[plan], form.country)} ${prices.currencyLabel}` : ""}</button>)}</div>
                {!unlocked && <p><Link to="/#pricing">See boost prices</Link></p>}
                {boost.error && <div className="form-error" role="alert">{boost.error.message}</div>}
              </div>
            </>}
        <div><button type="button" className="primary-button" onClick={() => navigate("/dashboard")}>Go to my dashboard <ArrowRight /></button><Link to="/">Back to marketplace</Link></div></main></div>
    );
  }

  return (
    <div className="post-page">
      <MarketplaceHeader />
      <main className="post-main">
        <div className="post-heading"><Link to="/"><ArrowLeft /> Back to marketplace</Link><span className="mono-label">SELLER STUDIO / {String(step).padStart(2, "0")} OF 03</span><h1>Post what you're selling.</h1><p>Truck, vehicle, machinery or commercial equipment—{feeApplies ? `${TRUCK_LISTING_FEE.label}: ${feeLabel} for ${TRUCK_LISTING_FEE.days} days.`  : isMoto ? "Motorcycles are free to list." : isLight ? "Cars & Light Vehicles are free to list." : "Included in your Dealer Unlimited plan."}</p></div>
        <div className="step-track" aria-label={`Step ${step} of 3`}>{["Item details", "Photos & contact", "Review & submit"].map((label, index) => <div key={label} className={step >= index + 1 ? "active" : ""}><span>{index + 1}</span><strong>{label}</strong></div>)}</div>

        <form onSubmit={submit} className="post-layout">
          <div className="post-form-panel">
            {step === 1 && <section aria-labelledby="post-step-1"><h2 id="post-step-1">Tell buyers what it is</h2><fieldset className="post-group-picker"><legend>Vehicle category</legend><VehicleGroupTabs value={form.vehicleGroup} onChange={(group) => changeGroup(group as VehicleGroupId)} label="Vehicle category" /></fieldset>{isMoto && <fieldset className="category-picker"><legend>Motorcycle type</legend><div>{motorcycleTypes.map((type) => <label key={type.id} className={form.bodyType === type.id ? "selected" : ""}><input type="radio" name="post-moto-type" value={type.id} checked={form.bodyType === type.id} onChange={() => changeBodyType(type.id)} /><span>{type.label}</span><Check /></label>)}</div></fieldset>}{isLight && <fieldset className="category-picker"><legend>Body type</legend><div>{carTypes.map((type) => <label key={type.id} className={form.bodyType === type.id ? "selected" : ""}><input type="radio" name="post-body-type" value={type.id} checked={form.bodyType === type.id} onChange={() => changeBodyType(type.id)} /><span>{type.label}</span><Check /></label>)}</div></fieldset>}{!isLight && !isMoto && <fieldset className="category-picker"><legend>Category</legend><div>{categories.slice(1).filter((category) => category.id !== CARS_LIGHT_CATEGORY).map((category) => <label key={category.id} className={form.category === category.id ? "selected" : ""}><input type="radio" name="post-category" value={category.id} checked={form.category === category.id} onChange={() => changeCategory(category.id as CategoryId)} /><span>{category.shortLabel}</span><Check /></label>)}</div></fieldset>}<div className="form-grid three-col">
              <label>Year<input type="number" min="1900" max="2028" required value={form.year} onChange={(e) => update("year", e.target.value)} /></label>
              <label>Make{makes.length > 0 ? <select required value={form.make} onChange={(e) => changeMake(e.target.value)}><option value="">Select a make</option>{makes.map((make) => <option key={make} value={make}>{make}</option>)}<option value={CUSTOM_OPTION}>Other / not listed</option></select> : <input required placeholder="Enter the make" value={form.customMake} onChange={(e) => update("customMake", e.target.value)} />}</label>
              <label>Model{needsCustomMake ? <input required disabled={makes.length > 0 && !form.customMake.trim()} placeholder="Enter the model" value={form.customModel} onChange={(e) => update("customModel", e.target.value)} /> : <select required disabled={!form.make} value={form.model} onChange={(e) => update("model", e.target.value)}><option value="">{form.make ? "Select a model" : "Select a make first"}</option>{models.map((model) => <option key={model} value={model}>{model}</option>)}{form.make && <option value={CUSTOM_OPTION}>Other / not listed</option>}</select>}</label>
            </div>
            {form.make === CUSTOM_OPTION && makes.length > 0 && <div className="form-grid two-col"><label>Enter make<input required placeholder="Enter the truck make or brand" value={form.customMake} onChange={(e) => update("customMake", e.target.value)} /></label></div>}
            {form.model === CUSTOM_OPTION && !needsCustomMake && <div className="form-grid two-col"><label>Enter model<input required placeholder="Enter the exact model" value={form.customModel} onChange={(e) => update("customModel", e.target.value)} /></label></div>}
            <div className="form-grid two-col"><label>Asking price ({prices.currencyLabel})<div className="input-prefix"><span>$</span><input type="number" min="1" required placeholder="45000" value={form.price} onChange={(e) => update("price", e.target.value)} /></div></label><label>Mileage or hours<div className="usage-input"><input type="number" min="0" step="1" required placeholder="85000" value={form.usage} onChange={(e) => update("usage", e.target.value)} /><select aria-label="Mileage or hours unit" value={form.usageUnit} onChange={(e) => update("usageUnit", e.target.value)}>{usageUnits.map((unit) => <option key={unit.id} value={unit.id}>{unit.label}</option>)}</select></div></label></div><div className="form-grid two-col"><label>Country<select required value={form.country} onChange={(e) => changeCountry(e.target.value === "US" ? "US" : "CA")}>{COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select></label><label>{regionLabelFor(form.country)}<RegionSelect id="listing-region" country={form.country} required value={form.region} onChange={(code) => update("region", code)} /></label></div><div className="form-grid two-col"><label>City<input required placeholder="City" value={form.location} onChange={(e) => update("location", e.target.value)} /></label><label>Condition<select value={form.condition} onChange={(e) => update("condition", e.target.value)}><option value="used">Used</option><option value="new">New</option><option value="certified">Certified</option></select></label></div></section>}

            {step === 2 && <section aria-labelledby="post-step-2"><h2 id="post-step-2">Add photos and your contact details</h2><div className="photo-upload"><label htmlFor="listing-photos"><Upload /><strong>Upload photos</strong><span>JPG, PNG or WebP · up to 8 MB each · maximum 8 photos</span></label><input id="listing-photos" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={uploadPhotos} disabled={upload.isPending} />{upload.isPending && <p className="upload-status">Uploading image…</p>}{photos.length > 0 && <div className="photo-previews">{photos.map((photo, index) => <div key={photo.key}><img src={photo.preview} alt={`Upload ${index + 1}: ${photo.name}`} /><span>{index === 0 ? "Cover photo" : `Photo ${index + 1}`}</span><button type="button" onClick={() => removePhoto(photo)} disabled={remove.isPending} aria-label={`Remove ${photo.name}`}><Trash2 /></button></div>)}</div>}</div><label className="full-field">Description<textarea rows={6} minLength={30} maxLength={3000} required placeholder="Describe the condition, features, maintenance history and anything a buyer should know…" value={form.description} onChange={(e) => update("description", e.target.value)} /><small>{form.description.length} / 3,000 characters</small></label><div className="form-grid two-col"><label>Your name or business<input required value={form.sellerName} onChange={(e) => update("sellerName", e.target.value)} /></label><label>Contact email<input required type="email" value={form.sellerEmail} onChange={(e) => update("sellerEmail", e.target.value)} /></label></div><label className="full-field">Phone (optional)<input type="tel" value={form.sellerPhone} onChange={(e) => update("sellerPhone", e.target.value)} placeholder="e.g. 403-555-0123" /></label></section>}

            {step === 3 && <section aria-labelledby="post-step-3"><h2 id="post-step-3">Review your listing</h2><div className="review-item"><div className="review-photo">{photos[0] ? <img src={photos[0].preview} alt="Listing cover" /> : <Camera />}</div><div><span>{isMoto ? `Motorcycles${motorcycleTypeLabel(form.bodyType) ? ` · ${motorcycleTypeLabel(form.bodyType)}` : ""}` : categories.find((item) => item.id === form.category)?.label}</span><h3>{title}</h3><strong>{form.price ? formatPrice(Number(form.price), form.country) : ""}</strong><p>{formattedUsage} · {form.location}, {form.region} · {form.condition}</p></div></div><dl className="review-details"><div><dt>Description</dt><dd>{form.description}</dd></div><div><dt>Seller</dt><dd>{form.sellerName}<br />{form.sellerEmail}{form.sellerPhone && <><br />{form.sellerPhone}</>}</dd></div><div><dt>Photos</dt><dd>{photos.length} uploaded</dd></div></dl>{feeApplies ? <div className="launch-disclosure fee-notice"><strong>{TRUCK_LISTING_FEE.label}: {feeLabel} for {TRUCK_LISTING_FEE.days} days</strong><p>After you submit, you pay this one-time fee securely with Stripe. Your ad then goes to the site owner for review and runs for {TRUCK_LISTING_FEE.days} days once activated. Dealer Unlimited members pay no per-listing fee. You can add an optional featured boost afterwards.</p></div> : <div className="launch-disclosure"><strong>{isLight ? "Free to list" : "No per-listing fee on your plan"}</strong><p>Submitting saves your ad for the site owner to review; it runs for {LISTING_DURATION_DAYS} days once activated. You can add an optional featured boost afterwards.</p></div>}</section>}
            {error && <div className="form-error" role="alert">{error}</div>}
            {create.error && <div className="form-error" role="alert">Could not submit your listing. Please try again.</div>}
            <div className="post-form-actions">{step > 1 && <button type="button" className="back-button" onClick={() => { setError(""); setStep(step - 1); }}><ArrowLeft /> Back</button>}<span />{step < 3 ? <button key="continue" type="button" className="primary-button" onClick={next}>Continue <ArrowRight /></button> : <button key="submit" type="submit" className="primary-button" disabled={create.isPending || feeCheckout.isPending}>{create.isPending || feeCheckout.isPending ? "Submitting…" : feeApplies ? `Submit and pay ${feeLabel}` : isLight ? "Submit free listing" : "Submit listing"}<ArrowRight /></button>}</div>
          </div>

          <aside className="post-summary"><span className="mono-label">{feeApplies ? "COMMERCIAL TRUCK LISTING" : isMoto ? "MOTORCYCLES" : isLight ? "CARS & LIGHT VEHICLES" : "DEALER UNLIMITED"}</span><div className={`summary-price${feeApplies ? "" : " summary-price-text"}`}>{feeApplies ? <><sup>{prices.symbol}</sup>{(prices.truckListingFeeCents / 100).toFixed(2)}<small>/ {TRUCK_LISTING_FEE.days} days</small></>  : isFreeGroup ? "Free to list" : "Included in your plan"}</div><ul><li><Check />{feeApplies ? `One-time fee, ${TRUCK_LISTING_FEE.days} days` : `${LISTING_DURATION_DAYS} days once activated`}</li><li><Check />Up to 8 photos</li><li><Check />Buyer enquiries</li><li><Check />Optional featured boost afterwards</li></ul><p>One item per listing. Clear, accurate photos help buyers make informed decisions.</p><Link to="/dashboard">View my listings <ArrowRight /></Link></aside>
        </form>
      </main>
    </div>
  );
}
