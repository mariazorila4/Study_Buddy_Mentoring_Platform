process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080";
process.env.FIREBASE_PROJECT_ID = "demo-study-buddy";
const { createApp } = require("../src/app");
const { db } = require("../src/firestore");
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");

let server;
let baseUrl;

before(async () => {
  // Without the emulator the SDK retries for a long time; fail fast with the fix instead.
  await fetch("http://127.0.0.1:8080/").catch(() => {
    throw new Error("Start the emulators: firebase emulators:start --only auth,firestore");
  });
});

before(async () => {
  const batch = db.batch();
  const test1 = db.collection("subjects").doc("test-subjects-1");
  batch.set(test1, {
    name: "Algebra",
    year: 1,
    semester: 2,
    stats: { questions: 0, materials: 0 },
  });

  const test2 = db.collection("subjects").doc("test-subjects-2");
  batch.set(test2, {
    name: "Programare",
    year: 1,
    semester: 1,
    stats: { questions: 0, materials: 0 },
  });

  const test3 = db.collection("subjects").doc("test-subjects-3");
  batch.set(test3, {
    name: "Analiza",
    year: 1,
    semester: 1,
    stats: { questions: 0, materials: 0 },
  });

  const test4 = db.collection("subjects").doc("test-subjects-4");
  batch.set(test4, {
    name: "Baze de date",
    year: 2,
    semester: 1,
    stats: { questions: 0, materials: 0 },
  });
  await batch.commit();

  // port 0: the system picks a free port
  server = createApp({ corsOrigin: "http://localhost:5173" }).listen(0);
  await once(server, "listening");
  baseUrl = `http://localhost:${server.address().port}`;
});

after(async () => {
  const batch = db.batch();
  const ref1 = db.collection("subjects").doc("test-subjects-1");
  batch.delete(ref1);

  const ref2 = db.collection("subjects").doc("test-subjects-2");
  batch.delete(ref2);

  const ref3 = db.collection("subjects").doc("test-subjects-3");
  batch.delete(ref3);

  const ref4 = db.collection("subjects").doc("test-subjects-4");
  batch.delete(ref4);

  await batch.commit();
  server.close();
  await db.terminate();
});

test("GET /api/subjects returns 200 with subjects sorted by year, semester and name", async () => {
  const response = await fetch(`${baseUrl}/api/subjects`);
  assert.equal(response.status, 200);
  const subjects = await response.json();
  const filteredSubjects = subjects
    .filter((subject) => subject.id.startsWith("test-subjects-"))
    .map((subject) => subject.id);
  assert.deepEqual(filteredSubjects, [
    "test-subjects-3",
    "test-subjects-2",
    "test-subjects-1",
    "test-subjects-4",
  ]);
});

test("GET /api/subjects?year=1 returns only year 1 subjects", async () => {
  const response = await fetch(`${baseUrl}/api/subjects?year=1`);
  assert.equal(response.status, 200);
  const subjects = await response.json();

  assert.ok(subjects.every((subject) => subject.year === 1));
  const ids = subjects.map((subject) => subject.id);
  assert.ok(!ids.includes("test-subjects-4"));
  assert.ok(
    ["test-subjects-1", "test-subjects-2", "test-subjects-3"].every((id) => ids.includes(id)),
  );
});

test("GET /api/subjects with an invalid year returns 400", async () => {
  const response1 = await fetch(`${baseUrl}/api/subjects?year=4`);
  assert.equal(response1.status, 400);
  const body1 = await response1.json();
  assert.equal(typeof body1.error, "string");

  const response2 = await fetch(`${baseUrl}/api/subjects?year=abc`);
  assert.equal(response2.status, 400);
  const body2 = await response2.json();
  assert.equal(typeof body2.error, "string");
});

test("GET /api/subjects/:id returns the subject with its id", async () => {
  const response = await fetch(`${baseUrl}/api/subjects/test-subjects-2`);
  assert.equal(response.status, 200);

  assert.deepEqual(await response.json(), {
    id: "test-subjects-2",
    name: "Programare",
    year: 1,
    semester: 1,
    stats: { questions: 0, materials: 0 },
  });
});

test("GET /api/subjects/:id with a missing id returns 404", async () => {
  const response = await fetch(`${baseUrl}/api/subjects/test-subjects-missing`);
  assert.equal(response.status, 404);
  assert.equal(typeof (await response.json()).error, "string");
});
