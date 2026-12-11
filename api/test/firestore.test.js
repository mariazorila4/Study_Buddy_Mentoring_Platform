// Set before the require: firestore.js reads them when it loads, and npm test does not read api/.env.
process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080";
process.env.FIREBASE_PROJECT_ID = "demo-study-buddy";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");

const { db } = require("../src/firestore");

before(async () => {
  // Without the emulator the SDK retries for a long time; fail fast with the fix instead.
  await fetch("http://127.0.0.1:8080/").catch(() => {
    throw new Error("Start the emulators: firebase emulators:start --only auth,firestore");
  });
});

// An open connection would keep the test process running.
after(() => db.terminate());

test("a document written through db reads back equal, in the emulator", async () => {
  const ref = db.collection("connectionTest").doc(); // random ID: independent of other data
  const data = { text: "hello", count: 1 };

  await ref.set(data);
  const saved = (await ref.get()).data();
  await ref.delete();

  assert.deepEqual(saved, data);
});
