# Vue standards

Scope: the app in `web/`: components, routing, state, forms and layout. Rule IDs (`VUE-<n>`) are cited in plans, critiques and reviews. The rules come from the TIC course: [Vue projects with Vite](https://mihai-gheorghe.gitbook.io/tic/advanced-vuejs/vite.md), and the [Vue](https://vuejs.org/guide/), [Pinia](https://pinia.vuejs.org/) and [Vuetify](https://vuetifyjs.com/) documentation.

## VUE-1. Composition API with `<script setup>`

Every component uses `<script setup>`. Props are declared with `defineProps`, events with `defineEmits`.

## VUE-2. Views and components

Views in `src/views/` match routes and load data through stores. Reusable pieces (cards, lists, forms, confirmation dialog) live in `src/components/`, get data through props and report actions through events; they do not call the API.

## VUE-3. One API client

Every request goes through `src/api/client.js`: it prefixes `/api`, adds the ID token of the signed-in user and turns error responses into `{ status, message, fields }`. Components never call `fetch` directly.

## VUE-4. Stores own server data

A store per resource (`auth`, `subjects`, `questions`, `materials`) holds the list, the current item, `loading` and `error`, and exposes actions that call the API client. After a successful write, the store updates its state from the API response instead of refetching everything.

## VUE-5. The app never writes to Firestore

The Firebase Web SDK is used for Authentication and, where `docs/ARCHITECTURE.md` allows it, for real-time reads only. No `addDoc`, `setDoc`, `updateDoc` or `deleteDoc` in `web/`.

## VUE-6. Routes are protected by guards

Routes that need a signed-in user or a role carry `meta: { requiresAuth: true, roles: [...] }`; one global `beforeEach` guard waits for the auth state, then redirects to login or to a "not allowed" page.

## VUE-7. Forms validate before sending and show API errors

Every field has Vuetify validation rules with a message. The submit button is disabled while a request runs. Field errors returned by the API (400) appear on the matching field; other errors appear in a snackbar.

## VUE-8. Responsive layout with Vuetify

Layout uses Vuetify's grid (`v-container`, `v-row`, `v-col` with breakpoints) and components. Every view works at 360 px width without horizontal scroll. Loading, empty and error states are shown, never a blank page.

## VUE-9. Destructive actions are confirmed

Deleting anything asks for confirmation in a dialog that names what will be deleted.
