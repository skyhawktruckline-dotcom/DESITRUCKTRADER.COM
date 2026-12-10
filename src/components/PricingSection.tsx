import { useCallback, useEffect, useRef, type MouseEvent } from "react";
import { useNavigate } from "react-router";
import markup from "@/pricing/pricing-section.html?raw";
import gateScript from "@/pricing/pricing-gate.js?raw";
import "@/pricing/pricing-section.css";
import { useCountry } from "@/hooks/useCountry";
import { asCountry } from "@contracts/regions";
import { formatMoney, getPricing, type CountryCode } from "@contracts/pricing";

// The marketing pricing section (plans, boosts, Featured Dealer add-on, FAQ) plus the lead form that
// unlocks prices. Markup, CSS and gate script come from /pricing/pricing-section.html (see src/pricing/README.md);
// the script posts the form to POST /api/leads and remembers the unlock in localStorage ("dtt_pricing_unlocked").
//
// Country: the markup carries the Canadian (CAD) text as the default. For the visitor's country, applyCountry() rewrites every
// [data-dtt-money] amount, [data-dtt-cur] currency label and [data-dtt-country] copy block from the per-country table in
// contracts/pricing.ts, and shows the "US prices are placeholders" notice while that table is still flagged as placeholder.
function applyCountry(root: HTMLElement, country: CountryCode) {
  const p = getPricing(country);
  const cents: Record<string, number> = {
    truck: p.truckListingFeeCents,
    "boost-15": p.boostCents["boost-15"],
    "boost-30": p.boostCents["boost-30"],
    "boost-60": p.boostCents["boost-60"],
    dealer: p.dealerUnlimitedCents,
    featured: p.featuredDealerCents,
    "dealer-annual": p.dealerUnlimitedCents * 12,
  };
  root.querySelectorAll<HTMLElement>("[data-dtt-money]").forEach((el) => {
    el.textContent = formatMoney(cents[el.dataset.dttMoney ?? ""] ?? 0, country);
  });
  root.querySelectorAll<HTMLElement>("[data-dtt-cur]").forEach((el) => { el.textContent = p.currencyLabel; });
  root.querySelectorAll<HTMLElement>("[data-dtt-cur-name]").forEach((el) => { el.textContent = country === "US" ? "US dollars" : "Canadian dollars"; });
  root.querySelectorAll<HTMLElement>("[data-dtt-country]").forEach((el) => { el.hidden = el.dataset.dttCountry !== country; });
  root.querySelectorAll<HTMLElement>("[data-dtt-placeholder]").forEach((el) => { el.hidden = !p.placeholder; });
}

export function PricingSection() {
  const navigate = useNavigate();
  const [browseCountry] = useCountry();
  // Platform fees stay on the existing Canada / United States price tables. Other markets display the Canadian table.
  const country: CountryCode = asCountry(browseCountry);
  const root = useRef<HTMLDivElement | null>(null);

  // Fill the container ourselves (instead of dangerouslySetInnerHTML) so React never re-creates the
  // markup after the gate script has attached its listeners. A new container node gets a fresh script run.
  const mount = useCallback((node: HTMLDivElement | null) => {
    if (!node || node.dataset.gateReady) return;
    node.dataset.gateReady = "1";
    node.innerHTML = markup;
    new Function(gateScript)();
    root.current = node;
  }, []);

  useEffect(() => {
    if (root.current) applyCountry(root.current, country);
  }, [country]);

  // Plan buttons are plain links in the markup. Send them to the site's own flows.
  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    const target = (event.target as HTMLElement).closest<HTMLElement>("a[data-plan]");
    if (!target) return;
    event.preventDefault();
    navigate(target.dataset.plan === "free" ? "/post" : "/dashboard#dealer");
  };

  return <div ref={mount} onClick={onClick} />;
}
