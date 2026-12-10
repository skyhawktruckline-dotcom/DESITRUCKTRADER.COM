import { buyerCheckCountry } from "@contracts/markets";
import { useI18n } from "@/i18n/i18n-context";

/** Informational check for New Zealand, Australia or Ireland. No lookup is performed. */
export function BuyerNote({ country }: { country: string | null | undefined }) {
  const { t } = useI18n();
  const code = buyerCheckCountry(country);
  if (!code) return null;
  const body = code === "NZ" ? t("buyer.nz") : code === "AU" ? t("buyer.au") : t("buyer.ie");
  return (
    <p className="buyer-note">
      <strong>{t("buyer.before")}</strong> {body}
    </p>
  );
}
