const { readConfig } = require("./config");
const { createApp } = require("./app");

// No try/catch: a missing CORS_ORIGIN or a startup error (for example a port in use)
// makes Node print the error and exit with code 1.
const config = readConfig(process.env);
const app = createApp(config);

app.listen(config.port, (error) => {
  if (error) throw error;
  console.log(`API listening on http://localhost:${config.port}`);
});
