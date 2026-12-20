import type { NativeRouteProps } from "./registry";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { Inline } from "@/components/site/Inline";
import { PRESETS, STEP_COUNT, type GroovePreset, type StyleId } from "@/lib/groove";
import { uiStringsFor, type UiStrings } from "@/lib/ui-strings";

type Item = { title?: string; body?: string };
type Figure = { preset?: string; caption?: string };
type Section = {
  id: string;
  title?: string;
  body?: string;
  layout?: "table";
  aside?: boolean;
  figure?: Figure;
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

const ROWS = ["drums", "bass", "melody", "chords"] as const;
type RowId = (typeof ROWS)[number];

function cellOn(preset: GroovePreset, row: RowId, step: number): boolean {
  if (row === "drums") return preset.drum[step] > 0;
  if (row === "bass") return preset.bass[step] !== null;
  if (row === "melody") return preset.melody[step] !== null;
  return Math.floor(step / 4) < preset.chords.length;
}

function rowLabel(t: UiStrings, row: RowId): string {
  if (row === "drums") return t.grooveRowDrums;
  if (row === "bass") return t.grooveRowBass;
  if (row === "melody") return t.grooveRowMelody;
  return t.grooveRowChords;
}

/** The generator's own 16-step grid, drawn in code from the same preset data the
 *  tool plays, so a long prose section keeps a picture of what it explains. */
function GrooveFigure({ strings: t, figure }: { strings: UiStrings; figure: Figure }) {
  const presetId = figure.preset as StyleId;
  const preset = PRESETS[presetId] ?? PRESETS.tiwa;
  return (
    <figure className="groove-figure">
      <div className="groove-grid" role="img" aria-label={figure.caption ?? preset.label}>
        {ROWS.map((row) => (
          <div className="groove-row" key={row}>
            <span className="groove-row-label">{rowLabel(t, row)}</span>
            <div className="groove-cells">
              {Array.from({ length: STEP_COUNT }, (_, step) => {
                const on = cellOn(preset, row, step);
                const tone = row === "chords" ? "chord" : row;
                return (
                  <span
                    key={step}
                    aria-hidden="true"
                    className={`grid-step${on ? ` is-lit ${tone}` : ""}`}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
      {figure.caption ? <figcaption>{figure.caption}</figcaption> : null}
    </figure>
  );
}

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

  const sectionItems = (section: Section) =>
    section.items?.length ? (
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
    ) : null;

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
            className={`band${index % 2 === 0 ? " band-alt" : ""}`}
            aria-labelledby={`${section.id}-title`}
          >
            <div className="container">
              {section.title ? <h2 id={`${section.id}-title`}>{section.title}</h2> : null}
              {section.aside ? (
                <div className="band-row">
                  <div className="band-prose">
                    {section.body ? (
                      <p>
                        <Inline text={section.body} />
                      </p>
                    ) : null}
                  </div>
                  <div className="band-aside">{sectionItems(section)}</div>
                </div>
              ) : (
                <>
                  {section.body ? (
                    <p>
                      <Inline text={section.body} />
                    </p>
                  ) : null}
                  {sectionItems(section)}
                </>
              )}
              {section.figure ? <GrooveFigure strings={t} figure={section.figure} /> : null}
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
