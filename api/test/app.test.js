const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const express = require("express");
const { createApp, handleErrors } = require("../src/app");

const APP_ORIGIN = "http://localhost:5173";

let server;
let baseUrl;

before(async () => {
  server = createApp({ corsOrigin: APP_ORIGIN }).listen(0); // port 0: the system picks a free port
  await once(server, "listening");
  baseUrl = `http://localhost:${server.address().port}`;
});

after(() => server.close());

test("GET /api/health returns 200 with status ok", async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "ok" });
});

test("GET on an unknown route returns 404 with an error message", async () => {
  const response = await fetch(`${baseUrl}/api/nothing`);
  assert.equal(response.status, 404);
  assert.equal(typeof (await response.json()).error, "string");
});

test("POST with malformed JSON returns 400 with an error message", async () => {
  const response = await fetch(`${baseUrl}/api/health`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{bad",
  });
  assert.equal(response.status, 400);
  assert.equal(typeof (await response.json()).error, "string");
});

test("a route that throws returns 500 without the error details", async (t) => {
  t.mock.method(console, "error", () => {});
  // A separate app, so the real one gets no test-only route.
  const app = express();
  app.get("/boom", () => {
    throw new Error("secret detail");
  });
  app.use(handleErrors);
  const boomServer = app.listen(0);
  await once(boomServer, "listening");
  t.after(() => boomServer.close());

  const response = await fetch(`http://localhost:${boomServer.address().port}/boom`);
  const body = await response.text();
  assert.equal(response.status, 500);
  assert.deepEqual(JSON.parse(body), { error: "Internal server error" });
  assert.ok(!body.includes("secret detail"));
});

test("responses have the helmet security headers", async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
});

test("CORS allows the app's origin", async () => {
  const response = await fetch(`${baseUrl}/api/health`, { headers: { Origin: APP_ORIGIN } });
  assert.equal(response.headers.get("access-control-allow-origin"), APP_ORIGIN);
});

test("CORS does not allow another origin", async () => {
  const response = await fetch(`${baseUrl}/api/health`, { headers: { Origin: "http://evil.example" } });
  assert.equal(response.headers.get("access-control-allow-origin"), null);
});

test("a request logs exactly one line with method, path, status and duration", async (t) => {
  t.mock.method(console, "log", () => {});
  const response = await fetch(`${baseUrl}/api/health`);
  await response.json(); // the whole body arrived, so "finish" has fired
  const lines = console.log.mock.calls.map((call) => call.arguments[0]);
  assert.equal(lines.length, 1);
  assert.match(lines[0], /^GET \/api\/health 200 \d+ms$/);
});
