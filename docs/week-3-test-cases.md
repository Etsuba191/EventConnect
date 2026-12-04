# Week 3 Browser Test Results

Executed against the local Vite development server in Chromium on November 26, 2026. These are manual browser checks, not automated tests.

| Test ID | Scenario | Actual result | Status |
| --- | --- | --- | --- |
| W3-01 | Events listing and blank search | `/events` displayed six cards; a blank search showed all six, and clearing a search restored all six. | Pass |
| W3-02 | Matching search | Searching `web development` showed the matching workshop. | Pass |
| W3-03 | Search with no matches | Searching `no-such-event-xyz` showed “No events found” and a clear-filters action. | Pass — [screenshot](./screenshots/06-no-search-results.png) |
| W3-04 | Category filter | Selecting `Technology` showed two events. | Pass |
| W3-05 | Combined filters with no matches | `Technology` + `Online` + `Free` showed zero events and the empty state. | Pass — [screenshot](./screenshots/07-no-results-combined-filters.png) |
| W3-06 | Event details | Opening the Young Entrepreneurs Meetup showed its details and registration form. | Pass |
| W3-07 | Empty registration | Submitting with both fields blank showed required name and email errors; no confirmation appeared. | Pass — [screenshot](./screenshots/08-empty-registration-errors.png) |
| W3-08 | Invalid email | A name with `not-an-email` showed the email validation error; no confirmation appeared. | Pass |
| W3-09 | Successful registration | A valid name and email replaced the form with the demo confirmation. | Pass — [screenshot](./screenshots/09-registration-confirmed.png) |
| W3-10 | Refresh after registration | Reloading the event page retained the confirmation and kept the form hidden. | Pass |

## Findings and limitations

- The first event was dated November 25, 2026, which was already past on the test date despite appearing under “Upcoming Events.” Its date was moved to November 28, 2026.
- The registration persists across a refresh in the same browser because the name and email are written to `localStorage`. It is not stored on a server, shared with another browser/device, or a real booking. Clearing browser site data removes it.
- The form does not send confirmation, notify the organizer, reserve capacity, or process payment. The demo stores personal details in browser storage and should not be used for real registrations.
- Keyboard-only and responsive-width checks remain untested.
