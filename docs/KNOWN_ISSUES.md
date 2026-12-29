# Known issues

Bugs and limitations that are known but not fixed. Each item names the task in which it was found.

| ID | Description | Severity | Found in | Status |
| --- | --- | --- | --- | --- |
| KI-api-foundation-1 | The manual API requests were not kept in the repository (`TEST-9`) | low | api-foundation | resolved: curl commands in `README.md` |
| KI-api-foundation-2 | `PORT` is not validated: `PORT=abc` gives `NaN` | low | api-foundation | open |
| KI-web-foundation-1 | The theme follows the OS color scheme (Vuetify 4 default `defaultTheme: 'system'`): on a dark-mode OS the app is dark, although a dark theme was not planned; decide later whether to fix it to `light` | low | web-foundation | open |
| KI-web-foundation-2 | On a phone, clicking "Acasă" while already on `/` leaves the drawer open (no route change); the scrim or the menu button closes it | low | web-foundation | open |
| KI-web-foundation-3 | `npm audit`: 5 moderate findings in `web/` dev dependencies (`@vue/test-utils` → `editorconfig` → `minimatch`); the suggested fix downgrades `@vue/test-utils` | low | web-foundation | open |
| KI-firestore-connection-1 | `npm ci --prefix api` warns that the postinstall scripts of `@firebase/util` and `protobufjs` did not run; the SDK works without them | low | firestore-connection | open |
| KI-subjects-read-1 | `GET /api/subjects/:id` with an ID that Firestore rejects (`..`, `__x__`, an encoded `/`) returns 500 instead of 404; no details leak | low | subjects-read | open |
| KI-subjects-read-2 | Two fast year clicks on `/materii` can show the earlier year's list if its answer arrives last (TD-subjects-read-F2) | low | subjects-read | resolved in questions-read: the store keeps only the latest response |
| KI-subjects-read-3 | The subject card shows "1 întrebări" / "1 materiale"; the Romanian singular is "1 întrebare" / "1 material" | trivial | subjects-read | open |
| KI-subjects-read-4 | The error alert shows the raw message, for example "Bad Gateway" when the API is down, not a Romanian text | trivial | subjects-read | open |
| KI-subjects-read-5 | `README.md` had no curl lines for `/api/subjects` (`TEST-9`) | trivial | subjects-read | resolved: curl commands in `README.md` |
| KI-questions-read-1 | `GET /api/questions/:id` with an ID that Firestore rejects (`a%2Fb`, `__x__`) returns 500 instead of 404, as KI-subjects-read-1; no details leak | low | questions-read | open |
| KI-questions-read-2 | The question card and page show "1 răspunsuri" / "1 voturi"; the Romanian singular is "1 răspuns" / "1 vot" (review F5, like KI-subjects-read-3) | trivial | questions-read | open |
| KI-questions-read-3 | `/intrebari/:id` reads the ID once: a link from one question straight to another would keep the old question; no such link exists yet | low | questions-read | open |
