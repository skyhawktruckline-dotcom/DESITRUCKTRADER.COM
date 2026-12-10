import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { Heart, Menu, Plus, Truck, UserRound } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { CountrySelector } from "@/components/CountrySelector";
import { useI18n } from "@/i18n/i18n-context";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type Props = { savedCount?: number; onSaved?: () => void };

export function MarketplaceHeader({ savedCount = 0, onSaved }: Props) {
  const { t } = useI18n();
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
      <div className="header-main">
      <Link to="/" className="brand" aria-label={t("nav.home")}>
        <Truck aria-hidden="true" />
        <span>DESI <strong>TRUCK TRADER</strong></span>
      </Link>

      <nav className="desktop-nav" aria-label="Main navigation">
        <button type="button" className="nav-browse" onClick={() => goSection("inventory")}>{t("nav.browse")}</button>
        <button type="button" onClick={() => goGroup("commercial-trucks")}>{t("nav.trucks")}</button>
        <button type="button" onClick={() => goGroup("cars-light")}>{t("nav.cars")}</button>
        <button type="button" onClick={() => goGroup("motorcycles")}>{t("nav.motorcycles")}</button>
        <Link to="/parts" className={location.pathname.startsWith("/parts") || location.pathname.startsWith("/business") ? "is-current" : undefined}>{t("nav.parts")}</Link>
        <button type="button" onClick={() => goSection("pricing")}>{t("nav.pricing")}</button>
      </nav>

      <div className="header-actions">
        <button type="button" className="saved-link desktop-only" onClick={saved} aria-label={`${t("nav.saved")}, ${savedCount}`}>
          <Heart size={18} aria-hidden="true" />
          <span>{t("nav.saved")}</span>
          {isAuthenticated && savedCount > 0 && <span className="saved-count">{savedCount}</span>}
        </button>
        <button type="button" className="account-link desktop-only" onClick={account}>
          <UserRound size={18} aria-hidden="true" />
          <span>{isAuthenticated ? user?.name || t("nav.account") : t("nav.signIn")}</span>
        </button>
        <Link to="/post" className="post-button desktop-only"><Plus size={18} /> {t("nav.post")}</Link>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <button type="button" className="mobile-menu-button" aria-label={t("nav.menu")}><Menu /></button>
          </SheetTrigger>
          <SheetContent className="mobile-menu" side="right" aria-describedby={undefined}>
            <SheetHeader>
              <SheetTitle className="mobile-menu-title">DESI TRUCK TRADER</SheetTitle>
            </SheetHeader>
            <nav className="mobile-nav" aria-label="Mobile navigation">
              <button type="button" onClick={() => goSection("inventory")}>{t("nav.inventory")}</button>
              <button type="button" onClick={() => goGroup("commercial-trucks")}>{t("nav.trucks")}</button>
              <button type="button" onClick={() => goGroup("cars-light")}>{t("nav.cars")}</button>
              <button type="button" onClick={() => goGroup("motorcycles")}>{t("nav.motorcycles")}</button>
              <Link to="/parts" onClick={() => setOpen(false)}>{t("nav.parts")}</Link>
              <Link to="/advertise" onClick={() => setOpen(false)}>{t("nav.advertise")}</Link>
              <button type="button" onClick={() => goSection("how-it-works")}>{t("nav.how")}</button>
              <button type="button" onClick={() => goSection("pricing")}>{t("nav.pricing")}</button>
              <button type="button" onClick={saved}>{t("nav.saved")} <span>{savedCount}</span></button>
              <button type="button" onClick={account}>{isAuthenticated ? t("nav.dashboard") : t("nav.signIn")}</button>
              <Link to="/post" className="mobile-post" onClick={() => setOpen(false)}><Plus /> {t("nav.post")}</Link>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
      </div>
      <CountrySelector />
    </header>
  );
}
