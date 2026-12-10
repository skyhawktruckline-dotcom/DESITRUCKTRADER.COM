import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router";
import {
  ArrowRight,
  BusFront,
  CarFront,
  Check,
  ChevronDown,
  CircleEllipsis,
  Construction,
  FileCheck2,
  Heart,
  MapPin,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Tractor,
  Truck,
  Warehouse,
} from "lucide-react";
import { MarketplaceHeader } from "@/components/MarketplaceHeader";
import { ListingCard } from "@/components/ListingCard";
import { ListingDetails } from "@/components/ListingDetails";
import { FeaturedCarousel } from "@/components/FeaturedCarousel";
import { FeaturedBanner } from "@/components/FeaturedBanner";
import { PricingSection } from "@/components/PricingSection";
import { SiteFooter } from "@/components/SiteFooter";
import { PromoTiers } from "@/components/PromoTiers";
import { VinCheckStrip } from "@/components/VinCheckStrip";
import { DesiLoadsPromo } from "@/components/DesiLoadsPromo";
import { FilterPanel, FilterCascade, type FilterState } from "@/components/FilterPanel";
import { withGroup } from "@/filterState";
import { VehicleGroupTabs } from "@/components/VehicleGroupSelector";
import { groupOfListing, CARS_LIGHT_CATEGORY, type VehicleGroupId } from "@/carCategories";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { trpc } from "@/providers/trpc";
import { useAuth } from "@/hooks/useAuth";
import { useBrowseRegion, useCountry } from "@/hooks/useCountry";
import { categories, type ListingView } from "@contracts/marketplace";
import { MARKETS, asBrowseCountry, marketOptionLabel } from "@contracts/markets";
import { convertCurrency, resolveCurrency } from "@contracts/money";
import { useDisplayCurrency } from "@/hooks/usePrefs";
import { useRates } from "@/hooks/useRates";
import { useI18n } from "@/i18n/i18n-context";

const emptyFilters: FilterState = { category: "all", maxPrice: "", location: "", region: "", condition: "", group: "all", bodyType: "", make: "", model: "" };
const categoryIcons = [CircleEllipsis, Truck, CarFront, BusFront, Tractor, Warehouse, Construction];

