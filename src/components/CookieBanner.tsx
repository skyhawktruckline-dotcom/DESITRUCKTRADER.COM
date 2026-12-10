import { useEffect, useState } from "react";
import { consentRecord, customConsent } from "@contracts/consent";
import { bootAnalytics } from "@/lib/analytics";
import { onOpenCookieSettings, readConsent, useConsent, writeConsent } from "@/lib/consent";
import { useI18n } from "@/i18n/i18n-context";

/** Shown to every visitor until they accept, reject, or save custom cookie choices. */
export function CookieBanner() {
  const { t } = useI18n();
  const consent = useConsent();
  const [mode, setMode] = useState<"prompt" | "settings" | "closed">("prompt");
  const [analytics, setAnalytics] = useState(false);
  const [functional, setFunctional] = useState(false);

  useEffect(() => {
    if (consent?.analytics) bootAnalytics();
  }, [consent]);

  useEffect(() => onOpenCookieSettings(() => {
    const current = readConsent();
    setAnalytics(current?.analytics === true);
    setFunctional(current?.functional === true);
    setMode("settings");
  }), []);

  const visible = mode === "settings" || (mode === "prompt" && !consent);
  if (!visible) return null;

  const accept = () => {
    writeConsent(consentRecord("accepted"));
    bootAnalytics();
    setMode("closed");
  };
  const reject = () => {
    writeConsent(consentRecord("rejected"));
    setMode("closed");
  };
  const save = () => {
    writeConsent(customConsent(analytics, functional));
    if (analytics) bootAnalytics();
    setMode("closed");
  };

  return (
    <div className="cookie-banner" role="dialog" aria-modal="false" aria-labelledby="cookie-title">
      <div className="cookie-banner-copy">
        <strong id="cookie-title">{t("cookie.title")}</strong>
        <p>{t("cookie.body")}</p>
      </div>
      {mode === "settings" && (
        <fieldset className="cookie-settings">
          <legend>{t("cookie.settings")}</legend>
          <label><input type="checkbox" checked disabled /> <span><strong>{t("cookie.essential")}</strong> {t("cookie.essentialHelp")}</span></label>
          <label><input type="checkbox" checked={functional} onChange={(event) => setFunctional(event.target.checked)} /> <span><strong>{t("cookie.functional")}</strong> {t("cookie.functionalHelp")}</span></label>
          <label><input type="checkbox" checked={analytics} onChange={(event) => setAnalytics(event.target.checked)} /> <span><strong>{t("cookie.analytics")}</strong> {t("cookie.analyticsHelp")}</span></label>
        </fieldset>
      )}
      <div className="cookie-actions">
        <button type="button" className="primary-button" onClick={accept}>{t("cookie.accept")}</button>
        <button type="button" onClick={reject}>{t("cookie.reject")}</button>
        {mode === "settings"
          ? <button type="button" onClick={save}>{t("cookie.save")}</button>
          : <button type="button" onClick={() => { setAnalytics(false); setFunctional(false); setMode("settings"); }}>{t("cookie.settings")}</button>}
        {consent && <button type="button" onClick={() => setMode("closed")}>{t("cookie.close")}</button>}
      </div>
    </div>
  );
}
