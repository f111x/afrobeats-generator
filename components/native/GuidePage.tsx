import type { NativeRouteProps } from "./registry";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { Inline } from "@/components/site/Inline";
import { uiStringsFor } from "@/lib/ui-strings";

type Item = { title?: string; body?: string };
type Section = {
  id: string;
  title?: string;
  body?: string;
  layout?: "table";
  narrow?: boolean;
  items?: Item[];
};
type Cta = { label?: string; href?: string; primary?: boolean };
type FaqEntry = { question: string; answer?: string };
type Page = {
  h1?: string;
  heroText?: string;
  ctas?: Cta[];
  sections?: Section[];
  faq?: FaqEntry[];
};

/**
 * The step-by-step guide page. Same band structure as the other secondary
 * pages: a hero band with the page's own call to the tool, one band per
 * section, then the questions band. Its words come straight from
 * content/how-to-make-an-afrobeats-beat.json.
 */
export default function GuidePage({ route, content, config }: NativeRouteProps) {
  const language = (config as unknown as { language?: string }).language ?? "en";
  const t = uiStringsFor(language);
  const page = content as unknown as Page;
  const path = (route as unknown as { path?: string }).path ?? "/how-to-make-an-afrobeats-beat/";
  const sections = page.sections ?? [];
  const ctas = (page.ctas ?? []).filter((cta) => cta.href);
  const faq = page.faq ?? [];
  // Keep the questions band in step with the last section's fill.
  const faqBandClass = sections.length % 2 === 0 ? "band band-alt" : "band";

  return (
    <>
      <a className="skip-link" href="#main">
        {t.skipToContent}
      </a>
      <SiteHeader config={config} strings={t} path={path} />
      <main id="main" className="page-main">
        <section className="hero-band" aria-labelledby="page-title">
          <div className="container">
            <h1 id="page-title">{page.h1}</h1>
            {page.heroText ? (
              <p className="band lede" style={{ padding: 0 }}>
                <Inline text={page.heroText} />
              </p>
            ) : null}
            {ctas.length ? (
              <p style={{ marginTop: "22px" }}>
                {ctas.map((cta) => (
                  <a key={cta.href} className="page-cta" href={cta.href}>
                    {cta.label}
                  </a>
                ))}
              </p>
            ) : null}
          </div>
        </section>

        {sections.map((section, index) => (
          <section
            key={section.id}
            id={section.id}
            className={`band${index % 2 === 0 ? " band-alt" : ""}${section.narrow ? " band-narrow" : ""}`}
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
                section.layout === "table" ? (
                  <table className="band-table">
                    <tbody>
                      {section.items.map((item, itemIndex) => (
                        <tr key={`${section.id}-${itemIndex}`}>
                          {item.title ? <th scope="row">{item.title}</th> : null}
                          <td>
                            <Inline text={item.body} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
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
                )
              ) : null}
            </div>
          </section>
        ))}

        {faq.length ? (
          <section className={faqBandClass} id="faq" aria-labelledby="faq-title">
            <div className="container">
              <h2 id="faq-title">{t.faqTitle}</h2>
              <div className="faq-list">
                {faq.map((entry) => (
                  <details className="faq-item" key={entry.question}>
                    <summary>{entry.question}</summary>
                    <p>
                      <Inline text={entry.answer} />
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter config={config} strings={t} />
    </>
  );
}
