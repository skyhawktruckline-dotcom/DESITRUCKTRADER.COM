import { categories } from "@contracts/marketplace";
import { CARS_LIGHT_CATEGORY, type VehicleGroupId } from "@/carCategories";
import { withGroup, type FilterState } from "@/filterState";
import { RegionSelect } from "@/components/CountrySelector";
import { useCountry } from "@/hooks/useCountry";
import { COUNTRIES, regionLabelFor } from "@contracts/regions";

export type { FilterState };
import { VehicleCascade, VehicleGroupTabs } from "@/components/VehicleGroupSelector";

/** Group-aware Type -> Make -> Model dropdowns bound to FilterState (used by the hero and the filter panel). */
export function FilterCascade({ filters, onChange, idPrefix, variant, hideType }: { filters: FilterState; onChange: (filters: FilterState) => void; idPrefix: string; variant?: "light" | "dark"; hideType?: boolean }) {
  if (filters.group !== "cars-light" && filters.group !== "commercial-trucks" && filters.group !== "motorcycles") return null;
  // Cars & Light Vehicles and Motorcycles both use FilterState.bodyType for their type.
  const cars = filters.group === "cars-light" || filters.group === "motorcycles";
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
  const [country, setCountry] = useCountry();
  const update = (key: keyof FilterState, value: string) => onChange({ ...filters, [key]: value });
  return (
    <div className="filter-panel">
      <div className="filter-heading"><strong>Refine results</strong><button type="button" onClick={onClear}>Clear all</button></div>
      <fieldset className="filter-group">
        <legend>Vehicle category</legend>
        <VehicleGroupTabs allowAll value={filters.group as VehicleGroupId | "all"} onChange={(group) => onChange(withGroup(filters, group))} />
      </fieldset>
      {(filters.group === "cars-light" || filters.group === "motorcycles") && (
        <div className="filter-group"><FilterCascade filters={filters} onChange={onChange} idPrefix={filters.group === "motorcycles" ? "filter-moto" : "filter-cars"} /></div>
      )}
      {filters.group !== "cars-light" && filters.group !== "motorcycles" && <fieldset className="filter-group">
        <legend>Category</legend>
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
        <label htmlFor="max-price">Maximum price ({country === "US" ? "USD" : "CAD"})</label>
        <select id="max-price" value={filters.maxPrice} onChange={(event) => update("maxPrice", event.target.value)}>
          <option value="">Any price</option>
          <option value="30000">Under $30,000</option>
          <option value="50000">Under $50,000</option>
          <option value="75000">Under $75,000</option>
          <option value="100000">Under $100,000</option>
          <option value="150000">Under $150,000</option>
        </select>
      </div>
      <div className="filter-group">
        <label htmlFor="condition-filter">Condition</label>
        <select id="condition-filter" value={filters.condition} onChange={(event) => update("condition", event.target.value)}>
          <option value="">Any condition</option>
          <option value="used">Used</option>
          <option value="new">New</option>
          <option value="certified">Certified</option>
        </select>
      </div>
      <fieldset className="filter-group" aria-label="Location">
        <legend>Location</legend>
        <label htmlFor="country-filter" className="filter-sublabel">Country</label>
        {/* Same global choice as the header selector. Changing it also clears the region (Home resets it). */}
        <select id="country-filter" value={country} onChange={(event) => setCountry(event.target.value === "US" ? "US" : "CA")}>
          {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
        </select>
        <label htmlFor="region-filter" className="filter-sublabel">{regionLabelFor(country)}</label>
        <RegionSelect id="region-filter" country={country} value={filters.region} onChange={(code) => update("region", code)} anyLabel={country === "US" ? "All states" : "All provinces & territories"} />
        <label htmlFor="location-filter" className="filter-sublabel">City</label>
        <input id="location-filter" value={filters.location} onChange={(event) => update("location", event.target.value)} placeholder="City (optional)" />
      </fieldset>
    </div>
  );
}
