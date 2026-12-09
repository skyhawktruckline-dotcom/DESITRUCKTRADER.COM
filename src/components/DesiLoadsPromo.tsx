// Cross-promo for Desi Loads, the sister load board (https://desiloads.com). Sits beside the
// AutoTrace VIN strip above the footer, and matches its compact card style in the orange theme.
export const DESI_LOADS_URL = "https://desiloads.com";

export function DesiLoadsPromo() {
  return (
    <section className="desiloads-promo" id="desi-loads" aria-labelledby="desi-loads-title">
      <div className="vin-strip-card desiloads-card">
        <div className="vin-strip-copy">
          <span className="mono-label">FROM OUR NETWORK</span>
          <h2 id="desi-loads-title">Find freight loads across the US &amp; Canada</h2>
          <p>Desi Loads: one load board for owner-operators, fleets and brokers. 30 days free.</p>
        </div>
        <div className="desiloads-action">
          <a className="vin-strip-button desiloads-button" href={DESI_LOADS_URL} target="_blank" rel="noopener noreferrer">
            Visit Desi Loads <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
