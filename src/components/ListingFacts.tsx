import { formatOdometer, listingOdometer, normalizeDrive } from "@contracts/distance";
import { formatListingPlace } from "@contracts/markets";
import type { ListingView } from "@contracts/marketplace";
import { useDistanceUnit } from "@/hooks/usePrefs";
import { useI18n } from "@/i18n/i18n-context";

export function ListingMileage({ listing }: { listing: Pick<ListingView, "odometer" | "odometerUnit" | "usage"> }) {
  const [unit] = useDistanceUnit();
  return <span>{formatOdometer(listingOdometer(listing), unit, listing.usage)}</span>;
}

export function ListingDrive({ listing }: { listing: Pick<ListingView, "driveSide"> }) {
  const { t } = useI18n();
  const drive = normalizeDrive(listing.driveSide);
  return <span className={`drive-badge drive-${drive.toLowerCase()}`}>{drive === "RHD" ? t("listing.rhd") : t("listing.lhd")}</span>;
}

export function ListingPlace({ listing }: { listing: Pick<ListingView, "city" | "location" | "country" | "region"> }) {
  return <span>{formatListingPlace(listing)}</span>;
}

export function OriginalLanguageNote({ listing }: { listing: Pick<ListingView, "descriptionLang"> }) {
  const { lang, t } = useI18n();
  const source = listing.descriptionLang || "en";
  if (source === lang) return null;
  return <p className="original-language">{t("listing.original")}</p>;
}
