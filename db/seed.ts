import { isNotNull } from "drizzle-orm";
import { getDb } from "../api/queries/connection";
import { missingPacificSamples } from "../contracts/pacificSamples";
import { businessProfiles, listings } from "./schema";

// Sample listings (including four motorcycles: two Canadian, two US). Most are Canadian (prices in CAD); three are US listings (prices in USD) so country filtering can be demoed.
const samples = [
  { title: "2021 Peterbilt 389 Sleeper", category: "trucks", year: 2021, make: "Peterbilt", model: "389 Sleeper", price: 109500, usage: "318,000 km", location: "Edmonton, AB", country: "CA", region: "AB", condition: "used", description: "Well-kept highway tractor with a full sleeper, chrome accents and a documented service history. Ready for long-haul work. Sample launch listing.", sellerName: "Northline Truck Sales", sellerEmail: "sales@example.com", sellerPhone: "780-555-0142", status: "active", featured: true, sampleImage: "/images/hero-semi.webp" },
  { title: "2020 Freightliner Cascadia 126", category: "trucks", year: 2020, make: "Freightliner", model: "Cascadia 126", price: 74900, usage: "412,000 km", location: "Calgary, AB", country: "CA", region: "AB", condition: "used", description: "Fleet-maintained sleeper tractor with an aerodynamic cab, comfortable interior and recent safety inspection. Sample launch listing.", sellerName: "Prairie Fleet Exchange", sellerEmail: "hello@example.com", sellerPhone: "403-555-0188", status: "active", featured: true, sampleImage: "/images/sleeper-white.webp" },
  { title: "2021 Ford F-150 XLT SuperCrew", category: "trucks", year: 2021, make: "Ford", model: "F-150 XLT SuperCrew", price: 38900, usage: "68,200 km", location: "Houston, TX", country: "US", region: "TX", condition: "used", description: "Four-door 4x4 pickup with a clean cabin, tow package and plenty of room for work or family duty. Sample launch listing.", sellerName: "Maple Auto Outlet", sellerEmail: "trucks@example.com", sellerPhone: "905-555-0161", status: "active", featured: false, sampleImage: "/images/pickup-silver.webp" },
  { title: "2022 Ford Transit 250 High Roof", category: "vans-buses", year: 2022, make: "Ford", model: "Transit 250 High Roof", price: 42500, usage: "54,100 km", location: "Mississauga, ON", country: "CA", region: "ON", condition: "used", description: "High-roof cargo van with a practical cargo area, rear camera and upfit potential for trades or delivery. Sample launch listing.", sellerName: "WorkReady Vehicles", sellerEmail: "vans@example.com", sellerPhone: "647-555-0119", status: "active", featured: false, sampleImage: "/images/cargo-van.webp" },
  { title: "2019 Caterpillar 320 Excavator", category: "machinery", year: 2019, make: "Caterpillar", model: "320 Hydraulic Excavator", price: 129000, usage: "4,850 hrs", location: "Phoenix, AZ", country: "US", region: "AZ", condition: "used", description: "Tracked excavator with standard bucket, enclosed cab and work-ready hydraulics. Inspection appointments welcome. Sample launch listing.", sellerName: "Westcoast Equipment", sellerEmail: "equipment@example.com", sellerPhone: "604-555-0177", status: "active", featured: true, sampleImage: "/images/excavator-yellow.webp" },
  { title: "2021 Kubota SVL75-2 Track Loader", category: "machinery", year: 2021, make: "Kubota", model: "SVL75-2", price: 68900, usage: "1,920 hrs", location: "Winnipeg, MB", country: "CA", region: "MB", condition: "used", description: "Compact track loader with enclosed cab and general-purpose bucket. A versatile machine for landscaping and construction. Sample launch listing.", sellerName: "Central Machinery Co.", sellerEmail: "machines@example.com", sellerPhone: "204-555-0194", status: "active", featured: false, sampleImage: "/images/track-loader.webp" },
  { title: "2018 International MV 26-Foot Box", category: "commercial", year: 2018, make: "International", model: "MV 26-Foot Box Truck", price: 57900, usage: "166,400 km", location: "Montréal, QC", country: "CA", region: "QC", condition: "used", description: "Straight truck with a 26-foot dry box, roll-up rear door and a clean cargo area for regional delivery. Sample launch listing.", sellerName: "Metro Commercial Trucks", sellerEmail: "commercial@example.com", sellerPhone: "514-555-0150", status: "active", featured: false, sampleImage: "/images/box-truck.webp" },
  { title: "2020 Toyota RAV4 XLE AWD", category: "cars-suvs", vehicleGroup: "cars-light", bodyType: "suv", year: 2020, make: "Toyota", model: "RAV4 XLE AWD", price: 28900, usage: "74,300 km", location: "Buffalo, NY", country: "US", region: "NY", condition: "used", description: "All-wheel-drive SUV with heated seats, adaptive cruise and a practical rear cargo area. Sample launch listing.", sellerName: "Lakeshore Auto", sellerEmail: "autos@example.com", sellerPhone: "289-555-0136", status: "active", featured: false, sampleImage: "/images/suv-blue.webp" },
  // Motorcycles (vehicleGroup "motorcycles", category "other", bodyType = motorcycle type). No bike photo exists in public/images yet, so these show the "Photo coming soon" placeholder.
  { title: "2021 Harley-Davidson Street Glide", category: "other", vehicleGroup: "motorcycles", bodyType: "touring", year: 2021, make: "Harley-Davidson", model: "Street Glide", price: 26900, usage: "18,400 km", location: "Brampton, ON", country: "CA", region: "ON", condition: "used", description: "Touring motorcycle with batwing fairing, hard saddlebags and a comfortable two-up seat. Sample launch listing.", sellerName: "Demo Seller", sellerEmail: "demo@example.com", sellerPhone: null, status: "active", featured: true },
  { title: "2022 Yamaha MT-07", category: "other", vehicleGroup: "motorcycles", bodyType: "standard-naked", year: 2022, make: "Yamaha", model: "MT-07", price: 8900, usage: "6,200 km", location: "Calgary, AB", country: "CA", region: "AB", condition: "used", description: "Lightweight naked bike, ideal for commuting and weekend rides. Sample launch listing.", sellerName: "Demo Seller", sellerEmail: "demo@example.com", sellerPhone: null, status: "active", featured: false },
  { title: "2020 Kawasaki Ninja 650", category: "other", vehicleGroup: "motorcycles", bodyType: "sport", year: 2020, make: "Kawasaki", model: "Ninja 650", price: 7400, usage: "9,800 km", location: "Dallas, TX", country: "US", region: "TX", condition: "used", description: "Sport bike with ABS, comfortable upright-leaning position and low mileage. Sample launch listing.", sellerName: "Demo Seller", sellerEmail: "demo@example.com", sellerPhone: null, status: "active", featured: false },
  { title: "2019 BMW R 1250 GS Adventure", category: "other", vehicleGroup: "motorcycles", bodyType: "adventure-dual-sport", year: 2019, make: "BMW", model: "R 1250 GS Adventure", price: 18500, usage: "21,000 km", location: "Seattle, WA", country: "US", region: "WA", condition: "used", description: "Adventure motorcycle with panniers, crash bars and heated grips. Sample launch listing.", sellerName: "Demo Seller", sellerEmail: "demo@example.com", sellerPhone: null, status: "active", featured: false },
] as const;

