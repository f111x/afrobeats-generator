// The site's own visual recipe, written by the design stage and owned by the
// site's engineer from then on. PageRenderer links it in every page's <head>.
// The page's geometry is the platform's layout kit (app/frame.css); the site's
// look is this recipe and the styles its engineer writes. Rules that fetch,
// execute or cover the page are not allowed in it.
export const recipeStyles: string = ":root{--on-accent:#171310;--field-edge:#8A6B42;--drum:#E8A33D;--bass:#A8B060;--melody:#D97B6C;--chord:#F0C060;--cell:#2E261D}body{background:var(--background);color:var(--text)}h1,h2,h3{font-weight:600}.ss-tool{background:var(--surface);border:0;border-top:2px solid var(--accent);border-radius:20px}.ss-primary{background:var(--accent);color:var(--on-accent);border-radius:10px}.ss-field{border-color:var(--field-edge)}.grid-step{background:var(--cell);border-radius:4px}.grid-step.is-lit.drums{background:var(--drum)}.grid-step.is-lit.bass{background:var(--bass)}.grid-step.is-lit.melody{background:var(--melody)}.grid-step.is-lit.chord{background:var(--chord)}";
