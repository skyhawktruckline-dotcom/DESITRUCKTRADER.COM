import { categories } from "@contracts/marketplace";

export type FilterState = {
  category: string;
  maxPrice: string;
  location: string;
  condition: string;
};

type Props = {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  onClear: () => void;
};

export function FilterPanel({ filters, onChange, onClear }: Props) {
  const update = (key: keyof FilterState, value: string) => onChange({ ...filters, [key]: value });
  return (
    <div className="filter-panel">
      <div className="filter-heading"><strong>Refine results</strong><button type="button" onClick={onClear}>Clear all</button></div>
      <fieldset className="filter-group">
        <legend>Category</legend>
        {categories.map((category) => (
          <label key={category.id} className="radio-row">
            <input
              type="radio"
              name="category-filter"
              value={category.id}
              checked={filters.category === category.id}
              onChange={(event) => update("category", event.target.value)}
            />
            <span>{category.label}</span>
          </label>
        ))}
      </fieldset>
      <div className="filter-group">
        <label htmlFor="max-price">Maximum price (CAD)</label>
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
      <div className="filter-group">
        <label htmlFor="location-filter">Location</label>
        <input id="location-filter" value={filters.location} onChange={(event) => update("location", event.target.value)} placeholder="City or province" />
      </div>
    </div>
  );
}
