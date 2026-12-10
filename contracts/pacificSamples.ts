// Fixed sample listings for New Zealand, Australia and Ireland.
// Inserted only when their sampleKey is missing. Existing rows are never updated or deleted.
// expiresAt is null, matching the other sample listings: a null expiry stays on the public list.

export type PacificSample = {
  sampleKey: string;
  title: string;
  category: "trucks" | "other";
  vehicleGroup: "commercial-trucks" | "farm";
  bodyType: string | null;
  year: number;
  make: string;
  model: string;
  price: number;
  currency: "NZD" | "AUD" | "EUR";
  usage: string;
  odometer: number;
  odometerUnit: "km" | "hrs";
  location: string;
  city: string;
  country: "NZ" | "AU" | "IE";
  region: string;
  driveSide: "RHD";
  descriptionLang: "en";
  condition: "used";
  description: string;
  sellerName: string;
  sellerEmail: string;
  sellerPhone: null;
  status: "active";
  featured: false;
  isSample: true;
  sampleImage: string | null;
  engineHp: number | null;
  driveType: "2WD" | "4WD" | null;
};

export const PACIFIC_SAMPLES: readonly PacificSample[] = [
  {
    sampleKey: "sample-nz-isuzu-fvz-auckland",
    title: "2019 Isuzu FVZ 1400",
    category: "trucks",
    vehicleGroup: "commercial-trucks",
    bodyType: null,
    year: 2019,
    make: "Isuzu",
    model: "FVZ 1400",
    price: 89500,
    currency: "NZD",
    usage: "420,000 km",
    odometer: 420000,
    odometerUnit: "km",
    location: "Auckland",
    city: "Auckland",
    country: "NZ",
    region: "AUK",
    driveSide: "RHD",
    descriptionLang: "en",
    condition: "used",
    description: "Sample listing. Right-hand drive Isuzu FVZ 1400 tipper used on regional work around Auckland. Shown so buyers can browse New Zealand stock. Not a real vehicle for sale.",
    sellerName: "Auckland Sample Yard",
    sellerEmail: "nz-isuzu@example.com",
    sellerPhone: null,
    status: "active",
    featured: false,
    isSample: true,
    sampleImage: "/images/box-truck.webp",
    engineHp: null,
    driveType: null,
  },
  {
    sampleKey: "sample-nz-jd-6120m-canterbury",
    title: "2018 John Deere 6120M",
    category: "other",
    vehicleGroup: "farm",
    bodyType: "tractor",
    year: 2018,
    make: "John Deere",
    model: "6120M",
    price: 68500,
    currency: "NZD",
    usage: "4,200 hours",
    odometer: 4200,
    odometerUnit: "hrs",
    location: "Canterbury",
    city: "Canterbury",
    country: "NZ",
    region: "CAN",
    driveSide: "RHD",
    descriptionLang: "en",
    condition: "used",
    description: "Sample listing. John Deere 6120M tractor with a cab, used on a Canterbury farm. Shown so buyers can browse New Zealand farm stock. Not a real machine for sale.",
    sellerName: "Canterbury Sample Machinery",
    sellerEmail: "nz-jd@example.com",
    sellerPhone: null,
    status: "active",
    featured: false,
    isSample: true,
    sampleImage: "/images/track-loader.webp",
    engineHp: 120,
    driveType: "4WD",
  },
  {
    sampleKey: "sample-au-kenworth-t610-brisbane",
    title: "2020 Kenworth T610",
    category: "trucks",
    vehicleGroup: "commercial-trucks",
    bodyType: null,
    year: 2020,
    make: "Kenworth",
    model: "T610",
    price: 189000,
    currency: "AUD",
    usage: "780,000 km",
    odometer: 780000,
    odometerUnit: "km",
    location: "Brisbane",
    city: "Brisbane",
    country: "AU",
    region: "QLD",
    driveSide: "RHD",
    descriptionLang: "en",
    condition: "used",
    description: "Sample listing. Right-hand drive Kenworth T610 prime mover based in Brisbane, Queensland. Shown so buyers can browse Australian stock. Not a real truck for sale.",
    sellerName: "Brisbane Sample Trucks",
    sellerEmail: "au-kenworth@example.com",
    sellerPhone: null,
    status: "active",
    featured: false,
    isSample: true,
    sampleImage: "/images/hero-semi.webp",
    engineHp: null,
    driveType: null,
  },
  {
    sampleKey: "sample-au-hilux-sr5-perth",
    title: "2021 Toyota HiLux SR5",
    category: "trucks",
    vehicleGroup: "commercial-trucks",
    bodyType: null,
    year: 2021,
    make: "Toyota",
    model: "Hilux SR5",
    price: 42900,
    currency: "AUD",
    usage: "96,000 km",
    odometer: 96000,
    odometerUnit: "km",
    location: "Perth",
    city: "Perth",
    country: "AU",
    region: "WA",
    driveSide: "RHD",
    descriptionLang: "en",
    condition: "used",
    description: "Sample listing. Toyota HiLux SR5 double cab used around Perth, Western Australia. Shown so buyers can browse Australian utes. Not a real vehicle for sale.",
    sellerName: "Perth Sample Utes",
    sellerEmail: "au-hilux@example.com",
    sellerPhone: null,
    status: "active",
    featured: false,
    isSample: true,
    sampleImage: "/images/pickup-silver.webp",
    engineHp: null,
    driveType: null,
  },
  {
    sampleKey: "sample-au-kubota-m7-wagga",
    title: "2019 Kubota M7",
    category: "other",
    vehicleGroup: "farm",
    bodyType: "tractor",
    year: 2019,
    make: "Kubota",
    model: "M7",
    price: 98000,
    currency: "AUD",
    usage: "3,100 hours",
    odometer: 3100,
    odometerUnit: "hrs",
    location: "Wagga Wagga",
    city: "Wagga Wagga",
    country: "AU",
    region: "NSW",
    driveSide: "RHD",
    descriptionLang: "en",
    condition: "used",
    description: "Sample listing. Kubota M7 tractor used on mixed country near Wagga Wagga, New South Wales. Shown so buyers can browse Australian farm stock. Not a real machine for sale.",
    sellerName: "Wagga Sample Tractors",
    sellerEmail: "au-kubota@example.com",
    sellerPhone: null,
    status: "active",
    featured: false,
    isSample: true,
    sampleImage: "/images/track-loader.webp",
    engineHp: 130,
    driveType: "4WD",
  },
  {
    sampleKey: "sample-ie-scania-r450-cork",
    title: "2018 Scania R450",
    category: "trucks",
    vehicleGroup: "commercial-trucks",
    bodyType: null,
    year: 2018,
    make: "Scania",
    model: "R450",
    price: 34500,
    currency: "EUR",
    usage: "640,000 km",
    odometer: 640000,
    odometerUnit: "km",
    location: "Cork",
    city: "Cork",
    country: "IE",
    region: "M",
    driveSide: "RHD",
    descriptionLang: "en",
    condition: "used",
    description: "Sample listing. Right-hand drive Scania R450 tractor unit based in Cork, Munster. Shown so buyers can browse Irish stock. Not a real truck for sale.",
    sellerName: "Cork Sample Trucks",
    sellerEmail: "ie-scania@example.com",
    sellerPhone: null,
    status: "active",
    featured: false,
    isSample: true,
    sampleImage: "/images/sleeper-white.webp",
    engineHp: null,
    driveType: null,
  },
  {
    sampleKey: "sample-ie-mf-5s-tipperary",
    title: "2021 Massey Ferguson 5S.125",
    category: "other",
    vehicleGroup: "farm",
    bodyType: "tractor",
    year: 2021,
    make: "Massey Ferguson",
    model: "5S.125",
    price: 52000,
    currency: "EUR",
    usage: "1,800 hours",
    odometer: 1800,
    odometerUnit: "hrs",
    location: "Tipperary",
    city: "Tipperary",
    country: "IE",
    region: "M",
    driveSide: "RHD",
    descriptionLang: "en",
    condition: "used",
    description: "Sample listing. Massey Ferguson 5S.125 tractor used in Tipperary, Munster. Shown so buyers can browse Irish farm stock. Not a real machine for sale.",
    sellerName: "Tipperary Sample Tractors",
    sellerEmail: "ie-massey@example.com",
    sellerPhone: null,
    status: "active",
    featured: false,
    isSample: true,
    sampleImage: "/images/excavator-yellow.webp",
    engineHp: 125,
    driveType: "4WD",
  },
];

/** Samples whose sampleKey is not already stored. Never returns a key that exists. */
export function missingPacificSamples(existingKeys: Iterable<string | null | undefined>): PacificSample[] {
  const have = new Set<string>();
  for (const key of existingKeys) {
    if (key) have.add(key);
  }
  return PACIFIC_SAMPLES.filter((sample) => !have.has(sample.sampleKey));
}
