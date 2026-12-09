import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { Heart, Menu, Plus, Truck, UserRound } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { CountrySelector } from "@/components/CountrySelector";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type Props = { savedCount?: number; onSaved?: () => void };

export function MarketplaceHeader({ savedCount = 0, onSaved }: Props) {
  const [open, setOpen] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const goSection = (id: string) => {
    setOpen(false);
    if (location.pathname === "/") {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate(`/#${id}`);
    }
  };

  // Top-level vehicle category links: Home reads ?group= and applies the matching filter.
  const goGroup = (group: "commercial-trucks" | "cars-light" | "motorcycles") => {
    setOpen(false);
    navigate(`/?group=${group}#inventory`);
  };

  const saved = () => {
    setOpen(false);
    if (onSaved) onSaved();
    else if (!isAuthenticated) navigate("/login");
    else navigate("/#inventory");
  };

  const account = () => {
    setOpen(false);
    navigate(isAuthenticated ? "/dashboard" : "/login");
  };

  return (
    <header className="site-header">
      <Link to="/" className="brand" aria-label="Desi Truck Trader home">
        <Truck aria-hidden="true" />
        <span>DESI <strong>TRUCK TRADER</strong></span>
      </Link>

      <nav className="desktop-nav" aria-label="Main navigation">
        <button type="button" className="nav-browse" onClick={() => goSection("inventory")}>Browse</button>
        <button type="button" onClick={() => goGroup("commercial-trucks")}>Commercial Trucks</button>
        <button type="button" onClick={() => goGroup("cars-light")}>Cars &amp; Light Vehicles</button>
        <button type="button" onClick={() => goGroup("motorcycles")}>Motorcycles</button>
        <Link to="/parts" className={location.pathname.startsWith("/parts") || location.pathname.startsWith("/business") ? "is-current" : undefined}>Parts &amp; Services</Link>
        <button type="button" onClick={() => goSection("pricing")}>Pricing</button>
      </nav>

      <div className="header-actions">
        <CountrySelector />
        <button type="button" className="saved-link desktop-only" onClick={saved} aria-label={`Saved listings, ${savedCount} items`}>
          <Heart size={18} aria-hidden="true" />
          <span>Saved</span>
          {isAuthenticated && savedCount > 0 && <span className="saved-count">{savedCount}</span>}
        </button>
        <button type="button" className="account-link desktop-only" onClick={account}>
          <UserRound size={18} aria-hidden="true" />
          <span>{isAuthenticated ? user?.name || "My account" : "Sign in"}</span>
        </button>
        <Link to="/post" className="post-button desktop-only"><Plus size={18} /> Post a listing</Link>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <button type="button" className="mobile-menu-button" aria-label="Open menu"><Menu /></button>
          </SheetTrigger>
          <SheetContent className="mobile-menu" side="right" aria-describedby={undefined}>
            <SheetHeader>
              <SheetTitle className="mobile-menu-title">DESI TRUCK TRADER</SheetTitle>
            </SheetHeader>
            <nav className="mobile-nav" aria-label="Mobile navigation">
              <button type="button" onClick={() => goSection("inventory")}>Browse inventory</button>
              <button type="button" onClick={() => goGroup("commercial-trucks")}>Commercial Trucks</button>
              <button type="button" onClick={() => goGroup("cars-light")}>Cars &amp; Light Vehicles</button>
              <button type="button" onClick={() => goGroup("motorcycles")}>Motorcycles</button>
              <Link to="/parts" onClick={() => setOpen(false)}>Parts &amp; Services</Link>
              <Link to="/advertise" onClick={() => setOpen(false)}>Advertise your business</Link>
              <button type="button" onClick={() => goSection("how-it-works")}>How it works</button>
              <button type="button" onClick={() => goSection("pricing")}>Pricing</button>
              <button type="button" onClick={saved}>Saved listings <span>{savedCount}</span></button>
              <button type="button" onClick={account}>{isAuthenticated ? "My dashboard" : "Sign in"}</button>
              <Link to="/post" className="mobile-post" onClick={() => setOpen(false)}><Plus /> Post a listing</Link>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