// Clearly marked sample storefronts for the Parts & Services directory (shown with a "Sample" label, no owner).
const sampleStorefronts = [
  { slug: "sample-surrey-truck-tires", name: "Surrey Truck Tires (sample)", businessType: "tire-shop", tagline: "Commercial and passenger tires, mobile service", description: "Sample storefront. New and retread commercial tires, alignments and 24/7 mobile roadside tire service for fleets and owner-operators.", services: "Steer, drive and trailer tires\nAlignments and balancing\n24/7 mobile tire service", phone: "604-555-0142", email: "tires@example.com", website: null, address: "Surrey, BC", city: "Surrey", country: "CA", region: "BC", sample: true },
  { slug: "sample-brampton-heavy-parts", name: "Brampton Heavy Parts (sample)", businessType: "parts-store", tagline: "Truck and trailer parts, same-day pickup", description: "Sample storefront. OEM and aftermarket parts for Freightliner, Peterbilt, Kenworth, Volvo and International trucks, plus trailer parts.", services: "Brakes and air systems\nLighting and electrical\nFilters and fluids", phone: "905-555-0177", email: "parts@example.com", website: null, address: "Brampton, ON", city: "Brampton", country: "CA", region: "ON", sample: true },
  { slug: "sample-fresno-diesel-repair", name: "Fresno Diesel Repair (sample)", businessType: "repair-shop", tagline: "Diesel engine, DPF and reefer repair", description: "Sample storefront. Full-service diesel repair for class 8 trucks, DPF cleaning, DOT inspections and reefer unit service.", services: "Engine diagnostics\nDPF cleaning\nDOT inspections", phone: "559-555-0190", email: "service@example.com", website: null, address: "Fresno, CA", city: "Fresno", country: "US", region: "CA", sample: true },
] as const;

