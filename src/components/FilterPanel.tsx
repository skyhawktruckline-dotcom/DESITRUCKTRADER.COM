import { formatMoneyAmount, currencyCodes, type CurrencyCode } from "@contracts/money";
import { categories } from "@contracts/marketplace";
import { MARKETS, asBrowseCountry, marketOptionLabel, regionLabelForMarket, regionsForMarket } from "@contracts/markets";
import { BuyerNote } from "@/components/BuyerNote";
import { CARS_LIGHT_CATEGORY, type VehicleGroupId } from "@/carCategories";
import { withGroup, type FilterState } from "@/filterState";
import { RegionSelect } from "@/components/CountrySelector";
import { useBrowseRegion, useCountry } from "@/hooks/useCountry";
import { useDisplayCurrency, useDistanceUnit } from "@/hooks/usePrefs";
import { useI18n } from "@/i18n/i18n-context";

export type { FilterState };
import { VehicleCascade, VehicleGroupTabs } from "@/components/VehicleGroupSelector";

/** Group-aware Type -> Make -> Model dropdowns bound to FilterState (used by the hero and the filter panel). */
export function FilterCascade({ filters, onChange, idPrefix, variant, hideType }: { filters: FilterState; onChange: (filters: FilterState) => void; idPrefix: string; variant?: "light" | "dark"; hideType?: boolean }) {
  if (filters.group !== "cars-light" && filters.group !== "commercial-trucks" && filters.group !== "motorcycles" && filters.group !== "farm") return null;
  // Cars, motorcycles and farm equipment use FilterState.bodyType for their type.
  const cars = filters.group === "cars-light" || filters.group === "motorcycles" || filters.group === "farm";
  return (
    <VehicleCascade
      group={filters.group}
      idPrefix={idPrefix}
      variant={variant}
      hideType={hideType}
      type={cars ? filters.bodyType : filters.category === "all" ? "" : filters.category}
      make={filters.make}
      model={filters.model}
      onChange={(next) => onChange(cars ? { ...filters, bodyType: next.type, make: next.make, model: next.model } : { ...filters, category: next.type || "all", make: next.make, model: next.model })}
    />
  );
}

type Props = {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  onClear: () => void;
};

