// Takes the env object as a parameter so tests can pass a plain object.
function readConfig(env) {
  // An empty value counts as missing: a copied .env.example has empty values.
  if (!env.CORS_ORIGIN) {
    throw new Error("CORS_ORIGIN is required: set it in api/.env (see api/.env.example)");
  }

  if (!env.FIREBASE_PROJECT_ID) {
    throw new Error("FIREBASE_PROJECT_ID is required: set it in api/.env (see api/.env.example)");
  }

  if (!env.FIRESTORE_EMULATOR_HOST && !env.GOOGLE_APPLICATION_CREDENTIALS) {
    throw new Error("One of FIRESTORE_EMULATOR_HOST and GOOGLE_APPLICATION_CREDENTIALS is required: set it in api/.env (see api/.env.example)");
  }
  
  return {
    port: env.PORT ? Number(env.PORT) : 3000,
    corsOrigin: env.CORS_ORIGIN,
  };
}

module.exports = { readConfig };
