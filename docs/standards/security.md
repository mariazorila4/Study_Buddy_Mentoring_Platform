# Security standards

Scope: authentication, authorization, secrets, security rules and HTTP security. Rule IDs (`SEC-<n>`) are cited in plans, critiques and reviews. The rules come from the TIC course: [Securing your database](https://mihai-gheorghe.gitbook.io/tic/firebase/securing-your-database.md) and [ExpressJS](https://mihai-gheorghe.gitbook.io/tic/backend-programming/expressjs.md).

## SEC-1. Sign-in is done by Firebase Authentication, with Google or with e-mail and password

The app uses the Firebase Web SDK for both providers: `signInWithPopup` with a `GoogleAuthProvider` (with the faculty domain as `hd`, which only filters the account chooser), and `createUserWithEmailAndPassword` followed by `sendEmailVerification`, or `signInWithEmailAndPassword`. Firebase stores the passwords: the API never receives, stores or logs them.

The API enforces who may enter: it accepts a token only when `email_verified` is true and `email` ends with the domain from configuration (`ALLOWED_EMAIL_DOMAIN`); otherwise it answers 403, with a message that says which of the two is missing. The app checks the domain on the registration form too, but only for a quicker message (`SEC-8`).

```javascript
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ hd: import.meta.env.VITE_ALLOWED_EMAIL_DOMAIN, prompt: "select_account" });
```

## SEC-2. The API verifies the ID token in a middleware

The token arrives in `Authorization: Bearer <idToken>`. `authenticate` calls `admin.auth().verifyIdToken(token)`, loads `users/{uid}` and stores `{ uid, email, role, year }` in `req.user`. A missing, invalid or expired token gets 401.

```javascript
const decoded = await getAuth().verifyIdToken(token);
```

## SEC-3. Authorization after authentication

Role checks run after `authenticate`: `requireRole("admin")`, `requireRole("mentor", "admin")`. Ownership checks (only the author or an admin edits a question) run in the service. A known user who is not allowed gets 403.

## SEC-4. Every route that changes data is protected

Every `POST`, `PATCH`, `PUT` and `DELETE` route uses `authenticate`. A test proves the 401 for each one.

## SEC-5. The browser never writes to Firestore or Storage

`firestore.rules` and `storage.rules` deny every write. A read from the browser is allowed only when a decision in `docs/ARCHITECTURE.md` needs it (a real-time listener), only for signed-in users, and only on that path.

```
match /questions/{questionId}/answers/{answerId} {
  allow read: if request.auth != null;
  allow write: if false;
}
```

## SEC-6. Secrets come from the environment

The service account key, API keys of other services (for example the AI model) and settings come from `api/.env`; the app gets only the public Firebase web config through `VITE_*` variables. `.env` files and key files are in `.gitignore`. The API refuses to start without its required variables.

## SEC-7. Security headers, CORS and rate limiting

`helmet()` on every response. CORS allows only the app's origin, from configuration. Routes that cost money or are easy to abuse (AI, uploads) have a rate limit and answer 429.

## SEC-8. Input is checked against what is allowed

Validation accepts known-good shapes (allow-lists, lengths, formats, enums) instead of removing "dangerous" characters. Never trust a value only because the app checked it. Fields the client must not set (`author`, `stats`, `points`, `role`) are ignored or rejected.

## SEC-9. Uploads are checked on the server

The API checks the file type and size before writing to Storage, and chooses the storage path itself.

## SEC-10. No secrets in logs or responses

Logs never contain tokens or keys. Responses never contain another user's e-mail or data the role may not see; an anonymous question never reveals its author to other students.
