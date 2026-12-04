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
  sampleImage: string | null;
  createdAt: Date;
  expiresAt: Date | null;
  imageUrls: string[];
};

export const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 0,
  }).format(price);