export function FilterPanel({ filters, onChange, onClear }: Props) {
  const { t } = useI18n();
  const [country, setCountry] = useCountry();
  const [region, setRegion] = useBrowseRegion();
  const [displayCurrency, setDisplayCurrency] = useDisplayCurrency();
  const [distanceUnit, setDistanceUnit] = useDistanceUnit();
  const update = (key: keyof FilterState, value: string) => onChange({ ...filters, [key]: value });
  const market = country === "ALL" ? null : MARKETS.find((item) => item.code === country);
  return (
    <div className="filter-panel">
      <div className="filter-heading"><strong>{t("filter.refine")}</strong><button type="button" onClick={onClear}>{t("filter.clear")}</button></div>
      <fieldset className="filter-group">
        <legend>{t("filter.vehicleCategory")}</legend>
        <VehicleGroupTabs allowAll value={filters.group as VehicleGroupId | "all"} onChange={(group) => onChange(withGroup(filters, group))} />
      </fieldset>
      {(filters.group === "cars-light" || filters.group === "motorcycles" || filters.group === "farm") && (
        <div className="filter-group"><FilterCascade filters={filters} onChange={onChange} idPrefix={filters.group === "farm" ? "filter-farm" : filters.group === "motorcycles" ? "filter-moto" : "filter-cars"} /></div>
      )}
      {filters.group !== "cars-light" && filters.group !== "motorcycles" && filters.group !== "farm" && <fieldset className="filter-group">
        <legend>{t("filter.category")}</legend>
        {categories.filter((category) => filters.group !== "commercial-trucks" || category.id !== CARS_LIGHT_CATEGORY).map((category) => (
          <label key={category.id} className="radio-row">
            <input
              type="radio"
              name="category-filter"
              value={category.id}
              checked={filters.category === category.id}
              onChange={(event) => onChange({ ...filters, category: event.target.value, make: "", model: "" })}
            />
            <span>{category.label}</span>
          </label>
        ))}
      </fieldset>}
      {filters.group === "commercial-trucks" && filters.category !== "all" && (
        <div className="filter-group"><FilterCascade filters={filters} onChange={onChange} idPrefix="filter-trucks" hideType /></div>
      )}
      <div className="filter-group">
        <label htmlFor="max-price">{t("filter.maxPrice")} ({displayCurrency})</label>
        <select id="max-price" value={filters.maxPrice} onChange={(event) => update("maxPrice", event.target.value)}>
          <option value="">{t("filter.anyPrice")}</option>
          {["30000", "50000", "75000", "100000", "150000"].map((amount) => (
            <option key={amount} value={amount}>{t("filter.under", { amount: formatMoneyAmount(Number(amount), displayCurrency) })}</option>
          ))}
        </select>
        <label htmlFor="display-currency" className="filter-sublabel">{t("filter.displayCurrency")}</label>
        <select id="display-currency" value={displayCurrency} onChange={(event) => setDisplayCurrency(event.target.value as CurrencyCode)}>
          {currencyCodes.map((code) => <option key={code} value={code}>{code}</option>)}
        </select>
        <p className="filter-note">{t("listing.currencyNote")}</p>
      </div>
      <div className="filter-group">
        <label htmlFor="distance-unit">{t("filter.distance")}</label>
        <div className="unit-toggle" role="group" aria-label={t("filter.distance")}>
          <button type="button" aria-pressed={distanceUnit === "km"} onClick={() => setDistanceUnit("km")}>{t("filter.km")}</button>
          <button type="button" aria-pressed={distanceUnit === "mi"} onClick={() => setDistanceUnit("mi")}>{t("filter.mi")}</button>
        </div>
      </div>
      <div className="filter-group">
        <label htmlFor="condition-filter">{t("filter.condition")}</label>
        <select id="condition-filter" value={filters.condition} onChange={(event) => update("condition", event.target.value)}>
          <option value="">{t("filter.anyCondition")}</option>
          <option value="used">{t("filter.used")}</option>
          <option value="new">{t("filter.new")}</option>
          <option value="certified">{t("filter.certified")}</option>
        </select>
      </div>
      <fieldset className="filter-group" aria-label={t("filter.location")}>
        <legend>{t("filter.location")}</legend>
        <label htmlFor="country-filter" className="filter-sublabel">{t("filter.country")}</label>
        <select id="country-filter" value={country} onChange={(event) => setCountry(asBrowseCountry(event.target.value))}>
          <option value="ALL">{t("filter.allCountries")}</option>
          {MARKETS.map((item) => <option key={item.code} value={item.code}>{marketOptionLabel(item)}</option>)}
        </select>
        <p className="filter-note">{t("filter.appliesAll")}</p>
        <BuyerNote country={country} />
        {country === "IN" && (
          <button type="button" className={`punjab-chip${region === "PB" ? " is-active" : ""}`} aria-pressed={region === "PB"} onClick={() => setRegion(region === "PB" ? "" : "PB")}>{t("farm.punjab")}</button>
        )}
        {country !== "ALL" && regionsForMarket(country).length > 0 && (
          <>
            <label htmlFor="region-filter" className="filter-sublabel">{market ? regionLabelForMarket(country) : t("lang.state")}</label>
            <RegionSelect id="region-filter" country={country} value={region} onChange={setRegion} anyLabel={t("filter.allAreas")} />
          </>
        )}
        <label htmlFor="location-filter" className="filter-sublabel">{t("filter.city")}</label>
        <input id="location-filter" value={filters.location} onChange={(event) => update("location", event.target.value)} placeholder={t("filter.cityPh")} />
      </fieldset>
    </div>
  );
}
