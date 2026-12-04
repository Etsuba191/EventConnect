# Week 4 Technical Verification

**Verification date:** November 26, 2026

**Environment:** Local Vite app, Chromium browser, Node.js 20.19.4

## Implementation

- Moved the six fictional sample events into `src/data/events.json`. Event names, organizers, and venue descriptions are illustrative and do not claim real events or organizations.
- Added an asynchronous local-data loader and record validator. It validates required fields, date/category/ID shapes, registration availability, and unique IDs; invalid records are skipped individually. Unsupported optional values are omitted, and the loader rejects malformed top-level data.
- Added loading, empty, retryable failure, partial-data warning, and success states. The loader is injectable so rejected reads and recovery can be exercised without pretending local JSON is a network request.
- Added safe image URL filtering and a fallback for absent or failed images. Event descriptions and other text remain normal React text, not executable HTML.
- Kept search, filters, details, and the browser-local registration demo. A valid registration remains in `localStorage` for that event in the same browser and is not sent to a server.

## Required data-state tests

| Scenario | Verification | Result |
| --- | --- | --- |
| Normal data | `loadEvents()` parsed all six records; the Events page rendered six cards with unique IDs. | Pass |
| Empty data | Injected an empty list; the page showed a helpful empty state and reload action. | Pass |
| Missing/invalid fields | A record missing required fields was skipped; invalid optional fields were ignored, an unsafe image path used the fallback, and text rendered literally. | Pass |
| Failed loading | An injected loader rejection showed an error; retry called the loader again and rendered the six valid events. | Pass |

## Week 3 regression and browser checks

- Automated suite: **8 tests passed**, including loading, empty, invalid records, error/retry, search/no-results filters, registration validation, registration-unavailable behavior, and local persistence after remount.
- Browser routes checked: Home, Events, About, event details, and an unknown event ID with its return-to-events link.
- Search and filters: blank search showed all six; a no-match query showed the no-results feedback; clearing it restored the list. Combined Technology + Online + Free filters produced no results.
- Registration: blank fields and an invalid email showed field errors; a valid demo registration showed confirmation and remained visible after reloading the same event URL.
- Responsive sizes: CSS viewport widths 360, 768, and 1440 px had matching document/body widths (no horizontal overflow). No broken event images were observed at these widths.
- Accessibility basics: inputs and filters had accessible names; status/error feedback was exposed through live/status roles. A keyboard Tab reached the search input, then its Clear button; Enter cleared the search and restored all six events. The mobile navigation button exposed its expanded state and opened the page links.
- Browser console: **0 errors and 0 warnings** during the browser run.
- Deployment: Vercel production deployment `dpl_64B1TQC7eNMFrBetjKsnKboYPHwQ` reached **Ready** and was promoted to the existing production alias. The Home page and direct `/events/live-music-festival` URL loaded after deployment; the `/events` route was also verified after adding the SPA rewrite.

See [the verified Events listing screenshot](./screenshots/10-week4-events-listing.png).

## Files changed or created

- Data and loading: `src/data/events.json`, `src/data/events.ts`, `src/hooks/useEventData.ts`
- UI: `src/components/EventDataState.tsx`, `src/components/EventImage.tsx`, `src/pages/Events.tsx`, `src/pages/Home.tsx`, `src/pages/EventDetails.tsx`, `src/App.css`
- Tests/tooling/deploy: `src/data/events.test.tsx`, `package.json`, `package-lock.json`, `vite.config.ts`, `vercel.json`, `.gitignore`
- Documentation/evidence: `README.md`, `docs/week-4-technical-verification.md`, `docs/screenshots/10-week4-events-listing.png`

## Validation and limitations

- `npm run test`: passed (8 tests).
- `npm run lint`: passed.
- `npm run build`: passed, including TypeScript checking and production bundling.
- `npm audit --omit=dev`: 0 production dependency vulnerabilities. The full development dependency tree reports 9 moderate advisories in the ESLint/TypeScript-ESLint `minimatch` chain; no production dependency is affected.
- The catalog and dates are static sample content and require manual maintenance. Event images use external Unsplash URLs and require connectivity; the UI falls back if an image cannot load.
- Registration stores name and email in this browser's local storage only. It is not a real booking or secure registration system; do not enter real personal information.
- The first deployment check exposed that direct `/events` navigation returned 404 because the SPA rewrite configuration was outside the Git/Vercel project root. Added `vercel.json` inside the project, redeployed, and verified the listing and a detail route directly on production.
- The production deployment was made from the local working tree. No GitHub commit or push was made, so the repository source has not yet been updated to match that deployment.
