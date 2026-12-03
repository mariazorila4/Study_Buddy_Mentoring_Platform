# Data standards

Scope: persistence in Cloud Firestore and Firebase Storage. Rule IDs (`DATA-<n>`) are cited in plans, critiques and reviews. The rules come from the TIC course: [Google Cloud Firestore](https://mihai-gheorghe.gitbook.io/tic/firebase/setting-up-firebase.md) and [NoSQL Databases](https://mihai-gheorghe.gitbook.io/tic/firebase/nosql-databases.md).

## DATA-1. Model for the reads, not in SQL style

A document holds what one screen shows. Related data is copied as a small object with the ID (`subject: { id, name }`), not only referenced by ID and joined in code. Data that grows without limit (answers, votes) goes in a subcollection, never in an array.

```javascript
// questions/{id}
{ title: "...", subject: { id: "subj_12", name: "Microeconomics", year: 1 }, author: { id: "uid_7", displayName: "Ana P." } }
```

## DATA-2. Every copy has an owner that updates it

When a copied field changes at the source (a subject is renamed), the service that changes it also updates every copy, in one batch: `where("subject.id", "==", id)`. The plan names the copies a change touches.

## DATA-3. All persistence goes through the storage module

Routes, controllers and services call storage functions; only `api/src/storage/` calls Firestore. Storage functions are `async` and return plain objects with a string `id`.

## DATA-4. Firestore through one module

`api/src/firestore.js` initializes the Admin SDK once and exports `db`. Credentials come from `GOOGLE_APPLICATION_CREDENTIALS`; the emulator is selected with `FIRESTORE_EMULATOR_HOST`.

## DATA-5. Counters with increment, checks with transactions

Counters (`stats.answers`, `points`) change with `FieldValue.increment(n)`, in the same batch as the write that causes them. A rule like "only one accepted answer" is checked and written in one `db.runTransaction()`.

## DATA-6. Updates change only the given fields

`PATCH` updates the fields received and keeps the others; updating or deleting a document that does not exist returns 404. Timestamps come from the server (`FieldValue.serverTimestamp()`).

## DATA-7. Every query has its index

A query that filters and sorts on different fields needs a composite index, kept in `firestore.indexes.json` and deployed with the rules.

## DATA-8. Seed and test data are separate from real data

The seed script and the tests write to the emulator by default; writing to a real project needs an explicit setting.
