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
