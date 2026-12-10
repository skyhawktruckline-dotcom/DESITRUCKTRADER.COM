import { regionsForMarket, regionLabelForMarket } from "@contracts/markets";
import { LocaleControls } from "@/components/LocaleControls";

/** Header controls: browse country, India state, and language. */
export function CountrySelector() {
  return <LocaleControls />;
}

/** Region dropdown for the selected country. Stores the region code. Empty means all areas or country-wide. */
export function RegionSelect({
  id, country, value, onChange, required, anyLabel,
}: { id: string; country: string; value: string; onChange: (code: string) => void; required?: boolean; anyLabel?: string }) {
  const regions = regionsForMarket(country);
  const noun = regionLabelForMarket(country);
  return (
    <select id={id} value={value} required={required} onChange={(event) => onChange(event.target.value)} aria-label={noun}>
      <option value="">{anyLabel ?? noun}</option>
      {regions.map((region) => <option key={region.code} value={region.code}>{region.name}</option>)}
    </select>
  );
}
