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

// Express treats a middleware as an error handler only when it has four parameters, so `_next` stays.
// The details of a 500 go only to the server log, never to the client.
function handleErrors(error, req, res, _next) {
  const status = error.status ?? 500;
  if (status >= 500) console.error(error);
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
  app.use("/api/subjects", require("./routes/subjects"));
  app.use("/api/questions", require("./routes/questions"));
  app.use(handleNotFound);
  app.use(handleErrors);
  return app;
}

module.exports = { createApp, handleErrors };
