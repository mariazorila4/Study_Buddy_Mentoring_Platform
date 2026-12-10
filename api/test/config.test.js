const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readConfig } = require("../src/config");

// Every required variable with a valid value; each test empties one of them.
const validEnv = {
  CORS_ORIGIN: "http://x",
  FIREBASE_PROJECT_ID: "demo-study-buddy",
  FIRESTORE_EMULATOR_HOST: "127.0.0.1:8080",
};

test("readConfig without CORS_ORIGIN throws an error naming it", () => {
  assert.throws(() => readConfig({ ...validEnv, CORS_ORIGIN: "" }), /CORS_ORIGIN/);
});

test("readConfig uses port 3000 by default and PORT when set", () => {
  assert.equal(readConfig(validEnv).port, 3000);
  assert.equal(readConfig({ ...validEnv, PORT: "4000" }).port, 4000);
});

test("readConfig without FIREBASE_PROJECT_ID throws an error naming it", () => {
  assert.throws(() => readConfig({ ...validEnv, FIREBASE_PROJECT_ID: "" }), /FIREBASE_PROJECT_ID/);
});

test("readConfig without an emulator host or credentials throws an error naming both", () => {
  assert.throws(
    () => readConfig({ ...validEnv, FIRESTORE_EMULATOR_HOST: "" }),
    /FIRESTORE_EMULATOR_HOST.*GOOGLE_APPLICATION_CREDENTIALS/,
  );
});
