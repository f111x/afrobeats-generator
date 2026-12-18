// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.
//
// The site's to write and extend.

/** Every string the site's code uses, in the primary language. */
const primary = {
  // Chrome
  skipToContent: "Skip to main content",
  lastUpdated: "Last updated {date}",
  menuOpen: "Open menu",
  menuClose: "Close menu",
  menuLabel: "Menu",
  footerNavLabel: "Footer",

  // The groove generator
  grooveStyleLabel: "Style preset",
  grooveStyleHint: "Three Afrobeats styles. The sound changes the moment you switch.",
  grooveNotReady: "Pick a style first",
  grooveStart: "Make a beat now",
  grooveWorking: "Building the groove",
  grooveWorkingStep: "Synthesizing drums, bass and chords in this tab",
  grooveReady: "Groove ready",
  groovePlay: "Play",
  groovePause: "Pause",
  groovePlayAria: "Play the groove",
  groovePauseAria: "Pause the groove",
  grooveSeekLabel: "Playhead",
  grooveSeekAria: "Move the playhead through the bar",
  grooveStepValue: "Step {step} of 16",
  grooveDownload: "Download WAV",
  grooveReset: "Start again",
  grooveSummary: "{style} groove · {drumHits} drum hits · {chordSteps} chord steps",
  grooveBpm: "{bpm} BPM",
  grooveEmpty: "Pick a style and make the beat. The 16-step groove appears here.",
  grooveHint: "The sound is synthesized in this tab. Nothing is uploaded.",
  grooveError: "This browser could not start audio. Try a current Chrome, Firefox, Safari or Edge.",
  grooveRowDrums: "Drums",
  grooveRowBass: "Bass",
  grooveRowMelody: "Melody",
  grooveRowChords: "Chords",
  grooveStepAria: "Step {step}",
  grooveBarLabel: "16-step groove",
  grooveLoopNote: "One bar, looped.",

  // Contact form
  contactEmailLabel: "Your email",
  contactEmailHint: "We reply to this address.",
  contactMessageLabel: "Your message",
  contactMessageHint: "Tell us what you need, with the details that let us act on it.",
  contactSend: "Send message",
  contactSending: "Sending",
  contactSent: "Thanks — your message is stored and we will reply by email.",
  contactFailed: "We could not store your message just now. Please try again.",
  contactInvalid: "Add an email address and a message before sending.",
  contactNameLabel: "Your name",
  contactSubjectLabel: "Subject",
  contactSubjectOther: "Something else",

  // Page furniture
  faqTitle: "Questions about the generator",
  policyQuestionsTitle: "Questions about this policy",
  policyQuestionsBody: "Write through the contact form and we will answer by email.",
  policyQuestionsCta: "Contact us",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
