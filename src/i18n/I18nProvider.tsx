import { useCallback, useEffect, type ReactNode } from "react";
import { languagesFor, resolveUiLanguage, RTL_LANGS } from "@contracts/languages";
import { useBrowseRegion, useCountry } from "@/hooks/useCountry";
import { I18nContext, type I18nValue } from "./i18n-context";
import { messagePacks } from "./messagePacks";
import { setLanguage, usePreferredLanguage } from "./languageStore";
import { translate } from "./translate";

export function I18nProvider({ children }: { children: ReactNode }) {
  const [country] = useCountry();
  const [region] = useBrowseRegion();
  const stored = usePreferredLanguage();
  const regionForLang = country === "IN" ? region : null;
  const available = languagesFor(country, regionForLang);
  // Saved dtt_lang wins. Selecting India does not replace it with Punjabi.
  const lang = resolveUiLanguage(stored, country, regionForLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = RTL_LANGS.has(lang) ? "rtl" : "ltr";
  }, [lang]);

  const t = useCallback<I18nValue["t"]>((key, vars) => {
    return translate(lang === "en" ? undefined : messagePacks[lang], key, vars);
  }, [lang]);

  const value: I18nValue = { lang, preferred: stored, available, setLang: setLanguage, t };
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
