import { Link, useLocation } from "react-router";
import { Truck } from "lucide-react";
import { useCountry } from "@/hooks/useCountry";

/** Shared site footer (Home, Parts & Services, storefronts, legal pages). Currency line follows the selected country. */
export function SiteFooter() {
  const { pathname } = useLocation();
  const [country] = useCountry();
  // On the home page, plain anchors scroll in place; elsewhere, go to the home page section.
  const home = (hash: string) => (pathname === "/" ? <a href={`#${hash}`}>{label[hash]}</a> : <Link to={`/#${hash}`}>{label[hash]}</Link>);
  return (
    <footer className="site-footer">
      <div className="footer-brand"><Truck aria-hidden="true" /><strong>DESI TRUCK TRADER</strong><p>Trucks, vehicles and machinery.<br />All in one place.</p></div>
      <div className="footer-links"><strong>Marketplace</strong>{home("inventory")}<Link to="/post">Post a listing</Link><Link to="/parts">Parts &amp; Services</Link><Link to="/advertise">Advertise your business</Link>{home("pricing")}</div>
      <div className="footer-links"><strong>Information</strong>{home("how-it-works")}{home("safety")}<Link to="/dashboard">Seller dashboard</Link><Link to="/privacy">Privacy Policy</Link><Link to="/terms">Terms of Use</Link><a href="https://desiloads.com" target="_blank" rel="noopener noreferrer">Freight loads: Desi Loads</a><a href="https://autotrace.ca" target="_blank" rel="noopener noreferrer">Free VIN check: AutoTrace</a></div>
      <div className="footer-bottom"><span>© 2026 DESITRUCKTRADER.COM</span><span>{country === "US" ? "US PRICES IN US DOLLARS" : "PRICES IN CANADIAN DOLLARS"}</span></div>
    </footer>
  );
}

const label: Record<string, string> = { inventory: "Browse inventory", pricing: "Pricing", "how-it-works": "How it works", safety: "Buying safely" };
