import type { NativeRouteProps } from "./registry";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { Inline } from "@/components/site/Inline";
import { imageDerivatives } from "@/lib/images";
import { uiStringsFor } from "@/lib/ui-strings";
import { GrooveTool } from "./GrooveTool";

type Item = { title?: string; body?: string };
type Media = { src: string; alt: string; caption?: string; full?: boolean };
type Section = {
  id: string;
  title?: string;
  body?: string;
  layout?: "table";
  items?: Item[];
  media?: Media;
};
type Page = {
  h1?: string;
  dateModified?: string;
  heroText?: string;
  sections?: Section[];
  faq?: { question: string; answer: string }[];
  ctas?: { label: string; href: string; primary?: boolean }[];
  endCta?: { title?: string; body?: string };
};

function BandFigure({ media }: { media: Media }) {
  const derivatives = imageDerivatives(media.src);
  return (
    <figure className="band-figure">
      {derivatives ? (
        <picture>
          {derivatives.sources.map((source) => (
            <source key={source.type} type={source.type} srcSet={source.srcSet} />
          ))}
          <img
            src={media.src}
            alt={media.alt}
            width={derivatives.width}
            height={derivatives.height}
            loading="lazy"
            decoding="async"
          />
        </picture>
      ) : (
        <img src={media.src} alt={media.alt} loading="lazy" decoding="async" />
      )}
      {media.caption ? <figcaption>{media.caption}</figcaption> : null}
    </figure>
  );
}

export default function HomePage({ route, content, config }: NativeRouteProps) {
  const language = (config as unknown as { language?: string }).language ?? "en";
  const t = uiStringsFor(language);
  const page = content as unknown as Page;
  const path = (route as unknown as { path?: string }).path ?? "/";
  const lastModified = page.dateModified ?? (route as unknown as { lastModified?: string }).lastModified ?? "";
  const sections = page.sections ?? [];
  const faq = page.faq ?? [];
  const endCta = page.endCta ?? null;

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
            <GrooveTool strings={t} />
            {page.heroText ? (
              <p className="lede band-lede">
                <Inline text={page.heroText} />
              </p>
            ) : null}
          </div>
        </section>

        {sections.map((section, index) => {
          const media = section.media ?? null;
          const bandContent = (
            <>
              {section.title ? (
                <h2 id={`${section.id}-title`}>{section.title}</h2>
              ) : null}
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
            </>
          );

          return (
            <section
              key={section.id}
              id={section.id}
              className={`band${index % 2 === 1 ? " band-alt" : ""}`}
              aria-labelledby={`${section.id}-title`}
            >
              <div className="container">
                {media && !media.full ? (
                  <div className="band-row">
                    <div className="band-prose">{bandContent}</div>
                    <BandFigure media={media} />
                  </div>
                ) : (
                  <>
                    {bandContent}
                    {media ? <BandFigure media={media} /> : null}
                  </>
                )}
                {section.id === "closing" && page.ctas?.length
                  ? page.ctas.map((cta) => (
                      <p key={cta.label} style={{ marginTop: "18px" }}>
                        <a className="page-cta" href={cta.href}>
                          {cta.label}
                        </a>
                      </p>
                    ))
                  : null}
              </div>
            </section>
          );
        })}

        {faq.length ? (
          <section className="band band-alt" id="faq" aria-labelledby="faq-title">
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

        {endCta ? (
          <section className="band" id="end-cta" aria-labelledby="end-cta-title">
            <div className="container">
              {endCta.title ? <h2 id="end-cta-title">{endCta.title}</h2> : null}
              {endCta.body ? (
                <p>
                  <Inline text={endCta.body} />
                </p>
              ) : null}
              <p style={{ marginTop: "18px" }}>
                <a className="page-cta" href="#groove-tool">
                  {t.grooveNotReady}
                </a>
              </p>
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter config={config} strings={t} />
    </>
  );
}