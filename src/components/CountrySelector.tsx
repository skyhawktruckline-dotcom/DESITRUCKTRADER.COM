import { COUNTRIES, regionsFor, type CountryCode } from "@contracts/regions";
import { useCountry } from "@/hooks/useCountry";

/** Header control: Canada / United States (default Canada). Drives listings, dealers and pricing everywhere. */
export function CountrySelector() {
  const [country, setCountry] = useCountry();
  return (
    <div className="country-selector" role="radiogroup" aria-label="Country">
      {COUNTRIES.map((c) => (
        <button
          key={c.code}
          type="button"
          role="radio"
          aria-checked={country === c.code}
          aria-label={c.name}
          title={c.name}
          className={country === c.code ? "is-active" : undefined}
          onClick={() => setCountry(c.code)}
        >
          {c.code === "CA" ? "Canada" : "US"}
        </button>
      ))}
    </div>
  );
}

/** State / province dropdown that depends on the country (US: 50 states + DC, Canada: 13 provinces and territories). Stores the 2-letter code. */
export function RegionSelect({
  id, country, value, onChange, required, anyLabel,
}: { id: string; country: CountryCode; value: string; onChange: (code: string) => void; required?: boolean; anyLabel?: string }) {
  const regions = regionsFor(country);
  const noun = country === "US" ? "state" : "province or territory";
  return (
    <select id={id} value={value} required={required} onChange={(event) => onChange(event.target.value)} aria-label={`State or province (${noun})`}>
      <option value="">{anyLabel ?? `Select ${noun}`}</option>
      {regions.map((r) => <option key={r.code} value={r.code}>{r.name} ({r.code})</option>)}
    </select>
  );
}
