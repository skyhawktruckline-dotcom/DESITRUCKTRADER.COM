import type { MotorcycleTypeId } from "@contracts/motorcycles";
/**
 * Motorcycle group data: motorcycle Type -> Make -> Model. Mirrors `carCategories.ts`.
 *
 * Types follow the categories used by Cycle Trader (Sportbike, Sport Touring, Cruiser, Touring, Standard,
 * Dual Sport, Dirt Bike, MX, Trike, Scooter, Moped, Electric Motorcycle) and AutoTrader (Sport/Supersport,
 * Cruiser, Touring, Adventure, Dual Sport/Off Road, Scooters/Urban, Three Wheelers), merged into one list.
 */
export const MOTORCYCLE_GROUP = "motorcycles" as const;

export const motorcycleTypes: { id: MotorcycleTypeId; label: string }[] = [
  { id: "sport", label: "Sport / Supersport" },
  { id: "sport-touring", label: "Sport Touring" },
  { id: "cruiser", label: "Cruiser" },
  { id: "touring", label: "Touring" },
  { id: "standard-naked", label: "Standard / Naked" },
  { id: "adventure-dual-sport", label: "Adventure / Dual-Sport" },
  { id: "off-road-dirt", label: "Off-Road / Dirt" },
  { id: "motocross", label: "Motocross" },
  { id: "scooter", label: "Scooter" },
  { id: "trike-three-wheel", label: "Trike / Three-Wheel" },
  { id: "moped", label: "Moped" },
  { id: "electric", label: "Electric" },
];

export type { MotorcycleTypeId };
export const motorcycleTypeLabel = (id?: string | null) => motorcycleTypes.find((type) => type.id === id)?.label;
export const isMotorcycleType = (id?: string | null): id is MotorcycleTypeId => motorcycleTypes.some((type) => type.id === id);

type MotorcycleCatalog = Record<string, Partial<Record<MotorcycleTypeId, readonly string[]>>>;

