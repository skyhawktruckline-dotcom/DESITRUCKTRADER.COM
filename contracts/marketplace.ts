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
  /** Top-level group: "commercial-trucks" (default for all older listings), "cars-light" or "motorcycles". */
  vehicleGroup?: "commercial-trucks" | "cars-light" | "motorcycles";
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
  country: string; // "CA" | "US"
  region: string | null;
  sampleImage: string | null;
  createdAt: Date;
  expiresAt: Date | null;
  imageUrls: string[];
};

// Listing prices are in the listing country's currency (CAD for Canada, USD for the United States).
export const formatPrice = (price: number, country: string | null | undefined = "CA") =>
  new Intl.NumberFormat(country === "US" ? "en-US" : "en-CA", {
    style: "currency",
    currency: country === "US" ? "USD" : "CAD",
    maximumFractionDigits: 0,
  }).format(price);