// Sample farm listings. Inserted only when the listings table is empty and SEED_SAMPLE_LISTINGS is on.
const farmSamples = [
  { title: "2019 Mahindra 575 DI", category: "other" as const, vehicleGroup: "farm" as const, bodyType: "tractor", year: 2019, make: "Mahindra", model: "575 DI", price: 650000, currency: "INR", usage: "3,200 hours", odometer: 3200, odometerUnit: "hrs", engineHp: 45, driveType: "4WD", location: "Ludhiana", city: "Ludhiana", country: "IN", region: "PB", driveSide: "RHD", descriptionLang: "pa", condition: "used" as const, description: "45 HP four-wheel-drive tractor used on wheat and rice land around Ludhiana. Sample farm listing for Punjab.", sellerName: "Ludhiana Tractor Yard", sellerEmail: "farm@example.com", sellerPhone: null, status: "active" as const, featured: false, sampleImage: "/images/track-loader.webp" },
  { title: "2017 Preet 987 Combine", category: "other" as const, vehicleGroup: "farm" as const, bodyType: "combine", year: 2017, make: "Preet", model: "987", price: 1450000, currency: "INR", usage: "1,850 hours", odometer: 1850, odometerUnit: "hrs", engineHp: 101, driveType: "2WD", location: "Bathinda", city: "Bathinda", country: "IN", region: "PB", driveSide: "RHD", descriptionLang: "pa", condition: "used" as const, description: "Self-propelled combine harvester with 101 HP, used for wheat in southern Punjab. Sample farm listing.", sellerName: "Malwa Harvest Sales", sellerEmail: "harvest@example.com", sellerPhone: null, status: "active" as const, featured: false, sampleImage: "/images/excavator-yellow.webp" },
  { title: "2021 Tractor trailer trolley", category: "other" as const, vehicleGroup: "farm" as const, bodyType: "trailer", year: 2021, make: "Mahindra", model: "Trolley", price: 185000, currency: "INR", usage: "900 hours", odometer: 900, odometerUnit: "hrs", location: "Moga", city: "Moga", country: "IN", region: "PB", driveSide: "RHD", descriptionLang: "en", condition: "used" as const, description: "Hydraulic farm trolley for a tractor, used to haul grain and fodder. Sample farm listing from Punjab.", sellerName: "Moga Implements", sellerEmail: "trolley@example.com", sellerPhone: null, status: "active" as const, featured: false },
];

