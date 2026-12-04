# EventConnect Three-Minute Walkthrough

This is a recording guide, not evidence that a recording has been made. Use
fictional information only; registration is a browser-local demonstration.
The timing is an approximate three-minute narration plan.

## 0:00–0:20 — Introduction

“This is EventConnect, a community event discovery demo. It uses six fictional
sample events stored in local JSON. The site helps visitors search and filter
events, review details, and try a demo registration.”

## 0:20–0:45 — Home and navigation

Show Home, its featured events, and the shared navigation. Open Events using
the main call to action. On a narrow viewport, briefly show that the menu
opens and closes accessibly.

## 0:45–1:20 — Search and filters

On Events, show the labeled search and category/format/price controls. Search
for “web development,” then clear the search. Select Technology to show matching
events. If time permits, combine filters to demonstrate a no-results state and
use Clear filters to recover.

## 1:20–1:50 — Event details

Open Web Development Workshop. Show the event description, date, location,
organizer, and demo-registration disclosure. Mention that an invalid event URL
has a helpful return link.

## 1:50–2:25 — Demonstration registration

Submit the form empty to show validation. Enter a fictional name and test email,
then submit. Point out the successful state and explain that the information is
stored only in this browser’s local storage; it is not sent to an organizer or
server. Refresh once to show the browser-local demonstration state remains.

## 2:25–2:45 — Empty/failure state

Return to Events and search for a phrase that cannot match, such as
“no-such-event.” Show the empty-results message and recovery action. This is a
real empty result, not a simulated server error.

## 2:45–3:00 — Improvements and limitations

“The event list is validated, and loading, empty, and retryable failure states
are covered by automated tests. The interface was checked in Chrome and Edge at
mobile, tablet, and desktop widths. The sample catalog is static, and
registration is only a browser-local demo—there is no backend booking.”
