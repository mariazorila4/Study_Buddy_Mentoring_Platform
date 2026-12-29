process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080";
process.env.FIREBASE_PROJECT_ID = "demo-study-buddy";
const { createApp } = require("../src/app");
const { db } = require("../src/firestore");
const { Timestamp } = require("firebase-admin/firestore");
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");

const author = { id: "test-user-1", displayName: "Ana Pop" };
const mentor = { id: "test-mentor-1", displayName: "Mihai Ion", role: "mentor" };

// Dates in 2100 are newer than any question entered by hand, so limit(50) keeps the test questions.
function question(id, subjectId, status, anonymous, day) {
  return {
    id,
    data: {
      title: `Întrebare ${id}`,
      body: "Cum rezolv exercițiul?",
      subject: { id: subjectId, name: "Materie test", year: 1 },
      category: { id: "test-category", name: "Teme" },
      author,
      anonymous,
      status,
      acceptedAnswerId: id === "test-questions-1" ? "test-answer-accepted" : null,
      stats: { answers: 0, votes: 0 },
      createdAt: Timestamp.fromDate(new Date(`2100-01-0${day}T10:00:00Z`)),
    },
  };
}

const questions = [
  question("test-questions-1", "test-subject-a", "open", false, 1),
  question("test-questions-2", "test-subject-a", "answered", false, 2),
  question("test-questions-3", "test-subject-b", "open", true, 3),
  question("test-questions-4", "test-subject-b", "answered", false, 4),
];

function answer(id, votes, hidden) {
  return {
    id,
    data: { body: `Răspuns ${id}`, author: mentor, votes, hidden, createdAt: Timestamp.now() },
  };
}

// The accepted answer has the fewest votes, so the test shows it still comes first.
const answers = [
  answer("test-answer-one", 1, false),
  answer("test-answer-hidden", 9, true),
  answer("test-answer-five", 5, false),
  answer("test-answer-accepted", 0, false),
];

const answersRef = () => db.collection("questions").doc("test-questions-1").collection("answers");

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
  questions.forEach(({ id, data }) => batch.set(db.collection("questions").doc(id), data));
  answers.forEach(({ id, data }) => batch.set(answersRef().doc(id), data));
  await batch.commit();

  // port 0: the system picks a free port
  server = createApp({ corsOrigin: "http://localhost:5173" }).listen(0);
  await once(server, "listening");
  baseUrl = `http://localhost:${server.address().port}`;
});

after(async () => {
  const batch = db.batch();
  answers.forEach(({ id }) => batch.delete(answersRef().doc(id)));
  questions.forEach(({ id }) => batch.delete(db.collection("questions").doc(id)));
  await batch.commit();
  server.close();
  await db.terminate();
});

async function getJson(path) {
  const response = await fetch(`${baseUrl}${path}`);
  return { status: response.status, body: await response.json() };
}

function testIds(list) {
  return list.map((item) => item.id).filter((id) => id.startsWith("test-questions-"));
}

test("GET /api/questions returns the newest questions first with ISO dates", async () => {
  const { status, body } = await getJson("/api/questions");
  assert.equal(status, 200);
  assert.deepEqual(testIds(body), [
    "test-questions-4",
    "test-questions-3",
    "test-questions-2",
    "test-questions-1",
  ]);
  assert.equal(typeof body[0].createdAt, "string");
  assert.equal(body[0].body, undefined);
});

test("GET /api/questions?subject=…&status=open returns only matching questions", async () => {
  const { status, body } = await getJson("/api/questions?subject=test-subject-a&status=open");
  assert.equal(status, 200);
  assert.deepEqual(
    body.map((item) => item.id),
    ["test-questions-1"],
  );
});

test("GET /api/questions with an invalid status returns 400", async () => {
  const { status, body } = await getJson("/api/questions?status=closed");
  assert.equal(status, 400);
  assert.equal(typeof body.error, "string");
});

test("GET /api/questions/:id returns visible answers, accepted first, then by votes", async () => {
  const { status, body } = await getJson("/api/questions/test-questions-1");
  assert.equal(status, 200);
  assert.equal(body.body, "Cum rezolv exercițiul?");
  assert.deepEqual(
    body.answers.map((item) => item.id),
    ["test-answer-accepted", "test-answer-five", "test-answer-one"],
  );
});

test("GET /api/questions/:id with a missing id returns 404", async () => {
  const { status, body } = await getJson("/api/questions/test-questions-missing");
  assert.equal(status, 404);
  assert.equal(typeof body.error, "string");
});

test("an anonymous question has no author in the list and in the detail", async () => {
  const list = await getJson("/api/questions?subject=test-subject-b&status=open");
  assert.deepEqual(
    list.body.map((item) => item.id),
    ["test-questions-3"],
  );
  assert.equal("author" in list.body[0], false);

  const detail = await getJson("/api/questions/test-questions-3");
  assert.equal(detail.body.anonymous, true);
  assert.equal("author" in detail.body, false);
});
