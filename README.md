# CareTime Healthcare Reminder — Improved Web + Mobile Version

## What's included
- Responsive English-language dashboard for desktop and mobile.
- Medicine reminders with frequency choices (once daily, twice daily, three times daily, weekdays, weekends, one time).
- Doctor appointment reminders and daily habit tracking.
- Browser notification permission flow and a test-notification button.
- Installable Progressive Web App (PWA) manifest and install prompt where supported.
- Service worker for caching the app shell and basic offline access.
- Existing browser-local data is retained under the original `caretime-data-v1` storage key.

## Run locally
Service workers and browser notifications require a secure context: HTTPS or `localhost`.
For a simple local test, from this folder run:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in a supported browser. Allow notifications from the browser prompt.

## Important notification limitation
This version checks reminder times while the CareTime page is open (every 15 seconds and when the page becomes visible). It can show browser notifications while the page is active. **It cannot reliably deliver scheduled reminders after the browser is closed.** That requires a real push-notification service/backend, user subscription storage, and server-side scheduling. A service worker by itself cannot guarantee timed notifications while the app is closed.

## Data and privacy
The app stores its data in the browser's local storage on the current device. There is no login, cloud sync, encryption, or remote backup. Do not enter sensitive medical details on a shared device. Clearing browser data may erase saved information.

## Health notice
CareTime is an organisational reminder tool, not a medical device or medical advice service. Confirm medication schedules and doses with a qualified healthcare professional.
