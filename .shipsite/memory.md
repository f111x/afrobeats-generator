# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
- 2026-12-16 · lib/shipsite-funnel.js is the platform's one funnel delegate: write it from the selling-funnel contract (owner-accounts.md, "The selling funnel": eventAliases, installShipsiteFunnel, its moment list and checks are what Q — why: Build check failed with two Module-not-found errors for lib/shipsite-funnel because the runtime .js was missing while its .d.ts was committed; the approved plan says the build writes this delegate into every tree and to never copy or rewrite it. Decision: a bu (from run_87ea7ab1-587)

## Product decisions
- 2026-12-16 · Maker chose build: next build passes: the runtime module lib/shipsite-funnel.js exists and both importers resolve it — components/SiteEvents.tsx:13 ('../lib/shipsite-funnel') and — why: The build check fails on two identical module-not-found errors, both for lib/shipsite-funnel, which does not exist as a runtime .js in the tree while its .d.ts is committed. This is a code/build defect (a broken state in the built tree), no (from run_87ea7ab1-587)

## Open issues
- 2026-12-16 · lib/shipsite-funnel.js is missing while its lib/shipsite-funnel.d.ts is committed, so tsc passes and next build fails with "Module not found: Can't resolve '../lib/shipsite-funnel'". Do not author that file — write_file  — why: The .d.ts answers the type check, so the gap is invisible to quick_check scope=types and only surfaces at build time. Two importers need the runtime module: lib/shipsite-events.ts (eventAliases) and components/SiteEvents.tsx (installShipsiteFunnel). (from run_87ea7ab1-587)

## Lessons
- 2026-12-17 · components/SiteAnalytics.tsx: the GA4 gtag must be `function () { window.dataLayer.push(arguments); }`, never a rest-parameter function. — why: gtag.js reads each dataLayer entry as an arguments object and ignores an Array, so a rest-parameter gtag (which pushes an array) loads the tag but GA4 records nothing — measured 2026-12-17: before, no google-analytics.com hit; after, a page_view collect with t (from run_63d41ff3-71d)