export default function Home() {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<FilterState>(emptyFilters);
  const [sort, setSort] = useState("featured");
  const [savedOnly, setSavedOnly] = useState(false);
  const [selected, setSelected] = useState<ListingView | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const heroImage = useRef<HTMLImageElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const utils = trpc.useUtils();
  const { isAuthenticated } = useAuth();
  const { t } = useI18n();
  const [country, setCountry] = useCountry();
  const [browseRegion, setBrowseRegion] = useBrowseRegion();
  const [displayCurrency] = useDisplayCurrency();
  const rates = useRates();
  // Country filter is sent for every vehicle tab, including All. "All countries" omits it.
  const listingsQuery = trpc.listings.list.useQuery(country === "ALL" ? {} : { country });
  const favoritesQuery = trpc.listings.favoriteIds.useQuery(undefined, { enabled: isAuthenticated, retry: false });
  const toggleFavorite = trpc.listings.toggleFavorite.useMutation({
    onSuccess: () => utils.listings.favoriteIds.invalidate(),
  });

  const listings = useMemo(() => listingsQuery.data ?? [], [listingsQuery.data]);
  const favoriteIds = favoritesQuery.data ?? [];

  useEffect(() => {
    const image = heroImage.current;
    if (!image || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      const offset = Math.min(window.scrollY, 700) * 0.08;
      image.style.transform = `scale(1.08) translate3d(0, ${offset}px, 0)`;
      frame = 0;
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (location.hash.startsWith("#listing-") && listings.length) {
      const id = Number(location.hash.replace("#listing-", ""));
      const match = listings.find((item) => item.id === id);
      if (match) setSelected(match);
    } else if (location.hash) {
      window.setTimeout(() => document.querySelector(location.hash)?.scrollIntoView(), 50);
    }
  }, [location.hash, listings]);

  // Deep links from the header: /?group=commercial-trucks, /?group=cars-light or /?group=motorcycles (applied once per URL change).
  const [appliedSearch, setAppliedSearch] = useState("");
  if (location.search !== appliedSearch) {
    setAppliedSearch(location.search);
    const group = new URLSearchParams(location.search).get("group");
    const params = new URLSearchParams(location.search);
    const punjabTractors = params.get("punjab") === "tractors";
    if (punjabTractors) {
      setCountry("IN");
      setBrowseRegion("PB");
      setFilters({ ...withGroup(emptyFilters, "farm"), bodyType: "tractor" });
      setQuery("");
      setSavedOnly(false);
    } else if (group === "commercial-trucks" || group === "cars-light" || group === "motorcycles" || group === "farm") {
      setFilters(withGroup(emptyFilters, group));
      setQuery("");
      setSavedOnly(false);
    }
  }

  const filtered = useMemo(() => {
    const priceInDisplay = (item: ListingView) => convertCurrency(item.price, resolveCurrency(item), displayCurrency, rates);
    const needle = query.trim().toLowerCase();
    const locationNeedle = filters.location.trim().toLowerCase();
    const maxPrice = filters.maxPrice ? Number(filters.maxPrice) : Infinity;
    const result = listings.filter((item) => {
      const searchable = `${item.title} ${item.make} ${item.model} ${item.location} ${item.city ?? ""} ${item.category}`.toLowerCase();
      const place = `${item.city ?? ""} ${item.location}`.toLowerCase();
      return (!needle || searchable.includes(needle)) &&
        (filters.category === "all" || item.category === filters.category) &&
        (filters.group === "all" || groupOfListing(item) === filters.group) &&
        (!filters.bodyType || item.bodyType === filters.bodyType) &&
        (!filters.make || item.make.toLowerCase() === filters.make.toLowerCase()) &&
        (!filters.model || item.model.toLowerCase().includes(filters.model.toLowerCase())) &&
        priceInDisplay(item) <= maxPrice &&
        (country === "ALL" || !browseRegion || item.region === browseRegion) &&
        (!locationNeedle || place.includes(locationNeedle)) &&
        (!filters.condition || item.condition === filters.condition) &&
        (!savedOnly || favoriteIds.includes(item.id));
    });
    return [...result].sort((a, b) => {
      if (sort === "price-low") return priceInDisplay(a) - priceInDisplay(b);
      if (sort === "price-high") return priceInDisplay(b) - priceInDisplay(a);
      if (sort === "newest") return b.createdAt.getTime() - a.createdAt.getTime();
      return Number(b.featured) - Number(a.featured) || b.createdAt.getTime() - a.createdAt.getTime();
    });
  }, [listings, query, filters, savedOnly, favoriteIds, sort, country, browseRegion, displayCurrency, rates]);

  const scrollToInventory = () => document.getElementById("inventory")?.scrollIntoView({ behavior: "smooth" });
  const search = (event: FormEvent) => {
    event.preventDefault();
    setSavedOnly(false);
    scrollToInventory();
  };
  const chooseCategory = (id: string) => {
    setFilters(id === CARS_LIGHT_CATEGORY ? withGroup(emptyFilters, "cars-light") : { ...emptyFilters, group: "commercial-trucks", category: id });
    setSavedOnly(false);
    scrollToInventory();
  };
  const clearFilters = () => {
    setFilters(emptyFilters);
    setQuery("");
    setSavedOnly(false);
  };
  const saveListing = (listing: ListingView) => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    toggleFavorite.mutate({ listingId: listing.id });
  };
  const showSaved = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    setSavedOnly(true);
    setFilters(emptyFilters);
    setQuery("");
    scrollToInventory();
  };

  return (
    <div className="marketplace-shell">
      <MarketplaceHeader savedCount={favoriteIds.length} onSaved={showSaved} />

      <main>
        <FeaturedBanner listings={listings} onOpen={setSelected} />

        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-grid-bg" aria-hidden="true" />
          <div className="hero-inner">
            <div className="hero-status"><span className="status-dot" /> {t("hero.kicker", { place: country === "ALL" ? t("filter.allCountries") : (MARKETS.find((item) => item.code === country)?.name ?? "Canada") })}</div>
            <h1 id="hero-title">{t("hero.titleA")}<br /><span>{t("hero.titleB")}</span></h1>
            <div className="hero-lower">
              <div className="hero-search-zone">
                <p>{t("hero.subtitle")}</p>
                <div className="hero-vehicle-picker">
                  <VehicleGroupTabs variant="dark" allowAll value={filters.group as VehicleGroupId | "all"} onChange={(group) => setFilters(withGroup(filters, group))} />
                  <FilterCascade filters={filters} onChange={setFilters} idPrefix="hero" variant="dark" />
                </div>
                <form className={`hero-search${filters.group === "all" ? "" : " hero-search-compact"}`} onSubmit={search}>
                  <label className="hero-query"><Search size={21} aria-hidden="true" /><span className="sr-only">{t("hero.search")}</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("hero.searchPh")} /></label>
                  {filters.group === "all" && <label className="hero-category"><span className="sr-only">{t("filter.country")}</span><select aria-label={t("filter.country")} value={country} onChange={(event) => setCountry(asBrowseCountry(event.target.value))}><option value="ALL">{t("filter.allCountries")}</option>{MARKETS.map((item) => <option key={item.code} value={item.code}>{marketOptionLabel(item)}</option>)}</select><ChevronDown size={17} aria-hidden="true" /></label>}
                  {filters.group === "all" && <label className="hero-category"><span className="sr-only">{t("hero.category")}</span><select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>{categories.map((category) => <option value={category.id} key={category.id}>{category.shortLabel}</option>)}</select><ChevronDown size={17} aria-hidden="true" /></label>}
                  <button type="submit" aria-label={t("hero.searchBtn")}><ArrowRight /></button>
                </form>
                <div className="hero-proof"><span><Check size={16} /> {t("hero.proofTrucks")}</span><span><Check size={16} /> {t("hero.proofCars")}</span><span><Check size={16} /> {t("hero.proofMoto")}</span><span><Check size={16} /> {t("hero.proofParts")}</span></div>
              </div>
              <div className="hero-visual">
                <img ref={heroImage} src="/images/hero-semi.webp" alt="Red long-haul semi truck" fetchPriority="high" />
                <div className="hero-caption"><span>FEATURED / HEAVY DUTY</span><strong>Built to work.<br />Priced to move.</strong></div>
              </div>
            </div>
          </div>
        </section>

        <div className="ticker" aria-label="Marketplace categories">
          <div className="ticker-track">
            <span>SEMI TRUCKS</span><i /> <span>PICKUPS</span><i /> <span>CARS & SUVs</span><i /> <span>MOTORCYCLES</span><i /> <span>CARGO VANS</span><i /> <span>EXCAVATORS</span><i /> <span>COMMERCIAL EQUIPMENT</span><i />
            <span aria-hidden="true">SEMI TRUCKS</span><i aria-hidden="true" /> <span aria-hidden="true">PICKUPS</span><i aria-hidden="true" /> <span aria-hidden="true">CARS & SUVs</span><i aria-hidden="true" /> <span aria-hidden="true">MOTORCYCLES</span><i aria-hidden="true" /> <span aria-hidden="true">CARGO VANS</span><i aria-hidden="true" /> <span aria-hidden="true">EXCAVATORS</span><i aria-hidden="true" /> <span aria-hidden="true">COMMERCIAL EQUIPMENT</span><i aria-hidden="true" />
          </div>
        </div>

        <FeaturedCarousel listings={listings} onOpen={setSelected} />

        <section className="category-section" aria-labelledby="category-title">
          <div className="section-heading-row"><h2 id="category-title">{t("results.looking")}</h2><p>{t("results.oneMarket")}</p></div>
          <div className="category-ledger">
            {categories.slice(1).map((category, index) => {
              const Icon = categoryIcons[index + 1];
              const count = listings.filter((item) => item.category === category.id && groupOfListing(item) !== "motorcycles").length;
              return <button type="button" key={category.id} onClick={() => chooseCategory(category.id)}><Icon aria-hidden="true" /><span>{category.shortLabel}</span><small>{String(count).padStart(2, "0")} {t("results.listings")}</small><ArrowRight aria-hidden="true" /></button>;
            })}
          </div>
          <button type="button" className="punjab-entry" onClick={() => { setCountry("IN"); setBrowseRegion("PB"); setFilters({ ...withGroup(filters, "farm"), bodyType: "tractor" }); scrollToInventory(); }}>
            <Tractor aria-hidden="true" />
            <span><strong>{t("farm.punjabTractors")}</strong><small>{t("farm.punjabHint")}</small></span>
            <ArrowRight aria-hidden="true" />
          </button>
        </section>

        <section className="inventory-section" id="inventory" aria-labelledby="inventory-title">
          <div className="inventory-heading">
            <div><span className="mono-label">AVAILABLE NOW / {String(listings.length).padStart(2, "0")}</span><h2 id="inventory-title">{t("results.explore")}</h2><p>{t("results.sampleNote")}</p></div>
            <button type="button" className="mobile-filter-trigger" onClick={() => setFiltersOpen(true)}><SlidersHorizontal size={19} /> {t("results.filters")}</button>
          </div>
          <div className="inventory-layout">
            <aside className="desktop-filters" aria-label="Listing filters"><FilterPanel filters={filters} onChange={setFilters} onClear={clearFilters} /></aside>
            <div className="inventory-results">
              <div className="results-toolbar">
                <p aria-live="polite"><strong>{filtered.length}</strong> {savedOnly ? `${t("results.savedWord")} ` : ""}{t("results.results")} {query && <span>{t("results.for")} “{query}”</span>}</p>
                <label>{t("results.sort")}<select value={sort} onChange={(e) => setSort(e.target.value)}><option value="featured">{t("results.featured")}</option><option value="newest">{t("results.newest")}</option><option value="price-low">{t("results.low")}</option><option value="price-high">{t("results.high")}</option></select></label>
              </div>
              {savedOnly && <div className="active-filter"><Heart size={16} fill="currentColor" /> Showing saved listings <button type="button" onClick={() => setSavedOnly(false)}>Show all</button></div>}
              {listingsQuery.isLoading ? (
                <div className="listing-grid" aria-label="Loading listings">{[1, 2, 3, 4, 5, 6].map((item) => <div className="listing-skeleton" key={item} />)}</div>
              ) : listingsQuery.isError ? (
                <div className="empty-state"><h3>{t("results.failTitle")}</h3><p>{t("results.failBody")}</p><button type="button" className="primary-button" onClick={() => listingsQuery.refetch()}>{t("results.retry")}</button></div>
              ) : filtered.length ? (
                <div className="listing-grid">{filtered.map((listing) => <ListingCard key={listing.id} listing={listing} saved={favoriteIds.includes(listing.id)} onSave={saveListing} onOpen={setSelected} />)}</div>
              ) : (
                <div className="empty-state"><Search size={38} /><h3>{t("results.emptyTitle")}</h3><p>{t("results.emptyBody")}</p><button type="button" className="primary-button" onClick={clearFilters}>{t("results.clear")}</button></div>
              )}
            </div>
          </div>
        </section>

        <section className="how-section" id="how-it-works" aria-labelledby="how-title">
          <div className="how-intro"><span className="mono-label">SELLER'S ROUTE</span><h2 id="how-title">Your listing.<br />Live in three steps.</h2><p>No complicated packages. Cars, light vehicles and motorcycles list free; commercial trucks have a small listing fee; dealers get an unlimited plan.</p></div>
          <div className="steps-ledger">
            <div><span>01</span><div><h3>Create your ad</h3><p>Choose a category, add the details and upload up to 8 clear photos.</p></div></div>
            <div><span>02</span><div><h3>Choose your placement</h3><p>Add an optional promotion: featured in search, the front-page banner, or both.</p></div></div>
            <div><span>03</span><div><h3>Connect with buyers</h3><p>Receive enquiries and manage your active or sold listings from your dashboard.</p></div></div>
          </div>
        </section>

        <PromoTiers />

        <PricingSection />

        <section className="safety-section" id="safety" aria-labelledby="safety-title">
          <div><ShieldCheck aria-hidden="true" /><h2 id="safety-title">Trade smart.<br />Stay safe.</h2></div>
          <div className="safety-tips"><p><FileCheck2 />Inspect the vehicle or equipment and verify ownership documents before paying.</p><p><MapPin />Meet in a safe public place and never send a deposit to an unverified seller.</p><p><Truck />Desi Truck Trader does not inspect, own or guarantee listed items.</p></div>
        </section>

        <div className="partner-strips">
          <VinCheckStrip />
          <DesiLoadsPromo />
        </div>
      </main>

      <SiteFooter />

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="listing-dialog" showCloseButton>
          <DialogTitle className="sr-only">{selected?.title ?? "Listing details"}</DialogTitle>
          <DialogDescription className="sr-only">Vehicle details and seller contact form</DialogDescription>
          {selected && <ListingDetails key={selected.id} listing={selected} />}
        </DialogContent>
      </Dialog>

      <Dialog open={filtersOpen} onOpenChange={setFiltersOpen}>
        <DialogContent className="filter-dialog">
          <DialogTitle>{t("results.filterTitle")}</DialogTitle>
          <DialogDescription>{t("results.filterHelp")}</DialogDescription>
          <FilterPanel filters={filters} onChange={setFilters} onClear={clearFilters} />
          <button type="button" className="primary-button" onClick={() => setFiltersOpen(false)}>{t("results.show", { count: filtered.length })}</button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
