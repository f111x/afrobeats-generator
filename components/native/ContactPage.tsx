import type { NativeRouteProps } from "./registry";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { Inline } from "@/components/site/Inline";
import { uiStringsFor } from "@/lib/ui-strings";
import { ContactForm } from "./ContactForm";

type Item = { title?: string; body?: string };
type Section = { id: string; title?: string; body?: string; items?: Item[] };
type Page = { h1?: string; heroText?: string; sections?: Section[] };

export default function ContactPage({ route, content, config }: NativeRouteProps) {
  const language = (config as unknown as { language?: string }).language ?? "en";
  const t = uiStringsFor(language);
  const page = content as unknown as Page;
  const path = (route as unknown as { path?: string }).path ?? "/contact/";
  const sections = page.sections ?? [];
  const subjects = sections.find((section) => section.id === "subjects")?.items ?? [];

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
            <div style={{ marginTop: "22px" }}>
              <ContactForm
                strings={t}
                endpoint="/api/_site/contact"
                subjects={[
                  ...subjects.map((item, index) => ({
                    value: `subject-${index}`,
                    label: item.title ?? `Subject ${index + 1}`,
                  })),
                  { value: "other", label: t.contactSubjectOther },
                ]}
              />
            </div>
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
      </main>
      <SiteFooter config={config} strings={t} />
    </>
  );
}
