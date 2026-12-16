import type { ReactNode } from "react";
import type { SiteConfig } from "@/lib/site-config";
import { Inline } from "@/components/site/Inline";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import type { UiStrings } from "@/lib/ui-strings";

type Item = { title?: string; body?: string };
type Section = { id: string; title?: string; body?: string; items?: Item[] };

/** Shared reading layout for the three policy pages: title, stated scope, then the sections in order. */
export function PolicyDoc({
  h1,
  heroText,
  sections,
  config,
  strings: t,
  path,
}: {
  h1?: string;
  heroText?: string;
  sections: Section[];
  config: SiteConfig;
  strings: UiStrings;
  path: string;
}): ReactNode {
  return (
    <>
      <a className="skip-link" href="#main">
        {t.skipToContent}
      </a>
      <SiteHeader config={config} strings={t} path={path} />
      <main id="main" className="page-main">
        <section className="hero-band" aria-labelledby="page-title">
          <div className="container">
            <h1 id="page-title">{h1}</h1>
            {heroText ? (
              <p className="band lede" style={{ padding: 0 }}>
                <Inline text={heroText} />
              </p>
            ) : null}
          </div>
        </section>

        {sections.map((section, index) => (
          <section
            key={section.id}
            id={section.id}
            className={`band${index % 2 === 0 ? " band-alt" : ""}`}
            aria-labelledby={`${section.id}-title`}
          >
            <div className="container">
              {section.title ? <h2 id={`${section.id}-title`}>{section.title}</h2> : null}
              {section.body ? (
                <p>
                  <Inline text={section.body} />
                </p>
              ) : null}
              {section.items?.length ? (
                <div className="band-items">
                  {section.items.map((item, itemIndex) => (
                    <div className="band-item" key={`${section.id}-${itemIndex}`}>
                      {item.title ? <h3>{item.title}</h3> : null}
                      <p>
                        <Inline text={item.body} />
                      </p>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </section>
        ))}

        <section className="band" id="policy-contact" aria-labelledby="policy-contact-title">
          <div className="container">
            <h2 id="policy-contact-title">{t.policyQuestionsTitle}</h2>
            <p>{t.policyQuestionsBody}</p>
            <p>
              <a className="page-cta" href="/contact/">
                {t.policyQuestionsCta}
              </a>
            </p>
          </div>
        </section>
      </main>
      <SiteFooter config={config} strings={t} />
    </>
  );
}
