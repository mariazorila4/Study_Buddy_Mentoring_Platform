const express = require("express");
const helmet = require("helmet");
const cors = require("cors");

function logRequests(req, res, next) {
  const start = Date.now();
  const path = req.path; // no query string: it could contain a token (SEC-10)
  res.on("finish", () => {
    console.log(`${req.method} ${path} ${res.statusCode} ${Date.now() - start}ms`);
  });
  next();
}

function handleNotFound(req, res) {
  res.status(404).json({ error: `Route ${req.method} ${req.path} does not exist` });
}

function handleErrors(error, req, res, _next) {
  const status = error.status ?? 500;
  if (status >= 500) console.error(error);
  // The stack trace and the details of a 500 stay in the server log.
  res.status(status).json({ error: status >= 500 ? "Internal server error" : error.message });
}

function createApp(config) {
  const app = express();
  app.use(logRequests); // first, so the duration covers everything
  app.use(helmet());
  // An array, not a string: with a string, cors sends that origin to every caller.
  app.use(cors({ origin: [config.corsOrigin] }));
  app.use(express.json()); // malformed JSON becomes an error with status 400
  app.get("/api/health", (req, res) => res.json({ status: "ok" }));
  app.use(handleNotFound);
  app.use(handleErrors);
  return app;
}

module.exports = { createApp, handleErrors };
