import { useId, useState, type FormEvent } from "react";

// AutoTrace (https://autotrace.ca) is the user's free VIN check site. Its VIN form lives on the
// homepage and reads the VIN from the page (#vin), and no files on the box show a URL pattern that
// pre-fills a VIN, so the button opens the AutoTrace homepage in a new tab.
// TODO: if AutoTrace adds a pre-fill URL (e.g. https://autotrace.ca/?vin=...), set it here with "{vin}".
export const AUTOTRACE_VIN_CHECK_URL = "https://autotrace.ca/";

// 17 characters; letters I, O and Q are never used in VINs.
const VIN_PATTERN = /^[A-HJ-NPR-Z0-9]{17}$/;

export function VinCheckStrip() {
  const inputId = useId();
  const errorId = useId();
  const [vin, setVin] = useState("");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = vin.trim().toUpperCase();
    if (!VIN_PATTERN.test(value)) {
      setError(
        value.length !== 17
          ? `A VIN has 17 characters (you entered ${value.length}).`
          : "A VIN never uses the letters I, O or Q. Please check it.",
      );
      return;
    }
    setError(null);
    const url = AUTOTRACE_VIN_CHECK_URL.replace("{vin}", encodeURIComponent(value));
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <section className="vin-strip" id="vin-check" aria-labelledby="vin-check-title">
      <div className="vin-strip-card">
        <div className="vin-strip-copy">
          <span className="mono-label">AUTOTRACE</span>
          <h2 id="vin-check-title">Free VIN Check by AutoTrace</h2>
          <p>Run a free VIN check on any truck before you buy. <a className="vin-strip-link" href="https://autotrace.ca" target="_blank" rel="noopener noreferrer">Visit AutoTrace <span aria-hidden="true">↗</span></a></p>
        </div>
        <form className="vin-strip-form" onSubmit={onSubmit} noValidate>
          <label className="sr-only" htmlFor={inputId}>Vehicle identification number (VIN)</label>
          <div className="vin-strip-row">
            <input
              id={inputId}
              name="vin"
              type="text"
              inputMode="text"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={17}
              placeholder="Enter 17-character VIN"
              value={vin}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              onChange={(e) => {
                setVin(e.target.value.toUpperCase().replace(/\s+/g, ""));
                if (error) setError(null);
              }}
            />
            <button type="submit" className="vin-strip-button">Check VIN</button>
          </div>
          {error && <p className="vin-strip-error" id={errorId} role="alert">{error}</p>}
        </form>
      </div>
    </section>
  );
}
