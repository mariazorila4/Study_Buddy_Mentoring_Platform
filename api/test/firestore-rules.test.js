const { test } = require("node:test");
const assert = require("node:assert/strict");

const url = "http://127.0.0.1:8080/v1/projects/demo-study-buddy/databases/(default)/documents";

test("firestore rules deny an unauthenticated read", async () => {
  const response = await fetch(`${url}/anything/doc1`);
  assert.equal(response.status, 403);
});

test("firestore rules deny an unauthenticated write", async () => {
  const response = await fetch(`${url}/anything`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fields: { a: { stringValue: "x" } } }),
  });
  assert.equal(response.status, 403);
});
