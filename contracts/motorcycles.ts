// Motorcycle type ids shared by the server (validation) and the client catalog (src/motorcycleCategories.ts).
// Stored in listings.bodyType (varchar(30)) with vehicleGroup = "motorcycles".
export const MOTORCYCLE_TYPE_IDS = [
  "sport",
  "sport-touring",
  "cruiser",
  "touring",
  "standard-naked",
  "adventure-dual-sport",
  "off-road-dirt",
  "motocross",
  "scooter",
  "trike-three-wheel",
  "moped",
  "electric",
] as const;
export type MotorcycleTypeId = (typeof MOTORCYCLE_TYPE_IDS)[number];
