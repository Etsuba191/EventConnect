# Week 5 Defect and Revision Log

**Verification date:** December 3, 2026

**Scope:** Existing EventConnect UI and the core Home → Events → Event Details
journey. Defects below were found during implementation/review; these are not
usability-tester findings.

| ID | Description and reproduction | Page/component | Severity | Proposed solution | Actual fix | Verification |
| --- | --- | --- | --- | --- | --- | --- |
| W5-01 | Open a page and inspect its browser title/description; the shared generic metadata did not identify the current page or selected event. | Home, Events, About, Event Details | Low | Set descriptive route/event metadata. | Added shared page-metadata handling and page-specific titles/descriptions, including event title and description. | Browser tests verified Home, About, and event-detail titles; the Events metadata is also set by its page component. |
| W5-02 | Inspect muted text on the light page surface with axe; one text color measured 4.34:1, below the 4.5:1 normal-text target. | Shared styles | Medium | Increase text contrast while preserving the visual palette. | Darkened the affected copy color and retained visible keyboard focus styling. | axe-core WCAG A/AA scans reported zero violations on Home, Events, and Event Details in Chrome and Edge. |
| W5-03 | Use the Events search field with a screen reader or inspect its accessible name. | Events search | Medium | Provide a programmatic label. | Added the accessible name “Search events.” | Browser test located the searchbox by its accessible name and exercised it with keyboard and text input. |
| W5-04 | Let an event date pass and continue browsing the “upcoming” catalog. | Local event sample | Medium | Keep displayed sample dates aligned with the upcoming-events experience. | Moved the first two sample dates forward to December 8 and 10, 2026. | Six event records load and render in the Chrome/Edge main-journey checks. Dates are static and still require manual maintenance. |
| W5-05 | Block or throw from browser localStorage while opening/submitting a registration. | Event Details registration | Medium | Explain unavailable storage instead of implying a saved registration. | Guarded storage reads/writes and show an explicit alert when the demo cannot be saved. | Unit coverage includes storage exceptions; browser workflow verifies successful browser-local save and refresh persistence. |

## Issues not found / pending

- The six-record listing, search/no-results recovery, filters, valid and invalid
  event routes, validation, and refresh persistence passed automated regression
  checks; no additional defects were recorded from those checks.
- Two usability sessions were completed. Both testers completed registration
  without assistance or reported difficulties; one suggested adding more
  registration detail fields. This is recorded as an improvement opportunity,
  not a defect. See [week-5-usability-testing.md](./week-5-usability-testing.md).
- The usability feedback is limited to two testers and should not be treated as
  representative of all users.
