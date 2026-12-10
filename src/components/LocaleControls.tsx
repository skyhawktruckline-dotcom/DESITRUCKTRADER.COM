import { LANGUAGE_NAMES, type LangCode } from "@contracts/languages";
import { IN_REGIONS, MARKETS, asBrowseCountry } from "@contracts/markets";
import { useI18n } from "@/i18n/i18n-context";
import { useBrowseRegion, useCountry } from "@/hooks/useCountry";

const groups = ["na", "uk", "eu", "in", "gulf"] as const;

/** Country, India state, and language. The language list follows the country and, in India, the state. */
export function LocaleControls() {
  const { t, lang, available, setLang } = useI18n();
  const [country, setCountry] = useCountry();
  const [region, setRegion] = useBrowseRegion();
  return (
    <div className="locale-controls">
      <label>
        <span className="sr-only">{t("filter.country")}</span>
        <select aria-label={t("filter.country")} value={country} onChange={(event) => setCountry(asBrowseCountry(event.target.value))}>
          <option value="ALL">{t("filter.allCountries")}</option>
          {groups.map((group) => (
            <optgroup key={group} label={t(`group.${group}`)}>
              {MARKETS.filter((market) => market.group === group).map((market) => (
                <option key={market.code} value={market.code}>{market.name}</option>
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
      <label>
        <span className="sr-only">{t("lang.label")}</span>
        <select aria-label={t("lang.label")} value={lang} onChange={(event) => setLang(event.target.value as LangCode)}>
          {available.map((code) => <option key={code} value={code}>{LANGUAGE_NAMES[code]}</option>)}
        </select>
      </label>
    </div>
  );
}
