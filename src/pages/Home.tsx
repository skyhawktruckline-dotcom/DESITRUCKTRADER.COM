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
import { useCountry } from "@/hooks/useCountry";
import { categories, type ListingView } from "@contracts/marketplace";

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
  const [country] = useCountry();
  // The server filters by the chosen country; the state/province filter is applied below so switching it is instant.
  const listingsQuery = trpc.listings.list.useQuery({ country });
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
    if (group === "commercial-trucks" || group === "cars-light" || group === "motorcycles") {
      setFilters(withGroup(emptyFilters, group));
      setQuery("");
      setSavedOnly(false);
    }
  }

  // Changing country clears the state/province (it belongs to the old country).
  const [appliedCountry, setAppliedCountry] = useState(country);
  if (country !== appliedCountry) {
    setAppliedCountry(country);
    setFilters((current) => ({ ...current, region: "" }));
  }

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const locationNeedle = filters.location.trim().toLowerCase();
    const maxPrice = filters.maxPrice ? Number(filters.maxPrice) : Infinity;
    const result = listings.filter((item) => {
      const searchable = `${item.title} ${item.make} ${item.model} ${item.location} ${item.category}`.toLowerCase();
      return (!needle || searchable.includes(needle)) &&
        (filters.category === "all" || item.category === filters.category) &&
        (filters.group === "all" || groupOfListing(item) === filters.group) &&
        (!filters.bodyType || item.bodyType === filters.bodyType) &&
        (!filters.make || item.make.toLowerCase() === filters.make.toLowerCase()) &&
        (!filters.model || item.model.toLowerCase().includes(filters.model.toLowerCase())) &&
        item.price <= maxPrice &&
        (!filters.region || item.region === filters.region) &&
        (!locationNeedle || item.location.toLowerCase().includes(locationNeedle)) &&
        (!filters.condition || item.condition === filters.condition) &&
        (!savedOnly || favoriteIds.includes(item.id));
    });
    return [...result].sort((a, b) => {
      if (sort === "price-low") return a.price - b.price;
      if (sort === "price-high") return b.price - a.price;
      if (sort === "newest") return b.createdAt.getTime() - a.createdAt.getTime();
      return Number(b.featured) - Number(a.featured) || b.createdAt.getTime() - a.createdAt.getTime();
    });
  }, [listings, query, filters, savedOnly, favoriteIds, sort]);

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
            <div className="hero-status"><span className="status-dot" /> {country === "US" ? "Nationwide across the US" : "Canada-wide marketplace"} <span>{country === "US" ? "ALL 50 STATES · PRICES IN USD" : "ALL PROVINCES · PRICES IN CAD"}</span></div>
            <h1 id="hero-title">TRUCKS. VEHICLES.<br /><span>MACHINERY.</span></h1>
            <div className="hero-lower">
              <div className="hero-search-zone">
                <p>From the daily drive and the weekend ride to the heavy haul{country === "US" ? ", coast to coast" : ", from BC to the Maritimes"}.<br />Find it. Sell it. Get moving.</p>
                <div className="hero-vehicle-picker">
                  <VehicleGroupTabs variant="dark" allowAll value={filters.group as VehicleGroupId | "all"} onChange={(group) => setFilters(withGroup(filters, group))} />
                  <FilterCascade filters={filters} onChange={setFilters} idPrefix="hero" variant="dark" />
                </div>
                <form className={`hero-search${filters.group === "all" ? "" : " hero-search-compact"}`} onSubmit={search}>
                  <label className="hero-query"><Search size={21} aria-hidden="true" /><span className="sr-only">Search inventory</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Make, model or keyword" /></label>
                  {filters.group === "all" && <label className="hero-category"><span className="sr-only">Category</span><select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>{categories.map((category) => <option value={category.id} key={category.id}>{category.shortLabel}</option>)}</select><ChevronDown size={17} aria-hidden="true" /></label>}
                  <button type="submit" aria-label="Search listings"><ArrowRight /></button>
                </form>
                <div className="hero-proof"><span><Check size={16} /> Commercial trucks</span><span><Check size={16} /> Cars &amp; light vehicles</span><span><Check size={16} /> Motorcycles</span><span><Check size={16} /> Parts &amp; services</span></div>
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
          <div className="section-heading-row"><h2 id="category-title">What are you looking for?</h2><p>One marketplace for work and everyday life.</p></div>
          <div className="category-ledger">
            {categories.slice(1).map((category, index) => {
              const Icon = categoryIcons[index + 1];
              const count = listings.filter((item) => item.category === category.id && groupOfListing(item) !== "motorcycles").length;
              return <button type="button" key={category.id} onClick={() => chooseCategory(category.id)}><Icon aria-hidden="true" /><span>{category.shortLabel}</span><small>{String(count).padStart(2, "0")} listings</small><ArrowRight aria-hidden="true" /></button>;
            })}
          </div>
        </section>

        <section className="inventory-section" id="inventory" aria-labelledby="inventory-title">
          <div className="inventory-heading">
            <div><span className="mono-label">AVAILABLE NOW / {String(listings.length).padStart(2, "0")}</span><h2 id="inventory-title">Explore the marketplace</h2><p>Launch inventory includes clearly marked sample listings.</p></div>
            <button type="button" className="mobile-filter-trigger" onClick={() => setFiltersOpen(true)}><SlidersHorizontal size={19} /> Filters</button>
          </div>
          <div className="inventory-layout">
            <aside className="desktop-filters" aria-label="Listing filters"><FilterPanel filters={filters} onChange={setFilters} onClear={clearFilters} /></aside>
            <div className="inventory-results">
              <div className="results-toolbar">
                <p aria-live="polite"><strong>{filtered.length}</strong> {savedOnly ? "saved " : ""}results {query && <span>for “{query}”</span>}</p>
                <label>Sort by<select value={sort} onChange={(e) => setSort(e.target.value)}><option value="featured">Featured first</option><option value="newest">Newest first</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label>
              </div>
              {savedOnly && <div className="active-filter"><Heart size={16} fill="currentColor" /> Showing saved listings <button type="button" onClick={() => setSavedOnly(false)}>Show all</button></div>}
              {listingsQuery.isLoading ? (
                <div className="listing-grid" aria-label="Loading listings">{[1, 2, 3, 4, 5, 6].map((item) => <div className="listing-skeleton" key={item} />)}</div>
              ) : listingsQuery.isError ? (
                <div className="empty-state"><h3>Inventory couldn't load</h3><p>Please check your connection and try again.</p><button type="button" className="primary-button" onClick={() => listingsQuery.refetch()}>Try again</button></div>
              ) : filtered.length ? (
                <div className="listing-grid">{filtered.map((listing) => <ListingCard key={listing.id} listing={listing} saved={favoriteIds.includes(listing.id)} onSave={saveListing} onOpen={setSelected} />)}</div>
              ) : (
                <div className="empty-state"><Search size={38} /><h3>No exact matches</h3><p>Try another keyword or clear your filters to see more inventory.</p><button type="button" className="primary-button" onClick={clearFilters}>Clear filters</button></div>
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
          <DialogTitle>Filter inventory</DialogTitle>
          <DialogDescription>Refine by category, price, condition and location.</DialogDescription>
          <FilterPanel filters={filters} onChange={setFilters} onClear={clearFilters} />
          <button type="button" className="primary-button" onClick={() => setFiltersOpen(false)}>Show {filtered.length} results</button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
