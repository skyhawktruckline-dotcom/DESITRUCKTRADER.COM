import { formatMoneyAmount, resolveCurrency } from "./money";

export const categories = [
  { id: "all", label: "All vehicles & equipment", shortLabel: "All" },
  { id: "trucks", label: "Trucks & pickups", shortLabel: "Trucks" },
  { id: "cars-suvs", label: "Cars & SUVs", shortLabel: "Cars & SUVs" },
  { id: "vans-buses", label: "Vans & buses", shortLabel: "Vans & Buses" },
  { id: "machinery", label: "Heavy machinery", shortLabel: "Machinery" },
  { id: "commercial", label: "Commercial equipment", shortLabel: "Commercial" },
  { id: "other", label: "Other vehicles", shortLabel: "Other" },
] as const;

export type CategoryId = Exclude<(typeof categories)[number]["id"], "all">;

export type ListingView = {
  id: number;
  ownerId: number | null;
  title: string;
  category: CategoryId;
  /** Top-level group: "commercial-trucks" (default for older listings), "cars-light", "motorcycles" or "farm". */
  vehicleGroup?: "commercial-trucks" | "cars-light" | "motorcycles" | "farm";
  // Set on owner/admin views only: whether the one-time commercial truck listing fee is due/paid/not required.
  feeStatus?: "not-required" | "due" | "paid";
  /** Body/vehicle type id for Cars & Light Vehicles (e.g. "suv", "sedan") and Motorcycles (e.g. "cruiser"); null for commercial trucks. */
  bodyType?: string | null;
  year: number;
  make: string;
  model: string;
  price: number;
  usage: string;
  location: string;
  /** City on its own. Older rows are backfilled from `location` and may be null until then. */
  city?: string | null;
  /** Seller's asking-price currency. Null on rows from before the column existed; treat as the country's currency, or CAD. */
  currency?: string | null;
  odometer?: number | null;
  /** "km", "mi" or "hrs". Null means kilometres for older rows. */
  odometerUnit?: string | null;
  /** "LHD" or "RHD". Null means left-hand drive for older rows. */
  driveSide?: string | null;
  /** Language the seller wrote the description in. Not machine-translated. */
  descriptionLang?: string | null;
  /** Indian farm listings: engine horsepower. Null for other listings. */
  engineHp?: number | null;
  /** Indian farm listings: "2WD" or "4WD". */
  driveType?: string | null;
  condition: "used" | "new" | "certified";
  description: string;
  sellerName: string;
  sellerEmail: string;
  sellerPhone: string | null;
  status: "pending" | "active" | "sold";
  featured: boolean;
  featuredUntil?: Date | null;
  /** Paid Banner/Premium promo end; `inBanner` is true while it runs (the listing scrolls in the front-page banner). */
  bannerUntil?: Date | null;
  inBanner?: boolean;
  country: string; // Market country code. Existing rows default to "CA".
  region: string | null;
  sampleImage: string | null;
  /** True for sample rows inserted by us. Older samples are recognised by sampleImage instead. */
  isSample?: boolean;
  createdAt: Date;
  expiresAt: Date | null;
  imageUrls: string[];
};

// Listing prices use the seller's currency. The second argument may be a currency code (CAD)
// or a country code (CA, US, …) for older callers. Unknown values become CAD.
export const formatPrice = (price: number, countryOrCurrency: string | null | undefined = "CA") =>
  formatMoneyAmount(price, resolveCurrency(countryOrCurrency));
