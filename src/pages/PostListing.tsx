import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeft, ArrowRight, Camera, Check, Trash2, Truck, Upload } from "lucide-react";
import { MarketplaceHeader } from "@/components/MarketplaceHeader";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { usePricingUnlocked } from "@/hooks/usePricingGate";
import { useCountry } from "@/hooks/useCountry";
import { RegionSelect } from "@/components/CountrySelector";
import { MARKETS, asMarketCountry, currencyCodes, currencyForCountry, distanceForCountry, driveForCountry, isValidMarketRegion, marketOptionLabel, regionLabelForMarket, regionRequired, type CurrencyCode, type MarketCountry } from "@contracts/markets";
import { LANGUAGE_NAMES, isLangCode, langCodes, type LangCode } from "@contracts/languages";
import { normalizeDrive, parseUsage } from "@contracts/distance";
import { resolveCurrency } from "@contracts/money";
import { farmMakes, farmModels, farmTypes, isDriveType } from "@contracts/farm";
import { useI18n } from "@/i18n/i18n-context";
import { BOOST_PLANS, LISTING_DURATION_DAYS, TRUCK_LISTING_FEE, formatMoney, getPricing, type BoostPlanId } from "@contracts/pricing";
import { categories, formatPrice, type CategoryId } from "@contracts/marketplace";
type ListingBodyType =
  | "suv" | "sedan" | "pickup" | "hatchback" | "coupe" | "convertible" | "wagon" | "minivan" | "van" | "ev-hybrid"
  | "sport" | "sport-touring" | "cruiser" | "touring" | "standard-naked" | "adventure-dual-sport" | "off-road-dirt" | "motocross" | "scooter" | "trike-three-wheel" | "moped" | "electric"
  | "tractor" | "combine" | "trailer" | "other-farm";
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
  const { t } = useI18n();
  const params = useParams();
  const editingId = params.listingId ? Number(params.listingId) : null;
  const isEdit = Number.isFinite(editingId) && !!editingId;
  const { user, isLoading } = useAuth({ redirectOnUnauthenticated: true });
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState<{ id: number; feeDue: boolean } | null>(null);
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const [browseCountry] = useCountry();
  const initialCountry: MarketCountry = browseCountry === "ALL" ? "CA" : browseCountry;
  const [form, setForm] = useState({
    country: initialCountry,
    region: "",
    currency: currencyForCountry(initialCountry) as CurrencyCode,
    driveSide: driveForCountry(initialCountry) as "LHD" | "RHD",
    descriptionLang: "en" as LangCode,
    engineHp: "",
    driveType: "",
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
  const updateListing = trpc.listings.update.useMutation();
  const mine = trpc.listings.mine.useQuery(undefined, { enabled: isEdit });
  const existing = mine.data?.find((item) => item.id === editingId) ?? null;
  const [hydratedId, setHydratedId] = useState<number | null>(null);
  const feeCheckout = trpc.payments.createTruckListingCheckout.useMutation();
  const boost = trpc.payments.createBoostCheckout.useMutation({ onSuccess: (result) => window.location.assign(result.url) });
  const dealer = trpc.payments.dealerStatus.useQuery();
  const unlocked = usePricingUnlocked();

  const update = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const changeCountry = (country: MarketCountry) => setForm((current) => ({
    ...current,
    country,
    region: "",
    currency: currencyForCountry(country),
    usageUnit: current.usageUnit === "hours" ? "hours" : distanceForCountry(country) === "mi" ? "miles" : "km",
    driveSide: driveForCountry(country),
  }));
  if (existing && hydratedId !== existing.id) {
    const parsed = parseUsage(existing.usage);
    const unit = existing.odometerUnit === "mi" || parsed?.unit === "mi" ? "miles" : existing.odometerUnit === "hrs" || parsed?.unit === "hrs" ? "hours" : "km";
    setForm((current) => ({
      ...current,
      country: asMarketCountry(existing.country),
      region: existing.region ?? "",
      currency: resolveCurrency(existing),
      driveSide: normalizeDrive(existing.driveSide),
      descriptionLang: existing.descriptionLang && isLangCode(existing.descriptionLang) ? existing.descriptionLang : "en",
      vehicleGroup: existing.vehicleGroup ?? "commercial-trucks",
      bodyType: existing.bodyType ?? "",
      category: existing.category,
      year: String(existing.year),
      make: existing.make,
      model: existing.model,
      price: String(existing.price),
      usage: String(existing.odometer ?? parsed?.value ?? ""),
      usageUnit: unit,
      location: existing.city || existing.location.split(",")[0]?.trim() || existing.location,
      condition: existing.condition,
      description: existing.description,
      sellerName: existing.sellerName,
      sellerEmail: existing.sellerEmail,
      sellerPhone: existing.sellerPhone ?? "",
      engineHp: existing.engineHp ? String(existing.engineHp) : "",
      driveType: isDriveType(existing.driveType) ? existing.driveType : "",
    }));
    setHydratedId(existing.id);
  }
  const prices = getPricing(form.country);
  const isLight = form.vehicleGroup === "cars-light";
  const isMoto = form.vehicleGroup === "motorcycles";
  const isFarm = form.vehicleGroup === "farm";
  const indiaFarm = isFarm && form.country === "IN";
  // Display only. Private sellers list cars, motorcycles and farm equipment for free; only Commercial Trucks are charged.
  const isFreeGroup = isLight || isMoto || isFarm;
  // Display only. The server decides the fee from the stored vehicleGroup and the seller's subscription.
  const feeApplies = !isFreeGroup && !dealer.data?.dealer?.active;
  const feeLabel = formatMoney(prices.truckListingFeeCents, form.country, true);
  const makes = isFarm ? farmMakes(form.bodyType) : isMoto ? getMotorcycleMakes(form.bodyType) : isLight ? getCarMakes(form.bodyType) : getVehicleMakes(form.category);
  const needsCustomMake = makes.length === 0 || form.make === CUSTOM_OPTION;
  const needsCustomModel = needsCustomMake || form.model === CUSTOM_OPTION;
  const resolvedMake = needsCustomMake ? form.customMake.trim() : form.make;
  const resolvedModel = needsCustomModel ? form.customModel.trim() : form.model;
  const models = needsCustomMake ? [] : isFarm ? farmModels(form.bodyType, form.make) : isMoto ? getMotorcycleModels(form.bodyType, form.make) : isLight ? getCarModels(form.bodyType, form.make) : getVehicleModels(form.category, form.make);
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
      category: group === "cars-light" ? CARS_LIGHT_CATEGORY : group === "motorcycles" || group === "farm" ? "other" : "trucks",
      bodyType: group === "cars-light" ? "suv" : group === "motorcycles" ? "sport" : group === "farm" ? "tractor" : "",
      make: "",
      model: "",
      customMake: "",
      customModel: "",
      usageUnit: group === "farm" ? "hours" : "km",
      engineHp: "",
      driveType: "",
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
      if (indiaFarm && (!form.engineHp || Number(form.engineHp) < 1)) {
        setError("Enter the engine horsepower for this Indian farm listing.");
        return;
      }
      if (!resolvedMake || !resolvedModel || !form.price || !form.usage.trim() || !form.location.trim() || !isValidMarketRegion(form.country, form.region || null)) {
        setError("Please complete the year, make, model, price, mileage and location (city and region).");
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
      if (!photos.length && !(isEdit && existing && existing.imageUrls.length > 0)) {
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
      if (!isValidMarketRegion(form.country, form.region || null)) { setError("Choose a valid region for the selected country."); return; }
      const city = form.location.trim();
      const odometerUnit = form.usageUnit === "miles" ? "mi" as const : form.usageUnit === "hours" ? "hrs" as const : "km" as const;
      const payload = {
        title,
        category: form.category,
        vehicleGroup: form.vehicleGroup,
        bodyType: isLight || isMoto ? (form.bodyType as ListingBodyType) : undefined,
        year: Number(form.year),
        make: resolvedMake,
        model: resolvedModel,
        price: Number(form.price),
        usage: formattedUsage,
        location: form.region ? `${city}, ${form.region}` : city,
        city,
        country: form.country,
        region: form.region,
        currency: form.currency,
        odometer: Number(form.usage),
        odometerUnit,
        driveSide: form.driveSide,
        descriptionLang: form.descriptionLang,
        engineHp: indiaFarm ? Number(form.engineHp) : undefined,
        driveType: indiaFarm && isDriveType(form.driveType) ? form.driveType : undefined,
        condition: form.condition,
        description: form.description,
        sellerName: form.sellerName,
        sellerEmail: form.sellerEmail,
        sellerPhone: form.sellerPhone || undefined,
      };
      if (isEdit && editingId) {
        await updateListing.mutateAsync({ ...payload, id: editingId });
        navigate("/dashboard");
        return;
      }
      created = await create.mutateAsync({ ...payload, photoKeys: photos.map((photo) => photo.key) });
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
        <div className="post-heading"><Link to="/"><ArrowLeft /> {t("form.backHome")}</Link><span className="mono-label">SELLER STUDIO / {String(step).padStart(2, "0")} OF 03</span><h1>{isEdit ? t("form.editTitle") : t("form.postTitle")}</h1><p>Truck, vehicle, machinery or commercial equipment—{feeApplies ? `${TRUCK_LISTING_FEE.label}: ${feeLabel} for ${TRUCK_LISTING_FEE.days} days.`  : isMoto ? "Motorcycles are free to list." : isLight ? "Cars & Light Vehicles are free to list." : "Included in your Dealer Unlimited plan."}</p></div>
        <div className="step-track" aria-label={`Step ${step} of 3`}>{[t("form.stepDetails"), t("form.stepPhotos"), t("form.stepReview")].map((label, index) => <div key={label} className={step >= index + 1 ? "active" : ""}><span>{index + 1}</span><strong>{label}</strong></div>)}</div>

        <form onSubmit={submit} className="post-layout">
          <div className="post-form-panel">
            {step === 1 && <section aria-labelledby="post-step-1"><h2 id="post-step-1">{t("form.what")}</h2><fieldset className="post-group-picker"><legend>Vehicle category</legend><VehicleGroupTabs value={form.vehicleGroup} onChange={(group) => changeGroup(group as VehicleGroupId)} label="Vehicle category" /></fieldset>{isFarm && <fieldset className="category-picker"><legend>{t("farm.type")}</legend><div>{farmTypes.map((type) => <label key={type.id} className={form.bodyType === type.id ? "selected" : ""}><input type="radio" name="post-farm-type" value={type.id} checked={form.bodyType === type.id} onChange={() => changeBodyType(type.id)} /><span>{t(type.id === "tractor" ? "farm.tractor" : type.id === "combine" ? "farm.combine" : type.id === "trailer" ? "farm.trailer" : "farm.other")}</span><Check /></label>)}</div></fieldset>}{isMoto && <fieldset className="category-picker"><legend>Motorcycle type</legend><div>{motorcycleTypes.map((type) => <label key={type.id} className={form.bodyType === type.id ? "selected" : ""}><input type="radio" name="post-moto-type" value={type.id} checked={form.bodyType === type.id} onChange={() => changeBodyType(type.id)} /><span>{type.label}</span><Check /></label>)}</div></fieldset>}{isLight && <fieldset className="category-picker"><legend>Body type</legend><div>{carTypes.map((type) => <label key={type.id} className={form.bodyType === type.id ? "selected" : ""}><input type="radio" name="post-body-type" value={type.id} checked={form.bodyType === type.id} onChange={() => changeBodyType(type.id)} /><span>{type.label}</span><Check /></label>)}</div></fieldset>}{!isLight && !isMoto && <fieldset className="category-picker"><legend>Category</legend><div>{categories.slice(1).filter((category) => category.id !== CARS_LIGHT_CATEGORY).map((category) => <label key={category.id} className={form.category === category.id ? "selected" : ""}><input type="radio" name="post-category" value={category.id} checked={form.category === category.id} onChange={() => changeCategory(category.id as CategoryId)} /><span>{category.shortLabel}</span><Check /></label>)}</div></fieldset>}<div className="form-grid three-col">
              <label>{t("form.year")}<input type="number" min="1900" max="2028" required value={form.year} onChange={(e) => update("year", e.target.value)} /></label>
              <label>{t("form.make")}{makes.length > 0 ? <select required value={form.make} onChange={(e) => changeMake(e.target.value)}><option value="">Select a make</option>{makes.map((make) => <option key={make} value={make}>{make}</option>)}<option value={CUSTOM_OPTION}>Other / not listed</option></select> : <input required placeholder="Enter the make" value={form.customMake} onChange={(e) => update("customMake", e.target.value)} />}</label>
              <label>{t("form.model")}{needsCustomMake ? <input required disabled={makes.length > 0 && !form.customMake.trim()} placeholder="Enter the model" value={form.customModel} onChange={(e) => update("customModel", e.target.value)} /> : <select required disabled={!form.make} value={form.model} onChange={(e) => update("model", e.target.value)}><option value="">{form.make ? "Select a model" : "Select a make first"}</option>{models.map((model) => <option key={model} value={model}>{model}</option>)}{form.make && <option value={CUSTOM_OPTION}>Other / not listed</option>}</select>}</label>
            </div>
            {form.make === CUSTOM_OPTION && makes.length > 0 && <div className="form-grid two-col"><label>Enter make<input required placeholder="Enter the truck make or brand" value={form.customMake} onChange={(e) => update("customMake", e.target.value)} /></label></div>}
            {form.model === CUSTOM_OPTION && !needsCustomMake && <div className="form-grid two-col"><label>Enter model<input required placeholder="Enter the exact model" value={form.customModel} onChange={(e) => update("customModel", e.target.value)} /></label></div>}
            <div className="form-grid two-col"><label>{t("form.price")} ({form.currency})<div className="input-prefix"><span>{form.currency}</span><input type="number" min="1" required placeholder="45000" value={form.price} onChange={(e) => update("price", e.target.value)} /></div></label><label>{t("form.currency")}<select required value={form.currency} onChange={(e) => update("currency", e.target.value)}>{currencyCodes.map((code) => <option key={code} value={code}>{code}</option>)}</select></label></div><div className="form-grid two-col"><label>{isFarm ? t("farm.hours") : t("form.mileage")}<div className="usage-input"><input type="number" min="0" step="1" required placeholder="85000" value={form.usage} onChange={(e) => update("usage", e.target.value)} /><select aria-label={t("form.mileageUnit")} value={form.usageUnit} onChange={(e) => update("usageUnit", e.target.value)}>{usageUnits.map((unit) => <option key={unit.id} value={unit.id}>{unit.label}</option>)}</select></div></label><label>{t("form.drive")}<select value={form.driveSide} onChange={(e) => update("driveSide", e.target.value)}><option value="LHD">{t("form.lhd")}</option><option value="RHD">{t("form.rhd")}</option></select></label></div><div className="form-grid two-col"><label>{t("form.country")}<select required value={form.country} onChange={(e) => changeCountry(asMarketCountry(e.target.value))}>{MARKETS.map((c) => <option key={c.code} value={c.code}>{marketOptionLabel(c)}</option>)}</select></label><label>{regionLabelForMarket(form.country)}<RegionSelect id="listing-region" country={form.country} required={regionRequired(form.country)} value={form.region} onChange={(code) => update("region", code)} anyLabel={regionRequired(form.country) ? t("lang.state") : t("common.countryWide")} /></label></div><div className="form-grid two-col"><label>{t("form.city")}<input required placeholder={t("form.city")} value={form.location} onChange={(e) => update("location", e.target.value)} /></label><label>{t("form.condition")}<select value={form.condition} onChange={(e) => update("condition", e.target.value)}><option value="used">{t("filter.used")}</option><option value="new">{t("filter.new")}</option><option value="certified">{t("filter.certified")}</option></select></label></div>{indiaFarm && <div className="form-grid two-col"><label>{t("farm.hp")}<input type="number" min="1" max="2000" required value={form.engineHp} onChange={(e) => update("engineHp", e.target.value)} placeholder="45" /></label><label>{t("farm.driveType")}<select value={form.driveType} onChange={(e) => update("driveType", e.target.value)}><option value="">{t("farm.driveOptional")}</option><option value="2WD">{t("farm.wd2")}</option><option value="4WD">{t("farm.wd4")}</option></select></label></div>}</section>}

            {step === 2 && <section aria-labelledby="post-step-2"><h2 id="post-step-2">{t("form.photosTitle")}</h2><div className="photo-upload"><label htmlFor="listing-photos"><Upload /><strong>Upload photos</strong><span>JPG, PNG or WebP · up to 8 MB each · maximum 8 photos</span></label><input id="listing-photos" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={uploadPhotos} disabled={upload.isPending} />{upload.isPending && <p className="upload-status">Uploading image…</p>}{photos.length > 0 && <div className="photo-previews">{photos.map((photo, index) => <div key={photo.key}><img src={photo.preview} alt={`Upload ${index + 1}: ${photo.name}`} /><span>{index === 0 ? "Cover photo" : `Photo ${index + 1}`}</span><button type="button" onClick={() => removePhoto(photo)} disabled={remove.isPending} aria-label={`Remove ${photo.name}`}><Trash2 /></button></div>)}</div>}</div><label className="full-field">{t("form.descLang")}<select value={form.descriptionLang} onChange={(e) => update("descriptionLang", e.target.value)}>{langCodes.map((code) => <option key={code} value={code}>{LANGUAGE_NAMES[code]}</option>)}</select><small>{t("form.descHint")}</small></label><label className="full-field">{t("form.description")}<textarea rows={6} minLength={30} maxLength={3000} required placeholder="Describe the condition, features, maintenance history and anything a buyer should know…" value={form.description} onChange={(e) => update("description", e.target.value)} /><small>{form.description.length} / 3,000 characters</small></label><div className="form-grid two-col"><label>{t("form.name")}<input required value={form.sellerName} onChange={(e) => update("sellerName", e.target.value)} /></label><label>{t("form.email")}<input required type="email" value={form.sellerEmail} onChange={(e) => update("sellerEmail", e.target.value)} /></label></div><label className="full-field">{t("form.phone")}<input type="tel" value={form.sellerPhone} onChange={(e) => update("sellerPhone", e.target.value)} placeholder="e.g. 403-555-0123" /></label></section>}

            {step === 3 && <section aria-labelledby="post-step-3"><h2 id="post-step-3">{t("form.review")}</h2><div className="review-item"><div className="review-photo">{photos[0] ? <img src={photos[0].preview} alt="Listing cover" /> : <Camera />}</div><div><span>{isMoto ? `Motorcycles${motorcycleTypeLabel(form.bodyType) ? ` · ${motorcycleTypeLabel(form.bodyType)}` : ""}` : categories.find((item) => item.id === form.category)?.label}</span><h3>{title}</h3><strong>{form.price ? formatPrice(Number(form.price), form.currency) : ""}</strong><p>{formattedUsage} · {form.location}, {form.region} · {form.condition}</p></div></div><dl className="review-details"><div><dt>Description</dt><dd>{form.description}</dd></div><div><dt>Seller</dt><dd>{form.sellerName}<br />{form.sellerEmail}{form.sellerPhone && <><br />{form.sellerPhone}</>}</dd></div><div><dt>Photos</dt><dd>{photos.length} uploaded</dd></div></dl>{feeApplies ? <div className="launch-disclosure fee-notice"><strong>{TRUCK_LISTING_FEE.label}: {feeLabel} for {TRUCK_LISTING_FEE.days} days</strong><p>After you submit, you pay this one-time fee securely with Stripe. Your ad then goes to the site owner for review and runs for {TRUCK_LISTING_FEE.days} days once activated. Dealer Unlimited members pay no per-listing fee. You can add an optional featured boost afterwards.</p></div> : <div className="launch-disclosure"><strong>{isLight ? "Free to list" : "No per-listing fee on your plan"}</strong><p>Submitting saves your ad for the site owner to review; it runs for {LISTING_DURATION_DAYS} days once activated. You can add an optional featured boost afterwards.</p></div>}</section>}
            {error && <div className="form-error" role="alert">{error}</div>}
            {create.error && <div className="form-error" role="alert">Could not submit your listing. Please try again.</div>}
            <div className="post-form-actions">{step > 1 && <button type="button" className="back-button" onClick={() => { setError(""); setStep(step - 1); }}><ArrowLeft /> {t("form.back")}</button>}<span />{step < 3 ? <button key="continue" type="button" className="primary-button" onClick={next}>{t("form.continue")} <ArrowRight /></button> : <button key="submit" type="submit" className="primary-button" disabled={create.isPending || updateListing.isPending || feeCheckout.isPending}>{create.isPending || updateListing.isPending || feeCheckout.isPending ? t("form.submitting") : isEdit ? t("form.save") : feeApplies ? `Submit and pay ${feeLabel}` : t("form.submit")}<ArrowRight /></button>}</div>
          </div>

          <aside className="post-summary"><span className="mono-label">{feeApplies ? "COMMERCIAL TRUCK LISTING" : isMoto ? "MOTORCYCLES" : isLight ? "CARS & LIGHT VEHICLES" : "DEALER UNLIMITED"}</span><div className={`summary-price${feeApplies ? "" : " summary-price-text"}`}>{feeApplies ? <><sup>{prices.symbol}</sup>{(prices.truckListingFeeCents / 100).toFixed(2)}<small>/ {TRUCK_LISTING_FEE.days} days</small></>  : isFreeGroup ? "Free to list" : "Included in your plan"}</div><ul><li><Check />{feeApplies ? `One-time fee, ${TRUCK_LISTING_FEE.days} days` : `${LISTING_DURATION_DAYS} days once activated`}</li><li><Check />Up to 8 photos</li><li><Check />Buyer enquiries</li><li><Check />Optional featured boost afterwards</li></ul><p>One item per listing. Clear, accurate photos help buyers make informed decisions.</p><Link to="/dashboard">View my listings <ArrowRight /></Link></aside>
        </form>
      </main>
    </div>
  );
}
