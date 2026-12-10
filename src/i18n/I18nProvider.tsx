import { useCallback, useEffect, type ReactNode } from "react";
import { languagesFor, RTL_LANGS, type LangCode } from "@contracts/languages";
import { useBrowseRegion, useCountry } from "@/hooks/useCountry";
import { I18nContext, type I18nValue } from "./i18n-context";
import { messagePacks } from "./messagePacks";
import { setLanguage, usePreferredLanguage } from "./languageStore";
import { translate } from "./translate";

export function I18nProvider({ children }: { children: ReactNode }) {
  const [country] = useCountry();
  const [region] = useBrowseRegion();
  const stored = usePreferredLanguage();
  const available = languagesFor(country, country === "IN" ? region : null);
  const lang: LangCode = available.includes(stored) ? stored : "en";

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
