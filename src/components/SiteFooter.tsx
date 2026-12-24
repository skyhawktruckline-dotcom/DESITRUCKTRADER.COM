import { Link, useLocation } from "react-router";
import { Truck } from "lucide-react";
import { openCookieSettings } from "@/lib/consent";
import { useI18n } from "@/i18n/i18n-context";
import type { MessageKey } from "@/i18n/en";

/** Shared site footer. Listing prices are the seller's currency; conversions are approximate. */
export function SiteFooter() {
  const { pathname } = useLocation();
  const { t } = useI18n();
  const home = (hash: string, key: MessageKey) => (pathname === "/" ? <a href={`#${hash}`}>{t(key)}</a> : <Link to={`/#${hash}`}>{t(key)}</Link>);
  return (
    <footer className="site-footer">
      <div className="footer-brand"><Truck aria-hidden="true" /><strong>DESI TRUCK TRADER</strong><p>{t("footer.tagline")}</p></div>
      <div className="footer-links"><strong>{t("footer.marketplace")}</strong>{home("inventory", "footer.browse")}<Link to="/post">{t("footer.post")}</Link><Link to="/parts">{t("footer.parts")}</Link><Link to="/advertise">{t("footer.advertise")}</Link>{home("pricing", "footer.pricing")}</div>
      <div className="footer-links"><strong>{t("footer.information")}</strong>{home("how-it-works", "footer.how")}{home("safety", "footer.safety")}<Link to="/dashboard">{t("footer.dashboard")}</Link><Link to="/privacy">{t("footer.privacy")}</Link><Link to="/terms">{t("footer.terms")}</Link><Link to="/delete-account">{t("footer.deleteAccount")}</Link><Link to="/delete-data">{t("footer.deleteData")}</Link><button type="button" className="footer-text-button" onClick={openCookieSettings}>{t("cookie.link")}</button><a href="https://desiloads.com" target="_blank" rel="noopener noreferrer">{t("footer.loads")}</a><a href="https://autotrace.ca" target="_blank" rel="noopener noreferrer">{t("footer.vin")}</a></div>
      <div className="footer-bottom"><span>© 2026 DESITRUCKTRADER.COM</span><span>{t("footer.priceNote")}</span></div>
    </footer>
  );
}
