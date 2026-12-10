import { createContext, useContext } from "react";
import type { LangCode } from "@contracts/languages";
import type { MessageKey } from "./en";
import { translate } from "./translate";
import { setLanguage } from "./languageStore";

export type I18nValue = {
  lang: LangCode;
  preferred: LangCode;
  available: LangCode[];
  setLang: (lang: LangCode) => void;
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
};

export const I18nContext = createContext<I18nValue | null>(null);

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) {
    return {
      lang: "en",
      preferred: "en",
      available: ["en"],
      setLang: setLanguage,
      t: (key, vars) => translate(undefined, key, vars),
    };
  }
  return value;
}
