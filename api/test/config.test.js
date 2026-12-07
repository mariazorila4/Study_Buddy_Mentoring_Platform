const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readConfig } = require("../src/config");

test("readConfig without CORS_ORIGIN throws an error naming it", () => {
  assert.throws(() => readConfig({}), /CORS_ORIGIN/);
});

test("readConfig uses port 3000 by default and PORT when set", () => {
  assert.equal(readConfig({ CORS_ORIGIN: "http://x" }).port, 3000);
  assert.equal(readConfig({ CORS_ORIGIN: "http://x", PORT: "4000" }).port, 4000);
});
