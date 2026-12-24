import { useEffect, type MouseEvent, type ReactNode } from "react";
import { useLocation } from "react-router";
import { MarketplaceHeader } from "@/components/MarketplaceHeader";
import { SiteFooter } from "@/components/SiteFooter";
import "./legal-page.css";

export type LegalSection = {
  /** Anchor id, e.g. "1-information-we-collect" */
  id: string;
  /** Short title shown in the Contents list */
  toc: string;
  /** Numbered heading shown above the section */
  heading: string;
  body: ReactNode;
};

type Props = {
  eyebrow: string;
  title: string;
  intro: ReactNode;
  sections: LegalSection[];
  closing?: ReactNode;
  updated?: string;
};

export function LegalPage({ eyebrow, title, intro, sections, closing, updated = "December 10, 2026" }: Props) {
  const { hash, pathname } = useLocation();

  useEffect(() => {
    document.title = `${title} | Desi Truck Trader`;
  }, [title]);

  // Scroll to the section in the URL (#...), or to the top when the page opens.
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) {
        target.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [hash, pathname]);

  // Contents links: scroll smoothly without adding a history entry.
  const jumpTo = (id: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="legal-shell">
      <MarketplaceHeader />

      <main>
        <section className="legal-hero" aria-labelledby="legal-title">
          <div className="legal-hero-inner">
            <span className="legal-eyebrow">{eyebrow}</span>
            <h1 id="legal-title">{title}</h1>
            <p className="legal-meta">
              <span>Desi Truck Trader (desitrucktrader.com)</span>
              <span>Last updated: {updated}</span>
            </p>
            <div className="legal-intro">{intro}</div>
          </div>
        </section>

        <div className="legal-layout">
          <nav className="legal-toc" aria-labelledby="legal-contents">
            <h2 id="legal-contents">Contents</h2>
            <ol>
              {sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} onClick={jumpTo(section.id)}>
                    {section.toc}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="legal-content">
            {sections.map((section) => (
              <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`}>
                <h2 id={`${section.id}-title`}>{section.heading}</h2>
                {section.body}
              </section>
            ))}
            {closing && (
              <>
                <hr />
                <div className="legal-closing">{closing}</div>
              </>
            )}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
