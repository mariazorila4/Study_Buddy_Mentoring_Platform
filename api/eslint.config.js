const js = require("@eslint/js");
const globals = require("globals");

module.exports = [
  js.configs.recommended,
  {
    languageOptions: {
      sourceType: "commonjs",
      globals: globals.node,
    },
    rules: {
      eqeqeq: "error",
      "prefer-const": "error",
      "no-var": "error",
      // Express recognizes an error handler by its four parameters, so `_next` stays unused.
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },
];
