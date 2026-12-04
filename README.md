# EventConnect — Community Events Discovery Platform

EventConnect is a community events discovery platform that helps people find, explore, and learn about upcoming events in their communities.

## Project Overview

The platform provides a simple and user-friendly way to discover community events, explore event details, and try a demo registration experience.

## Features

- Discover upcoming events from a validated local JSON catalog
- Search titles, descriptions, keywords, categories, and locations
- Filter by category, online/in-person format, and free/paid status
- View dynamic event details with invalid-event handling
- Complete a validated frontend-only demo registration
- Loading, empty, partial-data, and retryable failure states for the event catalog
- Responsive and keyboard-friendly layouts

## Pages

- Home
- Events
- Event Details
- Registration (on Event Details)
- About

## Technologies

- React
- TypeScript
- Vite
- React Router
- Vitest and Testing Library
- Playwright with Chrome and Edge, plus axe-core accessibility checks
- Git and GitHub

## Event data

The Events page and its Home-page featured cards use the local
[`src/data/events.json`](src/data/events.json) sample catalog. All six event
records, organizers, and venue descriptions are fictional examples created for
this project; they do not represent real events or organizations.

Each record uses these fields:

| Field | Required | Meaning |
| --- | --- | --- |
| `id` | Yes | Stable, unique lowercase route identifier. |
| `title` | Yes | Event title. |
| `description` | Yes | Full event description, rendered as text. |
| `category` | Yes | One of Technology, Education, Business, Arts & Culture, or Community. |
| `date` | Yes | Display date that must be parseable. |
| `location` | Yes | Sample venue or online location. |
| `organizer` | Yes | Fictional sample organizer label. |
| `registrationAvailable` | Yes | Whether the demo registration form is available. |
| `shortDescription` | No | Listing summary; falls back to `description`. |
| `startTime`, `endTime` | No | Event time details. |
| `format` | No | `Online` or `In-person`. |
| `price` | No | Non-negative numeric sample price. |
| `image` | No | HTTPS or same-site path; missing or unsafe paths use an image fallback. |
| `registrationNote` | No | Additional demo or availability disclosure. |

`loadEvents` reads the imported local JSON through an asynchronous, injectable
loader; it does not make a network request. `parseEvents` validates each
record, rejects invalid required fields and duplicate IDs, ignores unsupported
optional values, and returns valid records plus a skipped-record count. An
invalid record does not prevent other valid records from displaying. Descriptions
and other strings are rendered as ordinary React text, never as HTML.

The UI shows a loading message while the loader is pending, a success listing
for valid records, a recoverable empty state when no valid records remain, and
an error with a retry action when loading fails. A malformed top-level data
value or a rejected loader is a genuine failure; tests inject those conditions
without changing the local-data behavior.

## Local development and tests

From the project directory:

```bash
npm install
npm run dev
npm run test
npm run test:browser
npm run lint
npm run build
```

`npm run test` executes the Vitest/Testing Library suite, including data
validation, all four data states, search/filter regression, registration
validation, and browser-local registration persistence. `npm run test:browser`
starts the local Vite server and runs end-to-end checks in installed Chrome and
Edge browsers, including responsive widths and automated accessibility scans.
Install dependencies with `npm install` first. The browser test requires Google
Chrome and Microsoft Edge to be installed.

## Project Structure

```text
eventconnect/
├── docs/
│   ├── screenshots/
│   ├── week-4-technical-verification.md
│   ├── week-5-usability-testing.md
│   ├── week-5-defect-revision-log.md
│   ├── week-5-verification.md
│   └── week-5-walkthrough.md
├── e2e/
├── playwright.config.ts
├── public/
├── src/
│   ├── components/
│   ├── data/
│   │   └── events.json
│   ├── hooks/
│   └── pages/
├── package.json
├── vercel.json
└── README.md
```

## Project Status

Home, Events, About, and dynamic Event Details routes are connected through
shared responsive navigation. The event catalog and registration are local
frontend demonstrations; registration details stay in the current browser's
`localStorage` and are not submitted to a backend.

Production: [eventconnectcommunity.vercel.app](https://eventconnectcommunity.vercel.app/)
(verified December 3, 2026). Source repository:
[github.com/Etsuba191/EventConnect](https://github.com/Etsuba191/EventConnect).

See [docs/week-3-workflow.md](docs/week-3-workflow.md) for the workflow and
[docs/week-3-test-cases.md](docs/week-3-test-cases.md) for executed browser results,
limitations, and screenshot evidence.

See [docs/week-4-technical-verification.md](docs/week-4-technical-verification.md)
for Week 4 implementation and verification results.

See the [Week 5 usability testing guide](docs/week-5-usability-testing.md),
[defect and revision log](docs/week-5-defect-revision-log.md),
[responsive, browser, and accessibility verification](docs/week-5-verification.md),
and [three-minute walkthrough script](docs/week-5-walkthrough.md).

## Known limitations

- The fictional event data and dates are static and must be maintained manually.
- Event photos use external Unsplash URLs and require a network connection; a
  local fallback is shown if an image is unavailable.
- Registration is a browser-only demo: it stores name and email in local
  storage, is not shared across browsers/devices, and creates no real booking,
  payment, confirmation, or organizer notification. Do not enter real personal
  information.
- Two usability sessions were completed; both testers registered successfully
  without assistance. One suggested adding more registration detail fields.
  See the [Week 5 usability testing report](docs/week-5-usability-testing.md).
  Two sessions provide limited feedback and do not replace broader testing.
- Cross-browser automation currently covers Chrome and Edge on Windows. The
  accessibility checks are automated axe-core scans of the main routes plus
  targeted keyboard workflows, not a full formal accessibility audit.

## Week 2 checks

See [docs/WEEK2_CHECKS.md](docs/WEEK2_CHECKS.md) for the responsive, navigation,
keyboard, and issue/revision records.

## Author

Etsubdink Enyew

GitHub: https://github.com/Etsuba191