const internationalSamples = [
  { title: "2018 Volvo FH 460", category: "trucks" as const, year: 2018, make: "Volvo", model: "FH 460", price: 28500, currency: "GBP", usage: "612,000 km", odometer: 612000, odometerUnit: "km", location: "Birmingham", city: "Birmingham", country: "GB", region: "ENG", driveSide: "RHD", descriptionLang: "en", condition: "used" as const, description: "Right-hand drive tractor unit with a sleeper cab and a documented service history. Sample launch listing for the United Kingdom.", sellerName: "Midlands Truck Sales", sellerEmail: "uk@example.com", sellerPhone: null, status: "active" as const, featured: false, sampleImage: "/images/sleeper-white.webp" },
  { title: "2020 BharatBenz 1923 Tipper", category: "trucks" as const, year: 2020, make: "BharatBenz", model: "1923", price: 2450000, currency: "INR", usage: "186,000 km", odometer: 186000, odometerUnit: "km", location: "Ludhiana", city: "Ludhiana", country: "IN", region: "PB", driveSide: "RHD", descriptionLang: "pa", condition: "used" as const, description: "Right-hand drive tipper used on regional work around Punjab. Sample launch listing. Shown in the original language.", sellerName: "Punjab Truck Yard", sellerEmail: "in@example.com", sellerPhone: null, status: "active" as const, featured: false, sampleImage: "/images/box-truck.webp" },
  { title: "2019 Mercedes-Benz Actros 1845", category: "trucks" as const, year: 2019, make: "Mercedes-Benz", model: "Actros 1845", price: 39000, currency: "EUR", usage: "540,000 km", odometer: 540000, odometerUnit: "km", location: "Hamburg", city: "Hamburg", country: "DE", region: "HH", driveSide: "LHD", descriptionLang: "de", condition: "used" as const, description: "Left-hand drive highway tractor with a sleeper cab. Sample launch listing for Germany. The description is in the original language.", sellerName: "Hafen Truck GmbH", sellerEmail: "de@example.com", sellerPhone: null, status: "active" as const, featured: false, sampleImage: "/images/hero-semi.webp" },
  { title: "2021 Toyota Hilux Double Cab", category: "trucks" as const, year: 2021, make: "Toyota", model: "Hilux", price: 78000, currency: "AED", usage: "92,000 km", odometer: 92000, odometerUnit: "km", location: "Dubai", city: "Dubai", country: "AE", region: "DU", driveSide: "LHD", descriptionLang: "en", condition: "used" as const, description: "Left-hand drive double cab used in Dubai. Sample launch listing for the United Arab Emirates.", sellerName: "Dubai Light Trucks", sellerEmail: "ae@example.com", sellerPhone: null, status: "active" as const, featured: false, sampleImage: "/images/pickup-silver.webp" },
];

export async function seedMarketplace() {
  const db = getDb();
  const existing = await db.select().from(listings).limit(1);
  if (!existing.length) {
    const rows = [...samples, ...internationalSamples, ...farmSamples].map((sample) => ({
      ...sample,
      currency: "currency" in sample && sample.currency ? sample.currency : sample.country === "US" ? "USD" : "CAD",
      city: "city" in sample && sample.city ? sample.city : sample.location.split(",")[0].trim(),
      driveSide: "driveSide" in sample && sample.driveSide ? sample.driveSide : "LHD",
      odometerUnit: "odometerUnit" in sample && sample.odometerUnit ? sample.odometerUnit : /hr/i.test(sample.usage) ? "hrs" : "km",
      descriptionLang: "descriptionLang" in sample && sample.descriptionLang ? sample.descriptionLang : "en",
    }));
    await db.insert(listings).values(rows);
    console.log("Added the clearly marked sample listings.");
  }
  const existingBusiness = await db.select().from(businessProfiles).limit(1);
  if (!existingBusiness.length) {
    await db.insert(businessProfiles).values(sampleStorefronts.map((sample) => ({ ...sample })));
    console.log("Added sample Parts & Services storefronts.");
  }
  await ensurePacificSamples();
}

/**
 * Insert the New Zealand, Australia and Ireland sample listings when their
 * sampleKey is absent. Safe to run on every startup. Does not update or delete
 * any existing row. expiresAt stays null, the same as the other samples, so the
 * public list keeps them (a null expiry does not lapse).
 */
export async function ensurePacificSamples() {
  const db = getDb();
  const existing = await db.select({ sampleKey: listings.sampleKey }).from(listings).where(isNotNull(listings.sampleKey));
  const missing = missingPacificSamples(existing.map((row) => row.sampleKey));
  if (!missing.length) return;
  await db.insert(listings).values(missing.map((sample) => ({ ...sample, expiresAt: null })));
  console.log(`Added ${missing.length} sample listing${missing.length === 1 ? "" : "s"} for New Zealand, Australia and Ireland.`);
}
