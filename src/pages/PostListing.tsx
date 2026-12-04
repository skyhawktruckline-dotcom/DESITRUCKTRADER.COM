import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, ArrowRight, Camera, Check, Trash2, Truck, Upload } from "lucide-react";
import { MarketplaceHeader } from "@/components/MarketplaceHeader";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { categories, formatPrice, type CategoryId } from "@contracts/marketplace";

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
  const [submittedId, setSubmittedId] = useState<number | null>(null);
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const [featured, setFeatured] = useState(false);
  const [form, setForm] = useState({
    category: "trucks" as CategoryId,
    year: "2020",
    make: "",
    model: "",
    price: "",
    usage: "",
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
  const checkout = trpc.payments.createCheckout.useMutation();
  const pricing = trpc.payments.pricing.useQuery();
  const placementCents = featured ? pricing.data?.featuredCents ?? 499 : pricing.data?.basicCents ?? 99;
  const feeLabel = `C$${(placementCents / 100).toFixed(2)}`;

  const update = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const title = `${form.year || "Year"} ${form.make || "Make"} ${form.model || "Model"}`.trim();

  const next = () => {
    setError("");
    if (step === 1) {
      if (!form.make.trim() || !form.model.trim() || !form.price || !form.usage.trim() || !form.location.trim()) {
        setError("Please complete the year, make, model, price, mileage/hours and location.");
        return;
      }
      if (Number(form.year) < 1900 || Number(form.year) > 2028 || Number(form.price) < 1) {
        setError("Enter a valid year and asking price.");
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
    let created: { id: number };
    try {
      created = await create.mutateAsync({
        title,
        category: form.category,
        year: Number(form.year),
        make: form.make,
        model: form.model,
        price: Number(form.price),
        usage: form.usage,
        location: form.location,
        condition: form.condition,
        description: form.description,
        sellerName: form.sellerName,
        sellerEmail: form.sellerEmail,
        sellerPhone: form.sellerPhone || undefined,
        photoKeys: photos.map((photo) => photo.key),
        featured,
      });
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Could not submit your listing. Please try again.");
      return;
    }
    try {
      const payment = await checkout.mutateAsync({ listingId: created.id });
      if (payment.url) window.location.assign(payment.url);
      else setSubmittedId(created.id);
    } catch {
      // Never duplicate a saved listing just because Stripe could not be opened.
      setSubmittedId(created.id);
    }
  };

  if (isLoading) return <div className="page-loading"><Truck /><p>Loading your seller account…</p></div>;
  if (!user) return null;

  if (submittedId) {
    return (
      <div className="post-page"><MarketplaceHeader /><main className="submission-success"><span className="success-check"><Check /></span><p className="mono-label">LISTING DT-{String(submittedId).padStart(4, "0")}</p><h1>Your ad has been saved.</h1><p>Complete any outstanding listing payment from your dashboard. Once Stripe confirms the fee, the site owner can review and activate your ad for its 7-day run.</p><div><button type="button" className="primary-button" onClick={() => navigate("/dashboard")}>Go to my dashboard <ArrowRight /></button><Link to="/">Back to marketplace</Link></div></main></div>
    );
  }

  return (
    <div className="post-page">
      <MarketplaceHeader />
      <main className="post-main">
        <div className="post-heading"><Link to="/"><ArrowLeft /> Back to marketplace</Link><span className="mono-label">SELLER STUDIO / {String(step).padStart(2, "0")} OF 03</span><h1>Post what you're selling.</h1><p>Truck, vehicle, machinery or commercial equipment—one listing is just C$0.99 per week.</p></div>
        <div className="step-track" aria-label={`Step ${step} of 3`}>{["Item details", "Photos & contact", "Review & submit"].map((label, index) => <div key={label} className={step >= index + 1 ? "active" : ""}><span>{index + 1}</span><strong>{label}</strong></div>)}</div>

        <form onSubmit={submit} className="post-layout">
          <div className="post-form-panel">
            {step === 1 && <section aria-labelledby="post-step-1"><h2 id="post-step-1">Tell buyers what it is</h2><fieldset className="category-picker"><legend>Category</legend><div>{categories.slice(1).map((category) => <label key={category.id} className={form.category === category.id ? "selected" : ""}><input type="radio" name="post-category" value={category.id} checked={form.category === category.id} onChange={() => update("category", category.id)} /><span>{category.shortLabel}</span><Check /></label>)}</div></fieldset><div className="form-grid three-col"><label>Year<input type="number" min="1900" max="2028" required value={form.year} onChange={(e) => update("year", e.target.value)} /></label><label>Make<input required placeholder="e.g. Freightliner" value={form.make} onChange={(e) => update("make", e.target.value)} /></label><label>Model<input required placeholder="e.g. Cascadia 126" value={form.model} onChange={(e) => update("model", e.target.value)} /></label></div><div className="form-grid two-col"><label>Asking price (CAD)<div className="input-prefix"><span>$</span><input type="number" min="1" required placeholder="45,000" value={form.price} onChange={(e) => update("price", e.target.value)} /></div></label><label>Mileage or hours<input required placeholder="e.g. 85,000 km or 2,400 hrs" value={form.usage} onChange={(e) => update("usage", e.target.value)} /></label></div><div className="form-grid two-col"><label>Location<input required placeholder="City, Province" value={form.location} onChange={(e) => update("location", e.target.value)} /></label><label>Condition<select value={form.condition} onChange={(e) => update("condition", e.target.value)}><option value="used">Used</option><option value="new">New</option><option value="certified">Certified</option></select></label></div></section>}

            {step === 2 && <section aria-labelledby="post-step-2"><h2 id="post-step-2">Add photos and your contact details</h2><div className="photo-upload"><label htmlFor="listing-photos"><Upload /><strong>Upload photos</strong><span>JPG, PNG or WebP · up to 8 MB each · maximum 8 photos</span></label><input id="listing-photos" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={uploadPhotos} disabled={upload.isPending} />{upload.isPending && <p className="upload-status">Uploading image…</p>}{photos.length > 0 && <div className="photo-previews">{photos.map((photo, index) => <div key={photo.key}><img src={photo.preview} alt={`Upload ${index + 1}: ${photo.name}`} /><span>{index === 0 ? "Cover photo" : `Photo ${index + 1}`}</span><button type="button" onClick={() => removePhoto(photo)} disabled={remove.isPending} aria-label={`Remove ${photo.name}`}><Trash2 /></button></div>)}</div>}</div><label className="full-field">Description<textarea rows={6} minLength={30} maxLength={3000} required placeholder="Describe the condition, features, maintenance history and anything a buyer should know…" value={form.description} onChange={(e) => update("description", e.target.value)} /><small>{form.description.length} / 3,000 characters</small></label><div className="form-grid two-col"><label>Your name or business<input required value={form.sellerName} onChange={(e) => update("sellerName", e.target.value)} /></label><label>Contact email<input required type="email" value={form.sellerEmail} onChange={(e) => update("sellerEmail", e.target.value)} /></label></div><label className="full-field">Phone (optional)<input type="tel" value={form.sellerPhone} onChange={(e) => update("sellerPhone", e.target.value)} placeholder="e.g. 403-555-0123" /></label></section>}

            {step === 3 && <section aria-labelledby="post-step-3"><h2 id="post-step-3">Review your listing</h2><div className="review-item"><div className="review-photo">{photos[0] ? <img src={photos[0].preview} alt="Listing cover" /> : <Camera />}</div><div><span>{categories.find((item) => item.id === form.category)?.label}</span><h3>{title}</h3><strong>{form.price ? formatPrice(Number(form.price)) : ""}</strong><p>{form.usage} · {form.location} · {form.condition}</p></div></div><dl className="review-details"><div><dt>Description</dt><dd>{form.description}</dd></div><div><dt>Seller</dt><dd>{form.sellerName}<br />{form.sellerEmail}{form.sellerPhone && <><br />{form.sellerPhone}</>}</dd></div><div><dt>Photos</dt><dd>{photos.length} uploaded</dd></div></dl><fieldset className="placement-picker"><legend>Choose your advertising placement</legend><label className={!featured ? "selected" : ""}><input type="radio" name="placement" checked={!featured} onChange={() => setFeatured(false)} /><span><strong>Standard listing</strong><small>7 days in search and category inventory</small></span><b>C${((pricing.data?.basicCents ?? 99) / 100).toFixed(2)}</b></label><label className={featured ? "selected" : ""}><input type="radio" name="placement" checked={featured} onChange={() => setFeatured(true)} /><span><strong>Featured listing</strong><small>Includes the rotating main-page spotlight</small></span><b>C${((pricing.data?.featuredCents ?? 499) / 100).toFixed(2)}</b></label></fieldset><div className="launch-disclosure"><strong>{feeLabel} for 7 days</strong><p>Submitting saves your ad, then opens secure Stripe Checkout for the one-time listing fee. After payment, the site owner reviews and activates your ad. This is not an automatic recurring subscription.</p></div></section>}
            {error && <div className="form-error" role="alert">{error}</div>}
            {create.error && <div className="form-error" role="alert">Could not submit your listing. Please try again.</div>}
            <div className="post-form-actions">{step > 1 && <button type="button" className="back-button" onClick={() => { setError(""); setStep(step - 1); }}><ArrowLeft /> Back</button>}<span />{step < 3 ? <button type="button" className="primary-button" onClick={next}>Continue <ArrowRight /></button> : <button type="submit" className="primary-button" disabled={create.isPending || checkout.isPending}>{create.isPending || checkout.isPending ? "Opening secure checkout…" : `Continue to ${feeLabel} payment`}<ArrowRight /></button>}</div>
          </div>

          <aside className="post-summary"><span className="mono-label">{featured ? "FEATURED 7-DAY LISTING" : "STANDARD 7-DAY LISTING"}</span><div className="summary-price"><sup>C$</sup>{(placementCents / 100).toFixed(2)}<small>/ 7 days</small></div><ul><li><Check />{featured ? "Rotating main-page spotlight" : "Any eligible category"}</li><li><Check />Up to 8 photos</li><li><Check />Buyer enquiries</li><li><Check />Manage status anytime</li></ul><p>One item per listing. Clear, accurate photos help buyers make informed decisions.</p><Link to="/dashboard">View my listings <ArrowRight /></Link></aside>
        </form>
      </main>
    </div>
  );
}
