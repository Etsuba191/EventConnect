# EventConnect – Link Check Record

## Project Repository
https://github.com/Etsuba191/EventConnect

## Local Development
http://localhost:5173/

## External Resource Checks

| Resource | URL | Status |
|---|---|---|
| React Docs | https://react.dev/ | Not checked |
| Vite Docs | https://vite.dev/ | Not checked |
| TypeScript Docs | https://www.typescriptlang.org/docs/ | Not checked |
| MDN | https://developer.mozilla.org/ | Not checked |
| GitHub Docs | https://docs.github.com/ | Not checked |

## Internal Page Links

| Link | Destination | Status |
|---|---|---|
| Home | / | Implemented |
| Events | /events | Implemented |
| About | /about | Implemented |
| Event Details | /events/web-development-workshop | Implemented; direct navigation and refresh covered by browser tests |

## Notes
Internal routes are connected with React Router, and `vercel.json` rewrites
direct SPA routes to the app entry point. The Events, About, Home, valid event
details, and invalid event-details recovery routes are covered by the local
browser suite. External documentation links listed above were not independently
verified as part of the Week 5 checks.