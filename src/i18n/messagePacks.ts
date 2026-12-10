import type { LangCode } from "@contracts/languages";
import type { MessagePack } from "./translate";
import { ar } from "./packs/ar";
import { as } from "./packs/as";
import { bn } from "./packs/bn";
import { de } from "./packs/de";
import { es } from "./packs/es";
import { fr } from "./packs/fr";
import { gu } from "./packs/gu";
import { hi } from "./packs/hi";
import { kn } from "./packs/kn";
import { kok } from "./packs/kok";
import { ml } from "./packs/ml";
import { mr } from "./packs/mr";
import { ne } from "./packs/ne";
import { odia } from "./packs/or";
import { pa } from "./packs/pa";
import { ta } from "./packs/ta";
import { te } from "./packs/te";
import { ur } from "./packs/ur";

export const messagePacks: Record<Exclude<LangCode, "en">, MessagePack> = {
  fr, de, es, ar, hi, pa, gu, mr, ta, kn, ml, bn, te, or: odia, as, ur, kok, ne,
};
