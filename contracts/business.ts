// Parts & Services directory: business types for storefront profiles.
export const businessTypes = [
  { id: "tire-shop", label: "Tire shop" },
  { id: "parts-store", label: "Parts store" },
  { id: "repair-shop", label: "Repair & maintenance" },
  { id: "body-shop", label: "Body shop & paint" },
  { id: "truck-wash", label: "Truck wash & detailing" },
  { id: "towing", label: "Towing & recovery" },
  { id: "trailer-sales", label: "Trailers & equipment" },
  { id: "insurance-finance", label: "Insurance & finance" },
  { id: "other", label: "Other services" },
] as const;

export type BusinessTypeId = (typeof businessTypes)[number]["id"];
export const businessTypeIds = businessTypes.map((type) => type.id) as [BusinessTypeId, ...BusinessTypeId[]];
export const businessTypeLabel = (id?: string | null) => businessTypes.find((type) => type.id === id)?.label ?? "Business";

export type BusinessView = {
  id: number;
  slug: string;
  name: string;
  businessType: string;
  tagline: string | null;
  description: string;
  services: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  address: string | null;
  city: string;
  country: string;
  region: string;
  sample: boolean;
};
