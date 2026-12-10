import { isLangCode, LANGUAGE_NAMES, languageChoices, type LangCode } from "@contracts/languages";
import { IN_REGIONS, MARKETS, asBrowseCountry, marketOptionLabel } from "@contracts/markets";
import { useI18n } from "@/i18n/i18n-context";
import { useBrowseRegion, useCountry } from "@/hooks/useCountry";

const groups = ["na", "uk", "eu", "in", "gulf", "anz"] as const;

/** Country, India state, and language. Picking a country does not change the saved language. */
export function LocaleControls() {
  const { t, lang, setLang } = useI18n();
  const [country, setCountry] = useCountry();
  const [region, setRegion] = useBrowseRegion();
  const { primary, more } = languageChoices(country, country === "IN" ? region : null);
  const moreSelected = more.includes(lang);

  return (
    <div className="locale-bar">
      <label>
        <span className="sr-only">{t("filter.country")}</span>
        <select aria-label={t("filter.country")} value={country} onChange={(event) => setCountry(asBrowseCountry(event.target.value))}>
          <option value="ALL">{t("filter.allCountries")}</option>
          {groups.map((group) => (
            <optgroup key={group} label={t(`group.${group}`)}>
              {MARKETS.filter((market) => market.group === group).map((market) => (
                <option key={market.code} value={market.code}>{marketOptionLabel(market)}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      {country === "IN" && (
        <label>
          <span className="sr-only">{t("lang.state")}</span>
          <select aria-label={t("lang.state")} value={region} onChange={(event) => setRegion(event.target.value)}>
            <option value="">{t("filter.allAreas")}</option>
            {IN_REGIONS.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}
          </select>
        </label>
      )}
      <div className="lang-toggle" role="group" aria-label={t("lang.label")}>
        {primary.map((code) => (
          <button
            key={code}
            type="button"
            aria-pressed={lang === code}
            onClick={() => setLang(code)}
          >
            {languageButtonLabel(code)}
          </button>
        ))}
      </div>
      {more.length > 0 && (
        <label>
          <span className="sr-only">{t("lang.more")}</span>
          <select
            className="lang-more"
            aria-label={t("lang.more")}
            value={moreSelected ? lang : ""}
            onChange={(event) => {
              if (isLangCode(event.target.value)) setLang(event.target.value);
            }}
          >
            <option value="" disabled={moreSelected}>{t("lang.more")}</option>
            {more.map((code) => <option key={code} value={code}>{LANGUAGE_NAMES[code]}</option>)}
          </select>
        </label>
      )}
    </div>
  );
}

/** English stays the word "English". Punjabi and Hindi show their own script plus the English name. */
function languageButtonLabel(code: LangCode): string {
  if (code === "pa") return "ਪੰਜਾਬੀ (Punjabi)";
  if (code === "hi") return "हिन्दी (Hindi)";
  return LANGUAGE_NAMES[code];
}