// Popular makes and models sold in Canada and the US. A model can appear under several types (for example the
// Zero SR/F is Electric and Standard / Naked). Sellers can always pick "Other / not listed" and type their own.
export const motorcycleCatalog: MotorcycleCatalog = {
  "Harley-Davidson": {
    cruiser: ["Softail Standard", "Street Bob 114", "Fat Boy 114", "Breakout", "Low Rider S", "Low Rider ST", "Sportster S", "Sportster Iron 883", "Nightster", "Nightster Special", "Heritage Classic", "Road King Special"],
    touring: ["Street Glide", "Road Glide", "Road King", "Ultra Limited", "Electra Glide", "Road Glide Limited", "CVO Road Glide"],
    "standard-naked": ["Street 750", "X440"],
    "adventure-dual-sport": ["Pan America 1250", "Pan America 1250 Special", "Pan America 1250 ST"],
    "trike-three-wheel": ["Road Glide 3", "Freewheeler", "Tri Glide Ultra", "CVO Tri Glide"],
    electric: ["LiveWire One"],
  },
  Honda: {
    sport: ["CBR300R", "CBR500R", "CBR600RR", "CBR650R", "CBR1000RR", "CBR1000RR-R Fireblade", "CB300R", "CB650R"],
    "sport-touring": ["NT1100", "Interceptor"],
    cruiser: ["Rebel 300", "Rebel 500", "Rebel 1100", "Shadow", "Shadow Aero", "Fury", "Valkyrie", "CTX700"],
    touring: ["Gold Wing", "Gold Wing Tour", "Gold Wing DCT"],
    "standard-naked": ["CB125F", "CB300F", "CB500F", "CB650R", "CB750 Hornet", "CB1000R", "CB1100", "Hawk", "CL500", "SCL500", "Grom", "Monkey"],
    "adventure-dual-sport": ["Africa Twin", "Africa Twin Adventure Sports", "CB500X", "NX500", "Transalp XL750", "CRF250L", "CRF300L", "CRF300L Rally", "CRF450L"],
    "off-road-dirt": ["CRF250F", "CRF150R", "CRF230F", "CRF300F", "CRF450X", "CRF110F", "XR650L", "XR150L"],
    motocross: ["CRF250R", "CRF450R", "CRF450R-S", "CRF250RX", "CRF450RX"],
    scooter: ["PCX 160", "ADV160", "Forza 350", "Forza 750", "SH150i", "Metropolitan", "Navi", "Elite 110"],
    "trike-three-wheel": ["Gold Wing Tour Trike", "Rebel 1100 Trike"],
    moped: ["Express", "Trail 125", "CT125", "Cub"],
    electric: ["EM1 e:"],
  },
  Yamaha: {
    sport: ["YZF-R1", "YZF-R1M", "YZF-R6", "YZF-R7", "YZF-R3", "YZF-R125", "YZR-M1"],
    "sport-touring": ["FZ1", "FJR1300", "Tracer 9 GT"],
    cruiser: ["V Star 250", "V Star 650", "V Star 950", "V Star 1100", "Bolt", "Roadliner", "Road Star", "Star Eluder", "Star Venture"],
    touring: ["FJR1300", "Star Venture", "Eluder", "Tracer 9 GT"],
    "standard-naked": ["MT-03", "MT-07", "MT-09", "MT-10", "XSR700", "XSR900", "SR400", "FJR1300"],
    "adventure-dual-sport": ["Ténéré 700", "Super Ténéré", "Ténéré 1200", "WR250R", "XT250", "TW200"],
    "off-road-dirt": ["WR250F", "WR450F", "TT-R125", "TT-R230", "TT-R110"],
    motocross: ["YZ125", "YZ250", "YZ250F", "YZ450F", "YZ125X", "YZ250FX", "YZ450FX"],
    scooter: ["Zuma 125", "SMAX", "XMAX", "TMAX", "Vino 125", "BWS 50", "Tricity 155", "NMAX 155"],
    "trike-three-wheel": ["Niken", "Niken GT", "Tricity"],
    moped: ["CW50", "Breeze"],
  },
  Kawasaki: {
    sport: ["Ninja 400", "Ninja 500", "Ninja 650", "Ninja ZX-6R", "Ninja ZX-10R", "Ninja ZX-10RR", "Ninja ZX-14R", "Ninja H2", "Ninja H2R"],
    "sport-touring": ["Ninja 1000SX", "Z650", "Concours 14", "Versys 650 LT"],
    cruiser: ["Vulcan S", "Vulcan 900", "Vulcan 1500", "Vulcan 1700", "Vulcan 2000", "Eliminator"],
    touring: ["Voyager 1700", "Concours 14", "Versys 1000 LT"],
    "standard-naked": ["Z400", "Z500", "Z650", "Z900", "Z1000", "Z H2", "Z125 Pro", "KLX230SM", "ER-6n"],
    "adventure-dual-sport": ["Versys 300", "Versys 650", "Versys 1000", "KLR650", "KLX230", "KLX300", "KLX230S"],
    "off-road-dirt": ["KLX110", "KLX140", "KLX300R", "KX450X", "KX250X", "KLX450R"],
    motocross: ["KX65", "KX85", "KX112", "KX250", "KX450", "KX450F"],
    scooter: ["J125", "J300"],
    electric: ["Z e-1", "Ninja e-1", "Elektrode"],
  },
  Suzuki: {
    sport: ["GSX-R125", "GSX-R600", "GSX-R750", "GSX-R1000", "GSX-S1000GT", "Hayabusa", "SV650S"],
    "sport-touring": ["GSX-S1000GT", "GSX-S1000GT+", "V-Strom 650XT"],
    cruiser: ["Boulevard S40", "Boulevard C50", "Boulevard M50", "Boulevard C90", "Boulevard M109R", "Intruder"],
    touring: ["V-Strom 1050 DE"],
    "standard-naked": ["SV650", "SV650X", "GSX-S750", "GSX-S1000", "TU250X", "Katana", "Bandit 1250", "VanVan 200"],
    "adventure-dual-sport": ["V-Strom 250", "V-Strom 650", "V-Strom 800", "V-Strom 1050", "DR-Z400S", "DR-Z400SM", "DR650S", "DR200S"],
    "off-road-dirt": ["DR-Z125", "DR-Z400E", "DR-Z400", "DR-Z50"],
    motocross: ["RM85", "RM-Z250", "RM-Z450"],
    scooter: ["Burgman 200", "Burgman 400", "Burgman 650"],
  },
  BMW: {
    sport: ["S 1000 RR", "S 1000 R", "M 1000 RR", "R 12", "S 1000 XR"],
    "sport-touring": ["R 1250 RS", "R 1300 RS", "S 1000 XR", "F 900 XR"],
    cruiser: ["R 18", "R 18 B", "R 18 Classic", "R 18 Transcontinental", "R nineT"],
    touring: ["K 1600 GT", "K 1600 GTL", "K 1600 B", "R 1300 RT", "R 1250 RT", "R 1200 RT"],
    "standard-naked": ["R nineT", "R nineT Scrambler", "R nineT Urban G/S", "F 900 R", "R 12 nineT", "G 310 R"],
    "adventure-dual-sport": ["R 1300 GS", "R 1250 GS", "R 1250 GS Adventure", "F 900 GS", "F 850 GS", "F 800 GS", "F 750 GS", "G 310 GS"],
    "off-road-dirt": ["G 450 X"],
    scooter: ["C 400 GT", "C 400 X", "C 650 GT", "CE 04"],
    electric: ["CE 04", "CE 02"],
  },
  Ducati: {
    sport: ["Panigale V2", "Panigale V4", "Panigale V4 S", "Panigale V4 R", "Supersport", "Supersport 950", "848", "1199 Panigale"],
    "sport-touring": ["Multistrada V2", "Multistrada V4", "Multistrada V4 S"],
    cruiser: ["Diavel V4", "Diavel 1260", "XDiavel"],
    touring: ["Multistrada V4 Grand Tour", "Multistrada 1260"],
    "standard-naked": ["Monster", "Monster Plus", "Streetfighter V2", "Streetfighter V4", "Scrambler Icon", "Scrambler Full Throttle", "Scrambler Desert Sled", "Scrambler 1100"],
    "adventure-dual-sport": ["Multistrada V4 Rally", "Multistrada 950", "DesertX", "Scrambler Desert Sled"],
    "off-road-dirt": ["DesertX Rally"],
  },
  Triumph: {
    sport: ["Daytona 660", "Daytona 675", "Speed Triple 1200 RR", "Speed Triple 1200 RS"],
    "sport-touring": ["Tiger Sport 660", "Tiger Sport 800", "Sprint GT"],
    cruiser: ["Bonneville Speedmaster", "Rocket 3 R", "Rocket 3 GT", "Thunderbird"],
    touring: ["Tiger 1200 GT", "Tiger 900 GT", "Rocket 3 GT"],
    "standard-naked": ["Bonneville T100", "Bonneville T120", "Bonneville Bobber", "Street Triple 765", "Speed Twin 900", "Speed Twin 1200", "Street Twin", "Scrambler 900", "Scrambler 1200", "Speed 400", "Trident 660", "Thruxton"],
    "adventure-dual-sport": ["Tiger 850 Sport", "Tiger 900", "Tiger 900 Rally", "Tiger 1200", "Tiger 1200 Rally"],
    "off-road-dirt": ["Tiger 900 Rally Pro"],
  },
  KTM: {
    sport: ["RC 125", "RC 200", "RC 390", "RC 8C", "990 RC R"],
    "sport-touring": ["1290 Super Duke GT"],
    "standard-naked": ["125 Duke", "200 Duke", "250 Duke", "390 Duke", "790 Duke", "890 Duke", "1390 Super Duke R", "1290 Super Duke R", "Brabus 1300 R"],
    "adventure-dual-sport": ["390 Adventure", "790 Adventure", "890 Adventure", "1290 Super Adventure", "1390 Super Adventure", "690 Enduro R", "500 EXC-F", "350 EXC-F", "250 EXC-F", "300 EXC"],
    "off-road-dirt": ["125 XC-W", "250 XC-W", "300 XC-W", "150 XC-W", "200 XC", "350 XC-F", "450 EXC-F", "690 SMC R"],
    motocross: ["50 SX", "65 SX", "85 SX", "125 SX", "250 SX", "250 SX-F", "350 SX-F", "450 SX-F"],
    electric: ["Freeride E"],
  },
  Indian: {
    cruiser: ["Scout", "Scout Bobber", "Scout Rogue", "Scout Sixty", "Chief", "Chief Bobber", "Chief Dark Horse", "Sport Chief", "FTR", "FTR Rally", "Super Chief"],
    touring: ["Chieftain", "Chieftain Limited", "Chieftain Dark Horse", "Roadmaster", "Roadmaster Limited", "Springfield", "Challenger", "Pursuit"],
    "standard-naked": ["FTR 1200", "FTR Sport"],
    "adventure-dual-sport": ["FTR Rally"],
    "trike-three-wheel": ["Roadmaster Trike"],
  },
  "Can-Am": {
    "trike-three-wheel": ["Spyder F3", "Spyder F3-S", "Spyder F3 Limited", "Spyder RT", "Spyder RT Limited", "Spyder RS", "Spyder ST", "Ryker", "Ryker Sport", "Ryker Rally", "Origin (electric)", "Pulse (electric)"],
    electric: ["Origin", "Pulse"],
  },
  "Royal Enfield": {
    cruiser: ["Super Meteor 650", "Meteor 350", "Classic 350"],
    touring: ["Himalayan 450", "Super Meteor 650"],
    "standard-naked": ["Classic 350", "Hunter 350", "Bullet 350", "Interceptor 650", "Continental GT 650", "Scram 411", "Shotgun 650", "Bear 650", "Classic 500", "Thunderbird"],
    "adventure-dual-sport": ["Himalayan", "Himalayan 450", "Scram 411"],
  },
  Aprilia: {
    sport: ["RSV4", "RSV4 Factory", "RS 660", "RS 457", "Tuono 660", "Tuono V4", "RS 125"],
    "sport-touring": ["Tuono 1100", "Tuono V4 Factory"],
    "standard-naked": ["Tuono 660", "Tuono V4", "Shiver 900", "Dorsoduro 900"],
    "adventure-dual-sport": ["Tuareg 660", "Tuareg Rally"],
    scooter: ["SR 50", "SR GT 200", "SXR 160"],
  },
  Husqvarna: {
    "standard-naked": ["Svartpilen 125", "Svartpilen 250", "Svartpilen 401", "Svartpilen 801", "Vitpilen 401", "Vitpilen 701"],
    "adventure-dual-sport": ["Norden 901", "701 Enduro", "701 Supermoto", "FE 350", "FE 501", "TE 300"],
    "off-road-dirt": ["TE 150", "TE 250", "TE 300", "FE 250", "FE 350", "FE 501", "TE 300 Pro"],
    motocross: ["TC 50", "TC 65", "TC 85", "TC 125", "TC 250", "FC 250", "FC 350", "FC 450"],
    electric: ["EE 5"],
  },
  "Moto Guzzi": {
    cruiser: ["California 1400", "Eldorado"],
    touring: ["California Touring", "MGX-21", "Stelvio"],
    "standard-naked": ["V7 Stone", "V7 Special", "V7 Sport", "V85 TT", "V9 Bobber", "V9 Roamer", "V100 Mandello"],
    "sport-touring": ["V100 Mandello S"],
    "adventure-dual-sport": ["V85 TT", "V85 TT Travel", "Stelvio"],
    "sport": ["Griso"],
  },
  "MV Agusta": {
    sport: ["F3", "F3 RR", "Superveloce", "Superveloce S", "Brutale 1000 RR", "F4"],
    "sport-touring": ["Turismo Veloce", "Turismo Veloce Lusso"],
    "standard-naked": ["Brutale 800", "Brutale 1000", "Dragster 800", "Brutale 675"],
    "adventure-dual-sport": ["LXP Orioli", "Enduro Veloce"],
  },
  Zero: {
    electric: ["S", "SR", "SR/F", "SR/S", "DS", "DSR", "DSR/X", "FX", "FXE", "FXS"],
    "standard-naked": ["SR/F", "S", "SR"],
    "adventure-dual-sport": ["DSR/X", "DSR", "DS"],
    "off-road-dirt": ["FX", "FXE"],
  },
  Vespa: {
    scooter: ["Primavera 50", "Primavera 150", "Sprint 50", "Sprint 150", "GTS 300", "GTS 300 Super", "946", "GTV 300", "Sei Giorni"],
    moped: ["Primavera 50", "Sprint 50"],
    electric: ["Elettrica"],
  },
  Piaggio: {
    scooter: ["Liberty 50", "Liberty 150", "Medley 150", "Beverly 300", "Beverly 400", "MP3 300", "MP3 500"],
    "trike-three-wheel": ["MP3 300", "MP3 400", "MP3 500", "MP3 Sport"],
    moped: ["Liberty 50", "Fly 50"],
  },
  CFMOTO: {
    sport: ["300SR", "450SR", "675SR"],
    "sport-touring": ["650GT", "700MT"],
    cruiser: ["700CL-X", "450CL-C", "250CL-X"],
    "standard-naked": ["300NK", "450NK", "650NK", "700CL-X Sport", "700CL-X Heritage"],
    "adventure-dual-sport": ["800MT", "800MT Explore", "450MT", "700MT"],
  },
};

const byName = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true });

/** Makes that have at least one model for the given motorcycle type (all makes when no type is chosen). */
export function getMotorcycleMakes(type?: string): string[] {
  return Object.keys(motorcycleCatalog)
    .filter((make) => !type || (motorcycleCatalog[make][type as MotorcycleTypeId]?.length ?? 0) > 0)
    .sort(byName);
}

/** Models for a make, filtered by motorcycle type (all of the make's models when no type is chosen). */
export function getMotorcycleModels(type: string | undefined, make: string): string[] {
  const entry = motorcycleCatalog[make];
  if (!entry) return [];
  const lists = type ? [entry[type as MotorcycleTypeId] ?? []] : Object.values(entry);
  return [...new Set(lists.flatMap((list) => [...(list ?? [])]))].sort(byName);
}
